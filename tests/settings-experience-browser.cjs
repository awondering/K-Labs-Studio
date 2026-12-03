// Run with PLAYWRIGHT_MODULE pointing to Playwright. Uses local source and fictional data only.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdirSync, statSync } = require('node:fs');
const path = require('node:path');
const { homedir } = require('node:os');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const output = process.env.SETTINGS_SHOTS || path.join(homedir(), 'Downloads', 'K-Labs-Studio-v338');
const origin = 'http://localhost';
const current = (page) => page.locator('#demoChapterLabel').textContent();
const appearanceKey = 'klabs-studio-appearance';
const privateKey = 'klabs-settings-verification-sentinel';
const demos = [
  ['demoStartSettingsBtn', 'BUSINESS SETTINGS', "That's Studio Settings"],
  ['demoStartComponentsBtn', 'COMPONENTS LIBRARY', "That's the library"],
  ['demoStartBtn', 'ROD STUDIO', "That's the job"],
  ['demoStartWorkshopBtn', 'WORKSHOP', "That's the Workshop"],
];

async function open(browser, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  let baseline = null;
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || route.request().method() !== 'GET') return route.abort();
    const filename = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    if (baseline?.has(filename)) {
      const contentType = filename.endsWith('.css') ? 'text/css' : 'text/html';
      return route.fulfill({ contentType, body: baseline.get(filename) });
    }
    const file = path.resolve(root, filename);
    if (!file.startsWith(root + path.sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return route.abort();
    return route.fulfill({ path: file });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  return { page, context, useBaseline: (files) => { baseline = files; } };
}

async function showAccount(page) {
  // Wait for the real public entry to settle before presenting the synthetic Account fixture.
  // The public entry lives inside Home, so the screen switch below hides it.
  await page.locator('#publicExploreBtn').waitFor({ state: 'visible' });
  await page.evaluate(() => {
    const required = (id) => {
      const element = document.getElementById(id);
      if (!element) throw new Error(`Account verification requires #${id}`);
      return element;
    };
    required('authScreen').style.display = 'none';
    required('accountAccessScreen').hidden = true;
    document.body.classList.remove('klabs-auth-resolving', 'klabs-logged-out', 'klabs-entry-choice');
    required('app').style.display = '';
    document.querySelectorAll('.screen.active').forEach((screen) => screen.classList.remove('active'));
    required('settingsScreen').classList.add('active');
    required('settingsAccountEmail').textContent = 'sam@example.com';
    const form = required('settingsProfileForm');
    form.hidden = false;
    required('settingsProfileName').value = 'Sam Rivers';
    required('settingsProfileCountry').value = 'New Zealand';
    const billing = required('settingsBillingPanel');
    billing.parentElement.hidden = false;
    window.KLABS_BILLING.render(billing, {
      access: { access_state: 'paid', can_write: true },
      sub: { status: 'active', stripe_customer_id: 'cus_synthetic', plan: 'monthly', paid_through: '2027-01-23' },
    });
  });
  const card = page.locator('#settingsAccountCard');
  await card.locator('summary').click();
  for (const control of await card.locator('input:visible, button:visible').all()) {
    const box = await control.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44, await control.getAttribute('id'));
  }
  assert.ok(await card.evaluate((element) => element.scrollWidth <= element.clientWidth + 1));
  return card;
}

async function showMenu(page) {
  await page.goto(origin);
  await page.locator('#publicExploreBtn').click();
  const menu = page.locator('#demoIntro');
  await menu.waitFor();
  assert.deepEqual(await menu.locator('.demo-intro__start').allTextContents(), demos.map(([, name]) => name));
  assert.equal(await menu.locator('.ghost-action').count(), 1);
  const styles = await menu.locator('.demo-intro__start').evaluateAll((buttons) => buttons.map((button) => {
    const rect = button.getBoundingClientRect();
    const css = getComputedStyle(button);
    return [rect.width, rect.height, css.fontFamily, css.fontSize, css.fontWeight, css.padding, css.backgroundImage];
  }));
  assert.ok(styles[0][1] >= 44);
  for (const style of styles) assert.deepEqual(style, styles[0]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function checkLayouts(browser, baseline) {
  for (const [size, viewport] of [['desktop', { width: 1440, height: 900 }], ['iphone', { width: 390, height: 844 }]]) {
    const { page, context, useBaseline } = await open(browser, viewport);
    for (const theme of ['dark', 'light']) {
      useBaseline(null);
      await page.goto(origin);
      await page.evaluate(([key, value]) => localStorage.setItem(key, value), [appearanceKey, theme]);
      await page.reload();
      const card = await showAccount(page);
      const height = (await card.boundingBox()).height;
      await card.screenshot({ path: path.join(output, `${size}-${theme}-account.png`) });
      await card.locator('summary').click();
      assert.equal(await card.locator('#settingsProfileForm').isVisible(), false);
      useBaseline(baseline);
      await page.goto(origin);
      const old = await showAccount(page);
      const previous = (await old.boundingBox()).height;
      await old.screenshot({ path: path.join(output, `${size}-${theme}-account-v337.png`) });
      console.log(`${size} ${theme} Account: ${Math.round(previous)}px → ${Math.round(height)}px (${((previous - height) / previous * 100).toFixed(1)}% shorter)`);
      if (size === 'desktop') assert.ok(height < previous, 'Desktop Account must be shorter than v337');
      useBaseline(null);
      await showMenu(page);
      await page.locator('#demoIntro .demo-intro__card').screenshot({ path: path.join(output, `${size}-${theme}-menu.png`) });
    }
    await context.close();
  }
}

async function waitForFinish(page, expected) {
  await page.waitForFunction((prefix) => {
    const caption = document.getElementById('demoCaption').textContent;
    return caption.startsWith(prefix) || caption.startsWith('Demonstration paused. Press Replay');
  }, expected, { timeout: 420000 });
  assert.ok((await page.locator('#demoCaption').textContent()).startsWith(expected));
}

async function checkPlayback(browser, mobile) {
  const { page, context } = await open(browser, mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  page.on('console', (line) => {
    if (line.text().includes('The demonstration stopped')) console.error(line.text());
  });
  for (const [id, name, finished] of mobile ? demos.slice(0, 1) : demos) {
    await page.goto(origin);
    await page.evaluate(([appearance, marker]) => {
      localStorage.setItem(appearance, 'dark');
      localStorage.setItem(marker, 'preserve');
    }, [appearanceKey, privateKey]);
    await showMenu(page);
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), privateKey), null);
    assert.ok(await page.evaluate(() => window.KLABS_DEMO.isolated && !window.KLABS_SUPABASE_CLIENT));
    await page.locator(`#${id}`).click();
    const speed = page.locator('#demoSpeed');
    assert.deepEqual(await speed.locator('option').evaluateAll((options) => options.map((option) => option.value)), ['0.75', '1', '1.5', '2']);
    assert.equal(await speed.inputValue(), '1');
    if (id === 'demoStartSettingsBtn') {
      await speed.selectOption('0.75');
      await page.locator('#demoPlayPauseBtn').click();
      await page.waitForFunction(() => document.getElementById('demoCaption').textContent.startsWith('Paused.'));
      const paused = await current(page);
      await speed.selectOption('1.5');
      assert.equal(await current(page), paused);
      await page.locator('#demoPlayPauseBtn').click();
    }
    await speed.selectOption('2');
    await waitForFinish(page, finished);
    if (id === 'demoStartSettingsBtn') {
      assert.equal(await page.locator('#settingsTaxRegistrationLabel').textContent(), 'VAT Number');
      assert.equal(await page.locator('#settingsCurrency').inputValue(), 'GBP');
      assert.equal(await page.locator('#settingsTaxRate').inputValue(), '20');
      const quote = await page.locator('#viewQuoteSheet').innerText();
      assert.match(quote, /Harbourline Rodworks/);
      assert.match(quote, /VAT/);
      assert.match(quote, /£300\.00/);
      assert.equal(await page.locator('html').getAttribute('data-appearance'), 'light');
      assert.equal(await page.locator('#settingsAdminEntry').isVisible(), false);
      await page.screenshot({ path: path.join(output, `${mobile ? 'iphone' : 'desktop'}-settings-quote.png`) });
      await Promise.all([page.waitForEvent('framenavigated'), page.locator('[data-demo-settings-chapter="4"]').click()]);
      await speed.waitFor();
      assert.equal(await speed.inputValue(), '2');
      await Promise.all([page.waitForEvent('framenavigated'), page.locator('#demoReplayBtn').click()]);
      await speed.waitFor();
      assert.equal(await speed.inputValue(), '2');
    }
    await Promise.all([page.waitForEvent('framenavigated'), page.locator('#demoPlayerExitBtn').click()]);
    await page.locator('#publicExploreBtn').waitFor();
    assert.equal(await page.locator('html').getAttribute('data-appearance'), null);
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), privateKey), 'preserve');
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), appearanceKey), 'dark');
    console.log(`PASS ${mobile ? 'iPhone' : 'desktop'} ${name}`);
  }
  await context.close();
}

async function main() {
  const baseline = new Map(['index.html', 'css/studio.css', 'css/components.css'].map((file) => [
    file, execFileSync('git', ['show', `e851b5e:${file}`], { cwd: root, encoding: 'utf8' }),
  ]));
  const browser = await chromium.launch({ channel: 'chrome', timeout: 10000 });
  try {
    mkdirSync(output, { recursive: true });
    await checkLayouts(browser, baseline);
    await checkPlayback(browser, false);
    await checkPlayback(browser, true);
    console.log(`Screenshots: ${output}`);
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
