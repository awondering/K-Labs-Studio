const assert = require('node:assert/strict');

async function installBrowserServiceWorker(page, paths, version) {
  const cacheName = `klabs-studio-app-shell-${version}`;
  const cached = await page.evaluate(async ({ paths, cacheName }) => {
    const worker = navigator.serviceWorker;
    if (!worker) throw new Error('Service workers are unavailable on this test origin');
    let timer;
    try {
      return await Promise.race([
        (async () => {
          const registration = await worker.register('/service-worker.js');
          const candidate = registration.installing || registration.waiting || registration.active;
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
          await worker.ready;
          const cache = await caches.match('/index.html', { cacheName });
          if (!cache) throw new Error(`Missing index.html in ${cacheName}`);
          return Promise.all(paths.map(async (path) => Boolean(await caches.match(path, { cacheName }))));
        })(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(`Timed out activating ${cacheName}`)), 15000);
        })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }, { paths, cacheName });
  assert.deepEqual(cached, paths.map(() => true), `Missing requested assets in ${cacheName}: ${paths.join(', ')}`);
  await page.reload({ waitUntil: 'load', timeout: 15000 });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 10000 });
}

module.exports = { installBrowserServiceWorker };
