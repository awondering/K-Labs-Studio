// Q17: supabase-js renews an expired sign-in with no time limit of its own. Only that renewal request is bounded
// (10 s, inside Supabase's refresh-token reuse window, so a slow answer is not mistaken for a reused token); every
// other request passes straight through unchanged.
const KLABS_RENEWAL_REQUEST_TIMEOUT_MS = 10000;
function klabsFetch(input, init) {
  const url = typeof input === "string" ? input : input?.url || "";
  if (!/\/auth\/v1\/token\?(?:.*&)?grant_type=refresh_token(?:&|$)/.test(url) || typeof AbortController !== "function") {
    return window.fetch(input, init);
  }
  const controller = new AbortController();
  const outer = init?.signal;
  if (outer) {
    if (outer.aborted) controller.abort();
    else outer.addEventListener("abort", () => controller.abort(), { once: true });
  }
  const timer = window.setTimeout(() => controller.abort(), KLABS_RENEWAL_REQUEST_TIMEOUT_MS);
  return window.fetch(input, { ...(init || {}), signal: controller.signal })
    .finally(() => window.clearTimeout(timer));
}
// Q43: an emailed password-reset or invitation link signs the account in through the address
// (#access_token=...&type=recovery|invite), and a failed one returns #error=...&error_code=.... Before supabase-js reads
// the address, note only the link's TYPE (kept for this tab, so a reload still asks for the password) or its ERROR CODE.
// Tokens are never read, logged or stored here; supabase-js consumes and clears them as before.
const KLABS_PASSWORD_SETUP_KEY = "klabs-password-setup";
const KLABS_AUTH_LINK_ERROR = (function klabsReadAuthLink() {
  if (window.KLABS_DEMO?.active) return "";
  try {
    const hash = new URLSearchParams(String(window.location.hash || "").replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search || "");
    const code = hash.get("error_code") || query.get("error_code") || "";
    if (code || hash.get("error") || query.get("error")) {
      ["error", "error_code", "error_description"].forEach((key) => query.delete(key));
      const search = query.toString();
      window.history.replaceState(window.history.state, "", window.location.pathname + (search ? `?${search}` : ""));
      return code || "invalid_link";
    }
    const type = hash.get("type");
    if (hash.get("access_token") && (type === "recovery" || type === "invite")) {
      window.sessionStorage.setItem(KLABS_PASSWORD_SETUP_KEY, type);
    }
  } catch (error) {
    // Storage or history unavailable: the link still signs in as before.
  }
  return "";
})();

const KLABS_EMAIL_ACTIONS = Object.freeze({
  recovery: { title: "Reset your password", help: "Choose Forgot password to request a new link." },
  invite: { title: "Accept your invitation", help: "Ask the person who invited you for a new invitation." },
  email_change: { title: "Confirm your email change", help: "Contact K-Labs Studio through the Policies page for help with your email change." },
  magiclink: { title: "Sign in to K-Labs Studio", help: "Sign in with your password or choose Forgot password." }
});
let klabsEmailAction = null;
let klabsPasswordSetupUserId = "";
let klabsEmailActionPending = false;
if (!window.KLABS_DEMO?.active) {
  const fragment = new URLSearchParams(String(window.location.hash || "").replace(/^#/, ""));
  if (fragment.has("studio-email")) {
    const type = fragment.get("studio-email");
    const tokenHash = fragment.get("token_hash");
    try {
      window.history.replaceState(window.history.state, "", window.location.pathname + (window.location.search || ""));
      klabsEmailAction = { type, tokenHash };
    } catch {
      klabsEmailAction = { type, tokenHash: null };
    }
  }
}

function klabsShowEmailAction() {
  const action = klabsEmailAction;
  klabsShowAuthScreen();
  if (!Object.hasOwn(KLABS_EMAIL_ACTIONS, action.type) || !/^[a-f0-9]{56}$/i.test(action.tokenHash || "")) {
    klabsFinishEmailAction("This link is invalid.");
    return;
  }
  klabsShowAuthMode("email-action");
  const title = document.getElementById("authEmailActionTitle");
  title.textContent = KLABS_EMAIL_ACTIONS[action.type].title;
  title.focus();
}

function klabsFinishEmailAction(message = "") {
  klabsEmailAction = null;
  klabsShowAuthMode("signin");
  document.getElementById("authMessage").textContent = message;
}

async function klabsContinueEmailAction() {
  if (!klabsEmailAction || klabsEmailActionPending) return;
  const { type, tokenHash } = klabsEmailAction;
  const button = document.getElementById("authContinueEmailAction");
  const message = document.getElementById("authMessage");
  const { help } = KLABS_EMAIL_ACTIONS[type];
  klabsEmailActionPending = true;
  button.disabled = true;
  try {
    const { data, error } = await window.KLABS_SUPABASE_CLIENT.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error?.status === 429 || error?.status >= 500 || error?.name === "AuthRetryableFetchError") {
      message.textContent = "Studio could not verify the link right now. Wait a moment and try again.";
      return;
    }
    if (error || (type !== "email_change" && !data?.session?.user?.id)) {
      klabsFinishEmailAction(`This link is invalid, expired or already used. ${help}`);
      return;
    }
    klabsEmailAction = null;
    if (type === "recovery" || type === "invite") {
      klabsActivePasswordSetup = type;
      klabsPasswordSetupUserId = data.session.user.id;
      try { window.sessionStorage.setItem(KLABS_PASSWORD_SETUP_KEY, `${type}:${klabsPasswordSetupUserId}`); } catch { /* current tab still holds the mode */ }
      klabsShowAuthMode("password", type, data.session.user.email);
      document.getElementById("newPassword").focus();
    } else if (type === "email_change" && !data?.session) {
      klabsFinishEmailAction("This confirmation is complete. Check both inboxes for any remaining step, then sign in.");
    } else {
      await klabsCheckLogin();
    }
  } catch {
    message.textContent = "Studio could not verify the link right now. Check your connection and try again.";
  } finally {
    klabsEmailActionPending = false;
    button.disabled = false;
  }
}

// Q18: a Demo Mode page never creates a Supabase client, so it holds no session and makes no Supabase requests.
window.KLABS_SUPABASE_CLIENT = window.KLABS_DEMO?.active ? null : window.supabase.createClient(
  window.KLABS_SUPABASE.url,
  window.KLABS_SUPABASE.publishableKey,
  { global: { fetch: klabsFetch } }
);
let klabsReadOnlyObserver = null;
let klabsDemoMessageTimer = null;
// Q18: the Studio controls the demonstration director may use in Demo Mode (see the click guard below).
const DEMO_DIRECTOR_CONTROLS = ["#quoteSpecReelSeatRef [data-layout-seat-ref]", "#viewQuoteBtn", "#viewQuoteCloseBtn", "#quoteDeliveryToggle", "#quoteFulfilmentGroup [data-fulfilment-method]", "#confirmBuildBtn",
  "#confirmSheet [data-confirm-action]", "#quoteRecordPaymentBtn", "#quoteBalanceReceivedSave",
  "#toggleCurrentBuildStatusBtn", "#viewInvoicePreviewBtn", "#invoicePreviewSheet [data-invoice-preview-action=\"issue\"]",
  "#invoicePreviewSheet [data-invoice-preview-action=\"close\"]", "#choicePickerSheet [data-pick-step]", "#choicePickerAddToBuild",
  // Q24: the Components Library demonstration's Generate Sizes (its label is otherwise refused as a document control).
  "#studioComponentsGenerateSizesBtn",
  // Q44: the Workshop demonstration's Print Cut Template, which opens Grip Wrap's on-screen template preview (its own
  // Print Template stays hidden and disabled in Demo Mode).
  "#workshopGripPrintTemplateBtn"].join(", ");

function klabsApplyReadOnlyControls() {
  const readOnly = window.KLABS_ACCESS_STATE?.can_write === false;
  const app = document.getElementById("app");
  if (!app) return;
  if (!readOnly) {
    if (klabsReadOnlyObserver) klabsReadOnlyObserver.disconnect();
    klabsReadOnlyObserver = null;
    app.querySelectorAll("[data-klabs-readonly]").forEach((control) => {
      control.removeAttribute("data-klabs-readonly");
      control.disabled = false;
      control.readOnly = false;
    });
    return;
  }
  app.querySelectorAll("input, textarea, select").forEach((control) => {
    if (control.type === "search") return;
    control.setAttribute("data-klabs-readonly", "true");
    if (control.tagName === "INPUT" && ["text", "email", "tel", "url", "number", "date", "time", "datetime-local", "month", "week"].includes(control.type)) {
      control.readOnly = true;
    } else {
      control.disabled = true;
    }
  });
  if (!klabsReadOnlyObserver && typeof MutationObserver === "function") {
    klabsReadOnlyObserver = new MutationObserver(klabsApplyReadOnlyControls);
    klabsReadOnlyObserver.observe(app, { childList: true, subtree: true });
  }
}

// Q17: how long a launch waits for an expired sign-in to be renewed before opening the saved records view-only.
const KLABS_SESSION_RENEWAL_WAIT_MS = 3000;
// supabase-js renews a stored session this close to (or past) its expiry before returning it.
const KLABS_SESSION_RENEWAL_MARGIN_MS = 90 * 1000;

// The signed-in account stored on this device, only when its session needs renewal now. Holds the account id and
// email only - never the tokens, so nothing built from it can be used against the server.
function klabsStoredSessionNeedingRenewal() {
  try {
    const key = window.KLABS_SUPABASE_CLIENT?.auth?.storageKey;
    if (typeof key !== "string" || !key) return null;
    const stored = JSON.parse(window.localStorage.getItem(key) || "null");
    const id = stored?.user?.id;
    if (typeof id !== "string" || !id || typeof stored.refresh_token !== "string" || !stored.refresh_token
      || typeof stored.access_token !== "string" || !Number.isFinite(stored.expires_at)) return null;
    if (stored.expires_at * 1000 - Date.now() >= KLABS_SESSION_RENEWAL_MARGIN_MS) return null;
    return { user: { id, email: typeof stored.user.email === "string" ? stored.user.email : "" } };
  } catch (error) {
    return null;
  }
}

// supabase-js marks "could not reach the server" (failed or aborted fetch, 5xx) as AuthRetryableFetchError. Every
// other renewal failure (revoked or invalid refresh token, 4xx) is a real rejection and is never treated as offline.
function klabsIsRenewalNetworkFailure(error) {
  return error?.name === "AuthRetryableFetchError";
}
window.KLABS_IS_RENEWAL_NETWORK_FAILURE = klabsIsRenewalNetworkFailure;

async function klabsCheckLogin({ confirmSignup = false } = {}) {
  const pending = window.KLABS_PUBLIC_ENTRY?.applyOfflineSession ? klabsStoredSessionNeedingRenewal() : null;
  const request = window.KLABS_SUPABASE_CLIENT.auth.getSession();
  let outcome;
  if (pending) {
    let timer = null;
    outcome = await Promise.race([
      request,
      new Promise((resolve) => { timer = window.setTimeout(() => resolve({ renewalTimedOut: true }), KLABS_SESSION_RENEWAL_WAIT_MS); })
    ]);
    window.clearTimeout(timer);
    if (outcome?.renewalTimedOut || (!outcome?.data?.session && klabsIsRenewalNetworkFailure(outcome?.error))) {
      await window.KLABS_PUBLIC_ENTRY.applyOfflineSession(pending, klabsApplyAuthState, request);
      return;
    }
  } else {
    outcome = await request;
  }
  const { data, error } = outcome;
  if (error) throw error;
  if (confirmSignup && !data?.session?.user?.id) {
    klabsShowAuthScreen();
    klabsShowConfirmation();
    return;
  }
  if (window.KLABS_PUBLIC_ENTRY) {
    await window.KLABS_PUBLIC_ENTRY.applySession(data.session, klabsApplyAuthState);
  } else {
    klabsApplyAuthState(data.session);
  }
}

function klabsApplyAuthState(session) {
  const authScreen = document.getElementById("authScreen");
  const app = document.getElementById("app");
  const accountEmail = document.getElementById("settingsAccountEmail");
  window.KLABS_RECOVERY_ACCOUNT = session?.user?.id && session.user.email
    ? { id: String(session.user.id), email: String(session.user.email) } : null;

  // Account-scoped local settings (e.g. business profile) key off this id.
  const nextAccountId = session?.user?.id || "";
  if (window.KLABS_ACCOUNT_ID !== nextAccountId) {
    window.KLABS_ACCOUNT_ID = nextAccountId;
    window.KLABS_UI?.onAccountChange?.();
  }

  if (session) {
    authScreen.style.display = "none";
    app.style.display = "";
    document.body.classList.remove("klabs-logged-out");
    if (accountEmail) accountEmail.textContent = session.user?.email || "Signed in";
    window.KLABS_PROFILE?.renderSettings(session.user);
    const readOnly = window.KLABS_ACCESS_STATE?.can_write === false;
    document.body.classList.toggle("klabs-read-only", readOnly);
    const notice = document.getElementById("readOnlyAccessNotice");
    if (notice) {
      // Q18: Demo Mode is identified by its own bar instead.
      notice.hidden = !readOnly || !!window.KLABS_ACCESS_STATE?.demo;
      const noticeText = notice.querySelector("span");
      if (noticeText) {
        noticeText.textContent = window.KLABS_ACCESS_STATE?.offline_session
          ? "You are offline and your sign-in could not be renewed. Your saved records are view-only until you reconnect."
          : window.KLABS_ACCESS_STATE?.offline
          ? "You are offline and account access could not be verified. Your saved records are view-only until you reconnect."
          : "Changes cannot be saved right now.";
      }
    }
    klabsApplyReadOnlyControls();
  } else {
    authScreen.style.display = "";
    app.style.display = "none";
    document.body.classList.add("klabs-logged-out");
    document.body.classList.remove("klabs-read-only");
    const notice = document.getElementById("readOnlyAccessNotice");
    if (notice) notice.hidden = true;
    if (accountEmail) accountEmail.textContent = "Signed out";
    window.KLABS_PROFILE?.renderSettings(null);
  }

  // Q17: a view-only launch whose sign-in could not be renewed makes no Supabase calls - no sync, no owner check -
  // until the page reloads with a renewed session.
  if (session && window.KLABS_ACCESS_STATE?.offline_session) {
    document.body.classList.remove("klabs-auth-resolving");
    return;
  }
  const syncOutcome = window.KLABS_SYNC?.onAuthStateChanged?.(session);
  Promise.resolve(window.KLABS_ADMIN_ACCESS?.onAuthStateChanged?.(session)).catch((error) => {
    console.error("[K-Labs Studio] Owner access check failed:", error);
  });
  // Build sync is independent of Component sync above - failures/timing in one must never block the other.
  Promise.resolve(window.KLABS_BUILD_SYNC?.onAuthStateChanged?.(session)).catch((error) => {
    console.error("[K-Labs Studio] Build library sync error:", error);
  });
  Promise.resolve(window.KLABS_SETTINGS_SYNC?.onAuthStateChanged?.(session)).catch((error) => {
    console.error("[K-Labs Studio] Settings sync error:", error);
  });
  // First-run starter seeding must wait until any merge/sync has fully settled, so seeded defaults can
  // never be mistaken for pre-existing local data during a sign-in merge.
  Promise.resolve(syncOutcome)
    .then(() => {
      if (session?.user?.id && window.KLABS_ACCESS_STATE?.can_write !== false) {
        window.KLABS_UI?.migrateComponentHierarchyLabels?.();
      }
    })
    .catch(() => {})
    .finally(() => {
      if (window.KLABS_ACCESS_STATE?.can_write !== false) {
        window.KLABS_UI?.maybeSeedStarterComponents?.();
      }
    });

  document.body.classList.remove("klabs-auth-resolving");
}
window.KLABS_APPLY_AUTH_STATE = klabsApplyAuthState;

let klabsSignInPending = false;

async function klabsSignIn() {
  if (klabsSignInPending) return;
  klabsSignInPending = true;

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const message = document.getElementById("authMessage");
  const button = document.getElementById("authSignIn");

  message.textContent = "Signing in...";
  if (button) {
    button.setAttribute("aria-disabled", "true");
    button.setAttribute("aria-busy", "true");
  }

  try {
    const { error } = await window.KLABS_SUPABASE_CLIENT.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      if (error.code === "email_not_confirmed") {
        klabsShowConfirmation(email);
        document.getElementById("authPassword").value = "";
      } else {
        message.textContent = error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Could not sign in. Check your email and password, or choose Forgot password.";
      }
      return;
    }

    message.textContent = "";
    await klabsCheckLogin();
  } catch (error) {
    message.textContent = "Could not sign in. Check your connection and try again.";
  } finally {
    klabsSignInPending = false;
    if (button) {
      button.removeAttribute("aria-disabled");
      button.removeAttribute("aria-busy");
    }
  }
}
let klabsResetPending = false;
let klabsResetAfter = 0;
const KLABS_EMAIL_RETRY = "Check your inbox and spam. If no email arrives, check the address and try again in a minute.";
async function klabsForgotPassword() {
  if (klabsResetPending) return;
  const email = document.getElementById("authEmail").value.trim();
  const message = document.getElementById("authMessage");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    message.textContent = "Enter a valid email address first.";
    return;
  }
  if (Date.now() < klabsResetAfter) {
    message.textContent = "Wait a minute before requesting another email.";
    return;
  }
  const button = document.getElementById("authForgotPassword");
  klabsResetPending = true;
  klabsResetAfter = Date.now() + 60000;
  button.disabled = true;
  message.textContent = "Requesting a password reset…";
  try {
    const { error } = await window.KLABS_SUPABASE_CLIENT.auth.resetPasswordForEmail(email, klabsAuthRedirectOptions("redirectTo"));
    message.textContent = error?.status === 429 ? "Too many requests. Wait a minute and try again." : KLABS_EMAIL_RETRY;
  } catch {
    message.textContent = "Check your connection and try again in a minute.";
  } finally {
    klabsResetPending = false;
    button.disabled = false;
  }
}

// Emailed links return to this Studio page (the same address for sign-up confirmation and password reset).
function klabsAuthRedirectOptions(name) {
  return /^https?:$/.test(window.location.protocol)
    ? { [name]: window.location.origin + window.location.pathname.replace(/index\.html$/, "") }
    : undefined;
}

let klabsSignUpPending = false;

// Q58: Create Account asks for Full Name and Country (searchable, New Zealand by default). Both are required.
let klabsSignUpCountry = null;
function klabsSignUpCountryPicker() {
  if (!klabsSignUpCountry && window.KLABS_PROFILE) {
    const input = document.getElementById("signUpCountry");
    const list = document.getElementById("signUpCountryList");
    if (input && list) klabsSignUpCountry = window.KLABS_PROFILE.attachPicker(input, list, window.KLABS_PROFILE.DEFAULT_COUNTRY);
  }
  return klabsSignUpCountry;
}

// Password setup is reserved for a recovery or invitation link. Confirmation is for signup only.
function klabsShowAuthMode(mode, setup = "", email = "") {
  const signUp = mode === "signup";
  const password = mode === "password";
  const confirmation = mode === "confirmation";
  const emailAction = mode === "email-action";
  const actionForm = document.getElementById("authEmailActionForm");
  if (actionForm) actionForm.hidden = !emailAction;
  document.getElementById("authForm").hidden = signUp || password || confirmation || emailAction;
  document.getElementById("authShowSignUp").hidden = signUp || password || confirmation || emailAction;
  const showConfirmation = document.getElementById("authShowConfirmation");
  if (showConfirmation) showConfirmation.hidden = signUp || password || confirmation || emailAction;
  const confirmationForm = document.getElementById("authConfirmationForm");
  if (confirmationForm) confirmationForm.hidden = !confirmation;
  document.getElementById("authSignUpForm").hidden = !signUp;
  if (signUp) klabsSignUpCountryPicker();
  const newPasswordForm = document.getElementById("authNewPasswordForm");
  if (newPasswordForm) newPasswordForm.hidden = !password;
  const back = document.getElementById("authBackHome");
  if (back) back.hidden = password || emailAction;
  const lead = document.getElementById("authLead");
  if (lead) {
    if (!lead.dataset.signInText) lead.dataset.signInText = lead.textContent;
    const account = email || "your account";
    lead.hidden = confirmation || emailAction;
    lead.textContent = !password ? lead.dataset.signInText
      : setup === "invite" ? `Welcome to K-Labs Studio. Create a password for ${account} to finish setting up your account.`
      : `Choose a new password for ${account}.`;
  }
  document.getElementById("authMessage").textContent = "";
}

// ---------- Q43: password reset and invitation links ----------
let klabsActivePasswordSetup = "";
function klabsPasswordSetupMode() {
  if (klabsActivePasswordSetup) return klabsActivePasswordSetup;
  try {
    const [mode, userId = ""] = (window.sessionStorage.getItem(KLABS_PASSWORD_SETUP_KEY) || "").split(":");
    klabsPasswordSetupUserId = userId;
    return mode === "recovery" || mode === "invite" ? mode : "";
  } catch (error) {
    return "";
  }
}
function klabsClearPasswordSetup() {
  klabsActivePasswordSetup = "";
  klabsPasswordSetupUserId = "";
  try { window.sessionStorage.removeItem(KLABS_PASSWORD_SETUP_KEY); } catch (error) { /* nothing stored */ }
}
function klabsShowAuthScreen() {
  if (window.KLABS_PUBLIC_ENTRY?.showAuth) {
    window.KLABS_PUBLIC_ENTRY.showAuth("");
  } else {
    document.getElementById("app").style.display = "none";
    document.getElementById("authScreen").style.display = "flex";
  }
  document.body.classList.remove("klabs-auth-resolving");
}
const KLABS_LINK_HELP = "Enter your email and choose Forgot password to get a new link. If you were invited, ask for a new invitation. For signup, choose Confirm email or resend.";
// An expired, already-used or invalid link: the sign-in screen, with a way to request another link.
function klabsShowLinkProblem(code) {
  klabsClearPasswordSetup();
  klabsShowAuthScreen();
  klabsShowAuthMode("signin");
  document.getElementById("authMessage").textContent = (code === "otp_expired"
    ? "This link has expired or has already been used. "
    : "This link is not valid or has already been used. ") + KLABS_LINK_HELP;
  document.getElementById("authEmail").focus();
}
async function klabsOpenPasswordSetup(mode) {
  const { data, error } = await window.KLABS_SUPABASE_CLIENT.auth.getSession();
  const user = data?.session?.user;
  if (error || !user?.id || (klabsPasswordSetupUserId && user.id !== klabsPasswordSetupUserId)) {
    klabsShowLinkProblem("invalid_link");
    return;
  }
  klabsShowAuthScreen();
  klabsShowAuthMode("password", mode, typeof user.email === "string" ? user.email : "");
  document.getElementById("newPassword").focus();
}
// A page opened from an emailed link: ask for the password, report a failed link, or (a failed link while this device
// is still signed in) open Studio as usual.
async function klabsHandleAuthLink(mode) {
  if (mode) {
    await klabsOpenPasswordSetup(mode);
    return;
  }
  const { data } = await window.KLABS_SUPABASE_CLIENT.auth.getSession();
  if (data?.session?.user?.id) klabsRestoreSession();
  else klabsShowLinkProblem(KLABS_AUTH_LINK_ERROR);
}

let klabsSetPasswordPending = false;

async function klabsSetNewPassword() {
  if (klabsSetPasswordPending || !klabsPasswordSetupMode()) return;
  const passwordInput = document.getElementById("newPassword");
  const confirmInput = document.getElementById("newPasswordConfirm");
  const message = document.getElementById("authMessage");
  const button = document.getElementById("authSetPassword");
  const password = passwordInput.value;

  if (password.length < 6) {
    message.textContent = "Password must be at least 6 characters.";
    return;
  }
  if (password !== confirmInput.value) {
    message.textContent = "Passwords do not match.";
    return;
  }

  klabsSetPasswordPending = true;
  message.textContent = "Saving password...";
  button.setAttribute("aria-disabled", "true");
  button.setAttribute("aria-busy", "true");
  try {
    const auth = window.KLABS_SUPABASE_CLIENT.auth;
    if (klabsPasswordSetupUserId) {
      const { data } = await auth.getSession();
      if (data?.session?.user?.id !== klabsPasswordSetupUserId) {
        passwordInput.value = "";
        confirmInput.value = "";
        klabsShowLinkProblem("invalid_link");
        return;
      }
    }
    const { error } = await auth.updateUser({ password });
    if (error) {
      // The link's sign-in has ended (expired, or signed out elsewhere): a new link is needed.
      if (error.name === "AuthSessionMissingError" || error.status === 401 || error.status === 403) {
        passwordInput.value = "";
        confirmInput.value = "";
        klabsShowLinkProblem("otp_expired");
        return;
      }
      message.textContent = error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Could not save the password. Choose a different password or request a new link.";
      return;
    }
    passwordInput.value = "";
    confirmInput.value = "";
    klabsClearPasswordSetup();
    message.textContent = "Password saved. Opening Studio...";
    klabsRestoreSession();
  } catch (error) {
    message.textContent = "Could not save the password. Check your connection and try again.";
  } finally {
    klabsSetPasswordPending = false;
    button.removeAttribute("aria-disabled");
    button.removeAttribute("aria-busy");
  }
}

// Leaves without changing the password: the link's sign-in ends on this device.
async function klabsCancelPasswordSetup() {
  klabsClearPasswordSetup();
  document.getElementById("newPassword").value = "";
  document.getElementById("newPasswordConfirm").value = "";
  try {
    await window.KLABS_SUPABASE_CLIENT.auth.signOut({ scope: "local" });
  } catch (error) {
    console.warn("[K-Labs Studio] Could not end the link sign-in:", error?.name || "error");
  }
  klabsShowAuthScreen();
  klabsShowAuthMode("signin");
  document.getElementById("authMessage").textContent = "Your password was not changed.";
}

async function klabsSignUp() {
  if (klabsSignUpPending) return;

  const email = document.getElementById("signUpEmail").value.trim();
  const password = document.getElementById("signUpPassword").value;
  const confirm = document.getElementById("signUpConfirm").value;
  const message = document.getElementById("authMessage");
  const button = document.getElementById("authSignUp");
  const profile = window.KLABS_PROFILE;
  const fullName = profile ? profile.cleanName(document.getElementById("signUpFullName").value) : "";
  const countryCode = klabsSignUpCountryPicker()?.value || "";

  // Q58: no account is created without a full name and a country from the list.
  const profileProblem = profile ? profile.validate(fullName, countryCode) : "Could not load the sign-up form. Reload and try again.";
  if (profileProblem) {
    message.textContent = profileProblem;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    message.textContent = "Enter a valid email address.";
    return;
  }
  if (password.length < 6) {
    message.textContent = "Password must be at least 6 characters.";
    return;
  }
  if (password !== confirm) {
    message.textContent = "Passwords do not match.";
    return;
  }

  klabsSignUpPending = true;
  message.textContent = "Creating account...";
  button.setAttribute("aria-disabled", "true");
  button.setAttribute("aria-busy", "true");

  try {
    // Q58: stored with the new Auth user as its sign-up data; informational only (never sets price or currency).
    const options = { ...(klabsAuthRedirectOptions("emailRedirectTo") || {}), data: {
      full_name: fullName, country_code: countryCode,
      registration_follow_up_v1: document.getElementById("signUpFollowUpConsent")?.checked === true
    } };
    const { data, error } = await window.KLABS_SUPABASE_CLIENT.auth.signUp({ email, password, options });

    if (error) {
      message.textContent = error.status === 429 ? "Too many requests. Wait a minute and try again." : "Could not create the account. Check your details, or sign in if you already have an account.";
      return;
    }

    document.getElementById("signUpPassword").value = "";
    document.getElementById("signUpConfirm").value = "";
    const followUpConsent = document.getElementById("signUpFollowUpConsent");
    if (followUpConsent) followUpConsent.checked = false;

    if (data?.session) {
      message.textContent = "";
      await klabsCheckLogin();
    } else {
      // Also covers Supabase's obfuscated duplicate (user with empty identities): never reveal whether the email exists.
      klabsShowConfirmation(email);
    }
  } catch (error) {
    message.textContent = "Could not create the account. Check your connection and try again.";
  } finally {
    klabsSignUpPending = false;
    button.removeAttribute("aria-disabled");
    button.removeAttribute("aria-busy");
  }
}

// The email link only opens this screen. Verification requires the emailed code and a form submit.
function klabsShowConfirmation(email = "") {
  klabsShowAuthMode("confirmation");
  document.getElementById("authConfirmationEmail").value = email;
  document.getElementById("authConfirmationCode").value = "";
  document.getElementById("authConfirmationTitle").focus();
}

let klabsConfirmationPending = false;
let klabsResendAfter = 0;

async function klabsConfirmSignup(resend = false) {
  if (klabsConfirmationPending) return;
  const email = document.getElementById("authConfirmationEmail").value.trim();
  const codeInput = document.getElementById("authConfirmationCode");
  const code = codeInput.value.trim();
  const message = document.getElementById("authMessage");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    message.textContent = "Enter the email address you used to sign up.";
    return;
  }
  if (resend && Date.now() < klabsResendAfter) {
    message.textContent = "Please wait a minute before requesting another email.";
    return;
  }
  if (!resend && !/^\d{6,10}$/.test(code)) {
    message.textContent = "Enter the confirmation code from your email.";
    return;
  }

  const button = document.getElementById(resend ? "authResendConfirmation" : "authConfirmEmail");
  klabsConfirmationPending = true;
  button.disabled = true;
  message.textContent = resend ? "Requesting a new email..." : "Confirming your email...";
  try {
    const auth = window.KLABS_SUPABASE_CLIENT.auth;
    if (resend) {
      klabsResendAfter = Date.now() + 60000;
      const { error } = await auth.resend({ type: "signup", email, options: klabsAuthRedirectOptions("emailRedirectTo") });
      codeInput.value = "";
      // Keep the same response for accepted requests and failures that could reveal account state.
      message.textContent = error?.status === 429
        ? "Too many requests. Wait a minute and try again."
        : KLABS_EMAIL_RETRY;
      return;
    }
    const { data, error } = await auth.verifyOtp({ email, token: code, type: "email" });
    if (error || !data?.session) {
      message.textContent = error?.status === 429
        ? "Too many attempts. Wait a minute and try again."
        : "This code is invalid, expired or already used. Try the latest email, resend it, or sign in if you already confirmed.";
      return;
    }
    codeInput.value = "";
    message.textContent = "Email confirmed. Opening Studio...";
    await klabsCheckLogin();
  } catch {
    message.textContent = "Could not complete the request. Check your connection and try again.";
  } finally {
    klabsConfirmationPending = false;
    button.disabled = false;
  }
}

// Restores the saved sign-in (or shows the public home) - the normal launch, unchanged by Q43.
function klabsRestoreSession(options) {
  klabsCheckLogin(options).catch((error) => {
    console.error("[K-Labs Studio] Could not restore the session:", error);
    if (error.name === "StudioTabLockError") {
      document.getElementById("authMessage").textContent = error.message;
    } else if (window.KLABS_PUBLIC_ENTRY && !window.KLABS_UI) {
      window.KLABS_PUBLIC_ENTRY.showHome();
      document.getElementById("authMessage").textContent = "Could not restore your session. Check your connection and try again.";
    } else if (window.KLABS_PUBLIC_ENTRY) {
      document.getElementById("authMessage").textContent = "Could not open Studio. Reload and try again.";
    } else {
      klabsApplyAuthState(null);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.addEventListener("click", (event) => {
    // Q18: Demo Mode is editable for the demonstration director (visitors are stopped by the shield in
    // js/demo-mode.js), so its blocked controls below apply whether or not the page is read-only.
    const demo = !!window.KLABS_ACCESS_STATE?.demo;
    if (!demo && !document.body.classList.contains("klabs-read-only")) return;
    const control = event.target.closest(demo
      ? "button:not([data-demo-player] *), [role='button']:not([data-demo-player] *), input[type='submit']"
      : "#app button, #app [role='button'], #app input[type='submit']");
    if (!control || control.matches("[data-nav], [data-collapsible-trigger], [data-builds-status-filter]")) return;
    const label = `${control.textContent || ""} ${control.getAttribute("aria-label") || ""} ${control.id || ""}`;
    // Q17: with an unrenewed sign-in no customer document can be produced either (invoices, statements, PDFs).
    const offlineSession = document.body.classList.contains("klabs-offline-session");
    // Q18: Demo Mode blocks the same documents, plus account, sign-out, sync, recovery and administration controls,
    // for every click - visitor or director.
    // The tax row (#quoteTotalBlock) moved into the actions surface in the pricing redesign; it stays as usable as before.
    // Q33: the Delivery row only opens and closes the delivery choice (display only), so it is never blocked.
    const blockedOffline = (offlineSession || demo) && (
      (control.closest(".workshop-build-actions-surface") && !control.closest("#quoteTotalBlock, #quoteDeliveryToggle"))
      || control.closest("[data-current-build-action], [data-more-document], #currentBuildActionsMenu")
      || /\b(invoice|statement|documents?|pdf|share|download|issue|payment|deposit|generate|template)\b/i.test(label));
    const blockedDemo = demo && (
      control.closest("#settingsAccountCard, #settingsRecoveryCard, #settingsAdminEntry, #adminAccessScreen, #buildSyncNotice, #retryFinancialBtn")
      || control.matches(".layout-control-card__button, .component-quantity__step, [data-spiral-angle-action]")
      || /\b(log ?out|sign ?out|sync|admin|upload|logo|increase|decrease|e-?mail|print|export|send)\b/i.test(label));
    // Q18 2A/2B: the demonstration director (never a person: the visitor's own taps are not trusted to reach Studio at
    // all - js/demo-mode.js) may use the journey's controls: View Quote and its Close, the fulfilment choice, Confirm
    // Build, the payment form, Mark Complete, the invoice preview's Issue and Close, and Studio's own confirmation.
    // Printing, email drafts, statements, More documents, the retry of a payment and every other build action stay blocked.
    // A person's tap on one of them is refused here too, as a second layer behind the shield.
    const demoJourneyControl = demo && !event.isTrusted && control.matches(DEMO_DIRECTOR_CONTROLS);
    const demoVisitorOnJourney = demo && event.isTrusted && control.matches(DEMO_DIRECTOR_CONTROLS);
    if (demo) {
      if (demoJourneyControl || (!demoVisitorOnJourney && !blockedOffline && !blockedDemo)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const bar = document.getElementById("demoModeMessage");
      if (bar) {
        const resting = "Fictional records stay in the demo.";
        bar.textContent = "Editing, saving and customer documents are not available in the demonstration.";
        window.clearTimeout(klabsDemoMessageTimer);
        klabsDemoMessageTimer = window.setTimeout(() => { bar.textContent = resting; }, 4000);
      }
      return;
    }
    if (!blockedOffline && !/\b(add|new|save|delete|remove|duplicate|edit|update|confirm|complete|mark|record|send|email|print|export|import|rename|copy|reset|clear|create|quote|price)\b/i.test(label)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const notice = document.getElementById("readOnlyAccessNotice");
    if (notice) notice.querySelector("span").textContent = offlineSession
      ? "You are offline and your sign-in could not be renewed. You can view your saved records, but cannot edit, save, or create customer documents until you reconnect."
      : "This account is read-only. You can view your records, but cannot edit, save, or create customer documents.";
  }, true);
  // Q18: step (+/-) controls act on press-and-hold (pointerdown), before any click; in Demo Mode they never start.
  document.addEventListener("pointerdown", (event) => {
    if (!window.KLABS_ACCESS_STATE?.demo) return;
    if (!event.target.closest?.("#app .layout-control-card__button, #app .component-quantity__step, #app [data-spiral-angle-action]")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  document.addEventListener("submit", (event) => {
    if (!document.body.classList.contains("klabs-read-only") || !event.target.closest("#app")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
  document.getElementById("authShowSignUp")
    ?.addEventListener("click", () => klabsShowAuthMode("signup"));
  document.getElementById("authShowSignIn")
    ?.addEventListener("click", () => klabsShowAuthMode("signin"));
  document.getElementById("authSignUpForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      klabsSignUp();
    });

  // Enter in either field and the Sign In button both submit this form natively.
  document.getElementById("authForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      klabsSignIn();
    });

  document.getElementById("authShowConfirmation")
    ?.addEventListener("click", () => klabsShowConfirmation(document.getElementById("authEmail").value.trim()));
  document.getElementById("authConfirmationSignIn")
    ?.addEventListener("click", () => {
      document.getElementById("authConfirmationCode").value = "";
      klabsShowAuthMode("signin");
    });
  document.getElementById("authResendConfirmation")
    ?.addEventListener("click", () => klabsConfirmSignup(true));
  document.getElementById("authConfirmationForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      klabsConfirmSignup();
    });
  document.getElementById("authEmailActionForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    klabsContinueEmailAction();
  });
  document.getElementById("authCancelEmailAction")?.addEventListener("click", () => {
    if (!klabsEmailActionPending) klabsFinishEmailAction();
  });
  document.getElementById("authForgotPassword")
    ?.addEventListener("click", klabsForgotPassword);
  document.getElementById("authNewPasswordForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      klabsSetNewPassword();
    });
  document.getElementById("authCancelPassword")
    ?.addEventListener("click", klabsCancelPasswordSetup);

  document.getElementById("settingsSignOut")
    ?.addEventListener("click", klabsSignOut);

  // Q18: a Demo Mode page opens the demonstration instead of restoring a sign-in.
  if (window.KLABS_DEMO?.active) {
    window.KLABS_PUBLIC_ENTRY?.startDemo(klabsApplyAuthState);
    return;
  }
  const passwordSetup = klabsPasswordSetupMode();
  if (klabsEmailAction) {
    klabsShowEmailAction();
  } else if (passwordSetup || KLABS_AUTH_LINK_ERROR) {
    klabsHandleAuthLink(passwordSetup).catch((error) => {
      console.error("[K-Labs Studio] Could not open the emailed link:", error?.name || "error");
      klabsShowLinkProblem("invalid_link");
    });
  } else if (new URLSearchParams(window.location.search || "").get("confirm-signup") === "1") {
    klabsRestoreSession({ confirmSignup: true });
  } else {
    klabsRestoreSession();
  }
  window.KLABS_SUPABASE_CLIENT.auth.onAuthStateChange?.((event, session) => {
    // Q17: the sign-in was renewed (or ended) while the saved records were open view-only - restart normally.
    if (window.KLABS_ACCESS_STATE?.offline_session && (session?.user?.id || event === "SIGNED_OUT")) {
      window.location.reload();
      return;
    }
    if (!window.KLABS_UI && !window.KLABS_PUBLIC_ENTRY?.isLoading()) return;
    if (event === "SIGNED_OUT" || (window.KLABS_ACCOUNT_ID && session?.user?.id && session.user.id !== window.KLABS_ACCOUNT_ID)) {
      window.location.reload();
    }
  });
});
document.getElementById("authTogglePassword")
  ?.addEventListener("click", () => {
    const password = document.getElementById("authPassword");
    const isHidden = password.type === "password";

    password.type = isHidden ? "text" : "password";

    document.getElementById("authTogglePassword")
      ?.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
  async function klabsSignOut() {
  const button = document.getElementById("settingsSignOut");
  if (button) button.setAttribute("aria-disabled", "true");

  try {
    const { error } = await window.KLABS_SUPABASE_CLIENT.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error("[K-Labs Studio] Sign out failed:", error);
    window.alert("Could not sign out. Please check your connection and try again.");
    if (button) button.removeAttribute("aria-disabled");
    return;
  }

  if (window.KLABS_PUBLIC_ENTRY) {
    window.location.reload();
    return;
  }

  const password = document.getElementById("authPassword");
  if (password) password.value = "";

  const message = document.getElementById("authMessage");
  if (message) message.textContent = "";
  if (document.getElementById("authSignUpForm")) klabsShowAuthMode("signin");

  klabsApplyAuthState(null);
  window.scrollTo(0, 0);

  if (button) button.removeAttribute("aria-disabled");
}