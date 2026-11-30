// Q58 Registration Name & Country. Shared by Create Account (js/supabase-client.js), Settings → Account → Your details
// and the Owner Administration Register (js/admin-panel.js).
// Both values are stored in the signed-in user's own Supabase Auth sign-up data (user_metadata: full_name,
// country_code). Country is informational only: nothing reads it to choose a Stripe price, currency or access.
(function () {
  "use strict";

  // ISO 3166-1 alpha-2: every assigned country and territory code.
  const CODES = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW " +
    "BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO " +
    "FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO " +
    "JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS " +
    "MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU " +
    "RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA " +
    "UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" ");
  const DEFAULT_COUNTRY = "NZ";
  const NAME_MAX = 120;

  let displayNames = null;
  try { displayNames = new Intl.DisplayNames(["en"], { type: "region" }); } catch { displayNames = null; }
  const fold = (text) => String(text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const COUNTRIES = CODES.map((code) => {
    let name = code;
    try { name = displayNames?.of(code) || code; } catch { name = code; }
    return { code, name, key: fold(name) };
  }).sort((a, b) => a.name.localeCompare(b.name, "en"));
  const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

  const isCountry = (code) => BY_CODE.has(String(code || "").toUpperCase());
  const countryName = (code) => BY_CODE.get(String(code || "").toUpperCase())?.name || "";
  const cleanName = (value) => String(value || "").replace(/\s+/g, " ").trim();

  // Returns "" when valid, otherwise the message to show.
  function validate(fullName, countryCode) {
    const name = cleanName(fullName);
    if (!name) return "Enter your full name.";
    if (name.length < 2 || !/\p{L}/u.test(name)) return "Enter your full name.";
    if (name.length > NAME_MAX) return `Full name must be ${NAME_MAX} characters or fewer.`;
    if (!isCountry(countryCode)) return "Choose your country from the list.";
    return "";
  }

  function search(query) {
    const q = fold(query);
    if (!q) return COUNTRIES;
    const starts = [], contains = [];
    for (const c of COUNTRIES) {
      if (c.key.startsWith(q) || c.code.toLowerCase() === q) starts.push(c);
      else if (c.key.includes(q)) contains.push(c);
    }
    return starts.concat(contains);
  }

  // Searchable country field: a text input (role=combobox) and a list of matches. Typing filters; tap or Enter picks.
  // The value is the ISO code of the picked country, or "" while the text does not name one.
  function attachPicker(input, list, initial) {
    let value = "";
    let active = -1;
    let shown = [];
    const options = () => [...list.querySelectorAll("[role=option]")];

    function set(code) {
      value = isCountry(code) ? String(code).toUpperCase() : "";
      input.value = countryName(value);
      input.dataset.countryCode = value;
    }
    function close() {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    }
    function highlight(index) {
      const items = options();
      items.forEach((item, i) => item.setAttribute("aria-selected", String(i === index)));
      active = index;
      if (items[index]) {
        input.setAttribute("aria-activedescendant", items[index].id);
        items[index].scrollIntoView({ block: "nearest" });
      }
    }
    function open(query) {
      shown = search(query);
      list.replaceChildren(...shown.map((c) => {
        const item = document.createElement("li");
        item.id = `${list.id}-${c.code}`;
        item.setAttribute("role", "option");
        item.dataset.code = c.code;
        item.textContent = c.name;
        item.setAttribute("aria-selected", "false");
        return item;
      }));
      if (!shown.length) {
        const empty = document.createElement("li");
        empty.className = "country-picker__empty";
        empty.textContent = "No matching country";
        list.append(empty);
      }
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      highlight(shown.findIndex((c) => c.code === value));
    }
    function choose(code) {
      set(code);
      close();
      input.dispatchEvent(new CustomEvent("countrychange", { bubbles: true, detail: { code: value } }));
    }

    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", list.id);
    input.setAttribute("aria-expanded", "false");
    list.setAttribute("role", "listbox");
    list.hidden = true;

    input.addEventListener("focus", () => { input.select(); open(""); });
    input.addEventListener("input", () => {
      // Exact name typed in full counts as chosen; otherwise the field is unresolved until a country is picked.
      const exact = COUNTRIES.find((c) => c.key === fold(input.value));
      value = exact ? exact.code : "";
      input.dataset.countryCode = value;
      open(input.value);
    });
    input.addEventListener("keydown", (event) => {
      if (list.hidden && (event.key === "ArrowDown" || event.key === "ArrowUp")) { open(input.value); return; }
      if (event.key === "ArrowDown") { event.preventDefault(); highlight(Math.min(active + 1, shown.length - 1)); }
      else if (event.key === "ArrowUp") { event.preventDefault(); highlight(Math.max(active - 1, 0)); }
      else if (event.key === "Enter" && !list.hidden) {
        const pick = shown[active] || (shown.length === 1 ? shown[0] : null);
        if (pick) { event.preventDefault(); choose(pick.code); }
      } else if (event.key === "Escape" && !list.hidden) { event.preventDefault(); close(); }
    });
    input.addEventListener("blur", () => {
      setTimeout(() => {
        if (document.activeElement === input) return;
        close();
        if (value) input.value = countryName(value);
      }, 0);
    });
    // pointerdown keeps focus in the input, so the tap is not lost to blur on iPhone.
    list.addEventListener("pointerdown", (event) => {
      const item = event.target.closest("[role=option]");
      if (!item) return;
      event.preventDefault();
      choose(item.dataset.code);
    });
    list.addEventListener("click", (event) => {
      const item = event.target.closest("[role=option]");
      if (item && item.dataset.code !== value) choose(item.dataset.code);
    });

    set(initial);
    return {
      get value() { return value; },
      set,
      close,
    };
  }

  // Settings → Account → Your details: shows the signed-in user's name and country, and lets accounts created before
  // Q58 add them. Never blocks access; saving updates only this user's own sign-up data.
  let settingsPicker = null;
  let currentUser = null;

  function profileOf(user) {
    const meta = user?.user_metadata || {};
    const name = cleanName(meta.full_name).slice(0, NAME_MAX);
    const code = isCountry(meta.country_code) ? String(meta.country_code).toUpperCase() : "";
    return { name, code, complete: !!name && !!code };
  }

  function renderSettings(user) {
    const sameUser = !!user && currentUser?.id === user.id;
    currentUser = user || null;
    const section = document.getElementById("settingsProfileForm");
    if (!section) return;
    section.hidden = !currentUser;
    const hint = document.getElementById("settingsAccountEmail");
    if (!currentUser) return;
    const nameInput = document.getElementById("settingsProfileName");
    const countryInput = document.getElementById("settingsProfileCountry");
    if (!settingsPicker) settingsPicker = attachPicker(countryInput, document.getElementById("settingsProfileCountryList"), DEFAULT_COUNTRY);
    const profile = profileOf(currentUser);
    nameInput.value = profile.name;
    settingsPicker.set(profile.code || DEFAULT_COUNTRY);
    document.getElementById("settingsProfileMissing").hidden = profile.complete;
    // A session refresh after saving (USER_UPDATED) re-renders the same user: keep its "✓ Saved" confirmation.
    if (!sameUser) document.getElementById("settingsProfileStatus").textContent = "";
    if (hint) hint.textContent = (currentUser.email || "Signed in") + (profile.complete ? "" : " · Add your details");
  }

  async function saveSettings(event) {
    event?.preventDefault();
    const status = document.getElementById("settingsProfileStatus");
    const button = document.getElementById("settingsProfileSave");
    const fullName = cleanName(document.getElementById("settingsProfileName").value);
    const code = settingsPicker?.value || "";
    const problem = validate(fullName, code);
    if (problem) { status.textContent = problem; return; }
    const client = window.KLABS_SUPABASE_CLIENT;
    if (!client?.auth?.updateUser || !currentUser) { status.textContent = "Sign in to save your details."; return; }
    button.setAttribute("aria-busy", "true");
    button.disabled = true;
    status.textContent = "Saving…";
    try {
      const { data, error } = await client.auth.updateUser({ data: { full_name: fullName, country_code: code } });
      if (error) throw error;
      renderSettings(data?.user || { ...currentUser, user_metadata: { ...currentUser.user_metadata, full_name: fullName, country_code: code } });
      status.textContent = "✓ Saved";
    } catch (error) {
      status.textContent = error?.message || "Could not save your details. Check your connection and try again.";
    } finally {
      button.removeAttribute("aria-busy");
      button.disabled = false;
    }
  }

  const wire = () => {
    const form = document.getElementById("settingsProfileForm");
    form?.addEventListener("submit", saveSettings);
    // A correction clears the previous message.
    form?.addEventListener("input", () => { document.getElementById("settingsProfileStatus").textContent = ""; });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();

  window.KLABS_PROFILE = {
    COUNTRIES, DEFAULT_COUNTRY, NAME_MAX,
    isCountry, countryName, cleanName, validate, search, attachPicker, profileOf, renderSettings, saveSettings,
  };
})();
