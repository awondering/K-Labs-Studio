// Capture representative Settings and Workshop screens in an isolated local fixture.
// PLAYWRIGHT_MODULE=/path/to/playwright node tests/appearance-browser.cjs
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { createReadStream, mkdirSync, statSync } = require('node:fs');
const { homedir } = require('node:os');
const path = require('node:path');
const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const out = process.env.APPEARANCE_SCREENSHOTS || path.join(homedir(), 'Downloads', 'K-Labs-Light-Titanium');
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp'
};

function serve(request, response) {
  const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
  const filename = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  const file = filename.startsWith(root + path.sep) && statSync(filename, { throwIfNoEntry: false })?.isFile();
  if (!file) { response.writeHead(404).end(); return; }
  response.writeHead(200, {
    'content-type': types[path.extname(filename)] || 'application/octet-stream',
    'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'"
  });
  createReadStream(filename).pipe(response);
}

// Show the real Settings DOM without creating a session or using customer data.
async function showSettings(page) {
  await page.evaluate(() => {
    for (const id of ['authScreen', 'accountAccessScreen', 'publicEntryScreen']) {
      const node = document.getElementById(id);
      if (node) node.style.display = 'none';
    }
    document.body.classList.remove('klabs-auth-resolving', 'klabs-logged-out', 'klabs-entry-choice');
    document.getElementById('app').style.display = 'block';
    document.querySelectorAll('.screen.active').forEach((node) => node.classList.remove('active'));
    document.getElementById('settingsScreen').classList.add('active');
    document.querySelectorAll('[data-nav]').forEach((button) => button.classList.toggle('active', button.dataset.nav === 'settingsScreen'));
  });
}

async function main() {
  const server = createServer(serve);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await playwright.chromium.launch({ channel: 'chrome', timeout: 10000 });
    mkdirSync(out, { recursive: true });
    for (const [size, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
      const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
      await context.route((url) => url.origin !== origin, (route) => route.abort());
      const page = await context.newPage();
      page.setDefaultTimeout(6000);
      await page.goto(origin);
      await showSettings(page);
      const appearance = page.locator('#settingsAppearanceCard');
      for (const [theme, value, background] of [['dark-carbon', 'dark', null], ['light-titanium', 'light', 'rgb(229, 230, 232)']]) {
        assert.equal(await appearance.evaluate((card) => card.open), false);
        assert.equal(await page.locator('#studioAppearance').isVisible(), false);
        const business = page.locator('#settingsBusinessProfileCard');
        const metrics = (card) => card.evaluate((element) => {
          const style = getComputedStyle(element);
          const title = getComputedStyle(element.querySelector('.settings-disclosure__title'));
          return [element.getBoundingClientRect().height, style.padding, title.fontSize, title.fontWeight];
        });
        assert.deepEqual(await metrics(appearance), await metrics(business));
        await business.locator('summary').click();
        await appearance.locator('summary').click();
        await page.waitForFunction(() => !document.getElementById('settingsBusinessProfileCard').open);
        await page.locator(`#studioAppearance [data-studio-appearance="${value}"]`).click();
        assert.equal(await page.locator('html').getAttribute('data-appearance'), value === 'light' ? 'light' : null);
        assert.equal(await page.locator('#settingsAppearanceCurrent').textContent(), value === 'light' ? 'Light Titanium' : 'Dark Carbon');
        if (background) {
          assert.equal(await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor), background);
          for (const icon of await page.locator('.bottom-nav button i, .bottom-nav button span').all()) {
            assert.equal(await icon.evaluate((element) => getComputedStyle(element).opacity), '1');
          }
        }
        await appearance.locator('summary').click();
        assert.equal(await page.locator('#studioAppearance').isVisible(), false);
        assert.deepEqual(await metrics(appearance), await metrics(business));
        await page.screenshot({ path: path.join(out, `${size}-${theme}-settings.png`), animations: 'disabled' });
        const account = page.locator('#settingsAccountCard');
        await account.evaluate((card) => {
          const form = card.querySelector('#settingsProfileForm');
          form.hidden = false;
          form.querySelector('#settingsProfileName').value = 'Sam Rivers';
          form.querySelector('#settingsProfileCountry').value = 'New Zealand';
          const billing = card.querySelector('#settingsBillingPanel');
          billing.parentElement.hidden = false;
          window.KLABS_BILLING.render(billing, {
            access: { access_state: 'paid' },
            sub: { status: 'active', stripe_customer_id: 'cus_synthetic', plan: 'monthly' },
          });
        });
        await account.locator('summary').click();
        assert.deepEqual(await account.locator('#settingsBillingPanel').evaluate((panel) => {
          const style = getComputedStyle(panel);
          return [style.display, style.paddingBlockStart, style.paddingBlockEnd];
        }), ['grid', '0px', '0px']);
        for (const control of await account.locator('button:visible, input:visible').all()) {
          assert.ok((await control.boundingBox()).height >= 44, await control.getAttribute('id'));
        }
        const accountFits = await account.evaluate((card) => card.scrollWidth <= card.clientWidth + 1);
        assert.ok(accountFits, `${size} ${theme} Account card fits the viewport`);
        await page.screenshot({ path: path.join(out, `${size}-${theme}-account.png`), animations: 'disabled' });
        await page.goto(`${origin}/kr-guide-layout/index.html`);
        const rod = page.locator('.rr-rod [aria-pressed="true"]');
        await rod.waitFor();
        if (background) {
          assert.deepEqual(await rod.evaluate((button) => {
            const style = getComputedStyle(button);
            return [style.color, style.backgroundColor];
          }), ['rgb(143, 31, 43)', 'rgb(243, 226, 229)']);
          await page.keyboard.press('Tab');
          const focused = await page.locator(':focus-visible').first().evaluate((element) => getComputedStyle(element).outlineWidth);
          assert.equal(focused, '2px');
        }
        await page.locator('.s-dia svg').scrollIntoViewIfNeeded();
        assert.equal(await page.locator('html').getAttribute('data-appearance'), value === 'light' ? 'light' : null);
        await page.screenshot({ path: path.join(out, `${size}-${theme}-workshop.png`), animations: 'disabled' });
        await page.goto(origin);
        await showSettings(page);
        assert.equal(await page.locator('#studioAppearance [aria-pressed="true"]').getAttribute('data-studio-appearance'), value);
      }
      await context.close();
    }
    console.log(`Saved Settings, Account and Workshop screenshots in ${out}`);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
