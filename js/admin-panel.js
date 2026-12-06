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
  const inviteCountry = byId("adminInviteCountry");
  const inviteCountryList = byId("adminInviteCountryList");
  const inviteCountryPicker = inviteCountry && inviteCountryList
    ? window.KLABS_PROFILE?.attachPicker(inviteCountry, inviteCountryList, "")
    : null;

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
      "adminBuilderSearch", "adminComplimentaryExpiry", "adminComplimentaryReason",
      "adminTrialExpiry", "adminTrialReason", "adminRevokeReason",
      "adminInviteName", "adminInviteEmail", "adminInviteReason", "adminBlockReason", "adminUnblockReason",
      "adminDeleteEmailConfirm", "adminDeleteReason"
    ].forEach((id) => {
      if (byId(id)) byId(id).value = "";
    });
    clearInviteCountry();
    if (byId("adminStatusPicker")) byId("adminStatusPicker").open = false;
    ["adminAccessError", "adminBuilderListStatus", "adminAuditStatus", "adminChangeStatus", "adminNotificationStatus"].forEach((id) => setStatus(id, ""));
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
      const item = document.createElement("button");
      item.type = "button";
      item.className = "admin-builder-row";
      item.dataset.builderId = builder.builder_user_id;

      const email = document.createElement("strong");
      email.className = "admin-builder-row__email";
      email.textContent = builder.email || "Email unavailable";
      // Q58: Full Name and Country, as given at signup or later in Settings.
      const profile = document.createElement("span");
      profile.className = "admin-builder-row__profile";
      profile.textContent = profileLine(builder);
      profile.dataset.missing = String(!builder.full_name || !builder.country_code);
      const summary = document.createElement("span");
      summary.className = "admin-builder-row__summary";
      summary.textContent = builderSummary(builder);
      const created = document.createElement("small");
      const emailState = builder.email_confirmed ? "" : " · Email unverified";
      created.textContent = `Registered ${formatDate(builder.account_created_at, false)}${emailState}`;
      item.append(email, summary, profile, created);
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

  function resetComplimentaryForm() {
    for (const id of ["adminComplimentaryDuration", "adminComplimentaryExpiry", "adminComplimentaryReason", "adminRevokeReason"]) {
      byId(id).value = "";
    }
    byId("adminComplimentaryDateField").hidden = true;
  }

  function countryLabel(code) {
    if (!code) return "";
    return window.KLABS_PROFILE?.countryName(code) || String(code).toUpperCase();
  }

  function profileLine(builder) {
    const parts = [builder.full_name, countryLabel(builder.country_code)].filter(Boolean);
    return parts.length ? parts.join(" · ") : "Name and country not provided";
  }

  function renderBuilderDetail(builder) {
    if (state.selected?.builder_user_id !== builder.builder_user_id ||
        state.selected.entitlement_revision !== builder.entitlement_revision) resetComplimentaryForm();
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
    byId("adminComplimentaryControls").hidden = !canManage;
    byId("adminGrantComplimentaryBtn").textContent = builder.access_state === "complimentary"
      ? "Review expiry change" : "Review complimentary grant";
    byId("adminTrialControls").hidden = builder.access_state !== "trial" || protectedOwner;
    byId("adminRevokeControls").hidden = !canManage || builder.access_state !== "complimentary";
    byId("adminBlockControls").hidden = protectedOwner || builder.blocked;
    byId("adminUnblockControls").hidden = protectedOwner || !builder.blocked;
    byId("adminDeleteControls").hidden = protectedOwner;
    byId("adminDeleteEmailConfirm").value = "";
    setStatus("adminChangeStatus", "");
  }

  function clearSelectedBuilder() {
    state.selected = null;
    byId("adminBuilderDetail").hidden = true;
    byId("adminAuditList").replaceChildren();
    setStatus("adminAuditStatus", "");
    byId("adminNotificationList")?.replaceChildren();
    setStatus("adminNotificationStatus", "");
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
        item.append(title, reason, actor);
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
          }, "", "Email retried."));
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

  function openBuilder(builder) {
    if (!state.owner || !builderScreen) return;
    renderBuilderDetail(builder);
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
    const loaded = await loadBuilders(true, true);
    if (!current()) return false;
    let fresh = loaded && state.builders.find((item) => item.builder_user_id === builder.builder_user_id);
    // A status change may move the builder out of the applied filter or loaded pages.
    if (!fresh) {
      for (let offset = 0; ; offset += PAGE_SIZE) {
        const { data, error } = await supabase().rpc("admin_list_builders", {
          p_search: builder.email || "", p_status: "all", p_limit: PAGE_SIZE, p_offset: offset
        });
        if (!current()) return false;
        if (error) throw new Error("The action may already be saved. Reopen the builder to verify their current status.");
        const rows = Array.isArray(data) ? data : [];
        fresh = rows.find((item) => item.builder_user_id === builder.builder_user_id);
        if (fresh || rows.length < PAGE_SIZE) break;
      }
    }
    if (!fresh) {
      backToBuilders();
      return false;
    }
    renderBuilderDetail(fresh);
    await Promise.all([loadAudit(fresh.builder_user_id), loadNotifications(fresh.builder_user_id)]);
    return current();
  }

  async function performChange(button, rpcName, args, confirmation) {
    const builder = state.selected;
    const requestUserId = state.userId;
    if (!state.owner || !builder) {
      setStatus("adminChangeStatus", "Select a builder account first.");
      return;
    }
    if (!window.confirm(confirmation)) return;
    button.disabled = true;
    setStatus("adminChangeStatus", "Saving access change...");
    setStatus("adminAccessError", "");
    try {
      const { error } = await supabase().rpc(rpcName, args(builder));
      if (error) throw error;
      if (!state.owner || state.userId !== requestUserId) return;
      if (await refreshBuilderAfterChange(builder, requestUserId)) {
        setStatus("adminChangeStatus", "Access updated and recorded in the audit log.");
      }
    } catch (error) {
      if (!state.owner || state.userId !== requestUserId) return;
      setStatus("adminChangeStatus", error?.message || "Could not update access.");
      console.error("[K-Labs Studio] Access change failed:", error);
    } finally {
      button.disabled = false;
    }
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

  async function performOwnerAction(button, body, confirmation, successMessage) {
    const requestUserId = state.userId;
    const builder = state.selected;
    if (!state.owner || !requestUserId) {
      setStatus("adminChangeStatus", "Owner authorization is required.");
      return;
    }
    if (body.targetUserId && (!builder || builder.builder_user_id !== body.targetUserId)) {
      setStatus("adminChangeStatus", "Select the builder account again and retry.");
      return;
    }
    if (confirmation && !window.confirm(confirmation)) return;
    button.disabled = true;
    setStatus("adminChangeStatus", "Processing owner action...");
    setStatus("adminAccessError", "");
    try {
      const { data, error } = await supabase().functions.invoke("owner-admin", { body });
      if (error) throw new Error(await edgeErrorMessage(error));
      if (data?.error) throw new Error(data.error);
      if (!state.owner || state.userId !== requestUserId) return;
      if (body.action === "invite") {
        await loadBuilders(true);
      } else {
        const showingBuilder = await refreshBuilderAfterChange(builder, requestUserId);
        if (!showingBuilder) {
          if (body.action === "delete" && state.owner && state.userId === requestUserId) {
            setStatus("adminBuilderListStatus", data?.message || successMessage);
          }
          return;
        }
      }
      if (state.owner && state.userId === requestUserId) setStatus("adminChangeStatus", data?.message || successMessage);
    } catch (error) {
      if (!state.owner || state.userId !== requestUserId) return;
      const message = error?.message || "Owner administration request failed.";
      setStatus("adminChangeStatus", message);
      console.error("[K-Labs Studio] Owner administration action failed:", error);
      if (body.action === "block" || body.action === "unblock" || body.action === "delete") {
        try {
          await refreshBuilderAfterChange(builder, requestUserId);
        } catch (refreshError) {
          console.error("[K-Labs Studio] Could not refresh builder status:", refreshError);
        }
        if (state.owner && state.userId === requestUserId) {
          setStatus(state.selected?.builder_user_id === builder.builder_user_id ? "adminChangeStatus" : "adminAccessError", message);
        }
      }
    } finally {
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
    if (!form.reportValidity()) return;
    const countryCode = inviteCountryPicker?.value || "";
    if (inviteCountry.value.trim() && !countryCode) {
      setStatus("adminInviteStatus", "Choose a country from the list or leave it blank.");
      inviteCountry.focus();
      return;
    }
    const button = byId("adminInviteBtn");
    setStatus("adminInviteStatus", "");
    return performOwnerAction(button, {
      action: "invite",
      email: byId("adminInviteEmail").value,
      fullName: byId("adminInviteName").value,
      countryCode,
      reason: byId("adminInviteReason").value.trim()
    }, "", "Invitation sent. Trial access remains inactive until the builder explicitly starts it.")
      .then(() => {
        if (!state.owner) return;
        const message = byId("adminChangeStatus").textContent;
        if (/^Invitation sent\./.test(message)) {
          form.reset();
          clearInviteCountry();
        }
        setStatus("adminInviteStatus", message);
      });
  });

  byId("adminComplimentaryDuration")?.addEventListener("change", (event) => {
    byId("adminComplimentaryDateField").hidden = event.currentTarget.value !== "date";
  });

  byId("adminGrantComplimentaryBtn")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const builder = state.selected;
    if (!state.owner || !builder?.can_manage_complimentary || button.disabled) return;
    const duration = byId("adminComplimentaryDuration").value;
    const date = byId("adminComplimentaryExpiry").value;
    const reason = byId("adminComplimentaryReason").value.trim();
    if (!reason) {
      setStatus("adminChangeStatus", "Enter a reason for the access history.");
      return;
    }
    button.disabled = true;
    try {
      let expiresAt = null;
      let startsAt = null;
      let durationDays = null;
      if (["7", "14", "30"].includes(duration)) {
        durationDays = Number(duration);
        setStatus("adminChangeStatus", "Calculating expiry…");
        const { data, error } = await supabase().rpc("admin_preview_complimentary_duration", { p_days: durationDays });
        if (error) throw error;
        ({ starts_at: startsAt, expires_at: expiresAt } = data?.[0] || {});
        if (!startsAt || !expiresAt) throw new Error("Could not verify the expiry. Try again.");
      } else if (duration === "date" && date) {
        expiresAt = endOfSelectedDay(date);
      } else if (duration !== "none") {
        throw new Error(duration === "date" ? "Choose an expiry date." : "Choose an access duration.");
      }
      if (state.selected !== builder) return;
      if (byId("adminComplimentaryDuration").value !== duration ||
          byId("adminComplimentaryExpiry").value !== date ||
          byId("adminComplimentaryReason").value.trim() !== reason) {
        setStatus("adminChangeStatus", "Review the updated access details again.");
        return;
      }
      const expiry = expiresAt
        ? `${formatDate(expiresAt, true)} local time (exact expiry ${new Date(expiresAt).toISOString()})`
        : "No expiry";
      const title = builder.access_state === "complimentary" ? "Change complimentary access" : "Grant complimentary access";
      setStatus("adminChangeStatus", "");
      await performOwnerAction(button, {
        action: "set_complimentary",
        targetUserId: builder.builder_user_id,
        expectedRevision: builder.entitlement_revision,
        expiresAt, durationDays, startsAt, reason
      }, `${title} for ${builder.email}?\n\nExpires: ${expiry}\n\nThe builder is emailed if their access changes.`, "Access saved.");
    } catch (error) {
      if (state.selected === builder) setStatus("adminChangeStatus", error?.message || "Could not verify the expiry.");
    } finally {
      button.disabled = false;
    }
  });

  byId("adminRevokeComplimentaryBtn")?.addEventListener("click", (event) => {
    const builder = state.selected;
    if (!builder?.can_manage_complimentary || builder.access_state !== "complimentary") return;
    const reason = byId("adminRevokeReason").value.trim();
    if (!reason) {
      setStatus("adminChangeStatus", "Enter a reason for the access history.");
      return;
    }
    return performOwnerAction(event.currentTarget, {
      action: "revoke_access",
      targetUserId: builder.builder_user_id,
      expectedRevision: builder.entitlement_revision,
      reason
    }, `Revoke complimentary access for ${builder.email}? Their records are kept, and they are emailed.`, "Access saved.");
  });
  byId("adminExtendTrialBtn")?.addEventListener("click", (event) => {
    let expiresAt;
    try {
      expiresAt = endOfSelectedDay(byId("adminTrialExpiry").value);
    } catch (error) {
      setStatus("adminChangeStatus", error?.message || "Choose a valid expiry date.");
      return;
    }
    const reason = byId("adminTrialReason").value.trim();
    return performChange(event.currentTarget, "admin_extend_builder_trial", (builder) => ({
      p_target_user_id: builder.builder_user_id,
      p_trial_expires_at: expiresAt,
      p_reason: reason
    }), `Extend the active trial for ${state.selected?.email}?`);
  });

  byId("adminBlockBtn")?.addEventListener("click", (event) => {
    const reason = byId("adminBlockReason").value.trim();
    return performOwnerAction(event.currentTarget, {
      action: "block",
      targetUserId: state.selected?.builder_user_id,
      reason
    }, `Block ${state.selected?.email}? Sign-in and server access to saved Studio records will be denied. Offline copies on disconnected devices cannot be remotely revoked.`, "Builder blocked.");
  });

  byId("adminUnblockBtn")?.addEventListener("click", (event) => {
    const reason = byId("adminUnblockReason").value.trim();
    return performOwnerAction(event.currentTarget, {
      action: "unblock",
      targetUserId: state.selected?.builder_user_id,
      reason
    }, `Unblock ${state.selected?.email}? Only the block will be removed; the current entitlement and expiry will remain unchanged.`, "Builder unblocked.");
  });

  [["adminDeleteBtn", false], ["adminBlockDeleteBtn", true]].forEach(([buttonId, blockFirst]) => {
    byId(buttonId)?.addEventListener("click", (event) => {
      const builder = state.selected;
      if (!builder) {
        setStatus("adminChangeStatus", "Select a builder account first.");
        return;
      }
      const typedEmail = byId("adminDeleteEmailConfirm").value.trim();
      if (typedEmail.toLowerCase() !== String(builder.email || "").toLowerCase()) {
        setStatus("adminChangeStatus", "Type the builder's exact current email address to confirm deletion.");
        return;
      }
      const actionLabel = blockFirst ? "Block and permanently delete" : "Permanently delete";
      return performOwnerAction(event.currentTarget, {
        action: "delete",
        targetUserId: builder.builder_user_id,
        typedEmail,
        blockFirst,
        reason: byId("adminDeleteReason").value.trim()
      }, `${actionLabel} ${builder.email}? This is irreversible. Supabase Auth-linked cloud builds, customers, quotes, components, settings, taxonomy, quote counter and entitlement will be deleted. Disconnected devices may retain offline copies.`, "Builder account and linked cloud records deleted.");
    });
  });

  window.KLABS_ADMIN_ACCESS = {
    onAuthStateChanged,
    isOwner: () => state.owner,
    open
  };
})();
