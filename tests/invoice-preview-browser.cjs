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
        window.KLABS_INVOICE_PDF = {
          isStandaloneIOS: () => false,
          prepare: () => Promise.resolve(),
          previewUrl: () => 'data:application/pdf;base64,JVBERi0xLjQK',
          print: node => { window.printCalled = true; window.printSource = node.outerHTML; },
          share: () => Promise.resolve('shared'),
          clear: () => {}
        };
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
                const element = document.querySelector(`#invoicePreviewBody .invoice-document ${selector}`);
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
          if (screenshots && [1440, 390].includes(viewport.width) && !title.includes('Invoice')) {
            const safeTitle = title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
            await page.screenshot({ path: path.join(screenshots, `document-${theme}-${viewport.width}-${safeTitle}.png`), fullPage: true });
          }
          const preview = page.locator('.document-preview-sheet:not([hidden])');
          const close = preview.locator('.component-sheet__close');
          const referenceText = await preview.locator(title.includes('Invoice') ? '#invoicePreviewBody .invoice-document' : '.invoice-preview__columns').innerText();
          assert.ok(referenceText.includes('KLABS10009'),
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
      const pdfFrame = sheet.locator('.invoice-preview__pdf-frame');
      await page.waitForFunction(() => !!document.querySelector('.invoice-preview__pdf-frame')?.src);
      assert.equal(await pdfFrame.isVisible(), true);
      assert.equal(await sheet.locator('.invoice-preview__toolbar').isHidden(), true,
        'the separate HTML pagination and zoom controls are not used for invoices');
      assert.ok((await sheet.locator('#invoicePreviewBody .invoice-document').innerText()).includes('KLABS10009'));
      assert.equal(await sheet.locator('[data-invoice-preview-action="print"]').isVisible(), true);
      assert.equal(await sheet.locator('[data-invoice-preview-action="share-pdf"]').isVisible(), true);
      await assertControls(sheet, false, true);
      await page.evaluate(() => { window.printCalled = false; window.printSource = ''; });
      await sheet.locator('[data-invoice-preview-action="print"]').click();
      await page.waitForFunction(() => window.printCalled);
      assert.equal(await page.evaluate(() => window.printSource),
        await sheet.locator('#invoicePreviewBody .invoice-document').evaluate(node => node.outerHTML),
        'Print uses the same invoice source as the generated preview PDF');

      const q69Components = [
        '1 × CTS Vapor Trail blank, 7 ft 3 in, 8–17 lb, 10–35 g',
        '1 × Fuji TVS reel seat, size 16, matte black',
        '1 × Pacific Bay cork grip, 250 mm, 27 mm butt',
        '1 × Pacific Bay cork foregrip, 65 mm, 25 mm',
        '1 × Fuji K-Series stripper guide, size 20, stainless frame',
        '1 × Fuji K-Series reduction guide, size 10, stainless frame',
        '5 × Fuji K-Series running guides, size 5.5, stainless frame',
        '1 × Fuji LG tip-top, size 5.5, 2.0 mm tube',
        '1 × Fuji hook keeper, size 8, black finish',
        '1 × Winding check, 27 mm, black anodised aluminium',
        '1 × Custom butt cap, 27 mm, black rubber'
      ];
      await page.evaluate(components => {
        const payments = [{ type: 'deposit', amount: 582, date: '2026-12-01' }];
        quote.payments = payments;
        quote.issuedInvoice = {
          ...window.syntheticInvoice,
          number: 'INV-Q69-1582', displayNumber: 'INV-1043', issuedDate: '2026-12-07',
          businessName: 'Example Rod Building', currency: 'NZD', total: 1582, delivery: 45,
          businessLines: ['Waitakaruru, Thames RD6', 'Waikato, New Zealand', 'kevin@example.test'],
          customerLines: ['Taylor Morgan', '18 Harbour Road', 'Whangārei 0110', 'taylor@example.test'],
          jobReference: 'KLABS10009', rod: '7 ft 3 in custom spinning rod', components,
          tax: { name: 'GST', rate: 15, amount: 206.35, registration: 'GST number 123-456-789' }, payments
        };
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openInvoicePreview();
      }, q69Components);
      await page.waitForFunction(() => !!document.querySelector('.invoice-preview__pdf-frame')?.src);
      const q69Text = await sheet.locator('#invoicePreviewBody .invoice-document').innerText();
      for (const expected of [...q69Components, 'Delivery (included in total)', 'Deposit received',
        '582.00 NZD', '1000.00 NZD', 'Example Rod Building', 'Thames RD6']) assert.ok(q69Text.includes(expected), expected);
      assert.match(await pdfFrame.getAttribute('src'), /^data:application\/pdf/);
      await page.evaluate(() => { window.printCalled = false; window.printSource = ''; });
      await sheet.locator('[data-invoice-preview-action="print"]').click();
      await page.waitForFunction(() => window.printCalled);
      assert.ok((await page.evaluate(() => window.printSource)).includes(q69Components[10]));

      await page.evaluate(() => {
        quote.issuedInvoice.payments = [{ type: 'deposit', amount: 582, date: '2026-12-01' },
          { type: 'balance', amount: 1000, date: '2026-12-02' }];
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openInvoicePreview();
      });
      await page.waitForFunction(() => !!document.querySelector('.invoice-preview__pdf-frame')?.src);
      assert.match(await sheet.locator('#invoicePreviewBody .invoice-document').innerText(), /Paid in full/i);
      assert.doesNotMatch(await sheet.locator('#invoicePreviewBody .invoice-document').innerText(), /DRAFT — NOT ISSUED/);

      await page.evaluate(() => {
        quote.payments = [{ type: 'deposit', amount: 582, date: '2026-12-01' }];
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openPaymentStatement();
      });
      await page.waitForFunction(() => !!document.querySelector('.invoice-preview__pdf-frame')?.src);
      assert.equal(await pdfFrame.isVisible(), true);
      assert.match(await sheet.locator('#invoicePreviewBody .invoice-document').innerText(), /Payment Statement/);

      await page.evaluate(() => {
        quote.issuedInvoice = null;
        document.querySelector('#invoicePreviewSheet').hidden = true;
        openInvoicePreview();
      });
      await page.waitForFunction(() => !!document.querySelector('.invoice-preview__pdf-frame')?.src);
      assert.match(await sheet.locator('#invoicePreviewBody .invoice-document').innerText(), /DRAFT — NOT ISSUED/);
      assert.equal(await sheet.locator('[data-invoice-preview-action="issue"]').isVisible(), true);
      assert.equal(await sheet.locator('.invoice-preview__pdf-frame').isVisible(), true);
      await page.close();
    }
    console.log(`PASS: ${engine} desktop and iPhone customer-document navigation; invoice PDF action wiring.`);
  } finally { await browser.close(); }
}
async function assertControls(sheet, draft, pdfPreview = false) {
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
  for (const name of ['closeIcon', ...(pdfPreview ? [] : ['zoom']), ...(draft ? ['issue'] : ['remove']), 'print']) {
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
