const assert = require("node:assert/strict");
const { test } = require("node:test");

const corePath = "../supabase/functions/_shared/owner-admin-core.mjs";
const ownerId = "11111111-1111-4111-8111-111111111111";
const targetId = "22222222-2222-4222-8222-222222222222";

async function createHarness(options = {}) {
  const { createOwnerAdminHandler } = await import(corePath);
  const calls = [];
  const user = options.user || {
    id: targetId,
    email: "builder@example.com",
    banned_until: null
  };
  const authUser = { id: ownerId };
  const userClient = {
    auth: { getUser: async () => ({ data: { user: authUser }, error: null }) },
    async rpc(name, args) {
      calls.push({ type: "rpc", name, args });
      if (name === "klabs_is_owner") return { data: options.isOwner !== false, error: null };
      if (name === "admin_target_is_owner") return { data: options.targetIsOwner === true, error: null };
      if (name === "admin_email_available") return { data: options.emailAvailable !== false, error: null };
      if (name === "admin_list_builders") {
        return {
          data: [{
            builder_user_id: targetId,
            access_state: options.inviteAccessState || "trial_eligible",
            trial_started_at: options.inviteTrialStartedAt || null
          }],
          error: null
        };
      }
      if (name === "admin_get_builder_block") return { data: options.block || null, error: null };
      if (name === "admin_set_builder_block") {
        return { data: { user_id: args.p_target_user_id }, error: null };
      }
      if (name === "admin_clear_builder_block" || name === "admin_extend_builder_trial") return { data: {}, error: null };
      if (name === "admin_record_account_action") return { data: calls.length, error: null };
      throw new Error(`unexpected RPC ${name}`);
    }
  };
  const serviceClient = {
    async rpc(name, args) {
      calls.push({ type: "service-rpc", name, args });
      if (name === "klabs_issue_invitation_permit") return options.permitError
        ? { data: null, error: new Error("permit unavailable") }
        : { data: "91d500de-89e5-40ea-8810-222222222222", error: null };
      throw new Error(`unexpected service RPC ${name}`);
    },
    auth: {
      async resend(args) {
        calls.push({ type: "auth", name: "resend", args });
        return options.resendError ? { data: null, error: options.resendError } : { data: {}, error: null };
      },
      admin: {
        async getUserById(id) {
          calls.push({ type: "auth", name: "getUserById", id });
          return { data: { user: id === targetId ? user : null }, error: null };
        },
        async updateUserById(id, args) {
          calls.push({ type: "auth", name: "updateUserById", id, args });
          if (options.updateError) return { data: { user: null }, error: options.updateError };
          if (args.email !== undefined) user.email = args.email;
          if (args.user_metadata) user.user_metadata = { ...(user.user_metadata || {}), ...args.user_metadata };
          return { data: { user }, error: null };
        },
        async inviteUserByEmail(email, inviteOptions) {
          calls.push({ type: "auth", name: "inviteUserByEmail", email, options: inviteOptions });
          if (options.inviteError) return { data: { user: null }, error: new Error("email provider unavailable") };
          return { data: { user: { id: targetId, email } }, error: null };
        },
        async deleteUser(id) {
          calls.push({ type: "auth", name: "deleteUser", id });
          return { error: null };
        }
      }
    }
  };
  const handler = createOwnerAdminHandler({
    createUserClient: () => userClient,
    serviceClient,
    publicAppUrl: "https://studio.klabs.co.nz/",
    now: () => new Date("2026-11-10T00:00:00Z")
  });
  const send = (body, authorization = "Bearer verified-test-token") => handler(new Request(
    "https://edge.example.test/owner-admin",
    {
      method: "POST",
      headers: { Authorization: authorization, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }
  ));
  return { calls, send };
}

async function responseBody(response) {
  return { status: response.status, body: await response.json() };
}

test("Edge Function rejects anonymous and authenticated non-owner calls before privileged Auth actions", async () => {
  const anonymous = await createHarness();
  assert.equal((await responseBody(await anonymous.send({ action: "delete" }, ""))).status, 401);
  assert.equal(anonymous.calls.length, 0);

  const nonOwner = await createHarness({ isOwner: false });
  assert.equal((await responseBody(await nonOwner.send({ action: "invite", email: "new@example.com", reason: "test" }))).status, 403);
  assert.equal(nonOwner.calls.some((call) => call.type === "auth"), false);
  assert.equal(nonOwner.calls.some((call) => call.name === "inviteUserByEmail"), false);
});

test("invite uses Supabase Auth invite and records an eligible, unstarted account", async () => {
  const h = await createHarness();
  const result = await responseBody(await h.send({
    action: "invite",
    email: " New.Builder@example.com ",
    fullName: "  Aroha   Ngata ",
    countryCode: "nz",
    reason: "Approved invitation"
  }));
  assert.equal(result.status, 200);
  const invite = h.calls.find((call) => call.name === "inviteUserByEmail");
  assert.equal(invite.email, "new.builder@example.com");
  assert.equal(invite.options.redirectTo, "https://studio.klabs.co.nz/");
  const permit = h.calls.find((call) => call.name === "klabs_issue_invitation_permit");
  assert.deepEqual(permit.args, { p_email: invite.email });
  assert.equal(invite.options.data.full_name, "Aroha Ngata");
  assert.equal(invite.options.data.invitation_first_name, "Aroha");
  assert.equal(invite.options.data.country_code, "NZ");
  assert.equal(invite.options.data.klabs_invitation_permit, "91d500de-89e5-40ea-8810-222222222222");
  assert.ok(h.calls.indexOf(permit) < h.calls.indexOf(invite));
  const audit = h.calls.find((call) => call.name === "admin_record_account_action");
  assert.equal(audit.args.p_action, "invite_builder");
  assert.equal(audit.args.p_reason, "Approved invitation");
  assert.equal(audit.args.p_new_state.trial_state, "trial_eligible");
  assert.equal(h.calls.some((call) => call.name === "start_account_trial"), false);
});

test("invite does not report completion when trial eligibility cannot be confirmed", async () => {
  const h = await createHarness({ inviteAccessState: "expired" });
  const result = await responseBody(await h.send({
    action: "invite",
    email: "new@example.com",
    reason: "Approved invitation"
  }));
  assert.equal(result.status, 502);
  assert.match(result.body.error, /eligibility could not be confirmed/);
  const audit = h.calls.find((call) => call.name === "admin_record_account_action");
  assert.equal(audit.args.p_new_state.trial_state, "expired");
  assert.equal(audit.args.p_new_state.status, "invitation_sent");
});

test("invite reports Supabase Auth delivery failures without recording a successful invite", async () => {
  const h = await createHarness({ inviteError: true });
  const result = await responseBody(await h.send({
    action: "invite",
    email: "new@example.com",
    reason: "Approved invitation"
  }));
  assert.equal(result.status, 502);
  assert.match(result.body.error, /could not be sent/);
  assert.equal(h.calls.some((call) => call.name === "admin_record_account_action"), false);
});

test("block denies data before applying the Auth sign-in ban", async () => {
  const h = await createHarness();
  const result = await responseBody(await h.send({
    action: "block",
    targetUserId: targetId,
    reason: "Security review"
  }));
  assert.equal(result.status, 200);
  const blockIndex = h.calls.findIndex((call) => call.name === "admin_set_builder_block");
  const banIndex = h.calls.findIndex((call) => call.name === "updateUserById");
  assert.ok(blockIndex >= 0 && banIndex > blockIndex);
  assert.equal(h.calls[banIndex].args.ban_duration, "876000h");
});

test("unblock restores the prior Auth ban and leaves entitlement untouched", async () => {
  const previousBan = "2026-11-10T00:30:00Z";
  const h = await createHarness({
    block: { previous_auth_banned_until: previousBan }
  });
  const result = await responseBody(await h.send({
    action: "unblock",
    targetUserId: targetId,
    reason: "Review completed"
  }));
  assert.equal(result.status, 200);
  const unban = h.calls.find((call) => call.name === "updateUserById");
  assert.equal(unban.args.ban_duration, "1800s");
  assert.ok(h.calls.some((call) => call.name === "admin_clear_builder_block"));
  assert.equal(h.calls.some((call) => call.args?.p_action === "start_account_trial"), false);
});

test("typed-email deletion records intent before Auth cascade; block-and-delete blocks first", async () => {
  const direct = await createHarness();
  const directResult = await responseBody(await direct.send({
    action: "delete",
    targetUserId: targetId,
    typedEmail: "builder@example.com",
    reason: "Account closure",
    blockFirst: false
  }));
  assert.equal(directResult.status, 200);
  assert.equal(direct.calls.some((call) => call.name === "admin_set_builder_block"), false);
  const start = direct.calls.findIndex((call) => call.args?.p_action === "delete_builder_started");
  const remove = direct.calls.findIndex((call) => call.name === "deleteUser");
  const complete = direct.calls.findIndex((call) => call.args?.p_action === "delete_builder_completed");
  assert.ok(start >= 0 && remove > start && complete > remove);

  const blockThenDelete = await createHarness();
  const result = await responseBody(await blockThenDelete.send({
    action: "delete",
    targetUserId: targetId,
    typedEmail: "builder@example.com",
    reason: "Immediate security block",
    blockFirst: true
  }));
  assert.equal(result.status, 200);
  const blockIndex = blockThenDelete.calls.findIndex((call) => call.name === "admin_set_builder_block");
  const banIndex = blockThenDelete.calls.findIndex((call) => call.name === "updateUserById");
  const deleteIndex = blockThenDelete.calls.findIndex((call) => call.name === "deleteUser");
  assert.ok(blockIndex >= 0 && banIndex > blockIndex && deleteIndex > banIndex);
});

test("invalid and duplicate invitations and owner-account actions are rejected", async () => {
  const invalid = await createHarness();
  assert.equal((await responseBody(await invalid.send({
    action: "invite",
    email: "not-an-email",
    reason: "Approved invitation"
  }))).status, 400);
  assert.equal(invalid.calls.some((call) => call.name === "inviteUserByEmail"), false);

  const duplicate = await createHarness({ emailAvailable: false });
  assert.equal((await responseBody(await duplicate.send({
    action: "invite",
    email: "taken@example.com",
    reason: "Approved invitation"
  }))).status, 409);
  assert.equal(duplicate.calls.some((call) => call.name === "inviteUserByEmail"), false);

  const ownerTarget = await createHarness({ targetIsOwner: true });
  assert.equal((await responseBody(await ownerTarget.send({
    action: "delete",
    targetUserId: targetId,
    typedEmail: "builder@example.com",
    reason: "Delete"
  }))).status, 400);
  assert.equal(ownerTarget.calls.some((call) => call.name === "deleteUser"), false);
});

test("invite stops before sending when an invitation permit cannot be issued", async () => {
  const h = await createHarness({ permitError: true });
  const result = await responseBody(await h.send({ action: "invite", email: "builder@example.test", reason: "Approved invitation" }));
  assert.equal(result.status, 503);
  assert.equal(h.calls.some((call) => call.name === "inviteUserByEmail"), false);
});


test("owner can invite with only an email and still get an audit entry", async () => {
  const h = await createHarness();
  const result = await responseBody(await h.send({ action: "invite", email: "builder@example.test" }));
  assert.equal(result.status, 200);
  const invite = h.calls.find(call => call.name === "inviteUserByEmail");
  assert.deepEqual(Object.keys(invite.options.data), ["klabs_invitation_permit"]);
  const audit = h.calls.find(call => call.name === "admin_record_account_action");
  assert.equal(audit.args.p_reason, "Owner invitation (no reason provided).");
});

test("invalid optional invitation data cannot issue a permit or send mail", async () => {
  for (const optional of [{ countryCode: "invalid" }, { fullName: "x".repeat(121) }, { reason: "x".repeat(501) }]) {
    const h = await createHarness();
    const result = await responseBody(await h.send({ action: "invite", email: "builder@example.test", ...optional }));
    assert.equal(result.status, 400);
    assert.equal(h.calls.some(call => ["klabs_issue_invitation_permit", "inviteUserByEmail"].includes(call.name)), false);
  }
});


test("routine block, unblock and trial expiry send system reasons to the existing audit RPCs", async () => {
  const cases = [
    ["block", "admin_set_builder_block", "Owner blocked builder access."],
    ["unblock", "admin_clear_builder_block", "Owner unblocked builder access."],
    ["extend_trial", "admin_extend_builder_trial", "Owner extended the active trial expiry."]
  ];
  for (const [action, rpc, reason] of cases) {
    const h = await createHarness(action === "unblock" ? { block: {} } : {});
    const result = await responseBody(await h.send({ action, targetUserId: targetId, expiresAt: "2026-12-31T00:00:00Z", reason: " " }));
    assert.equal(result.status, 200, action);
    assert.equal(h.calls.find(call => call.name === rpc).args.p_reason, reason);
  }
});

test("blank deletion reason is rejected before any account mutation", async () => {
  const h = await createHarness();
  const result = await responseBody(await h.send({ action: "delete", targetUserId: targetId, typedEmail: "builder@example.com", reason: " " }));
  assert.equal(result.status, 400);
  assert.match(result.body.error, /reason/i);
  assert.equal(h.calls.some(call => ["deleteUser", "updateUserById", "admin_record_account_action"].includes(call.name)), false);
});

// Edit Profile and Resend Verification.
const unverifiedInvite = () => ({
  id: targetId, email: "bevon@exmaple.com", banned_until: null, email_confirmed_at: null,
  invited_at: "2026-12-15T21:40:36Z", user_metadata: { full_name: "beon Jacobs", invitation_first_name: "beon" }
});
const verifiedBuilder = () => ({
  id: targetId, email: "builder@example.com", banned_until: null, email_confirmed_at: "2026-12-01T00:00:00Z",
  invited_at: null, user_metadata: { full_name: "Aroha Ngata", country_code: "NZ" }
});
const ACCESS_RPCS = /^admin_(set_complimentary|revoke|extend|set_builder_block|clear_builder_block)|start_account_trial|klabs_issue_invitation_permit/;
const changedAccess = (calls) => calls.filter((call) => ACCESS_RPCS.test(call.name));

test("Edit Profile is refused for non-owners before any Auth lookup or change", async () => {
  const h = await createHarness({ isOwner: false, user: verifiedBuilder() });
  const result = await responseBody(await h.send({
    action: "update_profile", targetUserId: targetId, fullName: "X Y", countryCode: "NZ",
    expected: { email: "builder@example.com", fullName: "Aroha Ngata", countryCode: "NZ" }
  }));
  assert.equal(result.status, 403);
  assert.equal(h.calls.some((call) => call.type === "auth"), false);
});

test("name and country corrections change only Auth profile metadata and are audited", async () => {
  const h = await createHarness({ user: verifiedBuilder() });
  const result = await responseBody(await h.send({
    action: "update_profile", targetUserId: targetId, fullName: "  Aroha  Ngata-Smith ", countryCode: "au",
    expected: { email: "builder@example.com", fullName: "Aroha Ngata", countryCode: "NZ" }, reason: "Spelling"
  }));
  assert.equal(result.status, 200, JSON.stringify(result.body));
  const update = h.calls.find((call) => call.name === "updateUserById");
  assert.deepEqual(update.args, { user_metadata: { full_name: "Aroha Ngata-Smith", country_code: "AU" } });
  assert.equal(h.calls.some((call) => ["resend", "inviteUserByEmail"].includes(call.name)), false);
  assert.deepEqual(changedAccess(h.calls), []);
  const audit = h.calls.find((call) => call.name === "admin_record_account_action");
  assert.equal(audit.args.p_action, "update_profile");
  assert.deepEqual(audit.args.p_previous_state, { full_name: "Aroha Ngata", country_code: "NZ" });
  assert.deepEqual(audit.args.p_new_state, { full_name: "Aroha Ngata-Smith", country_code: "AU" });
  assert.equal(audit.args.p_reason, "Spelling");
  assert.match(result.body.message, /Profile saved/);
});

test("a verified email address is never replaced by the owner", async () => {
  const h = await createHarness({ user: verifiedBuilder() });
  const result = await responseBody(await h.send({
    action: "update_profile", targetUserId: targetId, fullName: "Aroha Ngata", countryCode: "NZ",
    email: "other@example.com", expected: { email: "builder@example.com", fullName: "Aroha Ngata", countryCode: "NZ" }
  }));
  assert.equal(result.status, 409);
  assert.match(result.body.error, /verified/);
  assert.equal(h.calls.some((call) => call.name === "updateUserById"), false);
  assert.equal(h.calls.some((call) => call.name === "admin_record_account_action"), false);
});

test("an unverified invited address is corrected, stays unverified and receives a fresh invitation", async () => {
  const h = await createHarness({ user: unverifiedInvite() });
  const result = await responseBody(await h.send({
    action: "update_profile", targetUserId: targetId, fullName: "Bevon Jacobs", countryCode: "nz",
    email: " Bevon@Example.com ", expected: { email: "bevon@exmaple.com", fullName: "beon Jacobs", countryCode: "" },
    reason: "Typing errors at invitation"
  }));
  assert.equal(result.status, 200, JSON.stringify(result.body));
  const available = h.calls.find((call) => call.name === "admin_email_available");
  assert.deepEqual(available.args, { p_email: "bevon@example.com", p_exclude_user_id: targetId });
  const update = h.calls.find((call) => call.name === "updateUserById");
  assert.equal(update.args.email, "bevon@example.com");
  assert.equal("email_confirm" in update.args, false);
  assert.deepEqual(update.args.user_metadata, { full_name: "Bevon Jacobs", country_code: "NZ", invitation_first_name: "Bevon" });
  const invite = h.calls.find((call) => call.name === "inviteUserByEmail");
  assert.equal(invite.email, "bevon@example.com");
  assert.equal(invite.options.redirectTo, "https://studio.klabs.co.nz/");
  assert.ok(h.calls.indexOf(update) < h.calls.indexOf(invite));
  assert.deepEqual(changedAccess(h.calls), []);
  const audit = h.calls.find((call) => call.name === "admin_record_account_action");
  assert.equal(audit.args.p_previous_state.email, "bevon@exmaple.com");
  assert.equal(audit.args.p_new_state.email, "bevon@example.com");
  assert.equal(audit.args.p_new_state.email_verified, false);
  assert.equal(audit.args.p_new_state.verification, "invitation_sent");
  assert.match(result.body.message, /stays unverified/);
});

test("an unverified self-registered address gets the signup confirmation again, not an invitation", async () => {
  const user = { ...unverifiedInvite(), invited_at: null };
  const h = await createHarness({ user });
  const result = await responseBody(await h.send({
    action: "update_profile", targetUserId: targetId, fullName: "beon Jacobs", countryCode: "",
    email: "bevon@example.com", expected: { email: "bevon@exmaple.com", fullName: "beon Jacobs", countryCode: "" }
  }));
  assert.equal(result.status, 200, JSON.stringify(result.body));
  const resend = h.calls.find((call) => call.name === "resend");
  assert.deepEqual(resend.args, { type: "signup", email: "bevon@example.com", options: { emailRedirectTo: "https://studio.klabs.co.nz/" } });
  assert.equal(h.calls.some((call) => call.name === "inviteUserByEmail"), false);
  assert.equal(h.calls.find((call) => call.name === "updateUserById").args.user_metadata, undefined);
});

test("Edit Profile refuses stale details, unchanged details, taken or invalid addresses, blocked and owner accounts", async () => {
  const expected = { email: "bevon@exmaple.com", fullName: "beon Jacobs", countryCode: "" };
  const cases = [
    [{}, { expected: { ...expected, fullName: "Someone Else" }, fullName: "Bevon Jacobs" }, 409, /changed after it was opened/],
    [{}, { expected, fullName: "beon Jacobs" }, 400, /No changes/],
    [{ emailAvailable: false }, { expected, fullName: "beon Jacobs", email: "taken@example.com" }, 409, /already uses/],
    [{}, { expected, fullName: "beon Jacobs", email: "not-an-email" }, 400, /valid email/],
    [{}, { expected, fullName: "B" }, 400, /2 to 120/],
    [{}, { expected, fullName: "beon Jacobs", countryCode: "ZZ" }, 400, /valid country/],
    [{ block: { user_id: targetId } }, { expected, fullName: "beon Jacobs", email: "new@example.com" }, 409, /blocked/],
    [{ targetIsOwner: true }, { expected, fullName: "Bevon Jacobs" }, 400, /owner account cannot be changed/]
  ];
  for (const [options, request, status, message] of cases) {
    const h = await createHarness({ ...options, user: unverifiedInvite() });
    const result = await responseBody(await h.send({ action: "update_profile", targetUserId: targetId, countryCode: "", ...request }));
    assert.equal(result.status, status, JSON.stringify([request, result.body]));
    assert.match(result.body.error, message);
    assert.equal(h.calls.some((call) => call.name === "updateUserById"), false);
    assert.equal(h.calls.some((call) => call.name === "admin_record_account_action"), false);
  }
});

test("a failed verification email after an email correction is reported and audited as not sent", async () => {
  const h = await createHarness({ user: { ...unverifiedInvite(), invited_at: null }, resendError: { status: 429, message: "rate limited" } });
  const result = await responseBody(await h.send({
    action: "update_profile", targetUserId: targetId, fullName: "beon Jacobs", countryCode: "",
    email: "bevon@example.com", expected: { email: "bevon@exmaple.com", fullName: "beon Jacobs", countryCode: "" }
  }));
  assert.equal(result.status, 200);
  assert.match(result.body.message, /NOT sent/);
  assert.match(result.body.message, /Resend Verification/);
  assert.equal(h.calls.find((call) => call.name === "admin_record_account_action").args.p_new_state.verification, "not_sent");
});

test("Resend Verification is owner-only, refuses verified or blocked accounts and never changes access", async () => {
  const nonOwner = await createHarness({ isOwner: false, user: unverifiedInvite() });
  assert.equal((await responseBody(await nonOwner.send({ action: "resend_verification", targetUserId: targetId }))).status, 403);
  assert.equal(nonOwner.calls.some((call) => call.type === "auth"), false);

  const verified = await createHarness({ user: verifiedBuilder() });
  assert.equal((await responseBody(await verified.send({ action: "resend_verification", targetUserId: targetId }))).status, 409);
  assert.equal(verified.calls.some((call) => ["resend", "inviteUserByEmail"].includes(call.name)), false);

  const blocked = await createHarness({ user: unverifiedInvite(), block: { user_id: targetId } });
  assert.equal((await responseBody(await blocked.send({ action: "resend_verification", targetUserId: targetId }))).status, 409);
  assert.equal(blocked.calls.some((call) => call.name === "inviteUserByEmail"), false);

  const h = await createHarness({ user: unverifiedInvite() });
  const result = await responseBody(await h.send({ action: "resend_verification", targetUserId: targetId, reason: "" }));
  assert.equal(result.status, 200, JSON.stringify(result.body));
  assert.equal(h.calls.find((call) => call.name === "inviteUserByEmail").email, "bevon@exmaple.com");
  assert.equal(h.calls.some((call) => call.name === "updateUserById"), false);
  assert.deepEqual(changedAccess(h.calls), []);
  const audit = h.calls.find((call) => call.name === "admin_record_account_action");
  assert.equal(audit.args.p_action, "resend_verification");
  assert.equal(audit.args.p_new_state.verification, "invitation_sent");
  assert.equal(audit.args.p_reason, "Owner resent the verification email.");
});
