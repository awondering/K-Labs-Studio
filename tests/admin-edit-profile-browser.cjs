// Owner Administration Edit Profile and Resend Verification in a real browser engine: the production admin markup,
// stylesheets and scripts with a mocked Supabase client (no network, no real accounts). Desktop (1280 px) and iPhone
// (390 px, touch) layouts in light and dark appearance. Run with Chrome by default or INVITE_BROWSER=webkit for the
// Safari engine; set PROFILE_SCREENSHOTS to a folder to keep screenshots.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.join(__dirname, '..');
const source = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = source('index.html');
const screens = html.slice(html.indexOf('<section class="screen admin-access-screen" id="adminAccessScreen"'), html.indexOf('<p id="offlineReadyStatus"'));
const nav = html.match(/<nav class="bottom-nav">[\s\S]*?<\/nav>/)[0];
const ownerId = '11111111-1111-4111-8111-111111111111';
const unverified = {
  builder_user_id: '22222222-2222-4222-8222-222222222222', email: 'bevon@exmaple.com', email_confirmed: false,
  account_created_at: '2026-12-15T21:40:36Z', access_state: 'complimentary', can_write: false, access_source: 'complimentary',
  access_expires_at: '2026-12-29T21:40:46Z', blocked: false, entitlement_missing: false, can_manage_complimentary: true,
  entitlement_revision: '2026-12-15T21:40:53.445345+00:00', full_name: 'beon Jacobs', country_code: null
};
const verified = {
  ...unverified, builder_user_id: '33333333-3333-4333-8333-333333333333', email: 'aroha@example.com', email_confirmed: true,
  can_write: true, full_name: 'Aroha Ngata', country_code: 'NZ'
};

function mockClient(builders) {
  return `
    window.__invokes = [];
    window.__rows = ${JSON.stringify(builders)};
    window.KLABS_NAV = { goScreen(id) {
      document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
      const target = document.getElementById(id); if (target) target.hidden = false;
    } };
    window.KLABS_SUPABASE_CLIENT = {
      async rpc(name, args) {
        if (name === 'klabs_is_owner') return { data: true, error: null };
        if (name === 'admin_list_builders') {
          const q = (args.p_search || '').toLowerCase();
          return { data: window.__rows.filter((b) => !q || b.email.includes(q) || (b.full_name || '').toLowerCase().includes(q)), error: null };
        }
        if (name === 'admin_list_access_audit') return { data: [{ action: 'update_profile', created_at: '2026-12-18T01:00:00Z',
          admin_email: 'owner@example.com', reason: 'Name typo', previous_state: { full_name: 'beon Jacobs', email: 'bevon@exmaple.com' },
          new_state: { full_name: 'Bevon Jacobs', email: 'bevon@example.com', email_verified: false, verification: 'invitation_sent' } }], error: null };
        if (name === 'admin_list_access_notifications') return { data: [], error: null };
        throw new Error('unexpected rpc ' + name);
      },
      functions: { async invoke(fn, { body }) {
        window.__invokes.push({ fn, body });
        if (body.action === 'update_profile') {
          const row = window.__rows.find((b) => b.builder_user_id === body.targetUserId);
          Object.assign(row, { full_name: body.fullName || null, country_code: body.countryCode || null }, body.email ? { email: body.email } : {});
          return { data: { ok: true, message: 'Profile saved and recorded in Access History. A new invitation was sent to ' + (body.email || row.email) + '. The account stays unverified until the builder follows it. The earlier link no longer works.' }, error: null };
        }
        if (body.action === 'resend_verification') return { data: { ok: true, message: 'A new invitation was sent. Access is unchanged until the builder verifies.' }, error: null };
        return { data: { ok: false, error: 'unexpected' }, error: null };
      } }
    };`;
}

async function setup(browser, width, theme, builders) {
  const page = await browser.newPage({ viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: width < 500, isMobile: width < 500 && browser.browserType().name() !== 'firefox' && browser.browserType().name() === 'chromium' });
  await page.setContent(`<!doctype html><html data-appearance="${theme}"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main>${screens}</main>${nav}</body></html>`);
  for (const css of ['theme', 'layout', 'components', 'studio', 'appearance', 'admin-access']) await page.addStyleTag({ content: source(`css/${css}.css`) });
  await page.addScriptTag({ content: mockClient(builders) });
  await page.addScriptTag({ content: source('js/account-profile.js') });
  await page.addScriptTag({ content: source('js/admin-panel.js') });
  await page.evaluate((id) => window.KLABS_ADMIN_ACCESS.onAuthStateChanged({ user: { id } }), ownerId);
  await page.evaluate(() => window.KLABS_ADMIN_ACCESS.open());
  return page;
}

const tap = (page, locator, mobile) => mobile ? locator.tap() : locator.click();

async function main() {
  const safari = process.env.INVITE_BROWSER === 'webkit';
  const engine = safari ? 'WebKit' : 'Chrome';
  const browser = await (safari ? webkit : chromium).launch(safari ? {} : { channel: 'chrome' });
  const shots = process.env.PROFILE_SCREENSHOTS;
  try {
    for (const width of [1280, 390]) {
      const mobile = width < 500;
      for (const theme of ['dark', 'light']) {
        const page = await setup(browser, width, theme, [unverified, verified]);
        const label = `${engine} ${theme} ${width}px`;
        await tap(page, page.locator('.admin-builder-row', { hasText: 'beon Jacobs' }), mobile);
        const edit = page.getByRole('button', { name: 'Edit Profile' });
        const resend = page.getByRole('button', { name: 'Resend Verification' });
        assert.ok(await edit.isVisible(), `${label}: Edit Profile visible`);
        assert.ok(await resend.isVisible(), `${label}: Resend Verification visible for an unverified address`);
        for (const name of ['Change Expiry', 'Revoke Access', 'Block Builder', 'Delete Builder', 'Access History', 'Email History']) {
          assert.ok(await page.getByRole('button', { name, exact: true }).isVisible(), `${label}: existing ${name} still present`);
        }
        if (shots && theme === 'dark') await page.screenshot({ path: path.join(shots, `${engine}-${width}-1-builder.png`), fullPage: !mobile });

        // Cancel sends nothing and changes nothing.
        await tap(page, edit, mobile);
        const dialog = page.locator('#adminProfileDialog');
        assert.ok(await dialog.isVisible());
        assert.equal(await page.locator('#adminProfileName').inputValue(), 'beon Jacobs');
        assert.equal(await page.locator('#adminProfileEmail').inputValue(), 'bevon@exmaple.com');
        assert.equal(await page.locator('#adminProfileEmail').evaluate((e) => e.readOnly), false);
        await page.locator('#adminProfileName').fill('Someone Else');
        await tap(page, page.getByRole('button', { name: 'Cancel', exact: true }).last(), mobile);
        assert.ok(await dialog.isHidden());
        assert.equal(await page.evaluate(() => window.__invokes.length), 0);

        // Layout: the dialog fits the viewport, nothing overflows sideways and both actions are full touch targets.
        await tap(page, edit, mobile);
        assert.equal(await page.locator('#adminProfileName').inputValue(), 'beon Jacobs', `${label}: cancelled edit discarded`);
        const box = await page.locator('#adminProfileForm').boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width + 1, `${label}: dialog within width (${JSON.stringify(box)})`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, `${label}: no horizontal overflow`);
        for (const name of ['Save', 'Cancel']) {
          const b = await page.locator('#adminProfileDialog').getByRole('button', { name, exact: true }).boundingBox();
          assert.ok(b.height >= 40, `${label}: ${name} is ${b.height}px tall`);
        }
        await page.locator('#adminProfileName').fill('  Bevon   Jacobs ');
        const country = page.getByRole('combobox', { name: 'Country' });
        await country.fill('new zeal');
        await tap(page, page.locator('#adminProfileCountryList').getByRole('option', { name: 'New Zealand', exact: true }), mobile);
        await page.locator('#adminProfileEmail').fill('bevon@example.com');
        await page.locator('#adminProfileReason').fill('Name and email typed incorrectly at invitation');
        if (shots && theme === 'dark') await page.screenshot({ path: path.join(shots, `${engine}-${width}-2-edit-profile.png`) });
        await tap(page, page.getByRole('button', { name: 'Save', exact: true }), mobile);
        await page.waitForFunction(() => window.__invokes.length === 1);
        const sent = await page.evaluate(() => window.__invokes[0]);
        assert.equal(sent.fn, 'owner-admin');
        assert.deepEqual(sent.body, {
          action: 'update_profile', targetUserId: unverified.builder_user_id, fullName: 'Bevon Jacobs', countryCode: 'NZ',
          expected: { email: 'bevon@exmaple.com', fullName: 'beon Jacobs', countryCode: '' },
          reason: 'Name and email typed incorrectly at invitation', email: 'bevon@example.com'
        });
        await page.waitForFunction(() => !document.getElementById('adminProfileDialog').open);
        assert.equal(await page.locator('#adminBuilderEmail').textContent(), 'bevon@example.com', `${label}: still on the corrected builder`);
        assert.match(await page.locator('#adminChangeStatus').textContent(), /Profile saved[\s\S]*stays unverified/);
        assert.match(await page.locator('#adminBuilderDates').textContent(), /Bevon Jacobs[\s\S]*New Zealand/);
        await tap(page, page.getByRole('button', { name: 'Access History' }), mobile);
        assert.match(await page.locator('#adminAuditList').textContent(), /Name: “beon Jacobs” → “Bevon Jacobs”.*Email: bevon@exmaple\.com → bevon@example\.com \(unverified\).*New invitation sent/);
        if (shots && theme === 'dark') await page.screenshot({ path: path.join(shots, `${engine}-${width}-3-saved.png`), fullPage: !mobile });

        // Resend Verification goes through the existing confirmation dialog.
        await tap(page, resend, mobile);
        assert.match(await page.locator('#adminActionWarning').textContent(), /earlier link stops working/);
        await tap(page, page.locator('#adminActionSubmit'), mobile);
        await page.waitForFunction(() => window.__invokes.length === 2);
        assert.deepEqual(await page.evaluate(() => window.__invokes[1].body), { targetUserId: unverified.builder_user_id, reason: '', action: 'resend_verification' });

        // A verified builder: the address is read-only and there is no resend.
        await tap(page, page.getByRole('button', { name: 'Back to Builders' }), mobile);
        await tap(page, page.locator('.admin-builder-row', { hasText: 'Aroha Ngata' }), mobile);
        assert.ok(await page.getByRole('button', { name: 'Resend Verification' }).isHidden());
        await tap(page, page.getByRole('button', { name: 'Edit Profile' }), mobile);
        assert.equal(await page.locator('#adminProfileEmail').evaluate((e) => e.readOnly), true);
        assert.match(await page.locator('#adminProfileEmailNote').textContent(), /verified, so it cannot be changed here/);
        if (shots && theme === 'dark') await page.screenshot({ path: path.join(shots, `${engine}-${width}-4-verified.png`) });
        await tap(page, page.getByRole('button', { name: 'Save', exact: true }), mobile);
        assert.match(await page.locator('#adminProfileFeedback').textContent(), /No changes to save/);
        assert.equal(await page.evaluate(() => window.__invokes.length), 2);
        await page.close();
        console.log(`PASS ${label}: edit, cancel, save, audit display, resend, verified read-only, layout`);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
