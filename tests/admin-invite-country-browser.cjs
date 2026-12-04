const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.join(__dirname, '..');
const source = file => fs.readFileSync(path.join(root, file), 'utf8');
const form = source('index.html').match(/<form id="adminInviteForm"[\s\S]*?<\/form>/)?.[0];
assert.ok(form);

async function main() {
  const safariEngine = process.env.INVITE_BROWSER === 'webkit';
  const browser = await (safariEngine ? webkit : chromium).launch(safariEngine ? {} : { channel: 'chrome' });
  try {
    for (const width of [390, 1280]) {
      for (const theme of ['dark', 'light']) {
        const page = await browser.newPage({ viewport: { width, height: 820 }, hasTouch: width < 500 });
        await page.setContent(`<!doctype html><html data-appearance="${theme}"><body><section class="admin-access-screen">${form}</section></body></html>`);
        for (const css of ['theme', 'components', 'studio', 'appearance', 'admin-access']) {
          await page.addStyleTag({ content: source(`css/${css}.css`) });
        }
        await page.addScriptTag({ content: source('js/account-profile.js') });
        await page.addScriptTag({ content: source('js/admin-panel.js') });
        const input = page.getByRole('combobox', { name: 'Country (optional)' });
        assert.equal(await input.inputValue(), '');
        assert.equal(await input.getAttribute('aria-required'), null);
        await input.click();
        const list = page.getByRole('listbox');
        assert.ok(await list.isVisible());
        const options = list.getByRole('option');
        const names = await options.allTextContents();
        assert.equal(names.length, 249);
        assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en')));
        const boxes = await options.evaluateAll(rows => rows.slice(0, 2).map(row => {
          const rect = row.getBoundingClientRect();
          return { y: rect.y, height: rect.height, transform: getComputedStyle(row).textTransform };
        }));
        assert.equal(boxes[0].transform, 'none');
        assert.ok(boxes[0].height >= 44 && boxes[1].y >= boxes[0].y + boxes[0].height);
        await input.fill('canad');
        const canada = list.getByRole('option', { name: 'Canada', exact: true });
        if (width < 500) await canada.tap();
        else await canada.click();
        assert.equal(await input.inputValue(), 'Canada');
        assert.equal(await input.getAttribute('data-country-code'), 'CA');
        assert.ok(await list.isHidden());
        await input.fill('');
        assert.equal(await input.getAttribute('data-country-code'), '');
        if (process.env.INVITE_SCREENSHOTS) {
          await page.screenshot({ path: path.join(process.env.INVITE_SCREENSHOTS, `invite-country-${theme}-${width}.png`) });
        }
        await page.close();
        console.log(`PASS ${theme} ${width}px: individual alphabetical rows, selection and clearing`);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
