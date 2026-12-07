const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');

function extractFunction(name){
  const start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,`Missing function ${name}`);
  const next=source.indexOf('\nfunction ',start+1);
  return source.slice(start,next<0?source.length:next);
}

function pricingHarness(overrides={}){
  const context=vm.createContext({
    quoteTaxAvailable:()=>false,activeTaxName:()=>'GST',
    quote:{
      components:[{cost:40,unitPrice:70,quantity:1},{cost:60,unitPrice:90,quantity:1}],
      labourRate:25,
      labourHours:2,
      deliveryEntryMode:'breakdown',
      freight:12,
      packaging:3,
      deliveryTotal:15,
      freightCost:0,
      freightCharge:0,
      pricingDriver:'profit',
      targetProfit:20,
      marginPercent:0,
      markupPercent:0,
      finalCustomerPrice:0,
      priceAdjustment:0,
      gstRate:15,
      includeGst:true,
      taxEnabled:true,
      ...overrides,
    },
    taxAvailable:true,
    globalTaxEnabled:true,
    numberOrZero:value=>{
      const parsed=Number(value);
      return Number.isFinite(parsed)?parsed:0;
    },
    roundMoney:value=>Math.round((value+Number.EPSILON)*100)/100,
    freightAmount:value=>Math.max(0,Number.isFinite(Number(value))?Number(value):0),
    deliveryAmounts:null,
    normalizePricingDriver:value=>value==='profit'||value==='margin'?value:'price',
    enforceSingleSourceComponents(){},
    syncQuoteBlankFromComponents(){},
    componentRowsForTotals(){return context.quote.components;},
    componentRowLineCost:item=>item.cost*item.quantity,
    componentRowSellValue:item=>(Number(item.unitPrice)||0)*(Number(item.quantity)||1),
    quoteTaxAvailable:()=>context.taxAvailable&&context.quote.taxEnabled!==false,
    activeTaxEnabled:()=>context.globalTaxEnabled,
    activeDefaultLabourRate:()=>25,
    activeTaxRate:()=>15,
    normalizeUniqueComponents:items=>items,
    normalizeBuildSpecifications:()=>({}),
    normalizeGuideSpecification:()=>({}),
    normalizeAddressText:value=>String(value||'').trim(),
    normalizeQuoteMode:value=>value==='customer'?'customer':'internal',
    normalizeQuoteStatus:value=>value||'quote',
    normalizeDepositType:value=>value==='fixed'?'fixed':'percent',
    specificationValue:value=>String(value||'').trim(),
    migrateBlankWorkflow(){},
  });
  const currencyOptions=source.match(/const CURRENCY_OPTIONS=\[[\s\S]*?^\];/m);
  assert.ok(currencyOptions,'Currency options are available to the pricing harness');
  vm.runInContext(currencyOptions[0],context);
  ['normalizeCurrency','activeCurrencyCode','normalizeJobType','normalizeJobKind','isComponentsJob','deliveryAmounts','naturalCustomerPrice','quoteMaths','setDeliveryBreakdown','applyManualFinalCustomerPrice','depositMaths']
    .forEach(name=>vm.runInContext(extractFunction(name),context));
  return context;
}

function assertClose(actual,expected){
  assert.ok(Math.abs(actual-expected)<0.01,`Expected ${actual} to be close to ${expected}`);
}

test('Required Profit and Margin drive rod pricing without delivery profit',()=>{
  const context=pricingHarness();
  let math=context.quoteMaths();
  assert.equal(math.total,212.75);
  assert.equal(math.gst,27.75);
  assert.equal(math.rodProfit,20);
  assertClose(math.rodMarginPercent,11.76);
  assertClose(math.exclusiveRevenue-math.materialCost-math.freightCost,70);

  context.quote.pricingDriver='margin';
  context.quote.marginPercent=20;
  math=context.quoteMaths();
  assertClose(math.rodMarginPercent,20);
  assertClose(math.freightCharge,17.25);
  assertClose(math.exclusiveRevenue-math.materialCost-math.freightCost,87.5);
});

test('Price driver and labour edits recalculate while delivery leaves rod targets unchanged',()=>{
  const context=pricingHarness({pricingDriver:'price',priceAdjustment:5});
  let math=context.quoteMaths();
  context.quote.labourHours=3;
  math=context.quoteMaths();
  assertClose(math.total,257.25);
  assertClose(math.exclusiveRevenue-math.materialCost-math.freightCost,108.7);
  context.quote.labourRate=30;
  math=context.quoteMaths();
  assertClose(math.total,272.25);
  assertClose(math.exclusiveRevenue-math.materialCost-math.freightCost,121.74);
  const originalRodProfit=math.rodProfit;
  const originalEarnings=math.exclusiveRevenue-math.materialCost-math.freightCost;

  context.setDeliveryBreakdown(0,7);
  math=context.quoteMaths();
  assertClose(math.deliveryCharge,8.05);
  context.setDeliveryBreakdown(18,0);
  math=context.quoteMaths();
  assertClose(math.deliveryCharge,20.7);
  context.setDeliveryBreakdown(18,7);
  math=context.quoteMaths();
  assertClose(math.deliveryCharge,28.75);
  assertClose(math.rodProfit,originalRodProfit);
  assertClose(math.exclusiveRevenue-math.materialCost-math.freightCost,originalEarnings);
});

test('Customer Price directly drives the full customer total including delivery',()=>{
  const context=pricingHarness({pricingDriver:'price'});
  context.applyManualFinalCustomerPrice(260);
  const math=context.quoteMaths();
  assert.equal(math.total,260);
  assert.equal(context.quote.pricingDriver,'price');
  assertClose(math.freightCharge,17.25);
});

test('Percentage and fixed deposits calculate against Customer Price including delivery',()=>{
  const context=pricingHarness({
    pricingDriver:'profit',
    depositEnabled:true,
    depositType:'percent',
    depositValue:20,
  });
  let math=context.depositMaths();
  assert.equal(math.total,212.75);
  assert.equal(math.depositAmount,42.55);
  assert.equal(math.remainingBalance,170.2);

  context.quote.depositType='fixed';
  context.quote.depositValue=50;
  math=context.depositMaths();
  assert.equal(math.depositAmount,50);
  assert.equal(math.remainingBalance,162.75);
});

test('Approved example matches Customer Price, tax, earnings, and deposit arithmetic',()=>{
  const context=pricingHarness({
    components:[{cost:95,unitPrice:95,quantity:1}],
    labourRate:75,
    labourHours:3,
    targetProfit:450,
    pricingDriver:'profit',
    freight:30,
    packaging:10,
    deliveryTotal:40,
    depositEnabled:true,
    depositType:'percent',
    depositValue:50,
  });
  const math=context.depositMaths();
  assert.equal(math.total,931.5);
  assert.equal(math.gst,121.5);
  assert.equal(math.exclusiveRevenue-math.materialCost-math.freightCost,675);
  assert.equal(math.depositAmount,465.75);
  assert.equal(math.remainingBalance,465.75);
});

test('stored total-only shipping is retained until the breakdown is edited',()=>{
  const context=pricingHarness({deliveryEntryMode:'total',deliveryTotal:22,freight:0,packaging:0});
  assert.equal(context.deliveryAmounts(context.quote).cost,22);
  assertClose(context.deliveryAmounts(context.quote).charge,25.3);
  context.setDeliveryBreakdown(22,4);
  assert.equal(context.quote.deliveryEntryMode,'breakdown');
  assert.equal(context.quote.deliveryTotal,26);
  assertClose(context.deliveryAmounts(context.quote).charge,29.90);
  context.setDeliveryBreakdown(0,0);
  assert.equal(context.quoteMaths().deliveryCharge,0);
});

test('Collection excludes shipping while retaining saved breakdown, total-only and legacy shipping',()=>{
  const modes=[
    {deliveryEntryMode:'breakdown',freight:18,packaging:12},
    {deliveryEntryMode:'total',deliveryTotal:30,freight:0,packaging:0},
    {deliveryEntryMode:'legacy',freightCost:30,freightCharge:34.50},
  ];
  for(const mode of modes){
    for(const pricingDriver of ['price','profit','margin']){
      const c=pricingHarness({...mode,pricingDriver,marginPercent:20,fulfilmentMethod:'shipping'});
      const before=c.quoteMaths();
      c.quote.fulfilmentMethod='collection';
      const collection=c.quoteMaths();
      assert.equal(collection.deliveryCost,0);
      assert.equal(collection.deliveryCharge,0);
      assertClose(before.total-collection.total,34.50);
      assertClose(before.gst-collection.gst,4.50);
      assertClose(before.rodProfit,collection.rodProfit);
      assertClose(before.rodMarginPercent,collection.rodMarginPercent);
      for(const [key,value] of Object.entries(mode))assert.equal(c.quote[key],value);
      c.quote.fulfilmentMethod='shipping';
      assert.equal(c.quoteMaths().total,before.total);
    }
  }
});

test('switching to Collection preserves an issued invoice and its recorded payments',()=>{
  const invoice={total:231,invoiceNumber:'INV-1'};
  const payments=[{type:'deposit',amount:50}];
  const c=pricingHarness({pricingDriver:'price',fulfilmentMethod:'shipping',issuedInvoice:invoice,payments});
  const before=c.depositMaths();
  c.quote.fulfilmentMethod='collection';
  const after=c.depositMaths();
  assert.equal(after.deliveryCharge,0);
  assert.equal(after.total,before.total);
  assert.equal(after.amountReceived,50);
  assert.equal(after.balanceOwing,181);
  assert.deepEqual(c.quote.issuedInvoice,{total:231,invoiceNumber:'INV-1'});
  assert.deepEqual(c.quote.payments,[{type:'deposit',amount:50}]);
});

test('Collection clamping preserves a manual discount for the return to Shipping',()=>{
  const c=pricingHarness({pricingDriver:'price',priceAdjustment:-220,fulfilmentMethod:'shipping'});
  const shipping=c.quoteMaths();
  assert.equal(shipping.total,7.25);
  c.quote.fulfilmentMethod='collection';
  assert.equal(c.quoteMaths().total,0);
  assert.equal(c.quote.priceAdjustment,-220);
  c.quote.fulfilmentMethod='shipping';
  assert.equal(c.quoteMaths().total,shipping.total);
});

test('an older Collection record without a price adjustment excludes its saved freight only once',()=>{
  const saved={quoteStatus:'quote',fulfilmentMethod:'collection',deliveryEntryMode:'total',deliveryTotal:20,
    gstRate:15,includeGst:true,taxEnabled:true,labourRate:0,labourHours:0,finalCustomerPrice:123,
    components:[{category:'Guide',description:'Guide',cost:60,unitPrice:100,quantity:1}]};
  const c=confirmationHarness(saved);
  assert.equal(c.quote.finalCustomerPrice,100);
  assert.equal(c.quote.priceAdjustment,0);
  assert.equal(c.quote.deliveryTotal,20);
  c.quote.fulfilmentMethod='shipping';
  assert.equal(c.deliveryAmounts(c.quote).charge,23);
});

test('Tax disabled retains delivery recovery and legacy freight stays separately stored',()=>{
  const context=pricingHarness({
    deliveryEntryMode:'legacy',
    freightCost:5,
    freightCharge:8,
    pricingDriver:'price',
    priceAdjustment:0,
  });
  let math=context.quoteMaths();
  assert.equal(math.freightCost,5);
  assert.equal(math.freightCharge,8);
  assertClose(math.gst,218*15/115);
  assert.equal(context.quote.freightCost,5);
  assert.equal(context.quote.freightCharge,8);

  context.quote.deliveryEntryMode='breakdown';
  context.quote.freight=12;
  context.quote.packaging=3;
  context.quote.deliveryTotal=15;
  context.quote.includeGst=false;
  context.taxAvailable=false;
  math=context.quoteMaths();
  assert.equal(math.gst,0);
  assertClose(math.exclusiveRevenue-math.materialCost-math.freightCost,110);
});

test('Saved legacy freight and modern delivery entry modes survive normalization',()=>{
  const context=pricingHarness();
  context.generateId=prefix=>prefix+'-test';
  ['newQuoteTemplate','normalizeJobType','normalizeJobKind','isComponentsJob','quotePricePending','normalizeNewJobRequest','normalizeFulfilmentMethod','normalizePayments','normalizeQuote'].forEach(name=>vm.runInContext(extractFunction(name),context));
  assert.deepEqual({...context.deliveryAmounts({freightCost:5,freightCharge:8})},{cost:5,charge:8});
  const legacy=context.normalizeQuote({
    freightCost:5,
    freightCharge:8,
    finalCustomerPrice:120,
  });
  assert.equal(legacy.deliveryEntryMode,'legacy');
  assert.equal(legacy.freightCost,5);
  assert.equal(legacy.freightCharge,8);
  assert.equal(legacy.finalCustomerPrice,120);

  const totalOnly=context.normalizeQuote({
    deliveryEntryMode:'total',
    deliveryTotal:22,
    freight:9,
    packaging:4,
  });
  assert.equal(totalOnly.freight,0);
  assert.equal(totalOnly.packaging,0);
  assert.equal(totalOnly.deliveryTotal,22);
  assert.equal(totalOnly.deliveryEntryMode,'total');

  const breakdown=context.normalizeQuote({
    deliveryEntryMode:'breakdown',
    freight:9,
    packaging:4,
    deliveryTotal:100,
  });
  assert.equal(breakdown.deliveryTotal,13);
});

test('normalizing saved builds preserves invalid deposit requirements for explicit review',()=>{
  const context=pricingHarness();
  context.generateId=prefix=>prefix+'-test';
  ['newQuoteTemplate','normalizeJobType','normalizeJobKind','isComponentsJob','quotePricePending','normalizeNewJobRequest','normalizeFulfilmentMethod','normalizePayments','normalizeQuote']
    .forEach(name=>vm.runInContext(extractFunction(name),context));
  for(const depositValue of [29518.75,-1,'invalid']){
    const saved=context.normalizeQuote({depositType:'fixed',depositValue,
      payments:[{id:'p1',type:'deposit',amount:1180.75,date:'2026-11-10'}]});
    assert.equal(saved.depositValue,depositValue);
    assert.equal(saved.payments[0].amount,1180.75);
    assert.equal(saved.payments[0].date,'2026-11-10');
  }
});

function paymentHarness(overrides){
  const context=pricingHarness({pricingDriver:'profit',depositEnabled:true,depositType:'fixed',depositValue:50,...overrides});
  context.generateId=prefix=>`${prefix}-test`;
  ['normalizePayments','customerQuoteConfirmationText'].forEach(name=>vm.runInContext(extractFunction(name),context));
  return context;
}

test('No payment recorded: deposit is only required, nothing is received',()=>{
  const context=paymentHarness({});
  const math=context.depositMaths();
  assert.equal(math.depositAmount,50);
  assert.equal(math.amountReceived,0);
  assert.equal(math.depositPayment,null);
  assert.equal(math.depositOutstanding,true);
  assert.equal(math.balanceOwing,212.75);
  assert.equal(math.remainingBalance,162.75);
  assert.match(context.customerQuoteConfirmationText(math.depositOutstanding),/required deposit has been received/);
});

test('Full deposit received: balance owing uses actual payments and wording drops the requirement',()=>{
  const context=paymentHarness({payments:[{id:'p1',type:'deposit',amount:50,date:'2026-10-18'}]});
  const math=context.depositMaths();
  assert.equal(math.amountReceived,50);
  assert.equal(math.depositReceivedDate,'2026-10-18');
  assert.equal(math.depositOutstanding,false);
  assert.equal(math.depositStillRequired,0);
  assert.equal(math.balanceOwing,162.75);
  assert.equal(math.total,212.75);
  assert.doesNotMatch(context.customerQuoteConfirmationText(math.depositOutstanding),/required deposit/);
});

test('Partial deposit keeps the requirement outstanding and balance reflects only money received',()=>{
  const context=paymentHarness({payments:[{id:'p1',type:'deposit',amount:20,date:'2026-10-18'}]});
  const math=context.depositMaths();
  assert.equal(math.depositOutstanding,true);
  assert.equal(math.depositStillRequired,30);
  assert.equal(math.balanceOwing,192.75);
});

test('Deposit received differing from the configured deposit drives the balance, and a correction replaces it',()=>{
  const context=paymentHarness({payments:[{id:'p1',type:'deposit',amount:80,date:'2026-10-18'}]});
  assert.equal(context.depositMaths().balanceOwing,132.75);
  context.quote.payments=[{id:'p1',type:'deposit',amount:60,date:'2026-10-17'}];
  const math=context.depositMaths();
  assert.equal(math.balanceOwing,152.75);
  assert.equal(math.depositReceivedDate,'2026-10-17');
});

test('Recording a payment leaves price, status, and calculated deposit unchanged',()=>{
  const context=paymentHarness({quoteStatus:'quote'});
  const before=context.depositMaths();
  context.quote.payments=[{id:'p1',type:'deposit',amount:50,date:'2026-10-18'}];
  const after=context.depositMaths();
  assert.equal(after.total,before.total);
  assert.equal(after.depositAmount,before.depositAmount);
  assert.equal(after.rodProfit,before.rodProfit);
  assert.equal(context.quote.quoteStatus,'quote');
});

test('Percentage deposit calculation is unaffected by payments',()=>{
  const context=paymentHarness({depositType:'percent',depositValue:20,payments:[{id:'p1',type:'deposit',amount:42.55,date:'2026-10-18'}]});
  const math=context.depositMaths();
  assert.equal(math.depositAmount,42.55);
  assert.equal(math.depositOutstanding,false);
  assert.equal(math.balanceOwing,170.2);
});

test('normalizePayments keeps valid payments and drops malformed ones; legacy records get none',()=>{
  const context=paymentHarness({});
  const clean=context.normalizePayments([
    {id:'a',type:'deposit',amount:'25.5',date:'2026-10-18'},
    {type:'balance',amount:10,date:'2026-11-01'},
    {type:'deposit',amount:0,date:'2026-10-18'},
    {type:'deposit',amount:10,date:'18/10/2026'},
    null,
  ]);
  assert.equal(clean.length,2);
  assert.equal(clean[0].amount,25.5);
  assert.equal(clean[1].type,'balance');
  assert.equal(clean[1].id,'pay-test');
  assert.equal(context.normalizePayments(undefined).length,0);
});

test('Customer document and email render received-payment wording and markup wiring exists',()=>{
  // Q41: the received / balance wording comes from one shared rule (customerPaymentLabels) for documents and emails.
  assert.match(source,/receivedLabel:paidInFull\|\|!depositOnly\?'Total received':'Deposit received'/);
  assert.match(source,/<span>Deposit Still Required<\/span>/);
  assert.match(source,/\$\{payment\.receivedLabel\}: \$\{currencyWithCode\(math\.amountReceived\)\}/);
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  // Q69: one Record Payment form for deposits and payments; customer documents unchanged.
  ['quoteRecordPaymentBtn','quoteBalanceReceivedAmount','quoteBalanceReceivedDate','quoteBalanceReceivedSave'].forEach(id=>assert.match(html,new RegExp(`id="${id}"`)));
  assert.match(html,/id="quoteRecordPaymentBtn" class="ghost-action"[^>]*><span id="quoteRecordPaymentLabel">Record Payment</);
  assert.match(html,/id="quoteBalanceReceivedSave"[^>]*>Confirm Payment</);
  assert.match(html,/id="quotePaymentBalanceLabel">Balance Owing</);
  assert.doesNotMatch(html,/quoteDepositReceivedAmount|quoteBalanceRemainingLabel|Balance After Deposit/);
});

function confirmationHarness(saved){
  const context=pricingHarness();
  Object.assign(context,{
    generateId:prefix=>`${prefix}-test`,
    businessProfile:{businessName:'Example'},
    currentBuildLifecycleStatus:()=>context.quote.quoteStatus,
    quoteMaths:()=>({total:2500}),
    currencyWithCode:value=>`$${Number(value).toFixed(2)} NZD`,
    customerSafeText:value=>String(value||''),
    customerSpecificationRows:()=>[],
    customerIncludedParts:()=>[],
    customerQuoteDeliveryMarkup:()=>'',
    customerDocumentConfirmationText:()=>'',
    customerQuoteBusinessLines:()=>[],
    businessProfileHasPaymentDetails:()=>false,
    customerIncludedPartsMarkup:()=>'',
    customerBuildNotesMarkup:()=>'',
    customerBuildNotesText:()=>'',
    customerFulfilmentSection:()=>null,
    activeEmailIncludeSignature:()=>false,
    formatDateDisplay:value=>value,
    formatCustomerEmailLongDate:value=>String(value),
    escapeHtml:value=>String(value),
  });
  ['newQuoteTemplate','normalizeJobType','normalizeJobKind','isComponentsJob','quotePricePending','normalizeNewJobRequest','normalizeFulfilmentMethod','normalizePayments','normalizeQuote',
    'customerDocumentLabels','roundMoney','numberOrZero','customerPaymentLabels','customerPaymentStatus','customerTaxName','customerTotalLabel','paidInFullAcknowledgement','customerQuoteSummaryMarkup','customerEmailLines']
    .forEach(name=>vm.runInContext(extractFunction(name),context));
  context.quote=context.normalizeQuote(JSON.parse(JSON.stringify(saved)));
  return context;
}

// paidInFullEmail (Q39): kept for the paid-in-full email. Since Q41 the Build Confirmation and the email share one set
// of payment labels, so the rewrite below is a no-op safeguard; the amounts must still agree line for line.
function confirmationRows(context,{paidInFullEmail=false}={}){
  const markup=context.customerQuoteSummaryMarkup();
  const pricing=markup.match(/<div class="view-quote__pricing">([\s\S]*?)<\/div>\s*<div class="view-quote__row">/);
  assert.ok(pricing,'customer pricing is present');
  const preview=Array.from(pricing[1].matchAll(/<span>([^<]+)<\/span><strong>([^<]+)<\/strong>/g),match=>`${match[1].toLowerCase()}: ${match[2]}`);
  const email=Array.from(context.customerEmailLines())
    .filter(line=>/^(Total|Total including [^:]+|Deposit required|Deposit received|Total received|Deposit still required|Balance owing|Paid in full|Balance remaining): /.test(line))
    // The email's "Total" is the document's "Total Price"; with tax on both name the tax (Q41).
    .map(line=>line.toLowerCase().replace(/^total( including [^:]+)?:/,'total price$1:'));
  const expected=preview.map(line=>line.toLowerCase()).map(line=>paidInFullEmail?line.replace(/^deposit received:/,'total received:'):line);
  assert.deepEqual(email,expected,'email and preview payment amounts agree');
  return preview;
}

test('Build confirmation removes duplicate full-price deposit amounts after a payment',()=>{
  const context=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'fixed',depositValue:2500,
    payments:[{id:'p1',type:'deposit',amount:1180.75,date:'2026-10-18'}]});
  assert.deepEqual(confirmationRows(context),[
    'total price including gst: $2500.00 NZD','deposit received: $1180.75 NZD','balance owing: $1319.25 NZD',
  ]);
  assert.equal(context.depositMaths().depositStillRequired,1319.25);
  assert.equal(context.quote.payments[0].date,'2026-10-18');
});

test('Build confirmation keeps meaningful partial-deposit amounts and fully paid balance',()=>{
  const partial=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'fixed',depositValue:1000,
    payments:[{id:'p1',type:'deposit',amount:400,date:'2026-10-18'}]});
  assert.deepEqual(confirmationRows(partial),[
    'total price including gst: $2500.00 NZD','deposit required: $1000.00 NZD','deposit received: $400.00 NZD',
    'deposit still required: $600.00 NZD','balance owing: $2100.00 NZD',
  ]);
  const paid=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'percent',depositValue:100,
    payments:[{id:'p1',type:'deposit',amount:2500,date:'2026-10-18'}]});
  // The Build Confirmation document is unchanged; the email acknowledges full payment (Q39).
  assert.deepEqual(confirmationRows(paid,{paidInFullEmail:true}),[
    'total price including gst: $2500.00 NZD','total received: $2500.00 NZD','paid in full: $0.00 NZD',
  ]);
  assert.ok(paid.customerEmailLines().includes('Total received: $2500.00 NZD'));
  assert.ok(paid.customerEmailLines().some(line=>line.startsWith('Payment has been received in full.')));
});

test('Q33: a confirmation with a deposit and a further payment calls the money Total Received and asks for no more deposit once it is covered',()=>{
  const covered=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'fixed',depositValue:1000,
    payments:[{id:'d',type:'deposit',amount:900,date:'2026-10-18'},{id:'b',type:'balance',amount:300,date:'2026-10-20'}]});
  assert.deepEqual(confirmationRows(covered),[
    'total price including gst: $2500.00 NZD','deposit required: $1000.00 NZD','total received: $1200.00 NZD','balance owing: $1300.00 NZD',
  ]);
  const short=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'fixed',depositValue:1000,
    payments:[{id:'d',type:'deposit',amount:400,date:'2026-10-18'},{id:'b',type:'balance',amount:100,date:'2026-10-20'}]});
  assert.deepEqual(confirmationRows(short),[
    'total price including gst: $2500.00 NZD','deposit required: $1000.00 NZD','total received: $500.00 NZD',
    'deposit still required: $600.00 NZD','balance owing: $2000.00 NZD',
  ]);
});

test('No payment and reopened legacy builds retain correct deposit information',()=>{
  const none=confirmationHarness({quoteStatus:'active'});
  assert.deepEqual(confirmationRows(none),['total price including gst: $2500.00 NZD']);
  const partial=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'fixed',depositValue:500});
  assert.deepEqual(confirmationRows(partial),[
    'total price including gst: $2500.00 NZD','deposit required: $500.00 NZD','balance remaining: $2000.00 NZD',
  ]);
  const full=confirmationHarness({quoteStatus:'active',depositEnabled:true,depositType:'percent',depositValue:100});
  assert.deepEqual(confirmationRows(full),[
    'total price including gst: $2500.00 NZD','deposit required: $2500.00 NZD','balance remaining: $0.00 NZD',
  ]);
  const saved=JSON.parse(JSON.stringify({quoteStatus:'active',depositEnabled:true,depositType:'fixed',depositValue:2500,
    payments:[{id:'saved',type:'deposit',amount:1180.75,date:'2025-01-02'}]}));
  assert.deepEqual(confirmationRows(confirmationHarness(saved)),[
    'total price including gst: $2500.00 NZD','deposit received: $1180.75 NZD','balance owing: $1319.25 NZD',
  ]);
});

test('Quote, completed and repair documents keep their existing shortfall rows',()=>{
  for(const [status,jobType] of [['quote','build'],['complete','build'],['active','repair']]){
    const context=confirmationHarness({quoteStatus:status,jobType,depositEnabled:true,depositType:'fixed',depositValue:2500,
      payments:[{id:'p1',type:'deposit',amount:1180.75,date:'2026-10-18'}]});
    const preview=context.customerQuoteSummaryMarkup();
    assert.match(preview,/<span>Deposit Required<\/span>/);
    assert.match(preview,/<span>Deposit Still Required<\/span>/);
    if(status!=='complete'){
      const email=context.customerEmailLines().join('\n');
      assert.match(email,/Deposit required:/);
      assert.match(email,/Deposit still required:/);
    }
  }
});

test('Completed Build Summary labels deposits, partial payments and full payment accurately',()=>{
  const deposit={id:'deposit',type:'deposit',amount:400,date:'2026-10-18'};
  const balance=(amount)=>({id:'balance',type:'balance',amount,date:'2026-10-19'});
  const cases=[
    {payments:[deposit],receivedLabel:'Deposit Received',received:400,balanceLabel:'Balance Owing',owing:2100},
    {payments:[deposit,balance(600)],receivedLabel:'Total Received',received:1000,balanceLabel:'Balance Owing',owing:1500},
    {payments:[balance(600)],receivedLabel:'Total Received',received:600,balanceLabel:'Balance Owing',owing:1900},
    {payments:[deposit,balance(2100)],receivedLabel:'Total Received',received:2500,balanceLabel:'Paid in full',owing:0},
    {payments:[{...deposit,amount:2500}],receivedLabel:'Total Received',received:2500,balanceLabel:'Paid in full',owing:0},
  ];
  for(const {payments,receivedLabel,received,balanceLabel,owing} of cases){
    const context=confirmationHarness({quoteStatus:'complete',depositEnabled:true,depositType:'fixed',depositValue:400,payments});
    const before=JSON.stringify(context.quote.payments);
    const preview=context.customerQuoteSummaryMarkup();
    const money=context.currencyWithCode;
    assert.ok(preview.includes(`<span>${receivedLabel}</span><strong>${money(received)}</strong>`), receivedLabel);
    assert.ok(preview.includes(`<span>${balanceLabel}</span><strong>${money(owing)}</strong>`), balanceLabel);
    assert.equal(JSON.stringify(context.quote.payments),before);
  }
});

test('Completed Build Summary does not show payment received or paid in full without a payment',()=>{
  const context=confirmationHarness({quoteStatus:'complete',depositEnabled:true,depositType:'fixed',depositValue:400});
  const preview=context.customerQuoteSummaryMarkup();
  assert.doesNotMatch(preview,/<span>(?:Deposit Received|Total Received|Paid in full)<\/span>/);
  // Q41: a completed job states the whole amount owed (as its invoice and email do), not "total minus an unpaid deposit".
  assert.match(preview,/<span>Balance Owing<\/span><strong>\$2500\.00 NZD<\/strong>/);
  assert.doesNotMatch(preview,/Balance Remaining/);
});
