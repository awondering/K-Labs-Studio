// Settings touch targets (v316): every Settings action and section header is at least 44px tall, without changing the
// collapsed card look. Run with: PLAYWRIGHT_MODULE=/path/to/playwright [TDS_BROWSER=webkit|chromium] [CHROMIUM_EXECUTABLE=/path]
//   node tests/settings-touch-targets-browser.cjs
// Serves the repository from a local HTTP server with all other network refused. Synthetic signed-in shell; nothing is saved.
// At 320x568, iPhone 13 (390x844) and Mac (1280x800), opening each Settings card in turn (one-open accordion):
//  - every visible button (Save shown, Date Format, Measurement Units, Export Studio Data, Log Out, Retry Sync,
//    Open Access Manager) is at least 44px tall, and every section header's tap area is at least 44px tall;
//  - collapsed cards keep their pre-v316 height (same page with the header rule switched off) and the header keeps its text and chevron centred;
//  - no horizontal overflow; no page errors.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const playwright=require(process.env.PLAYWRIGHT_MODULE);
const root=path.join(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png'};
let passed=0;
const ck=(name,cond,detail)=>{assert.ok(cond,`${name}${detail===undefined?'':' '+JSON.stringify(detail)}`);passed++;console.log('PASS',name);};
const SCRIPTS=['config.js','storage.js','guide-layout.js','thread-wrap.js','guide-train.js','thread-studio-host.js','kr-guide-layout-host.js','studio-visuals.js','navigation.js','business-logo.js','invoice-pdf.js','ui.js'];
const ACCOUNT='cccccccc-0000-0000-0000-00000000000c';   // synthetic account
const SIZES=[{name:'320x568',viewport:{width:320,height:568}},{name:'iPhone 13 390x844',viewport:{width:390,height:844}},{name:'Mac 1280x800',viewport:{width:1280,height:800}}];

function serve(){
  const server=http.createServer((req,res)=>{
    const p=new URL(req.url,'http://x').pathname;const file=path.resolve(root,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(file));
  });
  return new Promise((r)=>server.listen(0,'127.0.0.1',()=>r(server)));
}

async function check(browser,base,size){
  const context=await browser.newContext({viewport:size.viewport,hasTouch:size.viewport.width<500});
  await context.route('**/*',(route)=>new URL(route.request().url()).origin===base?route.continue():route.abort('blockedbyclient'));
  const page=await context.newPage();const errors=[];page.on('pageerror',(e)=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'load'});
  await page.evaluate(()=>localStorage.clear());
  for(const f of SCRIPTS)await page.addScriptTag({url:`${base}/js/${f}`});
  await page.evaluate((a)=>{window.KLABS_ACCOUNT_ID=a;document.body.classList.remove('klabs-logged-out','klabs-auth-resolving');},ACCOUNT);
  await page.click('.bottom-nav button[data-nav="settingsScreen"]');
  await page.waitForTimeout(300);
  // Show the controls that normally appear only in some states: Save buttons, Retry Sync, owner Administration entry.
  await page.evaluate(()=>{
    document.querySelectorAll('#settingsScreen .settings-save-btn').forEach((b)=>{b.hidden=false;});
    document.getElementById('componentSyncRetryBtn').hidden=false;
    document.getElementById('settingsAdminEntry').hidden=false;
  });
  const collapsed=await page.$$eval('#settingsScreen details.settings-disclosure:not([hidden])',(cards)=>cards.map((d)=>{
    const s=d.querySelector(':scope > summary');s.scrollIntoView({block:'center'});const sr=s.getBoundingClientRect();const x=sr.left+sr.width/3;
    const hits=(y)=>{const e=document.elementFromPoint(x,y);return !!e&&(e===s||s.contains(e));};
    // Tap area: the furthest points above and below the header that still hit it.
    let up=0,down=0;while(up<12&&hits(sr.top-up-1))up+=1;while(down<12&&hits(sr.bottom+down+1))down+=1;const t=s.querySelector('.settings-disclosure__copy').getBoundingClientRect();
    const c=s.querySelector('.settings-disclosure__chevron').getBoundingClientRect();
    return {id:d.id,card:d.getBoundingClientRect().height,summary:sr.height,tap:sr.height+up+down,copyMid:t.top+t.height/2-(sr.top+sr.height/2),chevronMid:c.top+c.height/2-(sr.top+sr.height/2)};
  }));
  ck(`${size.name}: Settings cards found`,collapsed.length>=8,collapsed.length);
  for(const c of collapsed){
    ck(`${size.name}: ${c.id} header tap area at least 44px tall`,c.tap>=44,{tap:c.tap,visible:c.summary});
    ck(`${size.name}: ${c.id} header text and chevron stay centred`,Math.abs(c.copyMid)<=1&&Math.abs(c.chevronMid)<=1,c);
  }
  // Collapsed cards keep their pre-v316 height: compare with the same page with the new header rule switched off.
  const before=await page.evaluate(()=>{
    const off=document.createElement('style');off.textContent='#settingsScreen .settings-disclosure__summary{position:static!important}#settingsScreen .settings-disclosure__summary::after{content:none!important}';
    document.head.appendChild(off);const h=[...document.querySelectorAll('#settingsScreen details.settings-disclosure:not([hidden])')].map((d)=>d.getBoundingClientRect().height);off.remove();return h;
  });
  ck(`${size.name}: collapsed card heights unchanged (within 0.5px)`,collapsed.every((c,i)=>Math.abs(c.card-before[i])<=0.5),collapsed.map((c,i)=>[c.id,before[i],c.card]));
  const n=collapsed.length;
  for(let i=0;i<n;i+=1){
    const summary=page.locator('#settingsScreen details.settings-disclosure:not([hidden]) > summary').nth(i);
    await summary.scrollIntoViewIfNeeded();await summary.click();await page.waitForTimeout(350);
    const buttons=await page.$$eval('#settingsScreen details[open] button',(els)=>els.filter((e)=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden')
      .map((e)=>({id:e.id||e.textContent.trim().slice(0,24),h:e.getBoundingClientRect().height})));
    for(const b of buttons)ck(`${size.name}: ${collapsed[i].id} button "${b.id}" at least 44px tall`,b.h>=44,b.h);
  }
  const overflowX=await page.evaluate(()=>document.scrollingElement.scrollWidth-document.scrollingElement.clientWidth);
  ck(`${size.name}: no horizontal overflow`,overflowX<=1,overflowX);
  ck(`${size.name}: no page errors`,errors.length===0,errors);
  await context.close();
}

(async()=>{
  const server=await serve();const base=`http://127.0.0.1:${server.address().port}`;
  const kind=process.env.TDS_BROWSER||'webkit';
  const options={headless:true};
  if(kind==='chromium'&&process.env.CHROMIUM_EXECUTABLE)options.executablePath=process.env.CHROMIUM_EXECUTABLE;
  const browser=await playwright[kind].launch(options);
  try{for(const size of SIZES)await check(browser,base,size);}
  finally{await browser.close();server.close();}
  console.log(`\n${passed} passed (${kind})`);
})().catch((e)=>{console.error(e);process.exit(1);});
