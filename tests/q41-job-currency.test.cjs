const assert = require('node:assert/strict');
const { test } = require('node:test');
const { loadRecordFunctions } = require('./helpers/job-record-loader.cjs');
const { LEGACY_DRIVER_JOBS } = require('./helpers/pricing-snapshot.cjs');

function harness() {
  return loadRecordFunctions([
    'newQuoteTemplate', 'normalizeQuote', 'quoteForPersistence', 'applyAccountCurrency', 'currencyWithCode',
    'customerEmailLines', 'customerQuoteSummaryMarkup', 'buildInvoiceSnapshot', 'issuedInvoiceForDisplay', 'invoiceDocumentMarkup',
  ], {
    studioSettings: { currency: 'NZD', taxRate: 15, taxEnabled: true, taxType: 'gst', defaultLabourRate: 85 },
    businessProfile: { businessName: 'Synthetic Rods' },
    window: { KLABS_ACCOUNT_ID: 'currency-test' },
    document: { activeElement: null, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    $: () => null, Store: { get: (_key, fallback) => fallback, set: () => true },
    buildsStorageKey: () => 'builds', findCurrentSavedBuildTarget: () => null,
    pendingComponentDraftRows: new Set(), localDateInputValue: () => '2026-12-01',
  });
}

const legacyJob = () => structuredClone(LEGACY_DRIVER_JOBS.legacyProfitDriverWithLabourShipping);
const reopen = (context, record) => {
  context.quote = context.normalizeQuote(JSON.parse(JSON.stringify(record)));
};

test('existing jobs and their output retain currency and values after account changes and a storage round trip', () => {
  const c = harness();
  reopen(c, { ...c.newQuoteTemplate(), ...legacyJob(), payments: [{ id: 'deposit-1', type: 'deposit', amount: 200, date: '2026-12-01' }] });
  const saved = c.quoteForPersistence(c.quote);
  assert.equal(saved.jobCurrency, 'NZD');
  c.applyAccountCurrency('GBP');
  reopen(c, saved);
  assert.match(c.customerEmailLines().join('\n'), /798\.10 NZD/);
  assert.match(c.customerQuoteSummaryMarkup(), /798\.10 NZD/);
  assert.equal(c.currencyWithCode(598.1), '$598.10 NZD');
  const preview = c.buildInvoiceSnapshot(true);
  assert.equal(preview.currency, 'NZD');
  assert.equal(preview.total, 798.1);
  assert.equal(preview.payments[0].amount, 200);
  assert.match(c.invoiceDocumentMarkup(preview, preview.payments, false, true), /598\.10 NZD/);
  assert.equal(c.currencyWithCode(798.1, null), '£798.10 GBP', 'account-level prices use current preference');
  reopen(c, { ...c.newQuoteTemplate(), ...legacyJob() });
  assert.equal(c.quote.jobCurrency, 'GBP');
  assert.equal(c.buildInvoiceSnapshot(true).total, 798.1);
  assert.match(c.customerEmailLines().join('\n'), /£798\.10 GBP/);
});

test('legacy jobs use the pre-change account currency across settings sync and persist it on normal save', () => {
  const c = harness();
  const savedLegacy = legacyJob();
  c.applyAccountCurrency('USD');
  c.applyAccountCurrency('GBP');
  assert.equal(c.studioSettings.legacyJobCurrency, 'NZD');
  const otherDevice = harness();
  otherDevice.studioSettings = JSON.parse(JSON.stringify(c.studioSettings));
  reopen(otherDevice, savedLegacy);
  assert.equal(otherDevice.buildInvoiceSnapshot(true).currency, 'NZD');
  assert.equal(otherDevice.quoteForPersistence(otherDevice.quote).jobCurrency, 'NZD');
  assert.equal(otherDevice.newQuoteTemplate().jobCurrency, 'GBP');
  assert.equal(savedLegacy.jobCurrency, undefined);
});

test('the recorded currency of a legacy issued invoice wins and is retained if the invoice is removed', () => {
  const c = harness();
  const record = legacyJob();
  reopen(c, record);
  const issued = { ...c.buildInvoiceSnapshot(true), number: 'invoice-1', currency: 'AUD' };
  c.applyAccountCurrency('GBP');
  reopen(c, { ...record, issuedInvoice: issued });
  assert.equal(c.quote.jobCurrency, 'AUD');
  assert.equal(c.issuedInvoiceForDisplay().currency, 'AUD');
  assert.match(c.customerEmailLines().join('\n'), /798\.10 AUD/);
  delete c.quote.issuedInvoice;
  assert.equal(c.buildInvoiceSnapshot(true).currency, 'AUD');
});
