// Optional Studio analytics. Demo Mode receives only this narrow, consent-gated transport.
(() => {
  "use strict";
  const ORIGIN = "https://studio.klabs.co.nz";
  if (location.origin !== ORIGIN || window.top !== window || navigator.webdriver) return;

  const key = "klabs-studio-analytics-v1";
  const endpoint = "https://fdbklophlxdzuevypqwc.supabase.co/functions/v1/studio-analytics";
  const send = window.fetch?.bind(window);
  if (!send) return;
  const clientPattern = /^[1-9]\d{0,9}\.[1-9]\d{0,9}$/;
  const tours = new Set(["settings", "components", "rod", "workshop"]);
  const query = new URLSearchParams(location.search);
  const demo = location.pathname === "/" && query.has("demo");
  const session = Math.floor(Date.now() / 1000);
  const read = () => {
    try { return localStorage.getItem(key); } catch { return null; }
  };
  // Snapshot only the analytics preference before Demo Mode replaces browser storage.
  let preference = read();
  let pageSent = false;
  let landingReady = false;
  let lastEvent;
  let notice;
  const optedIn = () => clientPattern.test(preference ?? "");
  const externalSource = () => {
    try {
      const host = new URL(document.referrer).hostname;
      if (host === location.hostname) return "internal";
      if (["klabs.co.nz", "www.klabs.co.nz"].includes(host)) return "k_labs";
      if (["www.google.com", "www.google.co.nz", "www.google.co.uk", "www.google.com.au", "www.bing.com", "duckduckgo.com"].includes(host)) return "search";
      if (["www.facebook.com", "m.facebook.com", "l.facebook.com", "lm.facebook.com", "www.instagram.com", "l.instagram.com", "t.co", "www.youtube.com"].includes(host)) return "social";
      return "referral";
    } catch {
      return "direct";
    }
  };
  const source = query.has("utm_source") ? "campaign" : externalSource();

  function emit(event, detail) {
    if (!optedIn() || navigator.onLine === false || window.KLABS_ACCESS_STATE?.access_state === "owner") return false;
    const now = performance.now();
    const elapsed = lastEvent === undefined ? 0 : Math.max(0, Math.min(300000, Math.round(now - lastEvent)));
    lastEvent = now;
    const body = JSON.stringify({ event, detail, source, client: preference, session, elapsed });
    // An analytics failure must have no effect on the originating action.
    try {
      send(endpoint, { method: "POST", body, credentials: "omit", referrerPolicy: "no-referrer", keepalive: true }).catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  function demoEvent(event, tour) {
    if (demo && window.KLABS_DEMO?.isolated && tours.has(tour)) emit(event, tour);
  }

  if (demo) {
    window.addEventListener("storage", (event) => {
      // Withdrawal from another tab stops measurement in the current demo.
      if (event.key === null || (event.key === key && event.newValue !== preference)) preference = null;
    });
    window.KLABS_ANALYTICS = Object.freeze({
      demoStart: (tour) => demoEvent("demo_start", tour),
      demoComplete: (tour) => demoEvent("demo_complete", tour),
    });
    return;
  }

  const articlePath = /^\/knowledge\/([a-z0-9]+(?:-[a-z0-9]+)*)\/$/.exec(location.pathname);
  const article = document.body.dataset.analyticsArticle === articlePath?.[1] ? articlePath?.[1] : null;
  const settingsPage = location.pathname === "/policies/";
  const publicEntry = location.pathname === "/" && !location.hash &&
    [...query.keys()].every((name) => /^utm_(source|medium|campaign|content|term|id)$/.test(name));

  function view() {
    if (pageSent) return;
    if (article) pageSent = emit("article", article);
    else if (publicEntry && landingReady) pageSent = emit("landing");
  }

  function renderChoice(parent) {
    if (!parent || notice || (!settingsPage && preference !== null)) return;
    notice = document.createElement("section");
    notice.className = "knowledge-article__section";
    notice.setAttribute("aria-label", "Analytics preferences");
    const text = document.createElement("p");
    text.textContent = "Help improve Studio with optional Google Analytics. It measures public visits, demo use, signups and checkout starts. You can change your choice in Studio Policies.";
    const link = document.createElement("a");
    link.href = "/policies/#analytics-preferences";
    link.textContent = "Analytics privacy details";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const allow = document.createElement("button");
    const decline = document.createElement("button");
    for (const button of [allow, decline]) {
      button.type = "button";
      button.className = "ghost-action";
    }
    allow.textContent = "Allow analytics";
    decline.textContent = "Keep analytics off";
    function updateChoice() {
      allow.disabled = optedIn();
      decline.disabled = preference === "denied";
      status.textContent = optedIn() ? "Analytics is on." : preference === "denied" ? "Analytics is off." : "";
    }
    function choose(accepted) {
      const values = accepted ? crypto.getRandomValues(new Uint32Array(2)) : null;
      const next = accepted ? `${values[0] + 1}.${values[1] + 1}` : "denied";
      try {
        localStorage.setItem(key, next);
        preference = next;
        lastEvent = undefined;
      } catch {
        preference = null;
        status.textContent = "Studio could not save your preference. Analytics stays off on this page.";
        return;
      }
      if (settingsPage) updateChoice();
      else notice.hidden = true;
      view();
    }
    allow.addEventListener("click", () => choose(true));
    decline.addEventListener("click", () => choose(false));
    const actions = document.createElement("div");
    actions.className = "settings-context-actions";
    actions.append(allow, decline);
    notice.append(text);
    if (!settingsPage) notice.append(link);
    notice.append(actions, status);
    parent.append(notice);
    updateChoice();
  }

  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === key) preference = read();
  });
  window.KLABS_ANALYTICS = Object.freeze({
    landing() {
      if (!publicEntry || !document.body.classList.contains("klabs-logged-out") ||
          document.body.classList.contains("klabs-auth-open")) return;
      landingReady = true;
      renderChoice(document.querySelector(".home-public-entry"));
      view();
    },
    signup: () => emit("sign_up"),
    checkout: () => emit("begin_checkout"),
  });
  if (article) {
    renderChoice(document.querySelector("main"));
    view();
  } else if (settingsPage) {
    renderChoice(document.getElementById("analytics-preferences"));
  }
})();
