const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '../js/ui.js'), 'utf8');
const workflowSource = source.slice(source.indexOf('function usesAutomaticBuildInvoice('), source.indexOf('// Pricing & Actions: whether'));
function workflow({ phase = 'quote', online = true, invoice, error } = {}) {
  const calls = [];
  const quote = { id: 'rod', quoteStatus: phase, quoteNumber: 'KLABS9997', issuedInvoice: invoice };
  const context = vm.createContext({
    quote, window: { KLABS_ACCOUNT_ID: 'builder', navigator: { onLine: online } },
    document: { body: { classList: { contains: () => false } } },
    normalizeJobType: value => value || 'build', isComponentsJob: () => false,
    currentBuildLifecycleStatus: () => quote.quoteStatus,
    isSameOpenBuild: target => target.id === quote.id,
    depositValidationMessage: () => '', quoteAutosaveInFlight: false, financialOperationInFlight: false,
    hasUnsavedQuoteChanges: false, findCurrentSavedBuildTarget: () => quote,
    buildInvoiceSnapshot: () => ({ jobReference: quote.quoteNumber }),
    commitFinancialOperation: async (kind, data) => {
      calls.push([kind, data]);
      if (error) throw error;
      if (kind === 'confirm_build') quote.quoteStatus = 'active';
      quote.issuedInvoice ??= data.invoice;
    },
    openConfirmDialog: (config, action) => { context.confirm = action; calls.push(config.message); },
    openInvoicePreview: () => calls.push('preview'),
    openInfoDialog: (title, message) => calls.push([title, message]),
    $: () => null
  });
  vm.runInContext(workflowSource, context);
  return { context, quote, calls };
}

test('accepting Confirm Build uses a single guarded operation with the existing job reference', async () => {
  const { context, quote, calls } = workflow();
  await context.confirmCurrentBuildAsActive();
  await context.confirm('cancel');
  assert.equal(quote.quoteStatus, 'quote');
  assert.equal(calls.length, 1);
  await context.confirm('confirm');
  assert.equal(quote.quoteStatus, 'active');
  assert.equal(quote.issuedInvoice.jobReference, 'KLABS9997');
  assert.equal(calls.length, 2);
  assert.equal(calls[1][0], 'confirm_build');
});

test('an offline confirmation leaves the saved quote available and never calls the financial API', async () => {
  const { context, quote, calls } = workflow({ online: false });
  await context.confirmCurrentBuildAsActive();
  await context.confirm('confirm');
  assert.equal(quote.quoteStatus, 'quote');
  assert.equal(quote.issuedInvoice, undefined);
  assert.equal(calls[1][0], 'Confirm Build');
  assert.match(calls[1][1], /Connect to confirm/);
});

test('one Invoice tap creates a never-issued legacy invoice and opens it; issued invoices open directly', async () => {
  const { context, quote, calls } = workflow({ phase: 'active' });
  await context.openBuildInvoice();
  assert.equal(calls[0][0], 'issue_legacy_invoice');
  assert.equal(calls[1], 'preview');
  assert.equal(quote.issuedInvoice.jobReference, 'KLABS9997');
  await context.openBuildInvoice();
  assert.equal(calls[2], 'preview');
  assert.equal(calls.length, 3);
});

test('a refused legacy issue cannot open an invoice, while a deliberately removed invoice opens the correction draft', async () => {
  const rejected = workflow({ phase: 'active', error: new Error('Synchronise the build.') });
  await rejected.context.openBuildInvoice();
  assert.deepEqual(rejected.calls[1], ['Invoice', 'Synchronise the build.']);
  assert.equal(rejected.quote.issuedInvoice, undefined);
  const removed = workflow({
    phase: 'active',
    error: Object.assign(new Error('This invoice was previously removed. Review the replacement invoice before issuing it.'), { code: 'P0010' })
  });
  await removed.context.openBuildInvoice();
  assert.equal(removed.calls[1], 'preview');
  assert.equal(removed.quote.issuedInvoice, undefined);
});

test('a legacy build can still open its draft preview offline without issuing', async () => {
  const { context, quote, calls } = workflow({ phase: 'active', online: false });
  await context.openBuildInvoice();
  assert.deepEqual(calls, ['preview']);
  assert.equal(quote.issuedInvoice, undefined);
});
