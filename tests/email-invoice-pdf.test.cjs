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

function harness({ fileSupport = true, result = 'share', clipboardFails = false, paid = false } = {}) {
  const invoice = { number: 'invoice-original', displayNumber: 'INV-1042', total: 115 };
  const quote = { issuedInvoice: invoice, email: 'buyer+rods@example.test', customerName: 'Synthetic Buyer', payments: [{ amount: 25 }] };
  const block = (textContent) => ({ textContent });
  const row = (label, value) => ({
    querySelector: (key) => block(key === 'dt' ? label : value),
    classList: { contains: () => false }
  });
  const footer = { querySelector: () => block('Example Rods'), querySelectorAll: () => [] };
  const documentNode = {
    outerHTML: '<article>issued invoice</article>',
    cloneNode() { return this; },
    getAttribute: () => 'Invoice-INV-1042',
    querySelector: (selector) => ({
      '.invoice-document__heading h3': block('Invoice'),
      '.invoice-document__brand span': block('Example Rods'),
      '.invoice-document__empty': block('No payments recorded'),
      '.invoice-document__footer': footer
    })[selector],
    querySelectorAll: (selector) => ({
      '.invoice-document__address p': [block('Synthetic Buyer'), block(quote.email)],
      '.invoice-document__metadata div': [row('Invoice number', invoice.displayNumber)],
      '.invoice-document__amount-row': [
        row('Delivery (included in total)', '10.00 NZD'), row('GST (15%)', '15.00 NZD'),
        row('Total including GST', '115.00 NZD'), row('Deposit received', '25.00 NZD'), paid ? row('Paid in full', '') : row('Balance', '90.00 NZD')
      ],
      '.invoice-document__payments tr': [{ querySelectorAll: () => [
        block('Payment'), block('Date'), block('Amount')
      ] }, { querySelectorAll: () => [block('Deposit'), block('2026-11-30'), block('25.00 NZD')] }]
    })[selector] || []
  };
  const email = { disabled: false };
  const pdfButton = { disabled: false };
  const draft = { hidden: true };
  const status = { textContent: '' };
  const copy = { hidden: false, dataset: {} };
  const sheet = {
    invoicePdf: { build: quote, issued: invoice, source: documentNode, downloadOnly: false },
    invoiceEmail: { build: quote, issued: invoice, source: documentNode, recipient: quote.email, downloadOnly: false },
    querySelector: (selector) => ({
      '.invoice-preview__email-status': status,
      '[data-invoice-preview-action="email"]': email,
      '[data-invoice-preview-action="email-draft"]': draft
    })[selector]
  };
  const downloads = [];
  const shares = [];
  const copiedAddresses = [];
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
    body: { appendChild() {}, classList: { contains: () => false } },
    head: { appendChild: (script) => script.onload() },
    createElement(type) {
      if (type === 'script') return {};
      if (type === 'canvas') return { getContext: () => ({ measureText: (text) => ({ width: text.length * 8 }) }) };
      return { download: '', remove() {}, click() { downloads.push({ filename: this.download, blob }); } };
    }
  };
  const context = vm.createContext({
    window, document, quote, businessProfile: { businessName: 'Example Rods', contactName: 'Alex Builder' }, Blob, File: fileSupport === 'throws' ? function () { throw new TypeError('File unavailable'); } : fileSupport ? File : undefined, console,
    navigator: {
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
    sheet, quote, email, pdfButton, draft, status, window, downloads, shares, documentNode,
    copiedAddresses, copy,
    copyEmail: () => context.copyInvoiceCustomerEmail(sheet, copy),
    prepare: () => window.KLABS_INVOICE_PDF.prepare(documentNode, null, email, pdfButton),
    action: (openDraft = false) => context.emailInvoicePreview(sheet, openDraft),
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
    'Hi Synthetic,', '', 'Please find attached your invoice.', '',
    'Thank you for choosing Example Rods. Your business is greatly appreciated.', '',
    'If you have any questions, please feel free to get in touch.', '',
    'Kind regards,', 'Alex Builder', 'Example Rods'
  ].join('\n'));
  assert.match(view.status.textContent, /use buyer\+rods@example.test/);
  assert.equal(file.name, 'Invoice-INV-1042.pdf');
  assert.equal(file.type, 'application/pdf');
  assert.match(Buffer.from(await file.arrayBuffer()).subarray(0, 8).toString(), /^%PDF-/);
  const definition = JSON.stringify(view.definition());
  for (const text of ['INV-1042', 'Synthetic Buyer', '10.00 NZD', '15.00 NZD', '115.00 NZD', '90.00 NZD', '25.00 NZD']) {
    assert.ok(definition.includes(text), text);
  }
  assert.deepEqual(view.quote, before);
  assert.deepEqual(view.downloads, []);
  assert.equal(view.window.location.href, undefined);
});

for (const options of [{ result: 'unsupported' }, { result: 'no Web Share API' }, { result: 'canShare throws' }, { fileSupport: false }, { fileSupport: 'throws' }]) {
  test(`download and customer-addressed draft with ${options.result || (options.fileSupport === 'throws' ? 'throwing File constructor' : 'no File constructor')}`, async () => {
    const view = harness(options);
    await view.prepare();
    await view.action();
    assert.equal(view.downloads.length, 1);
    assert.equal(view.downloads[0].filename, 'Invoice-INV-1042.pdf');
    assert.equal(view.downloads[0].blob.type, 'application/pdf');
    assert.equal(view.shares.length, 0);
    assert.match(view.status.textContent, /attach the PDF before sending/i);
    assert.equal(view.window.location.href, undefined);
    view.action(true);
    const [recipient, params] = view.window.location.href.slice('mailto:'.length).split('?');
    assert.equal(decodeURIComponent(recipient), view.quote.email);
    assert.equal(new URLSearchParams(params).get('subject'), 'Invoice INV-1042 – Example Rods');
    const body = new URLSearchParams(params).get('body');
    assert.doesNotMatch(body, /attached|please find/i);
    assert.match(body, /^Hi Synthetic,/);
    assert.match(body, /Kind regards,\nAlex Builder\nExample Rods$/);
    assert.equal(view.downloads.length, 1);
  });
}

for (const result of ['cancel', 'fail', 'sync fail']) {
  test(`email offers a fresh-click download and editable draft after ${result}`, async () => {
    const view = harness({ result });
    await view.prepare();
    await view.action();
    assert.match(view.status.textContent, /Select Email Invoice again/);
    assert.equal(view.downloads.length, 0);
    assert.equal(view.draft.hidden, true);
    assert.equal(view.window.location.href, undefined);

    await view.action();
    assert.equal(view.downloads.length, 1);
    assert.equal(view.shares.length, 1);
    assert.equal(view.draft.hidden, false);
    assert.match(Buffer.from(await view.downloads[0].blob.arrayBuffer()).subarray(0, 8).toString(), /^%PDF-/);
    view.action(true);
    const [recipient, query] = view.window.location.href.slice('mailto:'.length).split('?');
    const draft = new URLSearchParams(query);
    assert.equal(decodeURIComponent(recipient), view.quote.email);
    assert.equal(draft.get('subject'), 'Invoice INV-1042 – Example Rods');
    assert.match(draft.get('body'), /^Hi Synthetic,/);
    assert.match(draft.get('body'), /Kind regards,\nAlex Builder\nExample Rods$/);
    assert.doesNotMatch(draft.get('body'), /attached/i);
  });
}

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
    view.action(true);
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
  assert.equal(file.name, 'Invoice-INV-1042.pdf');
  assert.equal(file.type, 'application/pdf');
  assert.match(Buffer.from(await file.arrayBuffer()).toString('ascii', 0, 5), /^%PDF-/);
  assert.equal(view.shares[0].text, undefined);
  assert.deepEqual(view.quote, before);
});

test('direct PDF save downloads without Web Share and does not open an email draft', async () => {
  const view = harness({ result: 'no Web Share API' });
  await view.prepare();
  await view.savePdf();
  assert.equal(view.downloads[0].filename, 'Invoice-INV-1042.pdf');
  assert.equal(view.downloads[0].blob.type, 'application/pdf');
  assert.equal(view.window.location.href, undefined);
  assert.equal(view.draft.hidden, true);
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

test('single page hides pagination, multiple pages restore it and zoom remains available', () => {
  const elements = {
    '.invoice-preview__viewport': { clientWidth: 400, clientHeight: 600 },
    '.invoice-preview__page': { style: {} },
    '.invoice-preview__paper': { style: {} },
    '.invoice-preview__columns': { clientWidth: 660, scrollWidth: 660, style: {} },
    '.invoice-preview__pagination': {},
    '.invoice-preview__counter': {},
    ...Object.fromEntries(['previous','next','zoom'].map(action =>
      [`[data-invoice-preview-action="${action}"]`, {}]))
  };
  const sheet = { style: { setProperty() {} }, querySelector: selector => elements[selector] };
  const update = vm.runInNewContext(
    ui.slice(ui.indexOf('function updateInvoicePreview('), ui.indexOf('function openInvoicePreview(')) +
      '\nupdateInvoicePreview',
    { $: () => sheet, window: {}, getComputedStyle: () => ({ width: '800px', height: '1100px' }) }
  );
  update();
  assert.equal(elements['.invoice-preview__pagination'].hidden, true);
  assert.equal(elements['[data-invoice-preview-action="zoom"]'].textContent, 'Enlarge / Actual size');
  elements['.invoice-preview__columns'].scrollWidth += 800;
  sheet.invoicePreviewActual = true;
  update();
  assert.equal(elements['.invoice-preview__pagination'].hidden, false);
  assert.equal(elements['.invoice-preview__counter'].textContent, 'Page 1 of 2');
  assert.equal(elements['[data-invoice-preview-action="next"]'].disabled, false);
  assert.equal(elements['[data-invoice-preview-action="zoom"]'].textContent, 'Fit page');
});
