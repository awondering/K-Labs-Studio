const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = (filename) => readFileSync(join(__dirname, '..', filename), 'utf8');
const source = read('js/appearance.js');
const key = 'klabs-studio-appearance';

function boot(storage = new Map(), { demo = false, isolated = true, outerRoot } = {}) {
  const root = { dataset: {} }, meta = {}, current = {};
  const listeners = {};
  const buttons = Object.fromEntries(['dark', 'light'].map((value) => [value, {
    dataset: { studioAppearance: value }, pressed: null,
    textContent: value === 'light' ? 'Light Titanium' : 'Dark Carbon',
    setAttribute: function (key, pressed) { if (key === 'aria-pressed') this.pressed = pressed; },
    addEventListener: (event, callback) => { listeners[value] = callback; }
  }]));
  const window = {
    KLABS_DEMO: { active: demo, isolated, shielded: isolated },
    frameElement: outerRoot && { ownerDocument: { documentElement: outerRoot } },
    addEventListener: (event, callback) => { listeners[event] = callback; }
  };
  runInNewContext(source, {
    window, document: {
      getElementById: (id) => id === 'settingsAppearanceCurrent' ? current : null,
      documentElement: root, querySelector: () => meta, querySelectorAll: () => Object.values(buttons),
      addEventListener: (event, callback) => { listeners[event] = callback; }
    },
    localStorage: {
      getItem: (name) => storage.get(name), setItem: (name, value) => storage.set(name, value)
    },
    requestAnimationFrame: (callback) => callback(),
    MutationObserver: class {
      constructor(callback) { listeners.observe = callback; }
      observe() {}
    }
  });
  listeners.DOMContentLoaded?.();
  return { root, meta, current, buttons, listeners };
}

test('Dark Carbon is default and user changes apply synchronously and persist on reload', () => {
  const storage = new Map();
  const page = boot(storage);
  assert.equal(page.root.dataset.appearance, undefined);
  assert.equal(page.buttons.dark.pressed, 'true');
  assert.equal(page.meta.content, '#050606');
  assert.equal(page.current.textContent, 'Dark Carbon');
  page.listeners.light();
  assert.equal(page.root.dataset.appearance, 'light');
  assert.equal(page.meta.content, '#E5E6E8');
  assert.equal(page.current.textContent, 'Light Titanium');
  const reopened = boot(storage);
  assert.equal(reopened.buttons.light.pressed, 'true');
  assert.equal(reopened.current.textContent, 'Light Titanium');
  reopened.listeners.dark();
  assert.equal(boot(storage).root.dataset.appearance, undefined);
  assert.equal(reopened.current.textContent, 'Dark Carbon');
  assert.equal(storage.size, 1);
});

test('isolated demo theme changes stay on the demo page and Workshop frames follow them', () => {
  const storage = new Map([[key, 'light']]);
  const page = boot(storage, { demo: true });
  assert.equal(page.root.dataset.appearance, 'light');
  page.listeners.dark({ isTrusted: true });
  assert.equal(page.root.dataset.appearance, 'light');
  boot(storage, { demo: true, isolated: false }).listeners.dark({ isTrusted: false });
  assert.equal(storage.get(key), 'light');
  const frame = boot(new Map([[key, 'dark']]), { outerRoot: page.root });
  assert.equal(frame.root.dataset.appearance, 'light');
  page.listeners.dark({ isTrusted: false });
  assert.equal(page.current.textContent, 'Dark Carbon');
  assert.equal(storage.get(key), 'light');
  assert.equal(boot(storage).root.dataset.appearance, 'light');
  frame.listeners.observe();
  assert.equal(frame.root.dataset.appearance, undefined);
});

test('theme starts before first stylesheet and the offline shell includes its assets', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('src="js/appearance.js"') < html.indexOf('href="css/theme.css"'));
  assert.match(html, /<details class="settings-card settings-preference-card settings-disclosure" id="settingsAppearanceCard">\s*<summary class="settings-disclosure__summary">/);
  assert.match(html, /id="studioAppearance"[\s\S]*?data-studio-appearance="dark" aria-pressed="true">Dark Carbon<\/button>[\s\S]*?data-studio-appearance="light" aria-pressed="false">Light Titanium<\/button>/);
  const worker = read('service-worker.js');
  for (const name of ['js/appearance.js', 'css/appearance.css']) assert.ok(worker.includes(`'${name}'`));
  const css = read('css/appearance.css');
  for (const color of ['#E5E6E8', '#F5F5F6', '#C9CCD0', '#30353B', '#646B73']) assert.ok(css.includes(color));
  for (const tool of ['kr-guide-layout', 'thread-studio']) {
    const bundle = read(`${tool}/index.html`);
    assert.ok(bundle.includes(source));
    assert.ok(bundle.includes(css));
  }
});

test('Light Titanium state and small-label colours maintain readable contrast', () => {
  const css = read('css/appearance.css');
  const color = (token) => css.match(new RegExp(`--appearance-${token}:(#[0-9A-Fa-f]{6})`))[1];
  const luminance = (hex) => hex.slice(1).match(/../g).map((component) => {
    const value = parseInt(component, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }).reduce((value, component, index) => value + component * [0.2126, 0.7152, 0.0722][index], 0);
  for (const [ink, surface] of [
    ['accent', 'selected'], ['ink', 'panel'], ['readable-muted', 'base'],
    ['muted', 'raised'], ['info', 'panel'], ['caution', 'panel']
  ]) {
    const values = [luminance(color(ink)), luminance(color(surface))].sort((a, b) => b - a);
    assert.ok((values[0] + 0.05) / (values[1] + 0.05) >= 4.5, `${ink} on ${surface}`);
  }
});

test('Light Titanium primary buttons retain white ink on red through entry and pressed states', () => {
  const css = read('css/appearance.css');
  const shared = css.match(/html\[data-appearance="light"\] :is\(\.primary-action[^\n]+\{([^}]+)\}/);
  assert.ok(shared);
  assert.match(shared[0], /\.account-access-primary,\.admin-action-primary,\.workshop-build-actions-status-toggle/);
  assert.match(shared[1], /color:#fff!important/);
  assert.match(shared[1], /background:linear-gradient\(165deg,var\(--kl-red-deep\),var\(--kl-red-base\) 42%,var\(--kl-red-deep\)\)!important/);
  assert.match(shared[1], /transition-property:transform,box-shadow/);
  assert.match(css, /\):active\{\s*background:linear-gradient\(180deg,var\(--kl-red-base\),var\(--kl-red-deep\) 75%\)!important/);
  assert.match(css, /@keyframes light-titanium-rise\{\s*from\{transform:translateY\(10px\)\}\s*to\{transform:none\}\s*\}/);

  // Match the lightest opaque stop, which bounds contrast for the whole gradient.
  const theme = read('css/theme.css');
  for (const stop of ['base', 'deep']) {
    const hex = theme.match(new RegExp(`--kl-red-${stop}:#([a-f0-9]{6})`))[1];
    const channels = hex.match(/../g).map((channel) => {
      const value = parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    assert.ok(1.05 / (luminance + 0.05) >= 4.5, `white on red ${stop}`);
  }
});
