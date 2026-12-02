// Device-local preference, restored before the stylesheets load and usable offline.
(function () {
  'use strict';

  const key = 'klabs-studio-appearance';
  const root = document.documentElement;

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
    const selector = document.getElementById('studioAppearance');
    if (selector) selector.value = light ? 'light' : 'dark';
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
    const selector = document.getElementById('studioAppearance');
    if (selector && !window.KLABS_DEMO?.active) {
      selector.value = root.dataset.appearance === 'light' ? 'light' : 'dark';
      selector.addEventListener('change', () => {
        apply(selector.value, true);
        try { localStorage.setItem(key, selector.value); } catch { /* Keep the current view usable. */ }
      });
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) apply(selectedAppearance(), true);
  });
})();
