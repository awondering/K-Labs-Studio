import { buildAccessEmail, sendWithResend } from "./access-email.mjs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const COUNTRY_NAMES = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
const LONG_BAN_DURATION = "876000h";
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

function response(status, body) {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function auditReason(value, fallback = "") {
  const reason = typeof value === "string" ? value.trim() : "";
  if (reason.length > 500) throw new Error("Keep the reason to 500 characters or fewer.");
  if (!reason && !fallback) throw new Error("Enter a reason of 1 to 500 characters.");
  return reason || fallback;
}

function requiredUserId(value) {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) throw new Error("A valid builder account is required.");
  return value;
}

// Q45: an expiry chosen by the owner (ISO date-time) or null for no scheduled end date.
function optionalExpiry(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) throw new Error("Choose a valid expiry date.");
  return new Date(value).toISOString();
}

// Profile correction: the same normalisation the Owner Administration Register applies when it reads Auth metadata
// (trimmed, single-spaced, capped at 120; country is an upper-case ISO 3166-1 alpha-2 code or nothing).
function storedProfileName(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 120) : "";
}

function storedCountry(value) {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  return /^[A-Z]{2}$/.test(code) ? code : "";
}

function correctedProfileName(value) {
  const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  if (name && (name.length < 2 || name.length > 120 || !/\p{L}/u.test(name))) {
    throw new Error("Enter a full name of 2 to 120 characters, or leave it blank.");
  }
  return name;
}

function correctedCountry(value) {
  const code = typeof value === "string" ? value.trim().toUpperCase() : "";
  if (code && (!/^[A-Z]{2}$/.test(code) || code === "ZZ" || !COUNTRY_NAMES.of(code))) {
    throw new Error("Choose a valid country, or leave it blank.");
  }
  return code;
}

function futureBanDuration(value, now) {
  if (!value) return "none";
  const remaining = Date.parse(value) - now().getTime();
  return Number.isFinite(remaining) && remaining > 0
    ? `${Math.ceil(remaining / 1000)}s`
    : "none";
}

export function createOwnerAdminHandler({
  createUserClient,
  serviceClient,
  publicAppUrl,
  // Q45: access emails. Without a key, sender and Reply-To, a change is still saved and its email is recorded as not sent.
  resendApiKey = "",
  accessEmailFrom = "",
  accessEmailReplyTo = "",
  fetchImpl = (...args) => fetch(...args),
  now = () => new Date()
}) {
  return async function handleOwnerAdmin(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== "POST") return response(405, { error: "Method not allowed." });

    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return response(401, { error: "Sign in with the authorized owner account." });
    }

    let userClient;
    try {
      userClient = createUserClient(authorization);
      const { data: userData, error: userError } = await userClient.auth.getUser();
      if (userError || !userData?.user?.id) {
        return response(401, { error: "The sign-in session could not be verified." });
      }
      const { data: isOwner, error: ownerError } = await userClient.rpc("klabs_is_owner");
      if (ownerError || isOwner !== true) {
        return response(403, { error: "Owner administration permission required." });
      }
    } catch (error) {
      console.error("[owner-admin] Request authorization failed:", error);
      return response(503, { error: "Owner authorization could not be verified." });
    }

    const rpc = async (name, args) => {
      const { data, error } = await userClient.rpc(name, args);
      if (error) throw new Error(error.message || `The ${name} request failed.`);
      return data;
    };
    const targetUser = async (id) => {
      const { data, error } = await serviceClient.auth.admin.getUserById(id);
      if (error || !data?.user) throw new Error("Builder account was not found.");
      const protectedAccount = await rpc("admin_target_is_owner", {
        p_target_user_id: id
      });
      if (protectedAccount === true) {
        throw new Error("The owner account cannot be changed through Owner Administration.");
      }
      return data.user;
    };
    const record = (userId, action, previous, next, reason) => rpc("admin_record_account_action", {
      p_target_user_id: userId,
      p_action: action,
      p_previous_state: previous,
      p_new_state: next,
      p_reason: reason
    });

    // Q45: send one recorded access notification, after its access change has committed. Never reverses the change.
    // The recipient is the builder's own account address, read here on the server; nothing in the request chooses it.
    const deliverNotification = async (notificationId) => {
      const { data: claimed, error: claimError } = await serviceClient.rpc("klabs_claim_access_notification", {
        p_notification_id: notificationId
      });
      if (claimError) {
        console.error("[owner-admin] Access email could not be claimed:", claimError);
        return { id: notificationId, status: "failed", error: "The email could not be prepared." };
      }
      if (!claimed) return { id: notificationId, status: "unchanged" };
      const finish = async (outcome) => {
        const { error } = await serviceClient.rpc("klabs_finish_access_notification", {
          p_notification_id: notificationId,
          p_accepted: outcome.accepted,
          p_provider_message_id: outcome.messageId || null,
          p_error: outcome.error || null
        });
        if (error) console.error("[owner-admin] Access email outcome could not be recorded:", error);
        return outcome.accepted
          ? { id: notificationId, status: "accepted", event: claimed.event }
          : { id: notificationId, status: "failed", event: claimed.event, error: outcome.error };
      };
      let email;
      try {
        const { data, error } = await serviceClient.auth.admin.getUserById(claimed.target_user_id);
        email = !error && data?.user?.email;
      } catch (error) {
        console.error("[owner-admin] Access email recipient lookup failed:", error);
      }
      if (!email || !EMAIL_PATTERN.test(email)) return finish({ accepted: false, error: "The builder's email address could not be found." });
      let message;
      try {
        message = buildAccessEmail({
          event: claimed.event,
          email,
          accessExpiresAt: claimed.access_expires_at,
          previousExpiresAt: claimed.previous_expires_at
        });
      } catch (error) {
        console.error("[owner-admin] Access email could not be built:", error);
        return finish({ accepted: false, error: "The email could not be prepared." });
      }
      const outcome = await sendWithResend({
        fetchImpl,
        apiKey: resendApiKey,
        from: accessEmailFrom,
        replyTo: accessEmailReplyTo,
        to: email,
        ...message,
        idempotencyKey: `klabs-access-notification-${notificationId}`
      });
      if (!outcome.accepted) console.error("[owner-admin] Access email not accepted:", outcome.error);
      return finish(outcome);
    };
    // After a committed change, an unexpected error while emailing must never be reported as a failed change.
    const deliverAfterChange = async (notificationId) => {
      try {
        return await deliverNotification(notificationId);
      } catch (error) {
        console.error("[owner-admin] Access email failed unexpectedly:", error);
        return { id: notificationId, status: "failed", error: "The email step stopped unexpectedly. Check Access emails before retrying." };
      }
    };
    const accessSavedMessage = (notice, noEmail) => {
      if (!notice) return `Access saved and recorded in the audit log. No email sent: ${noEmail}`;
      if (notice.status === "unchanged") return "Access saved. Its email is already being sent; check Access emails.";
      if (notice.status === "accepted") {
        return "Access saved. The email to the builder was accepted by the email service (this does not confirm delivery).";
      }
      return `Access saved. The email to the builder was NOT sent: ${notice.error || "unknown error."} Use Retry email under Access emails.`;
    };

    // Profile editing: send a fresh Supabase verification email to an account whose address has never been verified.
    // An unaccepted owner invitation is re-sent as an invitation; a self-registered account gets the signup
    // confirmation again. Either way Supabase issues a new token, so an earlier link stops working, and the account
    // only becomes verified when the builder follows the new link. Nothing here confirms an address.
    const sendVerification = async (user) => {
      if (user.email_confirmed_at) return { sent: false, error: "This email address is already verified." };
      const email = normalizeEmail(user.email);
      if (!EMAIL_PATTERN.test(email)) return { sent: false, error: "The account has no valid email address." };
      if (!publicAppUrl || !/^https:\/\//i.test(publicAppUrl)) {
        return { sent: false, error: "Verification delivery is not configured. Set PUBLIC_APP_URL to the HTTPS Studio address." };
      }
      const method = user.invited_at ? "invitation" : "signup_confirmation";
      try {
        const { error } = method === "invitation"
          ? await serviceClient.auth.admin.inviteUserByEmail(email, { redirectTo: publicAppUrl })
          : await serviceClient.auth.resend({ type: "signup", email, options: { emailRedirectTo: publicAppUrl } });
        if (error) {
          console.error("[owner-admin] Verification email was not accepted:", error);
          return {
            sent: false, method,
            error: error.status === 429
              ? "Supabase is limiting verification emails for this address. Wait a minute and try again."
              : "Supabase did not accept the verification email."
          };
        }
      } catch (error) {
        console.error("[owner-admin] Verification email failed:", error);
        return { sent: false, method, error: "The verification email could not be sent." };
      }
      return { sent: true, method, email };
    };
    const verificationLabel = (method) => method === "invitation" ? "invitation" : "verification email";

    let body;
    try {
      body = await request.json();
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return response(400, { error: "A valid action request is required." });
      }

      switch (body.action) {
        case "invite": {
          const email = normalizeEmail(body.email);
          const fullName = typeof body.fullName === "string" ? body.fullName.trim().replace(/\s+/g, " ") : "";
          const country = typeof body.countryCode === "string" ? body.countryCode.trim().toUpperCase() : "";
          const reason = typeof body.reason === "string" ? body.reason.trim() : "";
          if (fullName.length > 120 || (fullName && !/\p{L}/u.test(fullName))) {
            return response(400, { error: "Enter a name of up to 120 characters or leave it blank." });
          }
          if (country && (!/^[A-Z]{2}$/.test(country) || country === "ZZ" || !COUNTRY_NAMES.of(country))) {
            return response(400, { error: "Choose a valid country or leave it blank." });
          }
          if (reason.length > 500) return response(400, { error: "Enter an invitation reason of up to 500 characters." });
          if (!EMAIL_PATTERN.test(email) || email.length > 254) {
            return response(400, { error: "Enter a valid email address." });
          }
          if (!publicAppUrl || !/^https:\/\//i.test(publicAppUrl)) {
            return response(503, { error: "Invitation delivery is not configured. Set PUBLIC_APP_URL to the HTTPS Studio address." });
          }
          const available = await rpc("admin_email_available", {
            p_email: email,
            p_exclude_user_id: null
          });
          if (available !== true) return response(409, { error: "An account already uses this email address." });
          const { data: permit, error: permitError } = await serviceClient.rpc("klabs_issue_invitation_permit", { p_email: email });
          if (permitError || !permit) return response(503, { error: "Could not prepare the invitation. Try again shortly." });
          const { data, error } = await serviceClient.auth.admin.inviteUserByEmail(email, {
            redirectTo: publicAppUrl,
            data: {
              klabs_invitation_permit: permit,
              ...(fullName ? { full_name: fullName, invitation_first_name: fullName.split(" ")[0] } : {}),
              ...(country ? { country_code: country } : {})
            }
          });
          if (error || !data?.user?.id) {
            console.error("[owner-admin] Invitation could not be sent.");
            return response(502, { error: "The invitation could not be sent. Check the Supabase Auth email configuration and try again." });
          }
          let inviteState = {
            email,
            status: "invitation_sent",
            trial_state: "unverified"
          };
          let eligible = false;
          try {
            const builders = await rpc("admin_list_builders", {
              p_search: email,
              p_status: "all",
              p_limit: 10,
              p_offset: 0
            });
            const invitedBuilder = Array.isArray(builders)
              ? builders.find((builder) => builder.builder_user_id === data.user.id)
              : null;
            eligible = invitedBuilder?.access_state === "trial_eligible"
              && invitedBuilder.trial_started_at == null;
            if (invitedBuilder) {
              inviteState = {
                email,
                status: "invitation_sent",
                trial_state: invitedBuilder.access_state,
                trial_started_at: invitedBuilder.trial_started_at || null
              };
            }
          } catch (error) {
            console.error("[owner-admin] Invitation sent but eligibility could not be verified:", error);
          }
          try {
            await record(data.user.id, "invite_builder", {}, inviteState, reason || "Owner invitation (no reason provided).");
          } catch (error) {
            console.error("[owner-admin] Invitation sent but audit recording failed:", error);
            return response(502, { error: "The invitation was sent, but its audit record could not be saved. Review the audit before retrying." });
          }
          if (!eligible) {
            return response(502, { error: "The invitation was sent and audited, but trial eligibility could not be confirmed. Verify the account entitlement before reporting the invitation complete." });
          }
          return response(200, { ok: true, message: "Invitation sent. Trial access remains inactive until the builder explicitly starts it." });
        }

        case "block": {
          const id = requiredUserId(body.targetUserId);
          const reason = auditReason(body.reason, "Owner blocked builder access.");
          const user = await targetUser(id);
          const existingBlock = await rpc("admin_get_builder_block", { p_target_user_id: id });
          let previousBannedUntil = existingBlock?.previous_auth_banned_until || null;
          if (!existingBlock) {
            previousBannedUntil = user.banned_until || null;
            await rpc("admin_set_builder_block", {
              p_target_user_id: id,
              p_reason: reason,
              p_previous_auth_banned_until: previousBannedUntil
            });
          }
          const { error } = await serviceClient.auth.admin.updateUserById(id, {
            ban_duration: LONG_BAN_DURATION
          });
          if (error) {
            console.error("[owner-admin] Database block is active but Auth ban failed:", error);
            return response(502, { error: "Database access is blocked, but the Auth sign-in ban failed. The account remains blocked from Studio data; retry to complete sign-in restriction." });
          }
          return response(200, { ok: true, message: existingBlock ? "Block confirmed and Auth sign-in restriction applied." : "Builder blocked from Studio data and Auth sign-in." });
        }

        case "unblock": {
          const id = requiredUserId(body.targetUserId);
          const reason = auditReason(body.reason, "Owner unblocked builder access.");
          await targetUser(id);
          const block = await rpc("admin_get_builder_block", { p_target_user_id: id });
          if (!block) return response(409, { error: "Builder account is not blocked." });
          const { error: banError } = await serviceClient.auth.admin.updateUserById(id, {
            ban_duration: futureBanDuration(block.previous_auth_banned_until, now)
          });
          if (banError) {
            console.error("[owner-admin] Could not restore the Auth ban state:", banError);
            return response(502, { error: "The prior Auth restriction could not be restored. The database block remains active." });
          }
          await rpc("admin_clear_builder_block", {
            p_target_user_id: id,
            p_reason: reason
          });
          return response(200, { ok: true, message: "Block removed. Existing entitlement and expiry dates were not changed." });
        }

        case "delete": {
          const id = requiredUserId(body.targetUserId);
          const typedEmail = normalizeEmail(body.typedEmail);
          const reason = auditReason(body.reason);
          const user = await targetUser(id);
          if (!typedEmail || typedEmail !== normalizeEmail(user.email)) {
            return response(400, { error: "Type the builder's exact current email address to confirm deletion." });
          }

          const block = body.blockFirst
            ? await rpc("admin_get_builder_block", { p_target_user_id: id })
            : null;
          if (body.blockFirst && !block) {
            await rpc("admin_set_builder_block", {
              p_target_user_id: id,
              p_reason: reason,
              p_previous_auth_banned_until: user.banned_until || null
            });
          }
          if (body.blockFirst) {
            const { error: banError } = await serviceClient.auth.admin.updateUserById(id, {
              ban_duration: LONG_BAN_DURATION
            });
            if (banError) {
              console.error("[owner-admin] Delete stopped because the Auth ban failed:", banError);
              return response(502, { error: "Deletion stopped. Studio data access is blocked, but Auth sign-in could not be restricted." });
            }
          }

          await record(id, "delete_builder_started", {}, { status: "in_progress" }, reason);
          const { error: deleteError } = await serviceClient.auth.admin.deleteUser(id);
          if (deleteError) {
            console.error("[owner-admin] Auth deletion failed; account remains blocked:", deleteError);
            return response(502, { error: "Account deletion failed. The builder remains blocked; retry deletion or unblock the account." });
          }
          try {
            await record(id, "delete_builder_completed", { account_id: id }, {
              status: "deleted",
              business_records: "removed by auth-user foreign-key cascades"
            }, reason);
          } catch (error) {
            console.error("[owner-admin] Account deleted but completion audit failed:", error);
            return response(502, { error: "The account and cascading business records were deleted, but the completion audit could not be saved. Preserve the existing deletion-started audit entry." });
          }
          return response(200, { ok: true, message: "Builder account and its Auth-linked Studio records were permanently deleted." });
        }

        case "extend_trial": {
          const id = requiredUserId(body.targetUserId);
          const reason = auditReason(body.reason, "Owner extended the active trial expiry.");
          const expiresAt = optionalExpiry(body.expiresAt);
          if (!expiresAt) throw new Error("Choose a valid expiry date.");
          await rpc("admin_extend_builder_trial", {
            p_target_user_id: id, p_trial_expires_at: expiresAt, p_reason: reason
          });
          return response(200, { ok: true, message: "Access expiry updated successfully." });
        }

        // Q45: complimentary access changes, then their email.
        case "set_complimentary":
        case "revoke_access": {
          const id = requiredUserId(body.targetUserId);
          const reason = auditReason(body.reason, body.action === "revoke_access"
            ? "Owner revoked complimentary access."
            : "Owner granted or updated complimentary access.");
          // Keep the database timestamp as text so the revision retains PostgreSQL's microseconds.
          const revision = body.expectedRevision;
          if (typeof revision !== "string" || !Number.isFinite(Date.parse(revision))) {
            throw new Error("Refresh the account before changing complimentary access.");
          }
          if (body.action === "set_complimentary" && body.expiresAt !== null &&
              (typeof body.expiresAt !== "string" || !body.expiresAt.trim())) {
            throw new Error("Confirm the expiry date or explicitly choose No expiry.");
          }
          const changed = body.action === "set_complimentary"
            ? await rpc("admin_set_complimentary_access", {
              p_target_user_id: id,
              p_expires_at: optionalExpiry(body.expiresAt),
              p_reason: reason,
              p_expected_revision: revision,
              p_duration_days: body.durationDays ?? null,
              p_starts_at: optionalExpiry(body.startsAt)
            })
            : await rpc("admin_revoke_builder_access", {
              p_target_user_id: id,
              p_reason: reason,
              p_expected_revision: revision
            });
          // The change has committed. From here on, nothing reports it as failed.
          const notice = changed?.notification_id ? await deliverAfterChange(changed.notification_id) : null;
          const noEmail = body.action === "revoke_access"
            ? "only complimentary access changes are emailed."
            : "the builder's complimentary access did not change.";
          return response(200, {
            ok: true,
            accessSaved: true,
            notification: notice,
            message: accessSavedMessage(notice, noEmail)
          });
        }

        case "retry_access_email": {
          const notificationId = body.notificationId;
          if (typeof notificationId !== "string" || !UUID_PATTERN.test(notificationId)) {
            return response(400, { error: "A valid access email is required." });
          }
          const notice = await deliverAfterChange(notificationId);
          if (notice.status === "unchanged") {
            return response(409, { error: "This email was already accepted by the email service or is being sent. It was not sent again." });
          }
          return response(200, {
            ok: notice.status === "accepted",
            notification: notice,
            message: notice.status === "accepted"
              ? "The email was accepted by the email service (this does not confirm delivery)."
              : `The email was NOT sent: ${notice.error || "unknown error."}`
          });
        }

        // Owner correction of Full Name, Country and, only while it is unverified, the email address. Identity only:
        // the account ID, registration date, entitlement, expiry, block, Stripe and every business record are untouched.
        case "update_profile": {
          const id = requiredUserId(body.targetUserId);
          const reason = auditReason(body.reason, "Owner corrected the builder's profile details.");
          const fullName = correctedProfileName(body.fullName);
          const country = correctedCountry(body.countryCode);
          const user = await targetUser(id);
          const meta = user.user_metadata || {};
          const before = {
            email: normalizeEmail(user.email),
            full_name: storedProfileName(meta.full_name),
            country_code: storedCountry(meta.country_code)
          };
          // The dialog sends the values it was opened with; a change made elsewhere in the meantime is never overwritten.
          const expected = body.expected && typeof body.expected === "object" ? body.expected : null;
          if (!expected || normalizeEmail(expected.email) !== before.email
              || storedProfileName(expected.fullName) !== before.full_name
              || storedCountry(expected.countryCode) !== before.country_code) {
            return response(409, { error: "This account changed after it was opened. Close the dialog, reopen the builder and try again." });
          }
          const email = body.email === undefined || body.email === null ? before.email : normalizeEmail(body.email);
          const changes = {
            name: fullName !== before.full_name,
            country: country !== before.country_code,
            email: email !== before.email
          };
          if (!changes.name && !changes.country && !changes.email) {
            return response(400, { error: "No changes to save." });
          }
          if (changes.email) {
            // A verified address is never replaced here: the Admin API would carry its verified status to an address
            // nobody has confirmed. Only an address that has never been verified can be corrected.
            if (user.email_confirmed_at) {
              return response(409, { error: "This email address is verified, so it cannot be changed here. Only an unverified address can be corrected." });
            }
            if (!EMAIL_PATTERN.test(email) || email.length > 254) {
              return response(400, { error: "Enter a valid email address." });
            }
            if (!publicAppUrl || !/^https:\/\//i.test(publicAppUrl)) {
              return response(503, { error: "Verification delivery is not configured. Set PUBLIC_APP_URL to the HTTPS Studio address." });
            }
            if (await rpc("admin_get_builder_block", { p_target_user_id: id })) {
              return response(409, { error: "This builder is blocked. Unblock the account before correcting its email address." });
            }
            const available = await rpc("admin_email_available", { p_email: email, p_exclude_user_id: id });
            if (available !== true) return response(409, { error: "Another account already uses this email address." });
          }
          const update = {};
          if (changes.name || changes.country) {
            update.user_metadata = { full_name: fullName || null, country_code: country || null };
            // An unaccepted invitation greets the builder by first name; keep it in step with the corrected name.
            if (changes.name && user.invited_at && !user.email_confirmed_at) {
              update.user_metadata.invitation_first_name = fullName ? fullName.split(" ")[0] : null;
            }
          }
          if (changes.email) update.email = email;
          const { data: updated, error: updateError } = await serviceClient.auth.admin.updateUserById(id, update);
          if (updateError || !updated?.user) {
            console.error("[owner-admin] Profile correction was not saved:", updateError);
            return response(updateError?.status === 422 ? 409 : 502, {
              error: updateError?.status === 422
                ? "Supabase refused this email address. It may already be in use."
                : "The profile could not be saved. Nothing was changed."
            });
          }
          if (changes.email && updated.user.email_confirmed_at) {
            // Never expected; reported loudly rather than presented as a normal correction.
            console.error("[owner-admin] Email correction unexpectedly left the account verified.");
          }
          const previous = {};
          const next = {};
          if (changes.name) { previous.full_name = before.full_name; next.full_name = fullName; }
          if (changes.country) { previous.country_code = before.country_code; next.country_code = country; }
          if (changes.email) { previous.email = before.email; next.email = email; next.email_verified = false; }
          let verification = null;
          if (changes.email) verification = await sendVerification(updated.user);
          if (verification) {
            next.verification = verification.sent ? `${verification.method}_sent` : "not_sent";
          }
          try {
            await record(id, "update_profile", previous, next, reason);
          } catch (error) {
            console.error("[owner-admin] Profile saved but audit recording failed:", error);
            return response(502, { error: "The profile was saved, but its audit record could not be saved. Review the account before retrying." });
          }
          const saved = "Profile saved and recorded in Access History.";
          if (!verification) return response(200, { ok: true, message: saved });
          return response(200, {
            ok: true,
            verification,
            message: verification.sent
              ? `${saved} A new ${verificationLabel(verification.method)} was sent to ${email}. The account stays unverified until the builder follows it. The earlier link no longer works.`
              : `${saved} The new address was NOT sent a ${verificationLabel(verification.method)}: ${verification.error} Use Resend Verification.`
          });
        }

        case "resend_verification": {
          const id = requiredUserId(body.targetUserId);
          const reason = auditReason(body.reason, "Owner resent the verification email.");
          const user = await targetUser(id);
          if (user.email_confirmed_at) return response(409, { error: "This email address is already verified." });
          const block = await rpc("admin_get_builder_block", { p_target_user_id: id });
          if (block) return response(409, { error: "This builder is blocked. Unblock the account before resending verification." });
          const verification = await sendVerification(user);
          if (!verification.sent) return response(502, { error: verification.error });
          try {
            await record(id, "resend_verification", { email_verified: false }, {
              email: verification.email,
              verification: `${verification.method}_sent`
            }, reason);
          } catch (error) {
            console.error("[owner-admin] Verification resent but audit recording failed:", error);
            return response(502, { error: "The email was sent, but its audit record could not be saved. Review Access History before retrying." });
          }
          return response(200, {
            ok: true,
            verification,
            message: `A new ${verificationLabel(verification.method)} was sent to ${verification.email}. The earlier link no longer works. Access is unchanged until the builder verifies.`
          });
        }

        default:
          return response(400, { error: "Unsupported owner administration action." });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Owner administration action failed.";
      console.error("[owner-admin] Action failed:", error);
      return response(400, { error: message });
    }
  };
}
