// Q60 Seat Reference labels in Rod Spec: no overlapping labels, in normal Studio and in Demo Mode.
// Run with: PLAYWRIGHT_MODULE=/path/to/playwright [TDS_BROWSER=webkit|chromium] [CHROMIUM_EXECUTABLE=/path] [Q60_SHOTS=/dir]
//   node tests/q60-seat-reference-browser.cjs
// Serves the repository from a local HTTP server with all other network refused. Synthetic data; nothing is saved.
// Studio (320x568, iPhone 13 390x844, Mac 1280x800) and Demo Mode rod journey, Rod spec chapter (390x844, 1280x800):
//  - Rear / Centre / Front each fit inside their own button (no text overflow), the buttons do not overlap each
//    other, and the labels do not overlap the Seat Reference heading or the Reel Seat Position field;
//  - each button keeps its full name (Rear of seat, Centre of seat, Front of seat) for assistive technology;
//  - choosing a reference still marks that button pressed and saves it to the build (Studio);
//  - no horizontal overflow; no page errors.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const playwright=require(process.env.PLAYWRIGHT_MODULE);
const root=path.join(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.woff2':'font/woff2'};
let passed=0;
const ck=(name,cond,detail)=>{assert.ok(cond,`${name}${detail===undefined?'':' '+JSON.stringify(detail)}`);passed++;console.log('PASS',name);};
const SCRIPTS=['config.js','storage.js','guide-layout.js','thread-wrap.js','guide-train.js','thread-studio-host.js','kr-guide-layout-host.js','studio-visuals.js','navigation.js','business-logo.js','invoice-pdf.js','ui.js'];

function serve(){
  const server=http.createServer((req,res)=>{
    const p=new URL(req.url,'http://x').pathname;const file=path.resolve(root,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(file));
  });
  return new Promise((r)=>server.listen(0,'127.0.0.1',()=>r(server)));
}

const MEASURE=()=>{
  const box=(el)=>{const b=el.getBoundingClientRect();return {l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height};};
  const text=(el)=>{const range=document.createRange();range.selectNodeContents(el);return box(range);};
  const buttons=[...document.querySelectorAll('#quoteSpecReelSeatRef [data-layout-seat-ref]')].map((b)=>({
    ref:b.dataset.seatRef||b.getAttribute('data-layout-seat-ref'),label:b.textContent.trim(),name:b.getAttribute('aria-label'),
    pressed:b.getAttribute('aria-pressed'),box:box(b),text:text(b),sw:b.scrollWidth,cw:b.clientWidth}));
  return {buttons,heading:box(document.getElementById('quoteSpecReelSeatRefNote')),position:box(document.getElementById('quoteSpecReelSeatPosition')),
    positionLabel:box(document.querySelector('.build-details__seat-position > span')),
    overflowX:document.scrollingElement.scrollWidth-document.scrollingElement.clientWidth};
};
const apart=(a,b)=>a.r<=b.l+0.5||b.r<=a.l+0.5||a.b<=b.t+0.5||b.b<=a.t+0.5;

function checkLabels(tag,m){
  ck(`${tag}: three references Rear, Centre, Front`,JSON.stringify(m.buttons.map((b)=>b.label))==='["Rear","Centre","Front"]',m.buttons.map((b)=>b.label));
  ck(`${tag}: full names kept for assistive technology`,JSON.stringify(m.buttons.map((b)=>b.name))==='["Rear of seat","Centre of seat","Front of seat"]');
  for(const b of m.buttons){
    ck(`${tag}: "${b.label}" fits inside its button`,b.sw<=b.cw&&b.text.l>=b.box.l+2&&b.text.r<=b.box.r-2,{text:b.text,box:b.box,sw:b.sw,cw:b.cw});
    ck(`${tag}: "${b.label}" clear of the heading and the seat position field`,apart(b.text,m.heading)&&apart(b.box,m.position)&&apart(b.box,m.positionLabel));
  }
  ck(`${tag}: buttons do not overlap one another`,m.buttons.every((b,i)=>i===0||b.box.l>=m.buttons[i-1].box.r-0.5));
  ck(`${tag}: heading clear of the seat position label`,apart(m.heading,m.positionLabel));
  ck(`${tag}: no horizontal overflow`,m.overflowX<=1,m.overflowX);
}

async function context(browser,viewport){
  const ctx=await browser.newContext({viewport,hasTouch:viewport.width<600,serviceWorkers:'block'});
  await ctx.route('**/*',(route)=>new URL(route.request().url()).origin===`http://127.0.0.1:${PORT}`?route.continue():route.abort('blockedbyclient'));
  return ctx;
}
let PORT=0;

async function studio(browser,base,[name,viewport]){
  const ctx=await context(browser,viewport);const page=await ctx.newPage();const errors=[];page.on('pageerror',(e)=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'load'});await page.evaluate(()=>localStorage.clear());
  for(const f of SCRIPTS)await page.addScriptTag({url:`${base}/js/${f}`});
  await page.evaluate(()=>{window.KLABS_ACCOUNT_ID='cccccccc-0000-0000-0000-00000000060a';document.body.classList.remove('klabs-logged-out','klabs-auth-resolving');
    goScreen('workshopScreen');showStudioWorkflow();expandWorkshopCollapsibleSection('workshopBuildDetailsBody',{instant:true});expandWorkshopCollapsibleSection('workshopBuildSpecsBody',{instant:true});renderRodBuildLayout();});
  await page.locator('#quoteSpecReelSeatRef').scrollIntoViewIfNeeded();await page.waitForTimeout(250);
  const tag=`Studio ${name}`;
  checkLabels(tag,await page.evaluate(MEASURE));
  await page.locator('#quoteSpecReelSeatRef [data-layout-seat-ref="centre"]').click();await page.waitForTimeout(200);
  const chosen=await page.evaluate(()=>({pressed:[...document.querySelectorAll('#quoteSpecReelSeatRef [data-layout-seat-ref]')].map((b)=>b.getAttribute('aria-pressed')),
    saved:quote.buildSpecifications&&quote.buildSpecifications.layout&&quote.buildSpecifications.layout.reelSeatPositionRef}));
  ck(`${tag}: choosing Centre presses it and saves it to the build`,JSON.stringify(chosen.pressed)==='["false","true","false"]'&&chosen.saved==='centre',chosen);
  checkLabels(`${tag} after choosing`,await page.evaluate(MEASURE));
  if(process.env.Q60_SHOTS)await page.locator('.build-details__rod-grid').screenshot({path:path.join(process.env.Q60_SHOTS,`q60-studio-${viewport.width}.png`)});
  ck(`${tag}: no page errors`,errors.length===0,errors);
  await ctx.close();
}

async function demo(browser,base,[name,viewport]){
  const ctx=await context(browser,viewport);
  await ctx.addInitScript((src)=>{const MEASURE=eval(`(${src})`);window.__seat=null;
    new MutationObserver(()=>{const b=document.querySelector('#quoteSpecReelSeatRef [data-layout-seat-ref="rear"][data-demo-highlight]');if(b&&!window.__seat)window.__seat=MEASURE();})
      .observe(document,{subtree:true,attributes:true,attributeFilter:['data-demo-highlight']});},MEASURE.toString());
  const page=await ctx.newPage();const errors=[];page.on('pageerror',(e)=>errors.push(e.message));
  await page.goto(`${base}/?demo&chapter=2`);
  const t0=Date.now();let m=null;
  while(!m){await page.waitForTimeout(250);m=await page.evaluate(()=>window.__seat);if(Date.now()-t0>120000)throw new Error(`Demo ${name}: the Seat Reference step was not reached`);}
  const tag=`Demo ${name}`;
  checkLabels(tag,m);
  await page.waitForTimeout(900);
  if(process.env.Q60_SHOTS)await page.screenshot({path:path.join(process.env.Q60_SHOTS,`q60-demo-${viewport.width}.png`)});
  ck(`${tag}: the demonstration chose Rear`,await page.evaluate(()=>document.querySelector('#quoteSpecReelSeatRef [data-layout-seat-ref="rear"]').getAttribute('aria-pressed')==='true'));
  ck(`${tag}: no page errors`,errors.length===0,errors);
  await ctx.close();
}

(async()=>{
  const server=await serve();PORT=server.address().port;const base=`http://127.0.0.1:${PORT}`;
  const kind=process.env.TDS_BROWSER||'webkit';
  const options={headless:true};
  if(kind==='chromium'&&process.env.CHROMIUM_EXECUTABLE)options.executablePath=process.env.CHROMIUM_EXECUTABLE;
  const browser=await playwright[kind].launch(options);
  const PHONE=['iPhone 13 390x844',{width:390,height:844}],MAC=['Mac 1280x800',{width:1280,height:800}];
  try{
    for(const size of [['320x568',{width:320,height:568}],PHONE,MAC])await studio(browser,base,size);
    for(const size of [PHONE,MAC])await demo(browser,base,size);
  }finally{await browser.close();server.close();}
  console.log(`\n${passed} passed (${kind})`);
})().catch((e)=>{console.error(e);process.exit(1);});
