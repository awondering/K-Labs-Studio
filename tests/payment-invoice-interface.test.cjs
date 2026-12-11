const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'js/ui.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function extract(name){
  const start=source.indexOf(`function ${name}(`);
  assert.notEqual(start,-1,`Missing ${name}`);
  const next=source.indexOf('\nfunction ',start+1);
  return source.slice(start,next<0?source.length:next);
}
function harness({total=2500,payments=null}={}){
  const elements={};
  for(const id of ['quoteDepositReceivedStatus','quoteRecordPaymentBtn','quotePaymentFormTitle','quoteBalanceReceivedRemove','quoteBalanceReceivedSave','quotePaymentRemoveBtn',
    'quotePaymentTotalReceived','quotePaymentBalanceOwing','quotePaymentBalanceLabel','quotePaymentHistory','quotePaymentHistoryDetails',
    'workshopPricingSection','quotePricingSummaryBtn','quotePricingSummaryValue','quoteBalanceReceivedError',
    'quoteBalanceReceivedForm','quoteBalanceReceivedAmount','quoteBalanceReceivedDate']){
    elements[id]={hidden:id==='quoteBalanceReceivedRemove',value:'',textContent:'',innerHTML:'',setAttribute(name,value){this[name]=value;},
      getAttribute(name){return this[name];},contains(){return false;},querySelector(){return null;}};
  }
  const quote={id:'unique-123',buildNumber:'BUILD-902',quoteNumber:'KLABS10009',customerName:'<script>Customer</script>',buildName:'Rod & reel',
    includeGst:true,payments:payments||[{id:'p1',type:'deposit',amount:1180.75,date:'2026-11-10'},{id:'p2',type:'balance',amount:100,date:'2026-11-12'}]};
  const context=vm.createContext({
    customerIncludedParts:()=>[],customerSafeText:(v)=>String(v==null?'':v),
    quote,elements,businessProfile:{businessName:'K-Labs',gstNumber:'123'},TextEncoder,
    window:{KLABS_ACCOUNT_ID:'account-a'},document:{querySelector:()=>null,querySelectorAll:()=>[]},currentBuildLifecycleStatus:()=>'active',
    CSS:{escape:String},currency:value=>`$${Number(value).toFixed(2)}`,rodPricingFigures:()=>({rodExclusive:2173.91}),
    $:id=>elements[id]||null,
    numberOrZero:value=>Number(value)||0,
    currencyWithCode:value=>`$${Number(value).toFixed(2)} NZD`,
    formatDateDisplay:value=>String(value).slice(0,10),
    localDateInputValue:()=>'2026-11-15',
    activeAccountKey:()=>'account-a',
    activeCurrencyCode:()=>'NZD',
    activeTaxRegistrationLabel:()=>'GST Number',
    roundMoney:value=>Math.round(value*100)/100,
    specificationValue:value=>String(value||'').trim(),
    customerSafeText:value=>value,
    normalizeNameKey:value=>String(value||'').trim().toLowerCase(),
    isBlankCategory:value=>String(value||'').toLowerCase()==='blank',
    pendingComponentDraftRows:new Set(),customerComponentExcludedFromCopy:()=>false,
    componentRowLibraryCategoryName:item=>item.category,savedComponentDisplayLabel:item=>item.description||item.category,
    customerAddressLines:()=>['A & B Street'],
    customerQuoteBusinessLines:()=>['GST Number: 123'],
    customerDocumentLabels:()=>({defaultRodName:'Custom Rod Build'}),
    quoteTaxAvailable:()=>true,activeTaxName:()=>'GST',
    escapeHtml:value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'),
    depositMaths:()=>{
      const amountReceived=quote.payments.reduce((sum,p)=>sum+p.amount,0);
      return {total,gst:326.09,taxRate:15,amountReceived,balanceOwing:Math.max(0,total-amountReceived),
        depositPayment:quote.payments[0]||null,depositReceivedAmount:quote.payments[0]?.amount||0,
        depositReceivedDate:quote.payments[0]?.date||'',depositEnabled:false,depositOutstanding:false};
    },
  });
  context.quoteMaths=()=>context.depositMaths();
  vm.runInContext("let paymentFormBuildKey='';let editingPaymentId='';let pricingSummaryOpen=false;",context);
  for(const name of ['paymentTypeLabel','paymentEntriesMarkup','paymentFormElement','paymentFormHome','placePaymentForm',
    'newPaymentType','updatePaymentFormTitle','openRecordPaymentForm','removeEditingPayment','invoiceNumberForBuild','invoiceRodDescription','buildInvoiceSnapshot','issuedInvoiceForDisplay','roundMoney','numberOrZero','customerPaymentLabels','customerPaymentStatus','customerTaxName','customerTotalLabel','paidInFullAcknowledgement','invoiceDocumentMarkup','readableInvoiceNumberForJob','invoiceDisplayNumber','issuedInvoiceRecordsForReadableNumber','customerInvoicePreviewMarkup','printCustomerDocument',
    'bindPaymentFormControls','closeBalanceReceivedForm','updatePaymentBlock','syncPricingLayoutState','normalizeJobType','normalizeJobKind','isComponentsJob','quotePricePending','blockedByPendingPricing'])vm.runInContext(extract(name),context);
  return {context,elements,quote};
}

test('payment fields cannot save with Enter; only the explicit Confirm Payment button invokes save',()=>{
  const {context}=harness();
  let keydown,click;
  const form={
    getAttribute(name){return this[name];},
    setAttribute(name,value){this[name]=value;},
    addEventListener(name,fn){if(name==='keydown')keydown=fn;}
  };
  const confirm={
    getAttribute(name){return this[name];},
    setAttribute(name,value){this[name]=value;},
    addEventListener(name,fn){if(name==='click')click=fn;}
  };
  let writes=0;
  context.saveBalanceReceived=()=>{writes++;};
  context.bindPaymentFormControls(form,confirm);
  for(const field of ['quoteBalanceReceivedAmount','quoteBalanceReceivedDate']){
    let prevented=false;
    keydown({key:'Enter',target:{matches:selector=>selector==='input',id:field},preventDefault(){prevented=true;}});
    assert.equal(prevented,true,`${field} must suppress implicit Enter submission`);
    assert.equal(writes,0,`${field} Enter must not call payment save`);
  }
  let prevented=false;
  keydown({key:'Tab',target:{matches:()=>true},preventDefault(){prevented=true;}});
  assert.equal(prevented,false,'other keyboard navigation remains untouched');
  context.bindPaymentFormControls(form,confirm);
  assert.equal(writes,0,'binding twice cannot submit a payment');
  click();
  assert.equal(writes,1,'only clicking Confirm Payment invokes the saver');
});

test('payment status displays all received payments and balance without changing records',()=>{
  const {context,elements,quote}=harness();
  const before=JSON.stringify(quote.payments);
  context.updatePaymentBlock();
  assert.equal(elements.quotePaymentTotalReceived.textContent,'$1280.75 NZD');
  assert.equal(elements.quotePaymentBalanceOwing.textContent,'$1219.25 NZD');
  // Pricing redesign: one tappable row per payment - type, date, amount - with no repeated heading.
  assert.match(elements.quotePaymentHistory.innerHTML,/data-edit-payment="p1"[^>]*>.*Deposit<\/span><span class="price-flow__payment-date">2026-11-10<\/span><strong>\$1180\.75<\/strong>/);
  assert.match(elements.quotePaymentHistory.innerHTML,/data-edit-payment="p2"[^>]*>.*Payment<\/span><span class="price-flow__payment-date">2026-11-12<\/span><strong>\$100\.00<\/strong>/);
  assert.equal(elements.quotePaymentHistoryDetails.hidden,false);
  assert.doesNotMatch(elements.quotePaymentHistory.innerHTML,/Payment history/);
  assert.equal(elements.quoteDepositReceivedStatus.textContent,'','the deposit is not repeated in a sentence');
  assert.equal(JSON.stringify(quote.payments),before);
});
test('Record Payment suggests the remaining balance after prior receipts and closes without writing',()=>{
  const {context,elements,quote}=harness();
  const before=JSON.stringify(quote);
  context.openRecordPaymentForm();
  assert.equal(elements.quoteBalanceReceivedForm.hidden,false);
  assert.equal(elements.quoteBalanceReceivedAmount.value,'1219.25');
  assert.equal(elements.quotePaymentFormTitle.textContent,'Record Payment');
  assert.equal(elements.quoteBalanceReceivedDate.value,'2026-11-15');
  elements.quoteBalanceReceivedAmount.value='10.00';
  context.closeBalanceReceivedForm();
  assert.equal(elements.quoteBalanceReceivedForm.hidden,true);
  assert.equal(elements.quoteBalanceReceivedAmount.value,'');
  assert.equal(JSON.stringify(quote),before);
  assert.doesNotMatch(html,/balance payment recording is not available/i);
  assert.match(html,/id="quoteBalanceReceivedSave"/);
});
test('Remove Payment is visible only while editing and delegates to the existing confirmed removal',()=>{
  const {context,elements}=harness();
  let removed='';
  context.removePaymentEntry=(id)=>{removed=id;};
  vm.runInContext("editingPaymentId='p1'",context);
  context.updatePaymentFormTitle();
  assert.equal(elements.quotePaymentFormTitle.textContent,'Edit Deposit');
  assert.equal(elements.quoteBalanceReceivedSave.textContent,'Save Changes');
  assert.equal(elements.quoteBalanceReceivedRemove.hidden,false);
  context.removeEditingPayment();
  assert.equal(removed,'p1');
  vm.runInContext("editingPaymentId=''",context);
  context.updatePaymentFormTitle();
  assert.equal(elements.quoteBalanceReceivedRemove.hidden,true);
});
test('invoice preview is escaped, clearly unissued, and includes only customer totals and payments',()=>{
  const {context,quote}=harness();
  const before=JSON.stringify(quote);
  const result=context.customerInvoicePreviewMarkup();
  assert.match(result,/DRAFT — NOT ISSUED/);
  assert.match(result,/&lt;script&gt;Customer&lt;\/script&gt;/);
  assert.match(result,/Rod &amp; reel/);
  assert.match(result,/K-Labs Reference<\/dt><dd>KLABS10009<\/dd>/);
  assert.doesNotMatch(result,/BUILD-902|unique-123/);
  assert.match(result,/GST \(15%\)<\/dt><dd>326\.09 NZD/);
  assert.match(result,/Total including GST<\/dt><dd>2500\.00 NZD/);
  assert.doesNotMatch(result,/Invoice number|Issue date/);
  assert.match(result,/2026-11-10/);
  assert.doesNotMatch(result,/profit|margin|labour|purchase cost/i);
  assert.equal(JSON.stringify(quote),before);
});
test('settled builds show paid in full; tax is omitted when not applicable',()=>{
  const {context,elements,quote}=harness();
  quote.payments.push({id:'p3',type:'balance',amount:1219.25,date:'2026-11-15'});
  quote.includeGst=false;
  context.updatePaymentBlock();
  assert.equal(elements.quotePaymentBalanceOwing.textContent,'Paid in full');
  assert.equal(elements.quotePaymentBalanceLabel.textContent,'Balance');
  const preview=context.customerInvoicePreviewMarkup();
  assert.match(preview,/Paid in full/);
  assert.doesNotMatch(preview,/GST/);
});
test('a $582 deposit on $1,582 stays PART PAID with $1,000 owing on the customer invoice',()=>{
  const {context,elements,quote}=harness({total:1582,payments:[{id:'deposit-582',type:'deposit',amount:582,date:'2026-12-01'}]});
  quote.includeGst=false;
  context.updatePaymentBlock();
  const preview=context.customerInvoicePreviewMarkup();
  assert.equal(elements.quotePaymentTotalReceived.textContent,'$582.00 NZD');
  assert.equal(elements.quotePaymentBalanceOwing.textContent,'$1000.00 NZD');
  assert.match(preview,/582\.00 NZD/);
  assert.match(preview,/1000\.00 NZD/);
  assert.doesNotMatch(preview,/Paid in full/i);
  assert.equal(quote.payments.length,1);
});
test('switching accounts closes and clears an unsaved balance form',()=>{
  const {context,elements}=harness();
  context.updatePaymentBlock();
  context.openRecordPaymentForm();
  elements.quoteBalanceReceivedAmount.value='12.34';
  context.activeAccountKey=()=>'account-b';
  context.updatePaymentBlock();
  assert.equal(elements.quoteBalanceReceivedForm.hidden,true);
  assert.equal(elements.quoteBalanceReceivedAmount.value,'');
});
test('invoice preview takes focus, closes with Escape and avoids duplicate modal locks',()=>{
  const {context}=harness();
  const listeners={};
  const body={scrollTop:42,innerHTML:''};
  let focused=false;
  const close={focus(){focused=true;}};
  const columns={classList:{add(){},remove(){}}};
  const sheet={hidden:true,classList:{toggle(){}},addEventListener(name,fn){listeners[name]=fn;},
    querySelector(selector){return selector==='.invoice-preview__viewport'?body:selector==='.invoice-preview__columns'?columns:close;}};
  let inserted=false,locks=0,unlocks=0;
  context.$=id=>id==='invoicePreviewSheet'?(inserted?sheet:null):id==='invoicePreviewBody'?body:null;
  context.document={activeElement:{},createElement:()=>sheet,body:{appendChild(){inserted=true;}}};
  context.window.addEventListener=()=>{};
  context.navigator={userAgent:'Mozilla/5.0 (iPhone)'};
  context.updateInvoicePreview=()=>{};
  context.refreshInvoicePreview=()=>{};
  context.lockModalLayer=()=>{locks++;};
  context.unlockModalLayer=()=>{unlocks++;};
  for(const name of ['normalizeJobType','normalizeJobKind','isComponentsJob','quotePricePending','blockedByPendingPricing'])vm.runInContext(extract(name),context);vm.runInContext(extract('setDocumentPreviewMode'),context);vm.runInContext(extract('openInvoicePreview'),context);
  context.openInvoicePreview();
  assert.equal(sheet.hidden,false);
  assert.equal(sheet.invoicePreviewInline,true);
  assert.equal(focused,true);
  assert.equal(body.scrollTop,0);
  context.openInvoicePreview();
  assert.equal(locks,1);
  let prevented=false;
  listeners.keydown({key:'Escape',preventDefault(){prevented=true;}});
  assert.equal(prevented,true);
  assert.equal(sheet.hidden,true);
  assert.equal(unlocks,1);
  body.scrollTop=42;
  context.openInvoicePreview();
  assert.equal(sheet.hidden,false);
  assert.equal(body.scrollTop,0);
  assert.equal(locks,2);
  listeners.keydown({key:'Escape',preventDefault(){}});
  assert.equal(unlocks,2);
});
test('issued PDF preview, print and standalone share retain issued delivery, tax and currency when the job changes at the same total',()=>{
  const {context,quote}=harness();
  const originalMath=context.depositMaths;
  context.depositMaths=()=>({...originalMath(),deliveryCharge:27.60});
  quote.issuedInvoice=context.buildInvoiceSnapshot();
  const stored=JSON.stringify(quote.issuedInvoice);
  context.activeTaxName=()=>'VAT';
  context.activeTaxRegistrationLabel=()=>'VAT Number';
  context.businessProfile.gstNumber='456';
  context.activeCurrencyCode=()=>'USD';
  context.depositMaths=()=>({...originalMath(),deliveryCharge:0,gst:416.67,taxRate:20});
  const shown=context.issuedInvoiceForDisplay();
  assert.deepEqual(JSON.parse(JSON.stringify(shown.tax)),JSON.parse(stored).tax);
  assert.equal(shown.total,2500);
  assert.equal(shown.delivery,27.60);
  assert.equal(shown.currency,'NZD');
  const markup=context.invoiceDocumentMarkup(shown,quote.payments,false);
  assert.match(markup,/GST \(15%\)<\/dt><dd>326\.09 NZD/);
  assert.match(markup,/Total including GST<\/dt><dd>2500\.00 NZD/);
  assert.match(markup,/GST Number: 123/);
  assert.match(markup,/Delivery \(included in total\)<\/dt><dd>27\.60 NZD/);
  assert.doesNotMatch(markup,/VAT|416\.67 NZD/);
  assert.equal(JSON.stringify(quote.issuedInvoice),stored);
  let printed=false,pdfSource='';
  const sheet={hidden:false,querySelector(){return {getClientRects(){return [{}];},focus(){}};}};
  context.$=id=>id==='invoicePreviewBody'?{querySelector(){return {outerHTML:markup,querySelector(){return null;},getAttribute(name){return name==='data-invoice-issued'?'true':quote.issuedInvoice.number;}};}}:id==='invoicePreviewSheet'?sheet:null;
  context.window={KLABS_INVOICE_PDF:{isStandaloneIOS:()=>false,print(node){printed=true;pdfSource=node.outerHTML;}}};
  context.openInfoDialog=(title,message)=>{throw new Error(`${title}: ${message}`);};
  vm.runInContext(extract('printInvoicePreview'),context);
  context.printInvoicePreview();
  assert.equal(printed,true);
  assert.equal(pdfSource,markup,'Print receives the same issued source used to create the PDF');
  assert.doesNotMatch(pdfSource,/profit|margin|labour|purchase cost/i);

  let iosPdfSource;
  context.window.KLABS_INVOICE_PDF={
    isStandaloneIOS:()=>true,
    share(node){iosPdfSource=node.outerHTML;return Promise.resolve();}
  };
  context.printInvoicePreview();
  assert.equal(iosPdfSource,markup,'standalone PDF receives the same issued preview');
});
test('printing a draft sends the unchanged draft source to pdfMake without issuing or writing an invoice',()=>{
  const {context,quote}=harness();
  const before=JSON.stringify(quote);
  const markup=context.customerInvoicePreviewMarkup();
  let printed=false,pdfSource='';
  context.$=()=>({querySelector:()=>({outerHTML:markup,getAttribute:name=>name==='data-invoice-issued'?'false':'',querySelector:()=>({})})});
  context.window={KLABS_INVOICE_PDF:{isStandaloneIOS:()=>false,print(node){printed=true;pdfSource=node.outerHTML;}}};
  context.openInfoDialog=title=>{throw new Error(title);};
  vm.runInContext(extract('printInvoicePreview'),context);
  context.printInvoicePreview();
  assert.equal(printed,true);
  assert.match(pdfSource,/DRAFT — NOT ISSUED/);
  assert.doesNotMatch(pdfSource,/Invoice number|Issue date|INV-/);
  assert.equal(JSON.stringify(quote),before);
});
test('a stale draft cannot be printed after invoice issuance',()=>{
  const {context,quote}=harness();
  quote.issuedInvoice=context.buildInvoiceSnapshot();
  let title='';
  context.$=()=>({querySelector:()=>({getAttribute:()=>'false',querySelector:()=>({})})});
  context.openInfoDialog=value=>{title=value;};
  vm.runInContext(extract('printInvoicePreview'),context);
  context.printInvoicePreview();
  assert.equal(title,'Print Unavailable');
});
test('printing refuses an issued document that contains a draft warning',()=>{
  const {context,quote}=harness();
  quote.issuedInvoice=context.buildInvoiceSnapshot();
  let title='';
  context.$=()=>({querySelector:()=>({
    getAttribute:name=>name==='data-invoice-issued'?'true':quote.issuedInvoice.number,
    querySelector:()=>({}),
  })});
  context.openInfoDialog=value=>{title=value;};
  vm.runInContext(extract('printInvoicePreview'),context);
  context.printInvoicePreview();
  assert.equal(title,'Print Unavailable');
});
test('successful issuance immediately replaces the preview and enables printing',async()=>{
  const {context,quote}=harness();
  context.refreshInvoicePreview=()=>{};
  const issue={hidden:false},print={hidden:true},body={innerHTML:''};
  const sheet={querySelector(selector){return selector.includes('"issue"')?issue:print;}};
  context.$=id=>id==='invoicePreviewBody'?body:sheet;
  context.openConfirmDialog=(options,callback)=>{context.confirm=callback;};
  context.commitFinancialOperation=async(kind,data)=>{quote.issuedInvoice=data.invoice;};
  context.openInfoDialog=(title)=>{throw new Error(title);};
  for(const name of ['normalizeJobType','normalizeJobKind','isComponentsJob','quotePricePending','blockedByPendingPricing'])vm.runInContext(extract(name),context);vm.runInContext('async '+extract('issueCustomerInvoice'),context);
  await context.issueCustomerInvoice();
  await context.confirm('issue');
  assert.equal(issue.hidden,true);
  assert.equal(print.hidden,false);
  assert.match(body.innerHTML,/data-invoice-issued="true"/);
  assert.doesNotMatch(body.innerHTML,/DRAFT — NOT ISSUED/);
});
test('printing reports an explicit error when the prepared invoice PDF is unavailable',()=>{
  const {context,quote}=harness();
  quote.issuedInvoice=context.buildInvoiceSnapshot();
  let title='',message='',printed=false;
  context.$=()=>({querySelector:()=>({outerHTML:'<article></article>',querySelector:()=>null,getAttribute:name=>name==='data-invoice-issued'?'true':quote.issuedInvoice.number})});
  context.window={KLABS_INVOICE_PDF:{isStandaloneIOS:()=>false,print(){throw new Error('PDF is not ready. Close and reopen the preview.');}}};
  context.openInfoDialog=(value,detail)=>{title=value;message=detail;};
  vm.runInContext(extract('printInvoicePreview'),context);
  context.printInvoicePreview();
  assert.equal(title,'Print Unavailable');
  assert.equal(printed,false);
  assert.match(message,/PDF is not ready/);
});
// Q41 live regression (BUILD-902): an invoice issued before a payment is recorded shows the job's current payments when
// reopened. What was issued (number, date, amount invoiced) stays fixed; the stored invoice is never rewritten.
test('an issued invoice shows payments recorded after it was issued; its number, date and amount stay as issued',()=>{
  const {context,quote}=harness();
  const paid=quote.payments;
  quote.payments=[];
  quote.issuedInvoice=Object.freeze({...context.buildInvoiceSnapshot(),number:'INV-ISSUED',issuedDate:'2026-11-20'});
  const stored=JSON.stringify(quote.issuedInvoice);
  quote.payments=[{id:'full',type:'balance',amount:2500,date:'2026-11-26'}];
  const shown=context.issuedInvoiceForDisplay();
  assert.equal(shown.number,'INV-ISSUED');
  assert.equal(shown.issuedDate,'2026-11-20');
  assert.equal(shown.total,2500);
  assert.deepEqual(JSON.parse(JSON.stringify(shown.payments)),[{id:'full',type:'balance',amount:2500,date:'2026-11-26'}]);
  const html=context.invoiceDocumentMarkup(shown,quote.payments,false);
  for(const currency of ['NZD','USD','GBP']){
    const document=context.invoiceDocumentMarkup({...shown,currency},quote.payments,false);
    assert.match(document,/<dt>Paid in full<\/dt><dd><\/dd>/);
    assert.ok(document.includes(`<dt>Total received</dt><dd>2500.00 ${currency}</dd>`));
    const partial=context.invoiceDocumentMarkup({...shown,currency},[{amount:500,type:'deposit'}],false);
    assert.ok(partial.includes(`<dt>Balance owing</dt><dd>2000.00 ${currency}</dd>`));
  }
  assert.doesNotMatch(html,/Balance owing|No payments recorded/);
  assert.equal(JSON.stringify(quote.issuedInvoice),stored,'the stored invoice is unchanged');
  quote.payments=paid;
});
test('after a price change the issued invoice keeps the amount invoiced (and its tax); payments still update',()=>{
  const {context,quote}=harness();
  quote.issuedInvoice={...context.buildInvoiceSnapshot(),number:'INV-ISSUED',issuedDate:'2026-11-20',total:2000,
    tax:{name:'GST',rate:15,amount:260.87,registration:''},delivery:0};
  context.quoteMaths=()=>({total:2500});
  const shown=context.issuedInvoiceForDisplay();
  assert.equal(shown.total,2000);
  assert.equal(shown.tax.amount,260.87);
  assert.equal(shown.payments.length,quote.payments.length);
});


test('an issued invoice without tax stays untaxed after tax is enabled at the same total',()=>{
  const {context,quote}=harness();
  context.quoteTaxAvailable=()=>false;
  quote.issuedInvoice=context.buildInvoiceSnapshot();
  context.quoteTaxAvailable=()=>true;
  const shown=context.issuedInvoiceForDisplay();
  assert.equal(shown.tax,null);
  assert.equal(shown.total,2500);
  const markup=context.invoiceDocumentMarkup(shown,quote.payments,false);
  assert.doesNotMatch(markup,/Total including|GST \(15%\)/);
  assert.match(context.customerInvoicePreviewMarkup(),/GST \(15%\)/,'unissued previews still use current tax');
});


test('issued collection and older invoices with no delivery do not acquire a later job charge',()=>{
  for(const legacy of [false,true]){
    const {context,quote}=harness();
    quote.issuedInvoice=context.buildInvoiceSnapshot();
    if(legacy)delete quote.issuedInvoice.delivery;
    const originalMath=context.depositMaths;
    context.depositMaths=()=>({...originalMath(),deliveryCharge:27.60});
    const shown=context.issuedInvoiceForDisplay();
    assert.doesNotMatch(context.invoiceDocumentMarkup(shown,quote.payments,false),/Delivery \(included in total\)/);
    assert.match(context.customerInvoicePreviewMarkup(),/27\.60 NZD/,'a draft uses the current delivery charge');
  }
});

test('recorded receipts change the invoice filename to Paid Invoice and a correction restores Invoice',()=>{
  const {context,quote}=harness({total:200,payments:[{type:'deposit',amount:50}]});
  quote.issuedInvoice=context.buildInvoiceSnapshot();
  const before=JSON.stringify(quote.issuedInvoice);
  const render=()=>context.invoiceDocumentMarkup(context.issuedInvoiceForDisplay(),quote.payments,false);
  assert.match(render(),/data-invoice-file="KLABS10009-Invoice"/);
  quote.payments.push({type:'balance',amount:150});
  assert.match(render(),/data-invoice-file="KLABS10009-Paid-Invoice"/);
  assert.match(render(),/Paid in full/);
  quote.payments[1].amount=140;
  assert.match(render(),/data-invoice-file="KLABS10009-Invoice"/);
  assert.match(render(),/Balance owing/);
  assert.equal(JSON.stringify(quote.issuedInvoice),before);
});

test('Mac Safari uses inline invoices while retaining paginated quote previews',()=>{
  const {context}=harness();
  const getMode=invoice=>{
    const sheet={classList:{toggle(name,enabled){assert.equal(name,'invoice-preview--inline');assert.equal(enabled,sheet.invoicePreviewInline);}}};
    context.setDocumentPreviewMode(sheet,invoice);
    return sheet.invoicePreviewInline;
  };
  vm.runInContext(extract('setDocumentPreviewMode'),context);
  const mac='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15';
  context.navigator={vendor:'Apple Computer, Inc.',userAgent:mac+' (KHTML, like Gecko) Version/27.2 Safari/605.1.15'};
  assert.equal(getMode(true),true);
  assert.equal(getMode(false),false);
  context.navigator={vendor:'Google Inc.',userAgent:mac+' (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36'};
  assert.equal(getMode(true),false);
  context.navigator={vendor:'Apple Computer, Inc.',userAgent:mac,platform:'MacIntel',maxTouchPoints:5};
  assert.equal(getMode(false),true);
});
