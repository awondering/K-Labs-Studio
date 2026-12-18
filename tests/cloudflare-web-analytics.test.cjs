const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const pages = read('knowledge/.generated-files').trim().split('\n').filter(p => p.endsWith('/index.html'));
const app = read('index.html');
const TOKEN = '291fbfa9277441518af4571825840a1e';

function loaderSource(html = app) {
  const block = html.split('<!-- Cloudflare Web Analytics')[1].split('<!-- End Cloudflare Web Analytics -->')[0];
  return block.split('<script>')[1].split('</script>')[0];
}

// Runs the inline loader for one address and reports whether the beacon would load and what address it would see.
function run(href, { onLine = true, html = app, storage = new Map(), injected = false, beforeLoad } = {}) {
  const url = new URL(href, 'https://studio.klabs.co.nz');
  const added = [];
  const location = { origin: url.origin, get search() { return url.search; }, get hash() { return url.hash; }, get pathname() { return url.pathname; } };
  const script = () => ({ attrs: {}, setAttribute(name, value) { this.attrs[name] = value; } });
  const onLoad = [];
  const context = {
    location, URLSearchParams, localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) }, navigator: { onLine },
    history: { state: null, replaceState(state, title, next) { const n = new URL(next, url); url.search = n.search; url.hash = n.hash; url.pathname = n.pathname; } },
    document: { readyState: 'loading', querySelector: selector => injected || added.length, createElement: script, head: { appendChild: (el) => added.push(el) } },
    window: { addEventListener: (name, fn, options) => { assert.equal(name, 'load'); assert.equal(options.once, true); onLoad.push(fn); } }
  };
  vm.runInNewContext(loaderSource(html), context);
  assert.equal(added.length, 0, 'nothing is added before the page has loaded');
  beforeLoad?.(url);
  onLoad.forEach((fn) => fn());
  return { loads: added.length, beacon: added[0], seen: url.pathname + url.search + url.hash };
}

test('the Cloudflare beacon is the official script, added once, and nothing else tracks', () => {
  assert.equal(app.split('beacon.src = ').length, 2, 'one beacon reference');
  const { beacon, loads } = run('/');
  assert.equal(loads, 1);
  assert.equal(beacon.type, 'module');
  assert.equal(beacon.src, 'https://static.cloudflareinsights.com/beacon.min.js');
  assert.deepEqual(JSON.parse(beacon.attrs['data-cf-beacon']), {token: TOKEN});
  const tracked = execFileSync('git', ['grep', '-l', '-i', '-E', 'gtag\\(|googletagmanager|google-analytics\\.com|cloudflareinsights', '--', '*.html', 'js', ':!js/vendor'], { cwd: root, encoding: 'utf8' })
    .split('\n').filter(Boolean);
  assert.deepEqual(tracked.sort(), ['index.html', ...pages].sort());
});

test('sign-in links, billing returns, Demo Mode and other parameters never load the beacon', () => {
  for (const href of [
    '/#access_token=t&refresh_token=r&type=recovery', '/#error=access_denied&error_description=x', '/?code=pkce',
    '/?checkout=success', '/?checkout=cancelled', '/?billing=return', '/?demo', '/?demo&tour=workshop&chapter=2',
    '/?demo&fresh=1', '/#demo-unavailable', '/?utm_source=x&email=a%40b.test', '/?fbclid=x#access_token=t'
  ]) assert.equal(run(href).loads, 0, href);
});

test('plain and marketing-only visits load once with only the path; offline loads nothing', () => {
  assert.deepEqual([run('/').loads, run('/').seen], [1, '/']);
  assert.deepEqual([run('/index.html').loads, run('/index.html').seen], [1, '/index.html']);
  for (const href of ['/?fbclid=abc', '/?utm_source=facebook&utm_medium=social&fbclid=abc', '/?gclid=g&utm_campaign=c', '/?msclkid=m']) {
    const result = run(href);
    assert.deepEqual([result.loads, result.seen], [1, '/'], href);
  }
  assert.equal(run('/', { onLine: false }).loads, 0);
});

test('other public pages and Demo Mode files carry no analytics; the privacy policy discloses it', () => {
  for (const file of ['policies/index.html', 'rod-building-software/index.html', 'js/demo-mode.js', 'service-worker.js']) {
    assert.doesNotMatch(read(file), /cloudflareinsights/, file);
  }
  assert.match(read('policies/index.html'), /Cloudflare Web Analytics counts visits to Studio’s main page and public Knowledge Base without tracking cookies\./);
});

test('each public page uses the shared loader once and keeps its own path', () => {
  assert.ok(pages.length);
  for (const file of pages) {
    const html = read(file);
    const href = '/' + file.slice(0, -'index.html'.length);
    assert.equal(html.split('<!-- Cloudflare Web Analytics').length, 2, file);
    assert.equal(loaderSource(html), loaderSource(), file);
    const result = run(href, { html });
    assert.equal(result.loads, 1, file);
    assert.equal(result.seen, href);
    assert.deepEqual(JSON.parse(result.beacon.attrs['data-cf-beacon']), {token: TOKEN, spa: false});
  }
});

test('production origin only, no double loading, and no sensitive Knowledge Base URLs', () => {
  for (const url of ['http://localhost:8080/', 'https://preview.klabs.co.nz/knowledge/',
    '/knowledge/?q=private', '/knowledge/#access_token=x', '/knowledge/?code=x', '/knowledge/?billing=return']) {
    assert.equal(run(url).loads, 0, url);
  }
  assert.equal(run('/knowledge/', { injected: true }).loads, 0);
  assert.equal(run('/knowledge/', { beforeLoad: url => { url.search = '?q=private'; } }).loads, 0);
  assert.equal(run('/knowledge/topic/?utm_source=test').seen, '/knowledge/topic/');
});

test('device opt-out persists across Studio and Knowledge Base loads in this browser only', () => {
  const storage = new Map();
  for (const url of ['/knowledge/#analytics-off', '/', '/index.html', '/knowledge/topic/']) {
    assert.equal(run(url, { storage }).loads, 0, url);
  }
  assert.equal(run('/knowledge/topic/').loads, 1);
  assert.equal(run('/knowledge/', { storage: null }).loads, 0);
});
