(function () {
  const PAGE_SIZE = 50;
  const state = {
    owner: false,
    userId: "",
    builders: [],
    selected: null,
    offset: 0,
    loading: false,
    listRequest: 0,
    listFilters: null,
    hasMore: false
  };

  const byId = (id) => document.getElementById(id);
  const accessCard = byId("settingsAdminEntry");
  const adminScreen = byId("adminAccessScreen");
  const builderScreen = byId("adminBuilderScreen");
  const actionDialog = byId("adminActionDialog");
  let pendingAction = null;
  let expiryRequest = 0;
  let ownerActionBusy = false;
  const inviteDisclosure = byId("adminInviteDisclosure");
  const inviteCountry = byId("adminInviteCountry");
  const inviteCountryList = byId("adminInviteCountryList");
  const inviteCountryPicker = inviteCountry && inviteCountryList
    ? window.KLABS_PROFILE?.attachPicker(inviteCountry, inviteCountryList, "")
    : null;
  const profileDialog = byId("adminProfileDialog");
  const profileCountry = byId("adminProfileCountry");
  const profileCountryList = byId("adminProfileCountryList");
  const profileCountryPicker = profileCountry && profileCountryList
    ? window.KLABS_PROFILE?.attachPicker(profileCountry, profileCountryList, "")
    : null;
  let pendingProfile = null;

  function clearInviteCountry() {
    inviteCountryPicker?.set("");
    inviteCountryPicker?.close();
  }

  function setText(id, value) {
    const element = byId(id);
    if (element) element.textContent = value || "";
  }

  function setStatus(id, value) {
    setText(id, value);
    if (id === "adminActionFeedback" && value && actionDialog?.open) {
      byId(id)?.scrollIntoView?.({ block: "nearest" });
    }
  }

  function supabase() {
    const client = window.KLABS_SUPABASE_CLIENT;
    if (!client) throw new Error("The account service is unavailable.");
    return client;
  }

  function formatDate(value, withTime) {
    if (!value) return "Not set";
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "Unavailable";
    return new Intl.DateTimeFormat(undefined, withTime
      ? { dateStyle: "medium", timeStyle: "short" }
      : { dateStyle: "medium" }).format(date);
  }

  function endOfSelectedDay(value) {
    if (!value) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day, 23, 59, 59, 999);
    if (!Number.isFinite(date.getTime())) throw new Error("Choose a valid expiry date.");
    return date.toISOString();
  }

  function statusLabel(status) {
    return ({
      trial_eligible: "No access",
      trial: "Active trial",
      expired: "Expired",
      owner: "Owner",
      grandfathered: "Grandfathered",
      complimentary: "Complimentary",
      paid: "Paid access",
      blocked: "Blocked"
    })[status] || "Unknown";
  }

  function hideAdmin() {
    if (actionDialog?.open) actionDialog.close();
    if (profileDialog?.open) profileDialog.close();
    pendingAction = null;
    pendingProfile = null;
    state.owner = false;
    state.listRequest++;
    state.loading = false;
    state.userId = "";
    state.builders = [];
    state.selected = null;
    state.offset = 0;
    state.hasMore = false;
    if (accessCard) accessCard.hidden = true;
    if (adminScreen) adminScreen.hidden = true;
    if (builderScreen) builderScreen.hidden = true;
    byId("adminBuilderList")?.replaceChildren();
    byId("adminBuilderDetail")?.setAttribute("hidden", "");
    setText("adminBuilderEmail", "");
    setText("adminBuilderStatus", "");
    byId("adminBuilderDates")?.replaceChildren();
    byId("adminAuditList")?.replaceChildren();
    byId("adminNotificationList")?.replaceChildren();
    [
      "adminBuilderSearch", "adminInviteName", "adminInviteEmail", "adminInviteReason"
    ].forEach((id) => {
      if (byId(id)) byId(id).value = "";
    });
    clearInviteCountry();
    if (inviteDisclosure) inviteDisclosure.open = false;
    if (byId("adminStatusPicker")) byId("adminStatusPicker").open = false;
    ["adminAccessError", "adminBuilderListStatus", "adminAuditStatus", "adminChangeStatus", "adminInviteStatus", "adminNotificationStatus"].forEach((id) => setStatus(id, ""));
    if (["adminAccessScreen", "adminBuilderScreen"].includes(document.querySelector(".screen.active")?.id)) {
      window.KLABS_NAV?.goScreen("settingsScreen");
    }
  }

  async function onAuthStateChanged(session) {
    const nextUserId = session?.user?.id || "";
    hideAdmin();
    if (!nextUserId) return;
    state.userId = nextUserId;
    try {
      const { data, error } = await supabase().rpc("klabs_is_owner");
      if (error) throw error;
      if (state.userId !== nextUserId) return;
      state.owner = data === true;
      window.KLABS_UI?.refreshBusinessLogoControls?.();
      if (accessCard) accessCard.hidden = !state.owner;
      if (adminScreen) adminScreen.hidden = !state.owner;
    } catch (error) {
      if (state.userId !== nextUserId) return;
      console.error("[K-Labs Studio] Owner access check failed:", error);
      hideAdmin();
    }
  }

  function accessExpiry(builder) {
    if (builder.access_state === "expired" && builder.access_expires_at) return builder.access_expires_at;
    return builder.access_source === "trial" || builder.access_state === "trial"
      ? builder.trial_expires_at
      : builder.access_expires_at;
  }

  function builderSummary(builder) {
    const status = statusLabel(builder.blocked ? "blocked" : builder.access_state);
    const expiry = accessExpiry(builder);
    if (builder.entitlement_missing && builder.access_state !== "owner") return `${status} · Missing entitlement · Review`;
    if (expiry) return `${status} · ${builder.access_state === "expired" ? "Ended" : "Ends"} ${formatDate(expiry, true)}`;
    if (["owner", "complimentary", "grandfathered", "paid"].includes(builder.access_state)) return `${status} · No expiry`;
    return status;
  }

  function renderBuilders(appendFrom) {
    const list = byId("adminBuilderList");
    if (!list) return;
    if (appendFrom === 0) list.replaceChildren();
    for (const builder of state.builders.slice(appendFrom)) {
      const wrapper = document.createElement("div");
      wrapper.setAttribute("role", "listitem");
      wrapper.className = "saved-build-card";
      const item = document.createElement("button");
      item.type = "button";
      item.className = "admin-builder-row saved-build-card__open saved-build-card__head";
      item.dataset.builderId = builder.builder_user_id;

      const name = builder.full_name?.trim();
      const emailAddress = builder.email || "Email unavailable";
      const title = document.createElement("strong");
      title.textContent = name || emailAddress;
      item.append(title);
      if (name) {
        const email = document.createElement("span");
        email.className = "saved-build-card__title";
        email.textContent = emailAddress;
        item.append(email);
      }
      const country = document.createElement("span");
      country.className = "saved-build-card__title";
      country.textContent = countryLabel(builder.country_code) || "Country not provided";
      const summary = document.createElement("span");
      summary.className = "saved-build-card__title";
      summary.textContent = builderSummary(builder);
      const created = document.createElement("small");
      created.className = "saved-build-card__title";
      const emailState = builder.email_confirmed ? "" : " · Email unverified";
      created.textContent = `Registered ${formatDate(builder.account_created_at, false)}${emailState}`;
      item.append(country, summary, created);
      item.addEventListener("click", () => openBuilder(builder));
      wrapper.append(item);
      list.append(wrapper);
    }
    const more = byId("adminLoadMoreBtn");
    if (more) more.hidden = !state.hasMore;
    setStatus("adminBuilderListStatus", `${state.builders.length} builder${state.builders.length === 1 ? "" : "s"} loaded.`);
  }

  async function loadBuilders(reset, retainWindow = false) {
    if (!state.owner || (!reset && (state.loading || !state.hasMore))) return;
    const request = ++state.listRequest;
    const requestUserId = state.userId;
    const targetCount = retainWindow ? Math.max(PAGE_SIZE, state.builders.length) : PAGE_SIZE;
    if (reset && !retainWindow) {
      state.offset = 0;
      state.builders = [];
      state.hasMore = false;
      state.listFilters = {
        p_search: byId("adminBuilderSearch")?.value.trim() || "",
        p_status: byId("adminBuilderStatusFilter")?.value || "all"
      };
    }
    state.loading = true;
    setStatus("adminAccessError", "");
    setStatus("adminBuilderListStatus", "Loading registered builders...");
    const offset = reset ? 0 : state.offset;
    const results = [];
    const current = () => state.owner && state.userId === requestUserId && request === state.listRequest;
    try {
      let hasMore;
      do {
        const { data, error } = await supabase().rpc("admin_list_builders", {
          ...state.listFilters,
          p_limit: PAGE_SIZE,
          p_offset: offset + results.length
        });
        if (!current()) return;
        if (error) throw error;
        const batch = Array.isArray(data) ? data : [];
        results.push(...batch);
        hasMore = batch.length === PAGE_SIZE;
      } while (hasMore && results.length < targetCount);
      state.builders = reset ? results : state.builders.concat(results);
      state.offset = offset + results.length;
      state.hasMore = hasMore;
      renderBuilders(offset);
      return true;
    } catch (error) {
      if (!current()) return;
      if (reset && !retainWindow) renderBuilders(0);
      if (retainWindow) setStatus("adminBuilderListStatus", "");
      setStatus("adminAccessError", error?.message || "Could not load registered builders.");
      console.error("[K-Labs Studio] Builder access list failed:", error);
    } finally {
      if (request === state.listRequest) state.loading = false;
    }
  }

  function appendDefinition(list, term, detail) {
    const row = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = term;
    dd.textContent = detail;
    row.append(dt, dd);
    list.append(row);
  }

  function countryLabel(code) {
    if (!code) return "";
    return window.KLABS_PROFILE?.countryName(code) || String(code).toUpperCase();
  }

  function renderBuilderDetail(builder) {
    state.selected = builder;
    byId("adminBuilderDetail").hidden = false;
    setText("adminBuilderEmail", builder.email || "Email unavailable");
    const badge = byId("adminBuilderStatus");
    badge.textContent = statusLabel(builder.blocked ? "blocked" : builder.access_state);
    badge.dataset.status = builder.blocked ? "blocked" : builder.access_state || "unknown";

    const dates = byId("adminBuilderDates");
    dates.replaceChildren();
    appendDefinition(dates, "Full name", builder.full_name || "Not provided");
    appendDefinition(dates, "Country", countryLabel(builder.country_code) || "Not provided");
    appendDefinition(dates, "Registered", formatDate(builder.account_created_at, true));
    appendDefinition(dates, "Effective access", builder.blocked ? "Blocked" : builder.can_write ? "Studio access" : "No Studio access");
    appendDefinition(dates, "Email verification", builder.email_confirmed ? "Verified" : "Pending verification");
    const source = ({
      owner: "Owner", complimentary: "Manual complimentary grant", grandfathered: "Grandfathered",
      stripe: "Stripe subscription", trial: "Legacy trial", none: "None"
    })[builder.access_source] || "Unknown";
    appendDefinition(dates, "Access source", source);
    const expiry = accessExpiry(builder);
    if (expiry) appendDefinition(dates, "Access end date", formatDate(expiry, true));
    else if (["owner", "complimentary", "grandfathered", "paid"].includes(builder.access_state)) {
      appendDefinition(dates, "Access end date", "No expiry");
    }
    if (builder.stripe_paid_through) appendDefinition(dates, "Stripe paid through", formatDate(builder.stripe_paid_through, true));
    if (builder.entitlement_missing && builder.access_state !== "owner") appendDefinition(dates, "Review", "Entitlement record missing");

    const protectedOwner = builder.builder_user_id === state.userId || builder.access_state === "owner";
    const canManage = builder.can_manage_complimentary === true && !protectedOwner;
    const grant = byId("adminGrantComplimentaryBtn");
    grant.hidden = !canManage;
    grant.textContent = builder.access_state === "complimentary" ? "Change Expiry" : "Grant Access";
    byId("adminExtendTrialBtn").hidden = builder.access_state !== "trial" || protectedOwner || !!builder.blocked;
    byId("adminRevokeComplimentaryBtn").hidden = !canManage || builder.access_state !== "complimentary";
    byId("adminBlockBtn").hidden = protectedOwner || builder.blocked;
    byId("adminUnblockBtn").hidden = protectedOwner || !builder.blocked;
    byId("adminDeleteBtn").hidden = protectedOwner;
    byId("adminEditProfileBtn").hidden = protectedOwner;
    byId("adminResendVerificationBtn").hidden = protectedOwner || builder.email_confirmed === true || !!builder.blocked;
  }

  function clearSelectedBuilder() {
    state.selected = null;
    byId("adminBuilderDetail").hidden = true;
    byId("adminAuditList").replaceChildren();
    setStatus("adminAuditStatus", "");
    byId("adminNotificationList")?.replaceChildren();
    setStatus("adminNotificationStatus", "");
  }

  function auditStateLabels(row) {
    if (row.action === "block_builder") return ["Not blocked", "Blocked"];
    if (row.action === "unblock_builder") return ["Blocked", "Not blocked"];
    if (row.action === "invite_builder") return ["No account", "Invitation sent"];
    if (row.action === "delete_builder_started") return ["Account exists", "Deletion started"];
    if (row.action === "delete_builder_completed") return ["Deletion started", "Deleted"];
    if (row.action === "update_profile" || row.action === "resend_verification") return null;
    const before = row.previous_state?.access_state;
    const after = row.new_state?.access_state;
    return before && after ? [statusLabel(before), statusLabel(after)] : null;
  }

  // Profile corrections and verification resends: show what changed, in the owner's own words.
  function profileChangeLines(row) {
    const before = row.previous_state || {};
    const after = row.new_state || {};
    const shown = (value) => value ? `“${value}”` : "not provided";
    const lines = [];
    if ("full_name" in after) lines.push(`Name: ${shown(before.full_name)} → ${shown(after.full_name)}`);
    if ("country_code" in after) {
      lines.push(`Country: ${shown(countryLabel(before.country_code))} → ${shown(countryLabel(after.country_code))}`);
    }
    if ("email" in after && row.action === "update_profile") lines.push(`Email: ${before.email || "unknown"} → ${after.email} (unverified)`);
    if (row.action === "resend_verification" && after.email) lines.push(`Sent to ${after.email}`);
    if (after.verification) {
      lines.push(({
        invitation_sent: "New invitation sent",
        signup_confirmation_sent: "New verification email sent",
        not_sent: "Verification email NOT sent"
      })[after.verification] || "");
    }
    return lines.filter(Boolean).join(" · ") || null;
  }

  async function loadAudit(builderId) {
    const list = byId("adminAuditList");
    const requestUserId = state.userId;
    list.replaceChildren();
    setStatus("adminAuditStatus", "Loading access history...");
    try {
      const { data, error } = await supabase().rpc("admin_list_access_audit", {
        p_target_user_id: builderId
      });
      if (error) throw error;
      if (!state.owner || state.userId !== requestUserId || state.selected?.builder_user_id !== builderId) return;
      const rows = Array.isArray(data) ? data : [];
      for (const row of rows) {
        const item = document.createElement("li");
        const title = document.createElement("strong");
        title.textContent = `${String(row.action || "").replaceAll("_", " ")} · ${formatDate(row.created_at, true)}`;
        const reason = document.createElement("p");
        reason.textContent = row.reason || "No reason recorded";
        const actor = document.createElement("small");
        actor.textContent = row.admin_email ? `By ${row.admin_email}` : "Administrator account unavailable";
        const states = auditStateLabels(row);
        const profile = profileChangeLines(row);
        if (states || profile) {
          const transition = document.createElement("small");
          transition.textContent = states ? states.join(" → ") : profile;
          item.append(title, transition, reason, actor);
        } else {
          item.append(title, reason, actor);
        }
        list.append(item);
      }
      setStatus("adminAuditStatus", rows.length ? `${rows.length} most recent change${rows.length === 1 ? "" : "s"}.` : "No access changes recorded.");
    } catch (error) {
      if (!state.owner || state.userId !== requestUserId || state.selected?.builder_user_id !== builderId) return;
      setStatus("adminAuditStatus", error?.message || "Could not load access history.");
      console.error("[K-Labs Studio] Access audit history failed:", error);
    }
  }

  // Q45: the builder's access emails, as recorded by the server. "Accepted" is the email service's answer, not a
  // delivery confirmation. Failed or unsent emails can be retried; an accepted email is never sent again.
  const NOTICE_EVENTS = {
    granted: "Access granted",
    extended: "Access extended",
    expiry_changed: "End date changed",
    revoked: "Access ended"
  };
  const NOTICE_STATUS = {
    pending: "Not sent yet",
    sending: "Sending (no result recorded yet)",
    accepted: "Accepted by the email service",
    failed: "Not sent"
  };

  async function loadNotifications(builderId) {
    const list = byId("adminNotificationList");
    if (!list) return;
    const requestUserId = state.userId;
    list.replaceChildren();
    setStatus("adminNotificationStatus", "Loading access emails...");
    try {
      const { data, error } = await supabase().rpc("admin_list_access_notifications", {
        p_target_user_id: builderId
      });
      if (error) throw error;
      if (!state.owner || state.userId !== requestUserId || state.selected?.builder_user_id !== builderId) return;
      const rows = Array.isArray(data) ? data : [];
      for (const row of rows) {
        const item = document.createElement("li");
        item.className = `admin-notice admin-notice--${row.status}`;
        const title = document.createElement("strong");
        title.textContent = `${NOTICE_EVENTS[row.event] || "Access email"} · ${formatDate(row.created_at, true)}`;
        const detail = document.createElement("p");
        detail.textContent = row.status === "accepted"
          ? `${NOTICE_STATUS.accepted} ${formatDate(row.accepted_at, true)}. Delivery is not confirmed.`
          : row.status === "failed"
            ? `${NOTICE_STATUS.failed}: ${row.last_error || "unknown error."}`
            : NOTICE_STATUS[row.status] || "Status unavailable";
        item.append(title, detail);
        // The server sends each email at most once; Retry on one already accepted or still sending is refused.
        if (row.status !== "accepted") {
          const retry = document.createElement("button");
          retry.type = "button";
          retry.className = "ghost-action admin-notice__retry";
          retry.textContent = "RETRY EMAIL";
          retry.dataset.notificationId = row.id;
          retry.addEventListener("click", () => performOwnerAction(retry, {
            action: "retry_access_email",
            notificationId: row.id
          }, "Email retried."));
          item.append(retry);
        }
        list.append(item);
      }
      setStatus("adminNotificationStatus", rows.length ? "" : "No access emails yet.");
    } catch (error) {
      if (!state.owner || state.userId !== requestUserId || state.selected?.builder_user_id !== builderId) return;
      setStatus("adminNotificationStatus", error?.message || "Could not load access emails.");
      console.error("[K-Labs Studio] Access emails failed to load:", error);
    }
  }

  const historyPanels = ["adminAccessHistory", "adminEmailHistory"];

  function setHistoryExpanded(id, expanded) {
    byId(id).hidden = !expanded;
    byId(`${id}Btn`).setAttribute("aria-expanded", String(expanded));
  }

  for (const id of historyPanels) {
    byId(`${id}Btn`)?.addEventListener("click", () => setHistoryExpanded(id, byId(id).hidden));
  }

  function openBuilder(builder) {
    if (!state.owner || !builderScreen) return;
    renderBuilderDetail(builder);
    setStatus("adminInviteStatus", "");
    for (const id of historyPanels) setHistoryExpanded(id, false);
    setStatus("adminChangeStatus", "");
    builderScreen.hidden = false;
    window.KLABS_NAV?.goScreen("adminBuilderScreen", { resetScroll: true });
    byId("adminBuilderEmail")?.focus?.({ preventScroll: true });
    return Promise.all([loadAudit(builder.builder_user_id), loadNotifications(builder.builder_user_id)]);
  }

  function backToBuilders() {
    if (!state.owner) return;
    const id = state.selected?.builder_user_id;
    clearSelectedBuilder();
    const wasOpen = document.querySelector(".screen.active")?.id === "adminBuilderScreen";
    if (wasOpen) window.KLABS_NAV?.goScreen("adminAccessScreen");
    builderScreen.hidden = true;
    if (!wasOpen) return;
    const row = [...byId("adminBuilderList").querySelectorAll(".admin-builder-row")]
      .find((item) => item.dataset.builderId === id);
    (row || byId("adminBuilderSearch"))?.focus?.({ preventScroll: true });
  }

  async function refreshBuilderAfterChange(builder, requestUserId) {
    const current = () => state.owner && state.userId === requestUserId
      && state.selected?.builder_user_id === builder.builder_user_id;
    let fresh;
    // Refresh the selected account before fetching the register’s loaded pages.
    for (let offset = 0; ; offset += PAGE_SIZE) {
      const { data, error } = await supabase().rpc("admin_list_builders", {
        p_search: builder.email || "", p_status: "all", p_limit: PAGE_SIZE, p_offset: offset
      });
      if (!current()) return false;
      if (error) throw new Error("Could not refresh the account status. Reopen the builder to verify it.");
      const rows = Array.isArray(data) ? data : [];
      fresh = rows.find((item) => item.builder_user_id === builder.builder_user_id);
      if (fresh || rows.length < PAGE_SIZE) break;
    }
    if (!fresh) {
      await loadBuilders(true, true);
      if (current()) backToBuilders();
      return false;
    }
    renderBuilderDetail(fresh);
    await Promise.all([loadBuilders(true, true), loadAudit(fresh.builder_user_id), loadNotifications(fresh.builder_user_id)]);
    return current();
  }

  async function edgeErrorMessage(error) {
    const response = error?.context;
    if (response && typeof response.clone === "function") {
      try {
        const body = await response.clone().json();
        if (typeof body?.error === "string" && body.error) return body.error;
      } catch {
        // Use the SDK error below when the response is not JSON.
      }
    }
    return error?.message || "Owner administration request failed.";
  }

  async function performOwnerAction(button, body, successMessage, statusId = "adminChangeStatus") {
    const requestUserId = state.userId;
    const builder = state.selected;
    if (!state.owner || !requestUserId) {
      setStatus(statusId, "Owner authorization is required.");
      return false;
    }
    if (ownerActionBusy) return false;
    if (body.targetUserId && (!builder || builder.builder_user_id !== body.targetUserId)) {
      setStatus(statusId, "Select the builder account again and retry.");
      return false;
    }
    ownerActionBusy = true;
    button.disabled = true;
    setStatus(statusId, "Processing owner action…");
    setStatus("adminAccessError", "");
    try {
      const { data, error } = await supabase().functions.invoke("owner-admin", { body });
      if (error) throw new Error(await edgeErrorMessage(error));
      if (data?.ok !== true) throw new Error(data?.error || data?.message || "The server did not confirm the action.");
      if (!state.owner || state.userId !== requestUserId) return false;
      // Keep the server's delivery outcome and any limitations alongside the confirmed action.
      const detail = data.message?.replace(/^Access saved(?:\.\s*| and recorded in the audit log\.\s*)/i, "") || "";
      const serverWorded = ["retry_access_email", "update_profile", "resend_verification"].includes(body.action);
      let message = serverWorded && data.message
        ? data.message : successMessage === data.message || !detail ? successMessage : `${successMessage} ${detail}`;
      setStatus(statusId, message);
      if (body.action === "invite") {
        await loadBuilders(true, true);
      } else {
        try {
          // A corrected email address is how the refreshed account is found again.
          await refreshBuilderAfterChange(body.action === "update_profile" && body.email
            ? { ...builder, email: body.email } : builder, requestUserId);
        } catch (refreshError) {
          message += ` ${refreshError.message}`;
        }
      }
      if (!state.owner || state.userId !== requestUserId) return false;
      if (body.action === "delete" && !state.selected) setStatus("adminInviteStatus", message);
      setStatus(statusId, message);
      return true;
    } catch (error) {
      if (!state.owner || state.userId !== requestUserId) return false;
      const message = error?.message || "Owner administration request failed.";
      setStatus(statusId, message);
      console.error("[K-Labs Studio] Owner administration action failed:", error);
      if (["block", "unblock", "delete"].includes(body.action)) {
        try {
          await refreshBuilderAfterChange(builder, requestUserId);
        } catch (refreshError) {
          console.error("[K-Labs Studio] Could not refresh builder status:", refreshError);
        }
        if (state.owner && state.userId === requestUserId && !state.selected) {
          setStatus("adminInviteStatus", message);
        }
      }
      return false;
    } finally {
      ownerActionBusy = false;
      button.disabled = false;
    }
  }

  function open() {
    if (!state.owner || !adminScreen) return;
    adminScreen.hidden = false;
    if (builderScreen) builderScreen.hidden = true;
    clearSelectedBuilder();
    window.KLABS_NAV?.goScreen("adminAccessScreen");
    return loadBuilders(true);
  }

  byId("settingsOpenAdminBtn")?.addEventListener("click", open);
  byId("adminBackToBuildersBtn")?.addEventListener("click", backToBuilders);
  byId("adminBackToSettingsBtn")?.addEventListener("click", () => window.KLABS_NAV?.goScreen("settingsScreen"));
  byId("adminBuilderSearchForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    loadBuilders(true);
  });
  byId("adminBuilderStatusFilter")?.addEventListener("change", () => loadBuilders(true));
  byId("adminLoadMoreBtn")?.addEventListener("click", () => loadBuilders(false));
  // Opening the list brings every option above the fixed bottom navigation.
  byId("adminStatusPicker")?.addEventListener("toggle", (event) => {
    const picker = event.currentTarget;
    if (!picker.open) return;
    const options = picker.querySelector(".admin-status-picker__options");
    if (options && typeof options.scrollIntoView === "function") options.scrollIntoView({ block: "nearest" });
  });
  byId("adminStatusPicker")?.querySelectorAll("[data-admin-status]").forEach((option) => {
    option.addEventListener("click", () => {
      const filter = byId("adminBuilderStatusFilter");
      filter.value = option.dataset.adminStatus;
      setText("adminBuilderStatusValue", option.textContent.trim());
      byId("adminStatusPicker").open = false;
      byId("adminStatusPicker").querySelectorAll("[data-admin-status]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === option));
      });
      filter.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  byId("adminInviteForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) {
      setStatus("adminInviteStatus", "Enter a valid email address to send the invitation.");
      return;
    }
    const countryCode = inviteCountryPicker?.value || "";
    if (inviteCountry.value.trim() && !countryCode) {
      setStatus("adminInviteStatus", "Choose a country from the list or leave it blank.");
      inviteCountry.focus();
      return;
    }
    const button = byId("adminInviteBtn");
    return performOwnerAction(button, {
      action: "invite",
      email: byId("adminInviteEmail").value,
      fullName: byId("adminInviteName").value,
      countryCode,
      reason: byId("adminInviteReason").value.trim()
    }, "Invitation sent successfully.", "adminInviteStatus")
      .then((sent) => {
        if (!state.owner) return;
        const message = byId("adminInviteStatus").textContent;
        if (sent) {
          form.reset();
          clearInviteCountry();
          if (inviteDisclosure) inviteDisclosure.open = false;
          if (document.querySelector(".screen.active")?.id === "adminAccessScreen") {
            byId("adminInviteToggle")?.focus?.({ preventScroll: true });
          }
        }
        setStatus("adminInviteStatus", message);
      });
  });

  const billingWarning = "Blocking or deleting a builder does not cancel their Stripe subscription. For a paying customer, resolve the subscription in Stripe first and issue a refund where appropriate.";
  const actions = {
    resend: "Supabase sends a new verification email (or invitation) to the address shown. The earlier link stops working. Access is unchanged until the builder verifies the address.",
    complimentary: "The builder is emailed if their access changes. Their saved records are retained.",
    trial: "Only the trial expiry changes. This does not convert the trial to a subscription.",
    revoke: "Complimentary access ends. The builder is emailed and their saved records are retained.",
    block: "Sign-in and server access to Studio records are blocked. Offline copies cannot be remotely revoked. " + billingWarning,
    unblock: "Only the block is removed. The current entitlement and expiry remain unchanged.",
    delete: "This permanently deletes the account and its linked builds, customers, quotes, components, settings, taxonomy, quote counter and entitlement. An administration audit entry remains. Offline copies may remain. " + billingWarning
  };

  function openAction(button, kind) {
    const builder = state.selected;
    if (!state.owner || !builder || button.hidden || pendingAction) return;
    if ((kind === "complimentary" || kind === "revoke") && !builder.can_manage_complimentary) return;
    pendingAction = { builder, kind, button, expiry: null, busy: false };
    for (const id of ["adminComplimentaryDuration", "adminComplimentaryExpiry", "adminDeleteEmailConfirm", "adminActionReason"]) {
      byId(id).value = "";
    }
    byId("adminActionBlockFirst").checked = false;
    byId("adminActionReason").required = kind === "delete";
    setText("adminActionReasonLabel", kind === "delete" ? "Reason (required)" : "Reason (optional)");
    byId("adminActionDurationField").hidden = kind !== "complimentary";
    byId("adminComplimentaryDateField").hidden = kind !== "trial";
    byId("adminActionEmailField").hidden = kind !== "delete";
    byId("adminActionBlockFirstField").hidden = kind !== "delete";
    const submit = byId("adminActionSubmit");
    const destructive = ["revoke", "block", "delete"].includes(kind);
    submit.classList.toggle("primary-action", !destructive);
    submit.classList.toggle("ghost-action", destructive);
    submit.classList.toggle("component-sheet__danger", destructive);
    submit.disabled = false;
    byId("adminActionCancel").disabled = false;
    setText("adminActionTitle", button.textContent);
    setText("adminActionSubmit", button.textContent);
    setText("adminActionTarget", builder.email);
    setText("adminActionWarning", actions[kind]);
    setStatus("adminActionExpiryPreview", "");
    setStatus("adminActionFeedback", "");
    actionDialog.showModal();
  }

  async function previewActionExpiry() {
    const action = pendingAction;
    if (!action || action.busy) return;
    const request = ++expiryRequest;
    const duration = byId("adminComplimentaryDuration").value;
    const date = byId("adminComplimentaryExpiry").value;
    action.expiry = null;
    const useDate = action.kind === "trial" || duration === "date";
    byId("adminComplimentaryDateField").hidden = !useDate;
    setStatus("adminActionFeedback", "");
    setStatus("adminActionExpiryPreview", "");
    byId("adminActionSubmit").disabled = false;
    if ((!duration && !useDate) || (useDate && !date)) return;
    try {
      let payload = { expiresAt: null, startsAt: null, durationDays: null };
      if (useDate) {
        payload.expiresAt = endOfSelectedDay(date);
      } else if (["7", "14", "30"].includes(duration)) {
        byId("adminActionSubmit").disabled = true;
        setStatus("adminActionExpiryPreview", "Calculating expiry…");
        payload.durationDays = Number(duration);
        const { data, error } = await supabase().rpc("admin_preview_complimentary_duration", { p_days: payload.durationDays });
        if (pendingAction !== action || request !== expiryRequest) return;
        if (error) throw error;
        const { starts_at, expires_at } = data?.[0] || {};
        if (!starts_at || !expires_at) throw new Error("Could not verify the expiry. Choose the duration again.");
        payload = { ...payload, startsAt: starts_at, expiresAt: expires_at };
      } else if (duration !== "none") {
        throw new Error("Choose an access duration.");
      }
      action.expiry = { duration, date, payload };
      const expiry = payload.expiresAt;
      setStatus("adminActionExpiryPreview", expiry
        ? `Expires ${formatDate(expiry, true)} local time (${new Date(expiry).toISOString()}).`
        : "No expiry.");
    } catch (error) {
      setStatus("adminActionExpiryPreview", "");
      setStatus("adminActionFeedback", error?.message || "Could not verify the expiry.");
    } finally {
      if (pendingAction === action && request === expiryRequest) byId("adminActionSubmit").disabled = false;
    }
  }

  async function confirmAction(event) {
    event.preventDefault();
    const action = pendingAction;
    const button = byId("adminActionSubmit");
    if (!action || action.busy || button.disabled || !state.owner) return;
    const { builder, kind } = action;
    const requestUserId = state.userId;
    if (state.selected !== builder) {
      setStatus("adminActionFeedback", "The account changed. Close this dialog and try again.");
      return;
    }
    const reason = byId("adminActionReason").value.trim();
    if ((kind === "delete" && !reason) || reason.length > 500) {
      setStatus("adminActionFeedback", reason ? "Keep the reason to 500 characters or fewer." : "Enter a reason for permanently deleting the account.");
      return;
    }
    const body = { targetUserId: builder.builder_user_id, reason };
    let successMessage;
    if (kind === "complimentary" || kind === "trial") {
      if (!action.expiry || action.expiry.duration !== byId("adminComplimentaryDuration").value ||
          action.expiry.date !== byId("adminComplimentaryExpiry").value) {
        setStatus("adminActionFeedback", "Choose an expiry date or duration to continue.");
        return;
      }
      Object.assign(body, action.expiry.payload, { action: "set_complimentary", expectedRevision: builder.entitlement_revision });
      if (kind === "trial") body.action = "extend_trial";
      successMessage = kind === "trial" || builder.access_state === "complimentary"
        ? "Access expiry updated successfully." : "Complimentary access granted successfully.";
    } else if (kind === "resend") {
      Object.assign(body, { action: "resend_verification" });
      successMessage = "Verification email resent.";
    } else if (kind === "revoke") {
      Object.assign(body, { action: "revoke_access", expectedRevision: builder.entitlement_revision });
      successMessage = "Complimentary access revoked successfully.";
    } else {
      body.action = kind;
      successMessage = kind === "block" ? "Builder blocked successfully." : "Builder unblocked successfully.";
      if (kind === "delete") {
        body.typedEmail = byId("adminDeleteEmailConfirm").value.trim();
        if (!body.typedEmail || body.typedEmail.toLowerCase() !== String(builder.email || "").toLowerCase()) {
          setStatus("adminActionFeedback", "Type the builder’s exact current email address to confirm deletion.");
          return;
        }
        body.blockFirst = byId("adminActionBlockFirst").checked;
        successMessage = "Builder deleted successfully.";
      }
    }
    action.busy = true;
    button.disabled = true;
    byId("adminActionCancel").disabled = true;
    setStatus("adminActionFeedback", "Saving…");
    let saved;
    try {
      saved = await performOwnerAction(button, body, successMessage, "adminActionFeedback");
    } finally {
      if (pendingAction === action) {
        action.busy = false;
        button.disabled = false;
        byId("adminActionCancel").disabled = false;
        if (saved && state.owner && state.userId === requestUserId) {
          setStatus("adminChangeStatus", byId("adminActionFeedback").textContent);
          if (actionDialog.open) actionDialog.close();
        }
      }
    }
  }

  for (const [id, kind] of [
    ["adminGrantComplimentaryBtn", "complimentary"], ["adminExtendTrialBtn", "trial"],
    ["adminRevokeComplimentaryBtn", "revoke"], ["adminBlockBtn", "block"],
    ["adminUnblockBtn", "unblock"], ["adminDeleteBtn", "delete"],
    ["adminResendVerificationBtn", "resend"]
  ]) {
    byId(id)?.addEventListener("click", (event) => openAction(event.currentTarget, kind));
  }
  for (const id of ["adminComplimentaryDuration", "adminComplimentaryExpiry"]) {
    byId(id)?.addEventListener("change", previewActionExpiry);
  }
  byId("adminActionForm")?.addEventListener("submit", confirmAction);
  byId("adminActionCancel")?.addEventListener("click", () => { if (!pendingAction?.busy) actionDialog.close(); });
  actionDialog?.addEventListener("cancel", (event) => { if (pendingAction?.busy) event.preventDefault(); });
  actionDialog?.addEventListener("close", () => {
    const opener = pendingAction?.button;
    pendingAction = null;
    if (!builderScreen.hidden) (opener?.hidden ? byId("adminBuilderEmail") : opener)?.focus?.({ preventScroll: true });
  });

  // Edit Profile: owner correction of Full Name, Country and an unverified email address. The server enforces every
  // rule again (owner only, owner account protected, verified addresses refused, change-in-the-meantime refused).
  function openProfile() {
    const builder = state.selected;
    const button = byId("adminEditProfileBtn");
    if (!state.owner || !builder || button.hidden || pendingAction || pendingProfile) return;
    const verified = builder.email_confirmed === true;
    pendingProfile = {
      builder,
      busy: false,
      expected: { email: builder.email || "", fullName: builder.full_name || "", countryCode: builder.country_code || "" }
    };
    setText("adminProfileTarget", builder.email || "Email unavailable");
    byId("adminProfileName").value = builder.full_name || "";
    profileCountryPicker?.set(builder.country_code || "");
    profileCountryPicker?.close();
    const email = byId("adminProfileEmail");
    email.value = builder.email || "";
    email.readOnly = verified;
    email.setAttribute("aria-describedby", "adminProfileEmailNote");
    setText("adminProfileEmailNote", verified
      ? "This address is verified, so it cannot be changed here."
      : "Unverified address. If you correct it, Supabase sends a new verification email to the new address and the earlier link stops working. The account stays unverified until the builder follows the new link.");
    byId("adminProfileReason").value = "";
    setStatus("adminProfileFeedback", "");
    byId("adminProfileSave").disabled = false;
    byId("adminProfileCancel").disabled = false;
    profileDialog.showModal();
    byId("adminProfileName").focus();
  }

  async function saveProfile(event) {
    event.preventDefault();
    const pending = pendingProfile;
    const save = byId("adminProfileSave");
    if (!pending || pending.busy || save.disabled || !state.owner) return;
    if (state.selected !== pending.builder) {
      setStatus("adminProfileFeedback", "The account changed. Close this dialog and try again.");
      return;
    }
    const fullName = byId("adminProfileName").value.trim().replace(/\s+/g, " ");
    if (fullName && (fullName.length < 2 || !/\p{L}/u.test(fullName))) {
      setStatus("adminProfileFeedback", "Enter a full name of 2 to 120 characters, or leave it blank.");
      byId("adminProfileName").focus();
      return;
    }
    const countryCode = profileCountryPicker?.value || "";
    if (profileCountry.value.trim() && !countryCode) {
      setStatus("adminProfileFeedback", "Choose a country from the list, or leave it blank.");
      profileCountry.focus();
      return;
    }
    const emailInput = byId("adminProfileEmail");
    const email = emailInput.value.trim().toLowerCase();
    const emailChanged = !emailInput.readOnly && email !== String(pending.expected.email).toLowerCase();
    if (emailChanged && !emailInput.checkValidity()) {
      setStatus("adminProfileFeedback", "Enter a valid email address.");
      emailInput.focus();
      return;
    }
    if (fullName === pending.expected.fullName && countryCode === pending.expected.countryCode && !emailChanged) {
      setStatus("adminProfileFeedback", "No changes to save.");
      return;
    }
    const reason = byId("adminProfileReason").value.trim();
    const body = {
      action: "update_profile",
      targetUserId: pending.builder.builder_user_id,
      fullName,
      countryCode,
      expected: pending.expected,
      reason
    };
    if (emailChanged) body.email = email;
    const requestUserId = state.userId;
    pending.busy = true;
    byId("adminProfileCancel").disabled = true;
    let saved;
    try {
      saved = await performOwnerAction(save, body, "Profile saved.", "adminProfileFeedback");
    } finally {
      if (pendingProfile === pending) {
        pending.busy = false;
        byId("adminProfileCancel").disabled = false;
        if (saved && state.owner && state.userId === requestUserId) {
          setStatus("adminChangeStatus", byId("adminProfileFeedback").textContent);
          if (profileDialog.open) profileDialog.close();
        }
      }
    }
  }

  byId("adminEditProfileBtn")?.addEventListener("click", openProfile);
  byId("adminProfileForm")?.addEventListener("submit", saveProfile);
  byId("adminProfileCancel")?.addEventListener("click", () => { if (!pendingProfile?.busy) profileDialog.close(); });
  profileDialog?.addEventListener("cancel", (event) => { if (pendingProfile?.busy) event.preventDefault(); });
  profileDialog?.addEventListener("close", () => {
    pendingProfile = null;
    profileCountryPicker?.close();
    if (!builderScreen.hidden) byId("adminEditProfileBtn")?.focus?.({ preventScroll: true });
  });

  window.KLABS_ADMIN_ACCESS = {
    onAuthStateChanged,
    isOwner: () => state.owner,
    open
  };
})();
