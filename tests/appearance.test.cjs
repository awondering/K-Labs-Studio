const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = (filename) => readFileSync(join(__dirname, '..', filename), 'utf8');
const source = read('js/appearance.js');
const key = 'klabs-studio-appearance';

function boot(storage = new Map(), { demo = false, outerRoot } = {}) {
  const root = { dataset: {} }, meta = {};
  const listeners = {};
  const selector = { value: '', addEventListener: (event, callback) => { listeners[event] = callback; } };
  const window = {
    KLABS_DEMO: { active: demo },
    frameElement: outerRoot && { ownerDocument: { documentElement: outerRoot } },
    addEventListener: (event, callback) => { listeners[event] = callback; }
  };
  runInNewContext(source, {
    window, document: {
      documentElement: root, querySelector: () => meta, getElementById: () => selector,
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
  return { root, meta, selector, listeners };
}

test('Dark Carbon is default and user changes apply synchronously and persist on reload', () => {
  const storage = new Map();
  const page = boot(storage);
  assert.equal(page.root.dataset.appearance, undefined);
  assert.equal(page.selector.value, 'dark');
  assert.equal(page.meta.content, '#050606');
  page.selector.value = 'light';
  page.listeners.change();
  assert.equal(page.root.dataset.appearance, 'light');
  assert.equal(page.meta.content, '#E5E6E8');
  const reopened = boot(storage);
  assert.equal(reopened.selector.value, 'light');
  reopened.selector.value = 'dark';
  reopened.listeners.change();
  assert.equal(boot(storage).root.dataset.appearance, undefined);
  assert.equal(storage.size, 1);
});

test('demo only reads the appearance and Workshop frames track the parent without storage', () => {
  const storage = new Map([[key, 'light']]);
  const page = boot(storage, { demo: true });
  assert.equal(page.root.dataset.appearance, 'light');
  assert.equal(page.listeners.change, undefined);
  const frame = boot(new Map([[key, 'dark']]), { outerRoot: page.root });
  assert.equal(frame.root.dataset.appearance, 'light');
  delete page.root.dataset.appearance;
  frame.listeners.observe();
  assert.equal(frame.root.dataset.appearance, undefined);
});

test('theme starts before first stylesheet and the offline shell includes its assets', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('src="js/appearance.js"') < html.indexOf('href="css/theme.css"'));
  assert.match(html, /<label for="studioAppearance">[\s\S]*?<option value="dark">Dark Carbon<\/option>[\s\S]*?<option value="light">Light Titanium<\/option>/);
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
