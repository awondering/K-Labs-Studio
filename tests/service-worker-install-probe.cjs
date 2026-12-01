// Standalone browser probe. Runs a tiny control worker, then Studio's actual worker on fresh contexts.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');
const { installBrowserServiceWorker } = require('./browser-service-worker.cjs');

const root = path.resolve(__dirname, '..');
const types = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png',
};
const controlWorker = `
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open('klabs-install-probe');
  const response = await fetch('/__probe_asset__');
  if (!response.ok) throw new Error('Control asset fetch failed');
  await cache.put('/__probe_asset__', response);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (new URL(event.request.url).pathname === '/__probe_asset__') {
    event.respondWith(caches.match(event.request));
  }
});
`;

// Model a browser connection pool whose slots stay occupied until the response bodies are read.
async function probeBackpressure(source, expectedCount) {
  const queue = [];
  const cached = new Map();
  let available = 3;
  let completed = 0;
  let install;
  const drainQueue = () => {
    while (available && queue.length) {
      available--;
      const { request, resolve } = queue.shift();
      const response = new Response(request.url);
      const read = response.arrayBuffer.bind(response);
      response.arrayBuffer = async () => {
        const bytes = await read();
        completed++;
        available++;
        drainQueue();
        return bytes;
      };
      resolve(response);
    }
  };
  vm.runInNewContext(source, {
    self: {
      registration: { scope: 'https://studio.example/' },
      addEventListener(name, listener) { if (name === 'install') install = listener; },
      skipWaiting() {},
    },
    URL, Request,
    fetch: (request) => new Promise((resolve) => {
      queue.push({ request, resolve });
      drainQueue();
    }),
    caches: { open: async () => ({
      async put(url, response) {
        assert.equal(completed, expectedCount, 'all response bodies must arrive before caching the release');
        cached.set(url, await response.text());
      },
    }) },
  });
  let installation;
  install({ waitUntil(promise) { installation = promise; } });
  let timer;
  try {
    await Promise.race([
      installation,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(
          `Connection pool stalled: ${completed} bodies read, ${queue.length} requests queued`
        )), 1000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
  assert.equal(cached.size, expectedCount);
  assert.ok(cached.get('https://studio.example/kr-guide-layout/index.html').includes('?shell='));
  console.log(`PASS: precache drained and stored all ${expectedCount} assets with three available connections`);
}

async function main() {
  const source = await fs.readFile(path.join(root, 'service-worker.js'), 'utf8');
  const version = /const APP_SHELL_VERSION='([^']+)'/.exec(source)[1];
  const manifest = source.match(/const APP_SHELL_ASSETS=\[([\s\S]*?)\];/)[1];
  const shellPaths = [...manifest.matchAll(/^\s*'([^']*)',?$/gm)].map((match) => '/' + match[1]);
  await Promise.all(shellPaths.map((asset) => fs.access(path.join(root, asset === '/' ? 'index.html' : asset))));
  await probeBackpressure(source, shellPaths.length);
  if (process.argv.includes('--model-only')) return;

  const requests = [];
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const entry = { path: url.pathname + url.search, status: 'pending' };
    requests.push(entry);
    res.once('finish', () => { entry.status = res.statusCode; });
    try {
      if (url.pathname === '/__probe__') {
        res.setHeader('content-type', 'text/html');
        res.end('<!doctype html><title>Service worker install probe</title>');
        return;
      }
      if (url.pathname === '/__probe_worker__.js') {
        res.setHeader('content-type', 'application/javascript');
        res.end(controlWorker);
        return;
      }
      if (url.pathname === '/__probe_asset__') {
        res.end('offline probe marker');
        return;
      }
      const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
      if (!file.startsWith(root + path.sep)) throw new Error('Outside fixture root');
      const body = await fs.readFile(file);
      res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
      res.setHeader('cache-control', 'no-store');
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const engine = process.env.TDS_BROWSER || 'chromium';
  let browser;
  let phase = 'browser launch';
  try {
    browser = await require(process.env.PLAYWRIGHT_MODULE)[engine].launch({ timeout: 15000 });
    phase = 'control worker';
    const control = await browser.newContext({ serviceWorkers: 'allow' });
    try {
      const page = await control.newPage();
      await page.goto(base + '/__probe__', { timeout: 10000 });
      await page.evaluate(() => {
        navigator.serviceWorker.register('/__probe_worker__.js').catch((error) => {
          window.probeRegistrationError = error.message;
        });
      });
      await page.waitForFunction(() => {
        if (window.probeRegistrationError) throw new Error(window.probeRegistrationError);
        return Boolean(navigator.serviceWorker.controller);
      }, null, { timeout: 10000 });
      await control.setOffline(true);
      assert.equal(await page.evaluate(async () => (await fetch('/__probe_asset__')).text()), 'offline probe marker');
      console.log(`PASS ${engine}: control worker installed and served a cached response offline`);
    } finally {
      await control.close();
    }

    phase = 'Studio worker';
    const studio = await browser.newContext({ serviceWorkers: 'allow' });
    try {
      const page = await studio.newPage();
      await page.goto(base + '/__probe__', { timeout: 10000 });
      const assets = ['/kr-guide-layout/index.html', '/js/kr-guide-layout-host.js'];
      await installBrowserServiceWorker(page, assets, version);
      await studio.setOffline(true);
      const statuses = await page.evaluate(async (paths) => Promise.all(paths.map(async (asset) => {
        const response = await fetch(asset);
        return [response.status, (await response.text()).length > 0];
      })), assets);
      assert.deepEqual(statuses, [[200, true], [200, true]]);
      console.log(`PASS ${engine}: Studio ${version} installed and served both KR assets offline`);
    } finally {
      await studio.close();
    }
  } catch (error) {
    console.error(`FAIL ${engine} during ${phase}: ${error.message}`);
    if (phase !== 'browser launch') {
      const installRequests = requests.filter(({ path }) => path.includes('?shell='));
      const successful = new Set(installRequests.filter(({ status }) => status === 200)
        .map(({ path }) => new URL(path, base).pathname));
      for (const entry of requests.filter(({ status }) => status !== 200)) {
        console.error(`  ${entry.status} ${entry.path}`);
      }
      console.error(`  Studio precache responses: ${successful.size}/${shellPaths.length} HTTP 200`);
      if (phase === 'Studio worker') {
        const missing = shellPaths.filter((asset) => !successful.has(asset));
        if (missing.length) console.error(`  Missing successful responses: ${missing.join(', ')}`);
      }
    }
    process.exitCode = 1;
  } finally {
    try { await browser?.close(); } finally { server.close(); }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
