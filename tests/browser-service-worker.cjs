const assert = require('node:assert/strict');

// Keep the fixture same-origin without enabling Playwright request interception on the worker.
const LOCAL_FIXTURE_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'";

async function installBrowserServiceWorker(page, paths, version) {
  const cacheName = `klabs-studio-app-shell-${version}`;
  const cached = await page.evaluate(async ({ paths, cacheName }) => {
    const worker = navigator.serviceWorker;
    if (!worker) throw new Error('Service workers are unavailable on this test origin');
    let timer;
    let phase = "registering the worker";
    try {
      return await Promise.race([
        (async () => {
          const registration = await worker.register('/service-worker.js');
          const candidate = registration.installing || registration.waiting || registration.active;
          phase = 'waiting for installation';
          if (candidate && candidate.state !== 'activated') {
            await new Promise((resolve, reject) => {
              const check = () => {
                if (candidate.state === 'activated') resolve();
                if (candidate.state === 'redundant') reject(new Error('Service worker installation failed. Check the precache asset responses.'));
              };
              candidate.addEventListener('statechange', check);
              check();
            });
          }
          phase = 'waiting for an active registration';
          await worker.ready;
          phase = 'reading the cache';
          const cache = await caches.match('/index.html', { cacheName });
          if (!cache) throw new Error(`Missing index.html in ${cacheName}`);
          return Promise.all(paths.map(async (path) => Boolean(await caches.match(path, { cacheName }))));
        })(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(`Timed out activating ${cacheName} while ${phase}`)), 15000);
        })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }, { paths, cacheName });
  assert.deepEqual(cached, paths.map(() => true), `Missing requested assets in ${cacheName}: ${paths.join(', ')}`);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 10000 });
}

module.exports = { installBrowserServiceWorker, LOCAL_FIXTURE_CSP };
