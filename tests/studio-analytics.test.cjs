const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (name) => readFileSync(path.join(root, name), 'utf8');
const source = read('js/studio-analytics.js');
const relay = import('../supabase/functions/studio-analytics/handler.mjs');
const origin = 'https://studio.klabs.co.nz';
const key = 'klabs-studio-analytics-v1';
const article = 'how-do-i-choose-a-butt-cap';
const clientId = '1234.5678';

function browser({ url = origin, referrer = '', saved = null, webdriver = false, online = true, demo = false, owner = false, slug, fail = false } = {}) {
  const requests = [];
  const listeners = new Map();
  const buttons = [];
  const el = () => ({
    append() {}, setAttribute() {},
    addEventListener(type, fn) { this[type] = fn; },
  });
  const host = el();
  const window = {
    KLABS_DEMO: demo ? { active: true, isolated: true } : undefined,
    KLABS_ACCESS_STATE: owner ? { access_state: 'owner' } : undefined,
    addEventListener(type, fn) { listeners.set(type, fn); },
    fetch(url, init) {
      requests.push({ url, ...init, payload: JSON.parse(init.body) });
      return fail ? Promise.reject(new Error('blocked')) : Promise.resolve({});
    },
  };
  window.top = window;
  const localStorage = { getItem: () => saved, setItem: (name, value) => { assert.equal(name, key); saved = value; } };
  vm.runInNewContext(source, {
    window, navigator: { webdriver, onLine: online }, location: new URL(url), URL, URLSearchParams,
    localStorage, performance, crypto: globalThis.crypto,
    document: {
      referrer, body: { dataset: { analyticsArticle: slug }, classList: { contains: (name) => name === 'klabs-logged-out' } },
      querySelector: () => host, getElementById: () => host,
      createElement(tag) { const element = el(); if (tag === 'button') buttons.push(element); return element; },
    },
  });
  return { api: window.KLABS_ANALYTICS, requests, buttons, listeners, choice: () => saved };
}

test('landing starts off, remembers refusal, and emits one sanitized page view after opt-in', () => {
  const h = browser({ url: `${origin}/?utm_source=private@example.com`, referrer: 'https://example.org/private/secret?token=123' });
  h.api.landing();
  assert.equal(h.requests.length, 0);
  h.buttons[0].click();
  h.api.landing();
  assert.equal(h.requests.length, 1);
  const [{ payload, credentials, referrerPolicy }] = h.requests;
  assert.equal(payload.event, 'landing');
  assert.equal(payload.source, 'campaign');
  assert.equal(payload.elapsed, 0);
  assert.equal(credentials, 'omit');
  assert.equal(referrerPolicy, 'no-referrer');
  assert.doesNotMatch(JSON.stringify(payload), /private|secret|example|token/);
  const refuse = browser();
  refuse.api.landing();
  refuse.buttons[1].click();
  refuse.api.checkout();
  assert.equal(refuse.choice(), 'denied');
  assert.equal(refuse.requests.length, 0);
});

test('article and funnel events omit private URLs and ignore owner, offline, local and automated contexts', () => {
  const h = browser({
    url: `${origin}/knowledge/${article}/?token=private#fragment`, slug: article, saved: clientId,
    referrer: 'https://www.google.co.nz/search?q=private', fail: true,
  });
  assert.equal(h.requests[0].payload.detail, article);
  assert.equal(h.requests[0].payload.source, 'search');
  assert.doesNotMatch(h.requests[0].body, /token|private|fragment/);
  const auth = browser({ url: `${origin}/?code=PRIVATE`, saved: clientId });
  auth.api.landing();
  auth.api.signup('ignored@example.com');
  auth.api.checkout('ignored-checkout');
  assert.deepEqual(auth.requests.map(({ payload }) => payload.event), ['sign_up', 'begin_checkout']);
  assert.ok(auth.requests.every(({ body }) => !/PRIVATE|ignored/.test(body)));
  for (const options of [{ owner: true }, { online: false }, { webdriver: true }, { url: 'http://localhost:3456/' }]) {
    const excluded = browser({ saved: clientId, ...options });
    excluded.api?.landing();
    excluded.api?.checkout();
    assert.equal(excluded.requests.length, 0);
  }
});

test('demo telemetry is a limited capability and stops when consent is withdrawn in another tab', () => {
  const h = browser({ url: `${origin}/?demo&tour=settings`, demo: true, saved: clientId });
  assert.deepEqual(Object.keys(h.api).sort(), ['demoComplete', 'demoStart']);
  h.api.demoStart('settings');
  h.api.demoComplete('settings');
  h.api.demoComplete('private record');
  h.listeners.get('storage')({ key, newValue: 'denied' });
  h.api.demoStart('rod');
  assert.deepEqual(h.requests.map(({ payload }) => [payload.event, payload.detail]), [
    ['demo_start', 'settings'], ['demo_complete', 'settings'],
  ]);
  const declined = browser({ url: `${origin}/?demo`, demo: true });
  declined.api.demoStart('settings');
  assert.equal(declined.requests.length, 0);
});

test('relay rejects arbitrary data, unlisted slugs, missing secret, foreign origin and oversized body', async () => {
  const { createAnalyticsHandler } = await relay;
  const now = 1796250000;
  const valid = { event: 'article', detail: article, client: clientId, source: 'direct', session: now, elapsed: 100 };
  const sent = [];
  const options = {
    articles: new Set([article]), now: () => now,
    send(url, init) { sent.push({ url, payload: JSON.parse(init.body), headers: init.headers }); return new Response(null, { status: 204 }); },
  };
  const handler = createAnalyticsHandler({ ...options, secret: 'fixture-only' });
  const request = (payload, site = origin) => new Request('https://relay.example', {
    method: 'POST', body: JSON.stringify(payload), headers: { Origin: site, Referer: 'https://private.example/', Authorization: 'fixture-header' },
  });
  for (const bad of [
    { ...valid, email: 'person@example.com' }, { ...valid, detail: 'private-record' },
    { ...valid, client: 'person@example.com' }, { ...valid, source: 'arbitrary' },
    { ...valid, event: 'purchase' }, { ...valid, session: now + 999 },
    { ...valid, detail: 'x'.repeat(1000) },
  ]) assert.equal((await handler(request(bad))).status, 400);
  assert.equal((await handler(request(valid, 'https://foreign.example'))).status, 403);
  assert.equal((await createAnalyticsHandler(options)(request(valid))).status, 503);
  assert.equal(sent.length, 0);

  assert.equal((await handler(request(valid))).status, 204);
  assert.equal(new URL(sent[0].url).searchParams.get('measurement_id'), 'G-9BS9FPVLQK');
  assert.deepEqual(sent[0].payload, {
    client_id: clientId,
    consent: { ad_user_data: 'DENIED', ad_personalization: 'DENIED' },
    events: [{
      name: 'page_view',
      params: { session_id: now, engagement_time_msec: 100, traffic_source: 'direct', page_location: `${origin}/knowledge/${article}/` },
    }],
  });
  assert.deepEqual(sent[0].headers, { 'Content-Type': 'application/json' });
  assert.doesNotMatch(JSON.stringify(sent[0].payload), /private|fixture-header/);
});

test('article allowlist and offline shell match the generated site', () => {
  const gen = require('../scripts/build-knowledge-pages.cjs');
  const kb = require('../js/knowledge-base.js');
  const allowlist = 'supabase/functions/studio-analytics/articles.json';
  const expected = gen.generate(kb);
  assert.equal(read(allowlist), expected[allowlist]);
  assert.match(read('service-worker.js'), /'js\/studio-analytics\.js'/);
  assert.match(read('index.html'), /src="js\/studio-analytics\.js" defer><\/script>\s*<script src="js\/demo-mode\.js" defer/);
});

test('billing emits a checkout start only before a valid Stripe checkout navigation', async () => {
  const observed = [];
  let checkoutUrl = 'https://checkout.stripe.com/c/example';
  const window = {
    KLABS_SUPABASE_CLIENT: { functions: { async invoke() { return { data: { url: checkoutUrl } }; } } },
    KLABS_ANALYTICS: { checkout: (...args) => observed.push(['checkout', ...args]) },
    location: { assign: () => observed.push(['navigation']) },
  };
  vm.runInNewContext(read('js/billing.js'), { window, URL });
  await window.KLABS_BILLING.startCheckout('monthly');
  assert.deepEqual(observed, [['checkout'], ['navigation']]);
  checkoutUrl = 'https://example.org/not-stripe';
  await assert.rejects(window.KLABS_BILLING.startCheckout('annual'), /unexpected address/);
  assert.deepEqual(observed, [['checkout'], ['navigation']]);
});
