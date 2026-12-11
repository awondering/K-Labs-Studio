const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const pdfMake = require('../js/vendor/pdfmake/pdfmake-0.2.20.min.js');

pdfMake.addVirtualFileSystem(require('../js/vendor/pdfmake/vfs_fonts.js'));
const source = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const ui = source('js/ui.js');
const emailAction = ui.slice(ui.indexOf('function isCustomerEmailAddress('), ui.indexOf('function printInvoicePreview('));
const pdfScript = source('js/invoice-pdf.js');

function harness({ fileSupport = true, result = 'share', clipboardFails = false, paid = false, signature = false, jobTitle = '', componentCount = 0, componentDescriptions = null, customerLines = null, businessFooterLines = null, financialRows = null, paymentHistoryRows = null, userAgent = 'Macintosh' } = {}) {
  const invoice = { number: 'invoice-original', displayNumber: 'INV-1042', jobReference:'KLABS10009', total: 115 };
  const quote = { issuedInvoice: invoice, quoteNumber:'KLABS10009', buildNumber:'BUILD-909', email: 'buyer+rods@example.test', customerName: 'Synthetic Buyer', payments: [{ amount: 25 }] };
  const documentKind = ({ 'Customer Quote': 'Quote', 'Build Confirmation': 'Build-Confirmation', 'Build Summary': 'Build-Summary' })[jobTitle] || '';
  const block = (textContent) => ({ textContent, classList: { contains: () => false } });
  const row = (label, value) => ({
    querySelector: (key) => block(key === 'dt' ? label : value),
    classList: { contains: () => false }
  });
  const footer = { querySelector: () => block('Example Rods'), querySelectorAll: () => businessFooterLines?.length ? [{
    querySelectorAll: () => businessFooterLines.map(value => block(value))
  }] : [] };
  const componentRows = Array.from({length: componentCount}, (_, index) => block(componentDescriptions?.[index] || `${index + 1} × ${[
    'Fuji K Series guide, size 16', 'SeaGuide running guide, size 5', 'ALPS reel seat, size 17',
    'Cork rear grip, 250 mm', 'Hook keeper'
  ][index % 5]}`));
  const description = { querySelectorAll: (selector) => selector === '.customer-document-components li' ? componentRows :
    selector === 'p' ? [block('7 ft 3 in Estuary Spin'), block('Finished length 2210 mm'), block('Spinning configuration')] : [] };
  const leaf = (tagName, textContent) => ({
    tagName, textContent, children: [], childNodes: [{ nodeName: '#text', textContent }], matches: () => false
  });
  const business = { ...leaf('DIV', ''), querySelectorAll: () => [leaf('STRONG', 'Example Rods')] };
  const credit = { ...leaf('A', 'Powered by K-Labs Studio'), matches: () => true };
  const documentNode = {
    children: [business, {
      ...leaf('DIV', ''), children: [leaf('SPAN', 'Total Price'), leaf('STRONG', '115.00 NZD')]
    }, leaf('P', 'Customer-safe notes.'), credit],
    outerHTML: '<article>issued invoice</article>',
    cloneNode() { return this; },
    getAttribute: (name) => ({
      'data-invoice-file': 'KLABS10009-Invoice',
      'data-job-document-title': jobTitle,
      'data-job-document-file': documentKind && `KLABS10009-${documentKind}`
    })[name] || null,
    querySelector: (selector) => ({
      '.invoice-document__heading h3': block('Invoice'),
      '.invoice-document__brand span': block('Example Rods'),
      '.invoice-document__empty': block('No payments recorded'),
      '.invoice-document__draft': null,
      '.invoice-document__description': description,
      '.invoice-document__footer': footer,
      '.view-quote__business': business,
      '.customer-document-signature': signature ? credit : null
    })[selector],
    querySelectorAll: (selector) => ({
      '.invoice-document__address p': (customerLines || ['Synthetic Buyer', quote.email]).map(block),
      '.invoice-document__metadata div': [row('Invoice number', invoice.displayNumber),row('K-Labs Reference',quote.quoteNumber)],
      '.invoice-document__amount-row': financialRows || [
        row('Delivery (included in total)', '10.00 NZD'), row('GST (15%)', '15.00 NZD'),
        row('Total including GST', '115.00 NZD'), row('Deposit received', '25.00 NZD'), paid ? row('Paid in full', '') : row('Balance', '90.00 NZD')
      ],
      '.invoice-document__payments tr': paymentHistoryRows || [{ querySelectorAll: () => [
        block('Payment'), block('Date'), block('Amount')
      ] }, { querySelectorAll: () => [block('Deposit'), block('2026-11-30'), block('25.00 NZD')] }]
    })[selector] || []
  };
  const email = { disabled: false };
  const pdfButton = { disabled: false };
  const status = { textContent: '' };
  const copy = { hidden: false, dataset: {} };
  const sheet = {
    invoicePdf: { build: quote, issued: invoice, source: documentNode, downloadOnly: false },
    invoiceEmail: { build: quote, issued: invoice, source: documentNode, recipient: quote.email, jobReference:quote.quoteNumber, draftOnly: false },
    querySelector: (selector) => ({
      '.invoice-preview__email-status': status,
      '[data-invoice-preview-action="email"]': email
    })[selector]
  };
  const downloads = [];
  const shares = [];
  const copiedAddresses = [];
  const printedPdfUrls = [];
  let definition;
  let blob;
  const window = {
    location: {},
    setTimeout(fn, delay) { return delay === 60000 ? null : setTimeout(fn, delay); },
    clearTimeout,
    pdfMake: {
      createPdf(data) {
        definition = data;
        return pdfMake.createPdf(data);
      }
    }
  };
  const document = {
    body: { appendChild(element) {
      if (element.tagName === 'IFRAME') setImmediate(() => element.listeners.load?.());
    }, classList: { contains: () => false } },
    head: { appendChild: (script) => script.onload() },
    createElement(type) {
      if (type === 'script') return {};
      if (type === 'canvas') return { getContext: () => ({ measureText: (text) => ({ width: text.length * 8 }) }) };
      if (type === 'iframe') {
        const frame = {
          tagName: 'IFRAME', listeners: {}, src: '', contentWindow: {
            addEventListener() {}, focus() {}, print() { printedPdfUrls.push(frame.src); }
          },
          addEventListener(name, listener) { this.listeners[name] = listener; },
          setAttribute() {}, remove() {}
        };
        return frame;
      }
      return { download: '', remove() {}, click() { downloads.push({ filename: this.download, blob }); } };
    }
  };
  const context = vm.createContext({
    fetch: async (asset) => {
      assert.equal(asset, 'assets/logo.svg');
      return { ok: true, text: async () => source(asset) };
    },
    window, document, quote, businessProfile: { businessName: 'Example Rods', contactName: 'Alex Builder' },
    specificationValue:(value)=>String(value==null?'':value).trim(), Blob, File: fileSupport === 'throws' ? function () { throw new TypeError('File unavailable'); } : fileSupport ? File : undefined, console,
    navigator: {
      userAgent,
      clipboard: { async writeText(address) {
        if (clipboardFails) throw new Error('Clipboard denied');
        copiedAddresses.push(address);
      } },
      canShare: result === 'no Web Share API' ? undefined : (payload) => {
        assert.deepEqual(Object.keys(payload), ['files']);
        const { files } = payload;
        if (result === 'canShare throws') throw new TypeError('Files unsupported');
        return result !== 'unsupported' && files[0].type === 'application/pdf';
      },
      share: (payload) => {
        shares.push(payload);
        if (result === 'sync fail') throw new Error('Native share unavailable');
        if (result === 'cancel') return Promise.reject(new DOMException('Cancelled', 'AbortError'));
        if (result === 'fail') return Promise.reject(new Error('Could not share'));
        return Promise.resolve();
      }
    },
    URL: { createObjectURL(value) { blob = value; return 'blob:invoice'; }, revokeObjectURL() {} },
    $: () => ({ querySelector: () => documentNode }),
    invoiceDisplayNumber: (issued) => issued.displayNumber
  });
  vm.runInContext(pdfScript + '\n' + emailAction, context);
  return {
    sheet, quote, email, pdfButton, status, window, downloads, shares, documentNode,
    copiedAddresses, printedPdfUrls, copy,
    copyEmail: () => context.copyInvoiceCustomerEmail(sheet, copy),
    prepare: () => window.KLABS_INVOICE_PDF.prepare(documentNode, null, email, pdfButton),
    action: () => context.emailInvoicePreview(sheet),
    savePdf: () => context.shareInvoicePreviewPdf(sheet, pdfButton),
    definition: () => definition
  };
}

test('email shares the actual issued PDF with the original invoice figures and leaves the build unchanged', async () => {
  const view = harness();
  const before = structuredClone(view.quote);
  const preparation = view.prepare();
  assert.equal(view.email.disabled, true);
  await preparation;
  const action = view.action();
  view.action();
  assert.equal(view.shares.length, 1, 'share starts directly in the click gesture');
  await action;
  const {files:[file],title,text} = view.shares[0];
  assert.equal(title, 'Invoice INV-1042 – Example Rods');
  assert.equal(text, [
    'Hi Synthetic,', '', 'K-Labs Reference: KLABS10009', '', 'Please find attached your invoice.', '',
    'Thank you for choosing Example Rods. Your business is greatly appreciated.', '',
    'If you have any questions, please feel free to get in touch.', '',
    'Kind regards,', 'Alex Builder', 'Example Rods'
  ].join('\n'));
  assert.match(view.status.textContent, /use buyer\+rods@example.test/);
  assert.equal(file.name, 'KLABS10009-Invoice.pdf');
  assert.equal(file.type, 'application/pdf');
  assert.match(Buffer.from(await file.arrayBuffer()).subarray(0, 8).toString(), /^%PDF-/);
  const definition = JSON.stringify(view.definition());
  for (const text of ['INV-1042', 'KLABS10009', 'Synthetic Buyer', '10.00 NZD', '15.00 NZD', '115.00 NZD', '90.00 NZD', '25.00 NZD']) {
    assert.ok(definition.includes(text), text);
  }
  assert.deepEqual(view.quote, before);
  assert.deepEqual(view.downloads, []);
  assert.equal(view.window.location.href, undefined);
});

test('the paid invoice email identifies full payment and the outstanding invoice states the amount owing', async () => {
  const settled = harness({ paid: true, result: 'unsupported' });
  settled.sheet.invoiceEmail.paidInFull = true;
  await settled.prepare();
  await settled.action();
  const paidDraft = new URLSearchParams(settled.window.location.href.split('?')[1]);
  assert.match(paidDraft.get('subject'), /Invoice INV-1042 – Paid in full/);
  assert.match(paidDraft.get('body'), /Payment received in full/);
  assert.doesNotMatch(paidDraft.get('body'), /Balance owing/);

  const unpaid = harness({ result: 'unsupported' });
  unpaid.sheet.invoiceEmail.balance = '90.00 NZD';
  await unpaid.prepare();
  await unpaid.action();
  const unpaidDraft = new URLSearchParams(unpaid.window.location.href.split('?')[1]);
  assert.equal(unpaidDraft.get('subject'), 'Invoice INV-1042 – Example Rods');
  assert.match(unpaidDraft.get('body'), /Balance owing: 90\.00 NZD/);
});

function assertDraft(view) {
  const [recipient, query] = view.window.location.href.slice('mailto:'.length).split('?');
  const draft = new URLSearchParams(query);
  assert.equal(decodeURIComponent(recipient), view.quote.email);
  assert.equal(draft.get('subject'), 'Invoice INV-1042 – Example Rods');
  assert.equal(draft.get('body'), [
    'Hi Synthetic,', '', 'K-Labs Reference: KLABS10009', '',
    'Thank you for choosing Example Rods. Your business is greatly appreciated.', '',
    'If you have any questions, please feel free to get in touch.', '',
    'Kind regards,', 'Alex Builder', 'Example Rods'
  ].join('\n'));
  assert.match(view.status.textContent, /Use Share PDF.*attach it to the draft/);
  assert.equal(view.downloads.length, 0);
}

for (const options of [
  { result: 'unsupported' }, { result: 'no Web Share API' }, { result: 'canShare throws' },
  { fileSupport: false }, { fileSupport: 'throws' }
]) {
  test(`email opens an addressed draft without downloading with ${options.result || options.fileSupport}`, async () => {
    const view = harness(options);
    await view.prepare();
    await view.action();
    assertDraft(view);
    assert.equal(view.shares.length, 0);
    await view.savePdf();
    assert.equal(view.downloads[0].filename, 'KLABS10009-Invoice.pdf');
    assert.match(Buffer.from(await view.downloads[0].blob.arrayBuffer()).subarray(0, 8).toString(), /^%PDF-/);
  });
}

for (const result of ['cancel', 'fail', 'sync fail']) {
  test(`desktop email opens a draft without downloading after ${result}`, async () => {
    const view = harness({ result });
    await view.prepare();
    await view.action();
    assertDraft(view);
    await view.action();
    assertDraft(view);
    assert.equal(view.shares.length, 1);
  });
}

test('dismissing the iPhone share sheet leaves native attachment available on the next tap', async () => {
  const view = harness({ result: 'cancel', userAgent: 'iPhone' });
  await view.prepare();
  await view.action();
  assert.equal(view.window.location.href, undefined);
  assert.equal(view.downloads.length, 0);
  await view.action();
  assert.equal(view.shares.length, 2);
});

test('recipient changes, missing addresses and removed invoices prevent email or download', async () => {
  for (const scenario of ['changed', 'missing', 'removed']) {
    const view = harness({ result: 'unsupported' });
    if (scenario === 'missing') view.quote.email = view.sheet.invoiceEmail.recipient = '';
    await view.prepare();
    if (scenario === 'changed') view.quote.email = 'another@example.test';
    if (scenario === 'removed') view.quote.issuedInvoice = null;
    await view.action();
    assert.match(view.status.textContent, /out of date|Add a customer email address/);
    assert.equal(view.downloads.length, 0);
    view.action();
    assert.equal(view.window.location.href, undefined);
  }
});


test('Share / Save PDF hands the same prepared file to the device even without a customer email', async () => {
  const view = harness();
  view.quote.email = '';
  const before = structuredClone(view.quote);
  const ready = view.prepare();
  assert.equal(view.pdfButton.disabled, true);
  await ready;
  const saving = view.savePdf();
  view.savePdf();
  assert.equal(view.shares.length, 1, 'the tap starts the share and a duplicate tap is ignored');
  await saving;
  const [file] = view.shares[0].files;
  assert.equal(file.name, 'KLABS10009-Invoice.pdf');
  assert.equal(file.type, 'application/pdf');
  assert.match(Buffer.from(await file.arrayBuffer()).toString('ascii', 0, 5), /^%PDF-/);
  assert.equal(view.shares[0].text, undefined);
  assert.deepEqual(view.quote, before);
});

test('direct PDF save downloads without Web Share and does not open an email draft', async () => {
  const view = harness({ result: 'no Web Share API' });
  await view.prepare();
  await view.savePdf();
  assert.equal(view.downloads[0].filename, 'KLABS10009-Invoice.pdf');
  assert.equal(view.downloads[0].blob.type, 'application/pdf');
  assert.equal(view.window.location.href, undefined);
});

test('direct PDF save handles a cancelled or failed share and refuses a removed invoice', async () => {
  const cancelled = harness({ result: 'cancel' });
  await cancelled.prepare();
  await cancelled.savePdf();
  assert.equal(cancelled.downloads.length, 0);
  await cancelled.savePdf();
  assert.equal(cancelled.downloads.length, 1);
  assert.equal(cancelled.shares.length, 1);
  const failed = harness({ result: 'fail' });
  await failed.prepare();
  await failed.savePdf();
  assert.match(failed.status.textContent, /Select Share PDF again/);
  await failed.savePdf();
  assert.equal(failed.downloads.length, 1);
  const stale = harness();
  await stale.prepare();
  stale.quote.issuedInvoice = null;
  await stale.savePdf();
  assert.equal(stale.shares.length, 0);
  assert.match(stale.status.textContent, /out of date/);
});

test('copy uses the current customer address, rejects stale recipients and reports clipboard denial', async () => {
  const view = harness();
  await view.copyEmail();
  assert.deepEqual(view.copiedAddresses, [view.quote.email]);
  assert.equal(view.status.textContent, 'Customer email copied.');
  assert.equal(view.copy.dataset.copied, 'true');
  view.quote.email = 'changed@example.test';
  await view.copyEmail();
  assert.equal(view.copiedAddresses.length, 1);
  assert.match(view.status.textContent, /out of date/);
  const denied = harness({ clipboardFails: true });
  await denied.copyEmail();
  assert.deepEqual(denied.copiedAddresses, []);
  assert.equal(denied.copy.dataset.copied, 'false');
  assert.equal(denied.status.textContent, `Copy this address manually: ${denied.quote.email}`);
});

test('paid status without an amount survives export to an actual PDF', async () => {
  const view = harness({ paid: true });
  await view.prepare();
  await view.action();
  const file = view.shares[0].files[0];
  assert.match(Buffer.from(await file.arrayBuffer()).subarray(0, 8).toString(), /^%PDF-/);
  const contents = JSON.stringify(view.definition());
  assert.match(contents, /Paid in full/);
  assert.doesNotMatch(contents, /"text":"0\.00 NZD"/);
});

test('invoice preview, print and share use the same prepared PDF', async () => {
  const view = harness();
  const api = view.window.KLABS_INVOICE_PDF;
  await view.prepare();
  const previewUrl = api.previewUrl(view.documentNode);
  await api.print(view.documentNode);
  assert.deepEqual(view.printedPdfUrls, [previewUrl]);
  await api.share(view.documentNode);
  const shared = view.shares[0].files[0];
  assert.equal(shared.type, 'application/pdf');
  assert.match(Buffer.from(await shared.arrayBuffer()).subarray(0, 8).toString(), /^%PDF-/);
  assert.equal(api.previewUrl(view.documentNode), previewUrl);
  api.clear();
  assert.throws(() => api.previewUrl(view.documentNode), /PDF is not ready/);
});

test('invoice preview uses the generated PDF while other customer documents retain their HTML pagination', () => {
  const elements = {
    '.invoice-preview__viewport': { clientWidth: 400, clientHeight: 600 },
    '.invoice-preview__page': { style: {}, classList: { add(value) { this.value = value; }, remove() { this.value = ''; } } },
    '.invoice-preview__columns': { clientWidth: 660, scrollWidth: 660, style: {} },
    '.invoice-preview__pdf-frame': { hidden: true },
    '.invoice-preview__paper': { hidden: false, style: {} },
    '.invoice-preview__toolbar': { hidden: false },
    '.invoice-preview__pagination': {},
    '.invoice-preview__counter': {},
    ...Object.fromEntries(['previous','next','zoom'].map(action =>
      [`[data-invoice-preview-action="${action}"]`, {}]))
  };
  const sheet = { invoicePreviewSource: 'invoice', style: { setProperty() {} }, querySelector: selector => elements[selector] };
  const update = vm.runInNewContext(
    ui.slice(ui.indexOf('function syncDocumentPreviewViewport('), ui.indexOf('function openInvoicePreview(')) +
      '\nupdateInvoicePreview',
    { $: () => sheet, window: {}, getComputedStyle: () => ({ width: '800px', height: '1100px' }) }
  );
  update();
  assert.equal(elements['.invoice-preview__pdf-frame'].hidden, false);
  assert.equal(elements['.invoice-preview__page'].classList.value, 'invoice-preview__page--pdf');
  assert.equal(elements['.invoice-preview__paper'].hidden, true);
  assert.equal(elements['.invoice-preview__toolbar'].hidden, true);
  sheet.invoicePreviewSource = 'customer-document';
  update();
  assert.equal(elements['.invoice-preview__pdf-frame'].hidden, true);
  assert.equal(elements['.invoice-preview__page'].classList.value, '');
  assert.equal(elements['.invoice-preview__paper'].hidden, false);
  assert.equal(elements['.invoice-preview__pagination'].hidden, true);
  assert.equal(elements['[data-invoice-preview-action="zoom"]'].textContent, 'Enlarge / Actual size');
  elements['.invoice-preview__columns'].scrollWidth += 800;
  sheet.invoicePreviewActual = true;
  update();
  assert.equal(elements['.invoice-preview__pagination'].hidden, false);
  assert.equal(elements['.invoice-preview__counter'].textContent, 'Page 1 of 2');
  assert.equal(elements['[data-invoice-preview-action="next"]'].disabled, false);
  assert.equal(elements['[data-invoice-preview-action="zoom"]'].textContent, 'Fit page');

  sheet.invoicePreviewInline = true;
  Object.assign(elements['.invoice-preview__paper'], { offsetWidth: 800, offsetHeight: 1800 });
  for (const source of ['invoice', 'customer-document']) {
    sheet.invoicePreviewSource = source;
    update();
    assert.equal(elements['.invoice-preview__pdf-frame'].hidden, true);
    assert.equal(elements['.invoice-preview__toolbar'].hidden, true);
    assert.equal(elements['.invoice-preview__paper'].hidden, false);
    assert.equal(elements['.invoice-preview__paper'].style.transform, 'scale(0.5)');
    assert.equal(elements['.invoice-preview__page'].style.width, '400px');
    assert.equal(elements['.invoice-preview__page'].style.height, '900px');
  }
});


test('all four customer documents embed the canonical vector logo and clickable credit without adding a page', async () => {
  for (const jobTitle of ['', 'Customer Quote', 'Build Confirmation', 'Build Summary']) {
    const view = harness({ signature: true, jobTitle });
    const api = view.window.KLABS_INVOICE_PDF;
    assert.match(api.signatureMarkup(), /href="https:\/\/studio\.klabs\.co\.nz".*src="assets\/logo\.svg".*Powered by <strong>K-Labs Studio<\/strong>/);
    await view.prepare();
    await api.share(view.documentNode);
    const file = view.shares[0].files[0];
    const raw = Buffer.from(await file.arrayBuffer()).toString('latin1');
    const def = view.definition();
    const findSignature = value => {
      if (!value || typeof value !== 'object') return null;
      if (value.columns?.some(column => column.svg)) return value;
      for (const child of Object.values(value)) { const found = findSignature(child); if (found) return found; }
      return null;
    };
    const signature = findSignature(def.content);
    assert.ok(signature, 'the signature is part of the document content and does not reserve space on every page');
    assert.match(signature.columns[1].svg, /d="M28 28h20v29l29-29h25L67 64l37 36H78L48 70v30H28z"/);
    assert.match(signature.columns[1].svg, /fill="#a8121f"/);
    assert.equal(signature.columns[2].text.map(({ text }) => text).join(''), 'Powered by K-Labs Studio');
    assert.equal(signature.columns[2].color, '#686868');
    assert.equal(def.defaultStyle.color, '#202020');
    const label = jobTitle ? 'Total Price' : 'Invoice number';
    assert.match(JSON.stringify(def.content), new RegExp(`"text":"${label}"[^}]*"color":"#686868"`));
    assert.equal(def.footer, undefined);
    assert.match(raw, /\/URI \(https:\/\/studio\.klabs\.co\.nz\)/);
    assert.equal([...raw.matchAll(/\/Type \/Page\b/g)].length, 1);
    const expectedKind = ({ 'Customer Quote': 'Quote', 'Build Confirmation': 'Build-Confirmation', 'Build Summary': 'Build-Summary' })[jobTitle];
    assert.equal(file.name, expectedKind ? `KLABS10009-${expectedKind}.pdf` : 'KLABS10009-Invoice.pdf');
    if (jobTitle) {
      assert.match(JSON.stringify(def.content), /Example Rods.*115.00 NZD.*Customer-safe notes/);
    }
  }
});

test('the reported $1,582 invoice with eleven components, $582 deposit, balance and footer fits one readable A4 page', async () => {
  const components = [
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
  const row = (label, value) => ({
    querySelector: key => ({ textContent: key === 'dt' ? label : value, classList: { contains: () => false } }),
    classList: { contains: name => name === 'invoice-document__balance' && label === 'Balance owing' }
  });
  const cell = textContent => ({ textContent, tagName: 'TD' });
  const paymentHistory = [{ querySelectorAll: () => [cell('Deposit'), cell('2026-12-01'), cell('582.00 NZD')] }];
  const view = harness({
    componentCount: components.length, componentDescriptions: components, signature: true,
    customerLines: ['Taylor Morgan', '18 Harbour Road', 'Whangārei 0110', 'Northland', 'New Zealand', 'taylor@example.test'],
    businessFooterLines: ['12 Workshop Lane', 'Thames RD6', 'Waikato 3576', 'New Zealand', 'orders@example.test', '+64 9 555 0100', 'GST number 123-456-789'],
    financialRows: [row('Delivery (included in total)', '45.00 NZD'), row('Subtotal', '1375.65 NZD'), row('GST (15%)', '206.35 NZD'),
      row('Total including GST', '1582.00 NZD'), row('Payments received', '582.00 NZD'), row('Balance owing', '1000.00 NZD')],
    paymentHistoryRows: [
      { querySelectorAll: () => [cell('Type'), cell('Date'), cell('Amount')] },
      ...paymentHistory
    ]
  });
  await view.prepare();
  await view.savePdf();
  const file = view.shares[0].files[0];
  const raw = Buffer.from(await file.arrayBuffer()).toString('latin1');
  if (process.env.Q69_SAMPLE_PDF) fs.writeFileSync(process.env.Q69_SAMPLE_PDF, Buffer.from(await file.arrayBuffer()));
  if (process.env.Q69_PDF_OUTPUT_DIR) {
    fs.mkdirSync(process.env.Q69_PDF_OUTPUT_DIR, { recursive: true });
    fs.writeFileSync(path.join(process.env.Q69_PDF_OUTPUT_DIR, '11-components-part-paid-1582-NZD.pdf'), Buffer.from(await file.arrayBuffer()));
  }
  const definition = view.definition();
  const serialized = JSON.stringify(definition);
  for (const value of [components[0], components[10], 'Taylor Morgan', 'Example Rods', '1582.00 NZD', '582.00 NZD', '1000.00 NZD']) {
    assert.ok(serialized.includes(value), value);
  }
  assert.equal(definition.footer, undefined, 'a repeating footer must not reserve page space');
  assert.equal([...raw.matchAll(/\/Type \/Page\b/g)].length, 1, 'all components, payment history, totals and footer fit one A4 page');
  const find = (value, predicate) => {
    if (!value || typeof value !== 'object') return null;
    if (predicate(value)) return value;
    for (const child of Object.values(value)) {
      const result = find(child, predicate);
      if (result) return result;
    }
    return null;
  };
  const componentTable = find(definition.content, value => value.table?.body?.some(row =>
    JSON.stringify(row).includes(components[0])));
  assert.equal(find(definition.content, value => value.text === 'Balance owing').color, '#A52A36');
  assert.equal(find(definition.content, value => value.text === '1000.00 NZD').color, '#A52A36');
  assert.equal(find(definition.content, value => value.text === '1582.00 NZD').color, '#202020');
  assert.ok(componentTable, 'the two-column component table is present');
  assert.equal(componentTable.table.body[0][0].text, components[0]);
  assert.equal(componentTable.table.body[0][1].text, components[1]);
  assert.equal(componentTable.table.body[1][0].text, components[2]);
  assert.equal(componentTable.table.body[1][1].text, components[3]);
  assert.equal(componentTable.table.dontBreakRows, true);
  const footerGroup = find(definition.content, value => value.unbreakable &&
    JSON.stringify(value).includes('Example Rods'));
  assert.ok(footerGroup, 'business identity, contact and Studio signature are one unbreakable group when space permits');
  assert.ok(JSON.stringify(footerGroup).includes('Powered by '));
  assert.ok(JSON.stringify(footerGroup).includes('K-Labs Studio'));
});

test('genuinely long invoices continue to paginate instead of shrinking or dropping components', async () => {
  const components = Array.from({ length: 60 }, (_, index) =>
    `${index + 1} × Custom component ${index + 1}, extended model description, size ${index + 1}, stainless construction and premium finish`);
  const view = harness({ componentCount: components.length, componentDescriptions: components, signature: true });
  await view.prepare();
  await view.savePdf();
  const raw = Buffer.from(await view.shares[0].files[0].arrayBuffer()).toString('latin1');
  const serialized = JSON.stringify(view.definition());
  for (const item of [components[0], components.at(-1)]) assert.ok(serialized.includes(item), item);
  assert.ok([...raw.matchAll(/\/Type \/Page\b/g)].length > 1, 'long content retains normal A4 pagination');
});

test('5, 11, 18 and 40 component invoices paginate consistently when unpaid, part-paid and paid', async () => {
  const expectedPages = new Map([[5, [1, 1, 1]], [11, [1, 1, 1]], [18, [1, 2, 2]], [40, [2, 2, 2]]]);
  const financial = (label, value) => ({
    querySelector: key => ({ textContent: key === 'dt' ? label : value, classList: { contains: () => false } }),
    classList: { contains: () => false }
  });
  const paymentRow = (values, heading = false) => ({ querySelectorAll: () => values.map(textContent => ({
    textContent, tagName: heading ? 'TH' : 'TD'
  })) });
  const headers = paymentRow(['Type', 'Date', 'Amount'], true);
  const statuses = [
    ['unpaid', [financial('Total including GST', '1582.00 NZD'), financial('Payments received', '0.00 NZD'), financial('Balance owing', '1582.00 NZD')], []],
    ['part-paid', [financial('Total including GST', '1582.00 NZD'), financial('Payments received', '582.00 NZD'), financial('Balance owing', '1000.00 NZD')],
      [headers, paymentRow(['Deposit', '2026-12-01', '582.00 NZD'])]],
    ['paid', [financial('Total including GST', '1582.00 NZD'), financial('Payments received', '1582.00 NZD'), financial('Paid in full', '')],
      [headers, paymentRow(['Deposit', '2026-12-01', '582.00 NZD']), paymentRow(['Balance', '2026-12-02', '1000.00 NZD'])]]
  ];
  for (const count of [5, 11, 18, 40]) {
    const components = Array.from({ length: count }, (_, index) =>
      `${index + 1} × Component ${index + 1}, illustrative Fuji model ${index + 1}, size ${index + 1}, stainless steel frame with polished finish, compatible with the selected blank and intended saltwater spinning application; retain the supplied ring insert and frame size`);
    for (const [statusIndex, [status, financialRows, paymentHistoryRows]] of statuses.entries()) {
      const view = harness({ componentCount: count, componentDescriptions: components, signature: true,
        financialRows, paymentHistoryRows, businessFooterLines: ['Waitakaruru, Thames RD6', 'orders@example.test', '+64 9 555 0100'] });
      await view.prepare();
      await view.savePdf();
      const file = view.shares[0].files[0];
      const bytes = Buffer.from(await file.arrayBuffer());
      const raw = bytes.toString('latin1');
      const countPages = [...raw.matchAll(/\/Type \/Page\b/g)].length;
      assert.equal(countPages, expectedPages.get(count)[statusIndex], `${count} components, ${status}`);
      const definition = JSON.stringify(view.definition());
      for (const component of [components[0], components.at(-1)]) assert.ok(definition.includes(component), `${count} ${status}: ${component}`);
      const findTable = value => {
        if (!value || typeof value !== 'object') return null;
        if (value.table?.body?.some(row => JSON.stringify(row).includes(components[0]))) return value.table;
        for (const child of Object.values(value)) { const found = findTable(child); if (found) return found; }
        return null;
      };
      const table = findTable(view.definition().content);
      assert.ok(table, `${count} ${status}: component table is present`);
      for (let index = 0; index < count; index += 2) {
        assert.equal(table.body[index / 2][0].text, components[index], `${count} ${status}: component ${index + 1} stays in reading order`);
        if (components[index + 1]) assert.equal(table.body[index / 2][1].text, components[index + 1], `${count} ${status}: component ${index + 2} stays in reading order`);
      }
      assert.ok(definition.includes('Powered by '));
      assert.ok(definition.includes('K-Labs Studio'));
      if (status === 'part-paid') assert.ok(definition.includes('1000.00 NZD'));
      if (status === 'paid') assert.ok(definition.includes('Paid in full'));
      if (process.env.Q69_PDF_OUTPUT_DIR) {
        fs.mkdirSync(process.env.Q69_PDF_OUTPUT_DIR, { recursive: true });
        fs.writeFileSync(path.join(process.env.Q69_PDF_OUTPUT_DIR, `${count}-components-${status}.pdf`), bytes);
      }
    }
  }
});
