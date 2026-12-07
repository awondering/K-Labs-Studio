// Run with PLAYWRIGHT_MODULE pointing to an installed Playwright module.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const playwright = require(process.env.PLAYWRIGHT_MODULE);

const root = path.join(__dirname, '..');
const screenshots = process.argv[2] || '';
if (screenshots && !(fs.existsSync(screenshots) && fs.statSync(screenshots).isDirectory())) {
  throw new Error(`Screenshots folder does not exist: ${screenshots}`);
}
const source = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
function extract(name) {
  const start = source.indexOf(`function ${name}(`);
  const end = source.indexOf('\nfunction ', start + 1);
  assert.ok(start >= 0 && end > start, name);
  return source.slice(start, end);
}
const functions = ['customerPaymentLabels', 'invoiceDocumentMarkup', 'invoiceDisplayNumber', 'readableInvoiceNumberForJob', 'issuedInvoiceRecordsForReadableNumber', 'isCustomerEmailAddress', 'invoiceEmailMessage', 'refreshInvoicePreview', 'syncDocumentPreviewViewport', 'updateInvoicePreview', 'openInvoicePreview',
  'openPaymentStatement', 'printInvoicePreview', 'printCustomerDocument', 'ensureViewQuoteSheet', 'showViewQuote', 'closeViewQuote',
  'scheduleViewQuoteViewportSync', 'bindViewQuoteViewportHandlers', 'unbindViewQuoteViewportHandlers', 'lockModalLayer', 'unlockModalLayer'].map(extract).join('\n');
const invoice = { number: `INV-${'a'.repeat(32)}-${Buffer.from('12345678-1234-1234-1234-123456789012').toString('hex')}`, issuedDate: '2026-11-11', businessName: 'K-Labs',
  businessLines: ['Synthetic address'], customerLines: ['Synthetic customer'], jobReference: 'KLABS10009',
  rod: 'Custom Fishing Rod', rodDetails: ['Blank: Northstar NS702'], components: ['2 × Fuji K-Series guides, size 16'], currency: 'NZD', total: 115,
  tax: { name: 'GST', rate: 15, amount: 15, registration: 'GST Number: SYNTHETIC' },
  payments: [{ type: 'deposit', amount: 25, date: '2026-11-10' }] };

async function main() {
  const engine = process.env.INVOICE_BROWSER || 'chromium';
  const browser = await playwright[engine].launch({ headless: true });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
      const page = await browser.newPage({ viewport });
      await page.route('http://invoice.test/**', route => {
        const pathname = new URL(route.request().url()).pathname;
        if (pathname === '/') return route.fulfill({ contentType: 'text/html', body:
          '<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/css/theme.css"><link rel="stylesheet" href="/css/layout.css"><link rel="stylesheet" href="/css/components.css"><link rel="stylesheet" href="/css/animations.css"><link rel="stylesheet" href="/css/studio.css"><link rel="stylesheet" href="/css/appearance.css"><link rel="stylesheet" href="/css/invoice-document.css"><body></body>' });
        if (pathname.startsWith('/css/') || pathname === '/assets/logo.svg') {
          return route.fulfill({ body: fs.readFileSync(path.join(root, pathname)),
            contentType: pathname.endsWith('.css') ? 'text/css' : 'image/svg+xml' });
        }
        return route.abort();
      });
      await page.goto('http://invoice.test/', { waitUntil: 'load' });
      await page.evaluate(data => {
        window.syntheticInvoice = data;
        window.quote = { issuedInvoice: data, quoteNumber:data.jobReference, payments: data.payments };
        window.$ = id => document.getElementById(id);
        window.roundMoney = n => Math.round(n * 100) / 100;
        window.numberOrZero = n => Number(n) || 0;
        window.localDateInputValue = () => '2026-11-15';
        window.escapeHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
          .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        window.viewQuoteViewportBound = false;
        window.viewQuoteViewportRaf = 0;
        window.modalLockDepth = 0;
        window.modalLockedScrollY = 0;
        window.modalReturnFocusEl = null;
        window.updateWorkshopBackToTopVisibility = () => {};
        window.customerQuoteSummaryMarkup = () => `<div class="view-quote">
          <header class="invoice-document__header"><div class="view-quote__business"><img class="view-quote__logo" src="/assets/logo.svg" alt=""><div><strong>Northstar Custom Rods</strong></div></div>
            <div class="invoice-document__heading"><h3>${window.previewName}</h3></div></header>
          <section class="invoice-document__details"><div><h4 class="invoice-document__label">Customer</h4><div class="invoice-document__address"><p>Synthetic Customer</p></div></div>
            <dl class="invoice-document__metadata"><div><dt>Reference</dt><dd>KLABS10009</dd></div></dl></section>
          <div class="view-quote__row"><span>Rod</span><strong>Custom fishing rod</strong></div>
          <div class="quote-preview-parts"><span>Components</span><ul class="customer-document-components"><li>2 × Fuji K-Series guides, size 16</li></ul></div>
          <div class="view-quote__pricing"><div class="view-quote__total"><span>Total Price</span><strong>NZD 1,150.00</strong></div></div>
        </div>`;
        window.blockedByPendingPricing = () => false;
        window.customerInvoicePreviewMarkup = () => invoiceDocumentMarkup(
          { ...window.syntheticInvoice, number: '', issuedDate: '' }, window.syntheticInvoice.payments, false, true);
        window.customerDocumentLabels = () => ({ title: window.previewName, ariaLabel: window.previewName, closeLabel: 'Close ' + window.previewName });
        const opener = document.createElement('button');
        opener.id = 'buildOpener';
        opener.textContent = 'Originating build';
        document.body.append(opener);
      }, invoice);
      await page.addScriptTag({ content: functions });
      for (const theme of ['dark', 'light']) {
        for (const title of ['Customer Quote', 'Build Confirmation', 'Completed Build Summary',
          'Draft Invoice', 'Issued Invoice', 'Part-paid Invoice', 'Paid-in-full Invoice']) {
          await page.evaluate(({ theme, title }) => {
            document.documentElement.dataset.appearance = theme;
            document.querySelector('#buildOpener').focus();
            window.previewName = title;
            if (title.includes('Invoice')) {
              if (title === 'Draft Invoice') quote.issuedInvoice = null;
              else {
                const payments = title === 'Paid-in-full Invoice'
                  ? [{ type: 'balance', amount: 115, date: '2026-11-11' }]
                  : [{ type: 'deposit', amount: 25, date: '2026-11-10' }];
                quote.issuedInvoice = { ...window.syntheticInvoice, payments };
                quote.payments = payments;
              }
              openInvoicePreview();
            } else showViewQuote();
          }, { theme, title });
          if (title.includes('Invoice')) {
            const invoiceContrast = await page.evaluate(() => {
              const luminance = color => {
                const values = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => value / 255)
                  .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
                return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
              };
              const selectors = ['.invoice-document__brand span', '.invoice-document__heading h3', '.invoice-document__label',
                '.invoice-document__components-heading', '.invoice-document__detail', '.customer-document-components > li'];
              return Object.fromEntries(selectors.map(selector => {
                const element = document.querySelector(`#invoicePreviewSheet ${selector}`);
                const color = getComputedStyle(element).color;
                const dark = Math.min(luminance(color), 1);
                return [selector, { color, ratio: 1.05 / (dark + .05) }];
              }));
            });
            for (const [selector, result] of Object.entries(invoiceContrast)) {
              assert.ok(result.ratio >= 4.5, `${theme} ${viewport.width}px ${title} ${selector} contrast ${result.ratio}: ${result.color}`);
            }
          } else {
            const textContrast = await page.evaluate(() => {
              const luminance = (color) => {
                const values = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => value / 255)
                  .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
                return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
              };
              const selectors = ['.view-quote__business strong', '.invoice-document__label', '.quote-preview-parts > span',
                '.customer-document-components > li', '.invoice-document__metadata dd', '.view-quote__pricing strong'];
              return Object.fromEntries(selectors.map(selector => {
                const element = document.querySelector(`#invoicePreviewSheet ${selector}`);
                const color = getComputedStyle(element).color;
                const light = Math.max(luminance(color), 1), dark = Math.min(luminance(color), 1);
                return [selector, { color, ratio: (light + .05) / (dark + .05) }];
              }));
            });
            for (const [selector, result] of Object.entries(textContrast)) {
              assert.ok(result.ratio >= 4.5, `${theme} ${viewport.width}px ${title} ${selector} contrast ${result.ratio}: ${result.color}`);
            }
          }
          if (screenshots && [1440, 390].includes(viewport.width)) {
            const safeTitle = title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
            await page.screenshot({ path: path.join(screenshots, `document-${theme}-${viewport.width}-${safeTitle}.png`), fullPage: true });
          }
          const preview = page.locator('.document-preview-sheet:not([hidden])');
          const close = preview.locator('.component-sheet__close');
          assert.ok((await preview.locator('.invoice-preview__columns').innerText()).includes('KLABS10009'),
            `${theme} ${viewport.width}px ${title} retains the existing job reference`);
          const geometry = await preview.evaluate(panel => {
            panel.style.paddingTop = '60px'; // Simulate the safe-area padding on a notched phone.
            const scroll = panel.querySelector('.component-sheet__body, .invoice-preview__viewport');
            const spacer = document.createElement('div');
            spacer.style.flex = '0 0 150vh';
            spacer.style.height = '150vh';
            scroll.append(spacer);
            const button = panel.querySelector('.component-sheet__close');
            const before = button.getBoundingClientRect();
            scroll.scrollTop = scroll.scrollHeight;
            const after = button.getBoundingClientRect();
            const target = document.elementFromPoint(after.x + after.width / 2, after.y + after.height / 2);
            const result = { scrolled: scroll.scrollTop > 0, stable: before.top === after.top,
              accessible: after.top >= panel.getBoundingClientRect().top + 60 && after.height >= 44 && button.contains(target) };
            spacer.remove();
            panel.style.removeProperty('padding-top');
            return result;
          });
          assert.deepEqual(geometry, { scrolled: true, stable: true, accessible: true }, `${theme} ${viewport.width}px ${title}`);
          await close.click();
          assert.equal(await preview.count(), 0);
          assert.equal(await page.evaluate(() => document.activeElement.id), 'buildOpener');
        }
      }
      await page.evaluate(() => { document.documentElement.dataset.appearance = 'dark'; });
      await page.evaluate(() => openInvoicePreview());
      const sheet = page.locator('#invoicePreviewSheet');
      const paper = sheet.locator('.invoice-preview__paper');
      const stage = sheet.locator('.invoice-preview__viewport');
      await assertFits(page, paper, stage);
      assert.equal(await page.evaluate(() => window.devicePixelRatio > 0 && window.visualViewport.scale === 1), true);
      assert.ok(await sheet.locator('.invoice-preview__pagination').isHidden());
      // Q41: the only payment is the deposit, so the invoice says "Deposit received" - as the Build Confirmation and email do.
      for (const label of ['Total including GST', 'Deposit received', 'Balance owing', 'Payments received']) {
        assert.ok((await sheet.locator('.invoice-preview__columns').innerText()).toLowerCase().includes(label.toLowerCase()), label);
      }
      for (const action of ['close', 'print']) assert.equal(await sheet.locator(`[data-invoice-preview-action="${action}"]`).last().isVisible(), true);
      for (const selector of ['[data-invoice-preview-action="print"]', '[data-invoice-preview-action="zoom"]',
        '.component-sheet__close']) {
        const bounds = await sheet.locator(selector).boundingBox();
        assert.ok(bounds && bounds.x >= 0 && bounds.y >= 0 &&
          bounds.x + bounds.width <= viewport.width && bounds.y + bounds.height <= viewport.height, selector);
      }
      assert.equal(await sheet.locator('[data-invoice-preview-action="issue"]').isHidden(), true);
      await assertControls(sheet, false);
      const onPage = await page.evaluate(() => {
        const bounds = document.querySelector('.invoice-preview__paper').getBoundingClientRect();
        return ['.invoice-document__financial', '.invoice-document__payments', '.invoice-document__footer'].every(selector => {
          const rect = document.querySelector(`.invoice-preview__columns ${selector}`).getBoundingClientRect();
          return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
            rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1;
        });
      });
      assert.equal(onPage, true, 'Totals, payments and footer must fit on the visible page');
      assert.doesNotMatch(await sheet.locator('.invoice-preview__columns').innerText(), /DRAFT — NOT ISSUED/);
      await page.evaluate(() => {
        window.openInfoDialog = (title, message) => { window.printFailure = `${title}: ${message}`; };
        const create = document.createElement.bind(document);
        document.createElement = function(name, ...args) {
          const element = create(name, ...args);
          if (name === 'iframe') element.addEventListener('load', () => {
            element.contentWindow.print = () => { window.printCalled = true; };
          }, { once: true });
          return element;
        };
      });
      await sheet.locator('[data-invoice-preview-action="print"]').click();
      await page.waitForFunction(() => window.printCalled || window.printFailure);
      assert.equal(await page.evaluate(() => window.printFailure || ''), '');
      const issuedPrint = await page.locator('iframe.invoice-preview__print-frame').evaluate(frame => frame.contentDocument.body.innerHTML);
      assert.doesNotMatch(issuedPrint, /DRAFT — NOT ISSUED/);
      assert.ok(issuedPrint.includes(invoice.number));
      await page.locator('iframe.invoice-preview__print-frame').evaluate(frame => frame.remove());
      await page.evaluate(() => { window.printCalled = false; });
      await sheet.locator('[data-invoice-preview-action="zoom"]').click();
      assert.equal(await sheet.locator('[data-invoice-preview-action="zoom"]').innerText(), 'Fit page');
      assert.ok((await paper.boundingBox()).width > viewport.width / 2);
      await sheet.locator('[data-invoice-preview-action="zoom"]').click();
      await assertFits(page, paper, stage);
      await page.evaluate(() => {
        quote.issuedInvoice.payments = [{ type: 'deposit', amount: 25, date: '2026-11-10' },
          { type: 'balance', amount: 90, date: '2026-11-11' }];
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openInvoicePreview();
      });
      assert.match(await sheet.locator('.invoice-preview__columns').innerText(), /Paid in full/i);
      assert.doesNotMatch(await sheet.locator('.invoice-preview__columns').innerText(), /DRAFT — NOT ISSUED/);
      await page.evaluate(() => {
        quote.payments = Array.from({ length: 75 }, (_, i) =>
          ({ type: i === 0 ? 'deposit' : 'balance', amount: 1, date: '2026-11-10' }));
        quote.issuedInvoice.customerLines.push('long-address-'.repeat(60));
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openPaymentStatement();
      });
      const count = await sheet.locator('.invoice-preview__counter').innerText();
      const total = Number(count.match(/of (\d+)/)[1]);
      assert.ok(total > 1, count);
      if (viewport.width <= 600) {
        await sheet.locator('[data-invoice-preview-action="zoom"]').click();
        await stage.evaluate(element => { element.scrollLeft = element.scrollWidth; });
        assert.ok(await stage.evaluate(element => element.scrollLeft > 0), 'actual-size view can scroll horizontally on iPhone width');
        await sheet.locator('[data-invoice-preview-action="next"]').click();
        assert.equal(await sheet.locator('.invoice-preview__counter').innerText(), 'Page 2 of ' + total);
        assert.equal(await stage.evaluate(element => element.scrollLeft), 0,
          'changing pages resets the prior page pan so page 2 starts unshifted');
        await sheet.locator('[data-invoice-preview-action="previous"]').click();
        await sheet.locator('[data-invoice-preview-action="zoom"]').click();
      }
      const visibleRows = new Set();
      const visibleCharacters = new Set();
      for (let n = 1; n <= total; n++) {
        if (n > 1) await sheet.locator('[data-invoice-preview-action="next"]').click();
        assert.equal(await sheet.locator('.invoice-preview__counter').innerText(), `Page ${n} of ${total}`);
        await assertFits(page, paper, stage);
        const rows = await page.evaluate(() => {
          const paper = document.querySelector('.invoice-preview__paper').getBoundingClientRect();
          return Array.from(document.querySelectorAll('.invoice-preview__payment-row:not(.invoice-preview__payment-row--header)'), (row, index) => {
            const rect = row.getBoundingClientRect();
            return rect.left >= paper.left - 1 && rect.right <= paper.right + 1 &&
              rect.top >= paper.top - 1 && rect.bottom <= paper.bottom + 1 ? index : -1;
          }).filter(index => index >= 0);
        });
        rows.forEach(index => visibleRows.add(index));
        const characters = await page.evaluate(() => {
          const paper = document.querySelector('.invoice-preview__paper').getBoundingClientRect();
          const text = document.querySelector('.invoice-preview__columns .invoice-document__address p:last-child').firstChild;
          const range = document.createRange();
          return Array.from({ length: text.length }, (_, index) => {
            range.setStart(text, index);
            range.setEnd(text, index + 1);
            const rect = range.getBoundingClientRect();
            return rect.left >= paper.left - 1 && rect.right <= paper.right + 1 &&
              rect.top >= paper.top - 1 && rect.bottom <= paper.bottom + 1 ? index : -1;
          }).filter(index => index >= 0);
        });
        characters.forEach(index => visibleCharacters.add(index));
      }
      assert.equal(visibleRows.size, 75, 'Every payment row must be fully visible on a navigable page');
      assert.equal(visibleCharacters.size, 'long-address-'.length * 60, 'Long customer details must not be clipped');
      assert.equal(await sheet.locator('[data-invoice-preview-action="next"]').isDisabled(), true);
      assert.equal(await sheet.locator('.invoice-preview__payment-row:not(.invoice-preview__payment-row--header)').count(), 75);
      assert.equal(await sheet.locator('[data-invoice-preview-action="print"]').isVisible(), true);
      await sheet.locator('[data-invoice-preview-action="previous"]').click();
      assert.equal(await sheet.locator('.invoice-preview__counter').innerText(), `Page ${total - 1} of ${total}`);
      await page.setViewportSize({ width: viewport.width - 30, height: viewport.height - 30 });
      await page.waitForFunction(() => {
        const paper = document.querySelector('.invoice-preview__paper').getBoundingClientRect();
        const viewport = document.querySelector('.invoice-preview__viewport').getBoundingClientRect();
        return paper.bottom <= viewport.bottom + 1 && paper.right <= viewport.right + 1;
      });
      await assertFits(page, paper, stage);
      await page.setViewportSize(viewport);
      await page.waitForFunction(() => {
        const paper = document.querySelector('.invoice-preview__paper').getBoundingClientRect();
        const viewport = document.querySelector('.invoice-preview__viewport').getBoundingClientRect();
        return paper.bottom <= viewport.bottom + 1 && paper.right <= viewport.right + 1;
      });
      await page.evaluate(() => {
        quote.issuedInvoice = null;
        window.customerInvoicePreviewMarkup = () => invoiceDocumentMarkup(
          { ...window.syntheticInvoice, number: '', issuedDate: '' }, window.syntheticInvoice.payments, false, true);
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openInvoicePreview();
      });
      assert.equal(await sheet.locator('[data-invoice-preview-action="issue"]').isVisible(), true);
      assert.equal(await sheet.locator('[data-invoice-preview-action="print"]').isVisible(), true);
      await assertControls(sheet, true);
      assert.ok((await sheet.locator('.invoice-preview__columns').innerText()).includes('DRAFT — NOT ISSUED'));
      await sheet.locator('[data-invoice-preview-action="print"]').click();
      await page.waitForFunction(() => window.printCalled || window.printFailure);
      assert.equal(await page.evaluate(() => window.printFailure || ''), '');
      const printed = await page.locator('iframe.invoice-preview__print-frame').evaluate(frame => frame.contentDocument.body.innerHTML);
      assert.match(printed, /DRAFT — NOT ISSUED/);
      assert.doesNotMatch(printed, /invoice-preview__columns|transform:|Invoice number|Issue date/);
      assert.equal(await page.evaluate(() => !!quote.issuedInvoice), false);
      await page.close();
    }
    console.log(`PASS: ${engine} MacBook and iPhone A4 fit, zoom, fixed actions and multi-page navigation.`);
  } finally { await browser.close(); }
}
async function assertControls(sheet, draft) {
  const controls = await sheet.evaluate(root => {
    const box = element => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height,
        fits: element.scrollWidth <= element.clientWidth };
    };
    const action = name => root.querySelector(`[data-invoice-preview-action="${name}"]`);
    return {
      panel: box(root.querySelector('.component-sheet__panel')),
      closeIcon: box(root.querySelector('.component-sheet__close')),
      zoom: box(action('zoom')),
      bottomClose: !!root.querySelector('.invoice-preview__actions [data-invoice-preview-action="close"]'),
      remove: box(action('remove')),
      issue: box(action('issue')), print: box(action('print')),
      issuePrimary: action('issue').classList.contains('primary-action'),
      printSecondary: action('print').classList.contains('ghost-action')
    };
  });
  for (const name of ['closeIcon', 'zoom', ...(draft ? ['issue'] : ['remove']), 'print']) {
    assert.ok(controls[name].width >= 44 && controls[name].height >= 44 && controls[name].fits,
      `${name}: ${JSON.stringify(controls[name])}`);
    assert.ok(controls[name].x >= controls.panel.x &&
      controls[name].x + controls[name].width <= controls.panel.x + controls.panel.width, name);
  }
  assert.equal(controls.bottomClose, false);
  if (draft) {
    assert.equal(controls.issue.height, controls.print.height);
    assert.ok(controls.issue.x + controls.issue.width <= controls.print.x);
    assert.equal(controls.remove.height, 0);
  } else {
    assert.ok(controls.remove.y >= controls.print.y + controls.print.height);
  }
  assert.ok(controls.issuePrimary && controls.printSecondary);
}
async function assertFits(page, paper, viewport) {
  const a = await paper.boundingBox();
  const b = await viewport.boundingBox();
  assert.ok(a && b && a.x >= b.x - 1 && a.y >= b.y - 1 &&
    a.x + a.width <= b.x + b.width + 1 && a.y + a.height <= b.y + b.height + 1,
  JSON.stringify({ paper: a, viewport: b, size: page.viewportSize() }));
  assert.ok(Math.abs((a.x + a.width / 2) - (b.x + b.width / 2)) <= 1,
    `Paper is not centred: ${JSON.stringify({ paper: a, viewport: b })}`);
  assert.ok(Math.abs(a.width / a.height - 210 / 297) < 0.01);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
