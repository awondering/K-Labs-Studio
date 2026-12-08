// Node-level guards for subscriber-specific document branding (behaviour is covered in business-logo-browser.cjs).
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=(...p)=>fs.readFileSync(path.join(__dirname,'..',...p),'utf8');
const Logo=require('../js/business-logo.js');
const ui=read('js','ui.js');const pdf=read('js','invoice-pdf.js');const worker=read('service-worker.js');const entry=read('js','public-entry.js');const sync=read('js','settings-sync.js');

test('sanitise accepts only small raster data URLs and treats everything else as no logo',()=>{
  const ok='data:image/png;base64,iVBORw0KGgo=';
  assert.equal(Logo.sanitise(ok),ok);
  assert.equal(Logo.sanitise('data:image/jpeg;base64,/9j/4AAQ'),'data:image/jpeg;base64,/9j/4AAQ');
  assert.equal(Logo.sanitise('data:image/webp;base64,UklGRg=='),'data:image/webp;base64,UklGRg==');
  for(const bad of [undefined,null,'',42,{},'assets/logo.svg','https://example.com/a.png','javascript:alert(1)',
    'data:image/svg+xml;base64,PHN2Zz4=','data:text/html;base64,PHNjcmlwdD4=','data:image/png;base64,AA" onerror="x','data:image/png;base64,'+'A'.repeat(Logo.MAX_STORED_LENGTH)]){
    assert.equal(Logo.sanitise(bad),'',String(bad).slice(0,40));
  }
});

test('the user picker accepts raster formats only',()=>{
  assert.deepEqual([...Logo.ACCEPT],['image/png','image/jpeg','image/webp']);
  assert.match(read('index.html'),/id="settingsBusinessLogoFile"[^>]*accept="image\/png,image\/jpeg,image\/webp"/);
});

test('the upload control is Safari-safe: a rendered file input over the button, no scripted click, no hidden attribute',()=>{
  const html=read('index.html');
  const input=html.match(/<input id="settingsBusinessLogoFile"[^>]*>/)[0];
  assert.doesNotMatch(input,/\bhidden\b/,'a hidden file input cannot be opened by a scripted click in Safari');
  assert.match(html,/<span class="settings-business-logo__pick">[\s\S]*id="settingsBusinessLogoChoose"[\s\S]*id="settingsBusinessLogoFile"[\s\S]*<\/span>/);
  assert.doesNotMatch(ui,/\bfile\.click\(\)/,'the chooser is opened by the native input, not by file.click()');
  assert.match(read('css','studio.css'),/settings-business-logo__pick input\[type="file"\]\{[^}]*position:absolute[^}]*opacity:0/);
  assert.doesNotMatch(read('css','studio.css'),/settings-business-logo__pick input\[type="file"\]\{[^}]*display:\s*none/);
});

test('the Studio credit is separate from the issuing business identity',()=>{
  assert.doesNotMatch(ui,/businessProfile\.businessName\)\|\|'K-Labs'/,'no K-Labs name fallback');
  assert.match(pdf, /studioLogoPath = 'assets\/logo\.svg'/);
  assert.match(pdf, /signatureMarkupForPdf\(node\)/);
  assert.match(pdf, /documentDefinition\(node, logo, signature\)/,
    'invoice PDF uses the shared signature source');
  assert.match(pdf, /businessFooterContent\(footer, signature\)/,
    'the invoice business footer and Studio signature are grouped together');
  assert.match(pdf, /if \(signature && jobTitle\) \{[\s\S]*?content\.push\(\{ stack: \[signature\]/,
    'other customer documents retain their existing signature placement');
  const markup=ui.slice(ui.indexOf('function invoiceDocumentMarkup('),ui.indexOf('function invoiceDocumentMarkup(')+3000);
  assert.doesNotMatch(markup,/<img src="assets\/logo\.svg"/,'the invoice header does not hard-code the K-Labs mark');
  assert.match(markup,/brand\.legacy\?/,'the eyebrow exists only for legacy K-Labs invoices');
});

test('quotes, build confirmations and summaries use the invoice document preview and its print/PDF actions',()=>{
  const show=ui.slice(ui.indexOf('function showViewQuote(){'),ui.indexOf('\nfunction closeViewQuote(){'));
  assert.match(show,/invoicePreviewSource='customer-document'/);
  assert.match(show,/columns\.classList\.add\('invoice-document','view-quote'\)/);
  assert.doesNotMatch(show,/classList\.remove\('invoice-preview__columns'\)/);
  assert.match(show,/sheet\.invoicePdf=\{build:quote,issued:quote\.issuedInvoice,source,downloadOnly:false\}/);
  assert.match(show,/pdf\.prepare\(source/);
  assert.match(show,/emailButton\.textContent='Email'/);
  assert.match(ui,/sheet\.invoicePreviewSource==='customer-document'\)emailCurrentQuote\(\{fromPreview:true\}\)/);
  assert.match(ui,/sheet\.invoicePreviewSource==='customer-document'\?'\.view-quote':'\.invoice-document'/);
  const openInvoice=ui.slice(ui.indexOf('function openInvoicePreview('),ui.indexOf('\nfunction openPaymentStatement('));
  assert.match(openInvoice,/columns\.classList\.remove\('view-quote'\)/,'opening an invoice after a quote restores the original invoice preview class');
  assert.match(ui,/isCustomerDocument\s*\? !documentNode\.getAttribute\('data-job-document-title'\)/);
  assert.match(read('css','invoice-document.css'),/#invoicePreviewSheet \.invoice-preview__columns\.view-quote[\s\S]*?color: #202020/);
  assert.match(read('css','invoice-document.css'),/#invoicePreviewSheet \.invoice-preview__columns\.view-quote \.customer-document-business-footer[\s\S]*?color: #686868/);
});

test('the shared white document preview overrides Dark Carbon text colours for brand and components',()=>{
  const css=read('css','invoice-document.css');
  assert.match(css,/#invoicePreviewSheet \.invoice-preview__columns\.view-quote \.quote-preview-parts > span \{ color: #686868; \}/);
  assert.match(css,/#invoicePreviewSheet \.invoice-preview__columns\.view-quote :is\(\.view-quote__business strong,\.quote-preview-parts \.customer-document-components > li\)[\s\S]*?color: #202020/);
  assert.match(css,/#invoicePreviewSheet \.invoice-preview__columns\.view-quote :is\([^}]+\) \{\s*color: #686868/);
  assert.match(ui,/if\(sheet\.invoicePreviewPage!==currentPage\)sheet\.querySelector\('\.invoice-preview__viewport'\)\.scrollLeft=0/,
    'page navigation clears the previous page horizontal pan');
});

test('new invoice snapshots carry the issuing business logo; legacy snapshots are recognised by the missing brand',()=>{
  assert.match(ui,/brand:\{logo:typeof currentBusinessLogo==='function'\?currentBusinessLogo\(\):''\}/);
  const fn=ui.slice(ui.indexOf('function invoiceBrand('),ui.indexOf('\n}',ui.indexOf('function invoiceBrand('))+2);
  const make=(profileName,accountId)=>{const ctx=vm.createContext({normalizeNameKey:(v)=>String(v||'').trim().toLowerCase(),businessLogoApi:()=>Logo,
    businessProfile:{businessName:profileName},window:{KLABS_ACCOUNT_ID:accountId}});vm.runInContext(fn,ctx);return ctx.invoiceBrand;};
  const png='data:image/png;base64,iVBORw0KGgo=';
  const brand=make('K-Labs','aaaaaaaa-0000-0000-0000-00000000000a');
  assert.equal(brand({brand:{logo:png}}).logo,png);
  assert.equal(brand({brand:{logo:''}}).logo,'');
  assert.equal(brand({brand:{logo:'assets/logo.svg'}}).logo,'','a brand block can never smuggle the shared mark');
  assert.equal(brand({businessName:'Northern Rods'}).logo,'');
  assert.equal(brand(null).logo,'');
  assert.equal(brand({businessName:'K-Labs'}).logo,'assets/logo.svg','the K-Labs account keeps its legacy invoices');
  assert.equal(brand({businessName:'K-Labs'}).legacy,true);
  // Old code stamped "K-Labs" on invoices whose profile name was blank; those must never carry the K-Labs mark for another business.
  for(const other of ['','Northern Rods Ltd','  ',undefined]){
    const b=make(other,'bbbbbbbb-0000-0000-0000-00000000000b')({businessName:'K-Labs'});
    assert.equal(b.logo,'',`profile "${other}"`);assert.equal(b.legacy,false);
  }
  const own='INV-'+'aaaaaaaa00000000000000000000000a'+'-6162';
  assert.equal(brand({businessName:'K-Labs',number:own}).legacy,true,'number embeds this account');
  const foreign='INV-'+'bbbbbbbb00000000000000000000000b'+'-6162';
  assert.equal(brand({businessName:'K-Labs',number:foreign}).legacy,false,'number embeds another account');
});

test('the module is loaded before ui.js, precached, and the settings sync keeps the logo',()=>{
  assert.ok(entry.indexOf('js/business-logo.js')>-1&&entry.indexOf('js/business-logo.js')<entry.indexOf('js/ui.js'));
  const ctx={URL,self:{registration:{scope:'https://example.test/'},addEventListener:()=>{}}};
  vm.runInNewContext(worker+';globalThis.assets=APP_SHELL_ASSETS;',ctx);
  assert.ok(ctx.assets.includes('js/business-logo.js'));
  assert.ok(fs.existsSync(path.join(__dirname,'..','js','business-logo.js')));
  assert.match(sync,/logo: window\.KLABS_BUSINESS_LOGO \? window\.KLABS_BUSINESS_LOGO\.sanitise\(source\.logo\)/);
});

test('software branding on the Studio itself and the workshop template is unchanged',()=>{
  assert.match(read('index.html'),/<strong>K-Labs Studio<\/strong>/);
  assert.match(ui,/<div class="brand">K-Labs Studio<\/div>/,'workshop Grip Wrap template keeps software branding (not a customer document)');
});
