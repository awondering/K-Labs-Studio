// Device-local preference, restored before the stylesheets load and usable offline.
(function () {
  'use strict';

  const key = 'klabs-studio-appearance';
  const root = document.documentElement;

  const choices = () => document.querySelectorAll('#studioAppearance [data-studio-appearance]');
  function syncChoices(light) {
    const current = document.getElementById('settingsAppearanceCurrent');
    for (const button of choices()) {
      const selected = button.dataset.studioAppearance === (light ? 'light' : 'dark');
      button.setAttribute('aria-pressed', String(selected));
      if (selected && current) current.textContent = button.textContent;
    }
  }

  function apply(value, switching = false) {
    const light = value === 'light';
    if (switching && (root.dataset.appearance === 'light') !== light) {
      root.dataset.appearanceSwitching = '';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        delete root.dataset.appearanceSwitching;
      }));
    }
    if (light) root.dataset.appearance = 'light';
    else delete root.dataset.appearance;

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = light ? '#E5E6E8' : '#050606';
    syncChoices(light);
  }

  function selectedAppearance() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  // Workshop frames inherit the outer appearance, even under the demo storage guard.
  const outerRoot = window.frameElement?.ownerDocument.documentElement;
  if (outerRoot) {
    apply(outerRoot.dataset.appearance);
    new MutationObserver(() => apply(outerRoot.dataset.appearance, true))
      .observe(outerRoot, { attributes: true, attributeFilter: ['data-appearance'] });
    return;
  }

  apply(selectedAppearance());
  document.addEventListener('DOMContentLoaded', () => {
    syncChoices(root.dataset.appearance === 'light');
    const demo = window.KLABS_DEMO;
    for (const button of choices()) {
      button.addEventListener('click', (event) => {
        const value = button.dataset.studioAppearance;
        if (demo?.active) {
          if (demo.isolated && demo.shielded && !event.isTrusted) apply(value, true);
          return;
        }
        apply(value, true);
        try { localStorage.setItem(key, value); } catch { /* Keep the current view usable. */ }
      });
    }
  });
  window.addEventListener('storage', (event) => {
    if (window.KLABS_DEMO?.active) return;
    if (event.key === key || event.key === null) apply(selectedAppearance(), true);
  });
})();
