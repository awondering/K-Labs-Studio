// Q59 Guide visualisation accuracy and demo visibility, in a real browser.
// Run with: PLAYWRIGHT_MODULE=/path/to/playwright [TDS_BROWSER=webkit|chromium] [CHROMIUM_EXECUTABLE=/path] [Q59_SHOTS=/dir]
//   node tests/q59-guide-visual-accuracy-browser.cjs
// Serves the repository from a local HTTP server with all other network refused. Synthetic data; nothing is saved.
// Workshop → Guide Setup, at iPhone 13 (390x844) and Mac (1280x800), entering values the way a builder does:
//  - for every guide count 5-20, and for the minimum/maximum first-guide and stripper values, the blank shows exactly
//    one dot per row of the guide table, in table order, each at its calculated distance from the tip to one scale
//    (independently recomputed here from js/guide-layout.js), tip on the right, stripper on the left (butt side);
//  - the tip-top is a separate open ring at the tip end and is not counted as a guide;
//  - lowering the count leaves no stray dots; a layout that overshoots the target stripper stays on the blank in proportion.
// Demo Mode (Workshop tour, Spacing → Placement) at the same sizes: the blank uses the same renderer (dots match the
// table), and every highlighted control or section is shown whole with its highlight ring, clear of the demo bar and of
// Studio's bottom bar wherever that bar lies over it.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const vm=require('node:vm');
const playwright=require(process.env.PLAYWRIGHT_MODULE);
const root=path.join(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.woff2':'font/woff2'};
let passed=0;
const ck=(name,cond,detail)=>{assert.ok(cond,`${name}${detail===undefined?'':' '+JSON.stringify(detail)}`);passed++;console.log('PASS',name);};
const SCRIPTS=['config.js','storage.js','guide-layout.js','thread-wrap.js','guide-train.js','thread-studio-host.js','kr-guide-layout-host.js','studio-visuals.js','navigation.js','business-logo.js','invoice-pdf.js','ui.js'];
const SIZES=[{name:'iPhone 13 390x844',viewport:{width:390,height:844}},{name:'Mac 1280x800',viewport:{width:1280,height:800}}];
// Independent reference: the engine itself, loaded outside the page.
const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'js/guide-layout.js'),'utf8'),sandbox);
const engine=sandbox.window.calcGuideLayout;
// Blank geometry in viewBox units (js/studio-visuals.js TRACK; viewBox 1000 wide).
const TIP=944,BUTT=56,VIEW=1000;
const expectedX=(cums)=>{const span=Math.max(...cums);return cums.map((c)=>(TIP-(TIP-BUTT)*c/span)/VIEW);};

function serve(){
  const server=http.createServer((req,res)=>{
    const p=new URL(req.url,'http://x').pathname;const file=path.resolve(root,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(file));
  });
  return new Promise((r)=>server.listen(0,'127.0.0.1',()=>r(server)));
}

// What is on screen: the table's positions, and every dot actually displayed, as a fraction of the blank's width.
const READ=()=>{
  const svg=document.querySelector('#studioRodContainer svg');const sr=svg.getBoundingClientRect();
  const centre=(el)=>{const b=el.getBoundingClientRect();return {x:(b.left+b.width/2-sr.left)/sr.width,w:b.width,h:b.height};};
  const shown=(g)=>getComputedStyle(g).display!=='none'&&g.getClientRects().length>0&&g.getBoundingClientRect().width>0;
  const dots=[...document.querySelectorAll('#rodBlankMarkerLayer .rod-marker')].filter(shown).map((g)=>({i:+g.dataset.guideIndex,...centre(g.querySelector('.rod-marker__core'))}));
  const ring=document.querySelector('#rodBlankMarkerLayer .rod-tip-top');
  const table=[...document.querySelectorAll('#guideSpacingCards .guide-spacing-row__position-value')].map((e)=>Number(e.textContent.replace(/[^\d.]/g,'')));
  const field=(f)=>Number(document.querySelector(`#layoutScreen [data-field="${f}"]`).textContent);
  return {dots,table,tipTop:ring?centre(ring.querySelector('circle')):null,tipTopIsGuide:!!(ring&&ring.closest('.rod-marker')),
    firstGuide:field('firstGuide'),targetStripper:field('targetStripper'),guideCount:field('guideCount'),
    ends:[...document.querySelectorAll('.rod-blank-visual__end')].map((e)=>({t:e.textContent.trim(),x:e.getBoundingClientRect().left-sr.left}))};
};

function checkBlank(tag,d){
  // The stripper reaches the target whenever the guides can (first guide x count under the target).
  const exact=d.firstGuide*d.guideCount<d.targetStripper;
  const layout=engine(d.firstGuide,d.guideCount,d.targetStripper);
  const cums=layout.rows.map((r)=>r.cum);
  ck(`${tag}: table lists one row per guide`,d.table.length===d.guideCount,{table:d.table.length,count:d.guideCount});
  ck(`${tag}: table positions are the engine's (to the displayed rounding)`,d.table.every((v,i)=>Math.abs(v-cums[i])<=0.51),{table:d.table,cums});
  ck(`${tag}: exactly one dot per table row, no stray dots`,d.dots.length===d.table.length,{dots:d.dots.length,table:d.table.length});
  ck(`${tag}: dots follow table order, tip to butt`,d.dots.every((dot,i)=>dot.i===i&&(i===0||dot.x<d.dots[i-1].x)),d.dots.map((x)=>x.i));
  const want=expectedX(cums);
  const worst=Math.max(...d.dots.map((dot,i)=>Math.abs(dot.x-want[i])));
  ck(`${tag}: every dot is at its calculated distance from the tip (worst ${(worst*100).toFixed(3)}% of the blank)`,worst<0.002,{dots:d.dots.map((x)=>+x.x.toFixed(4)),want:want.map((x)=>+x.toFixed(4))});
  ck(`${tag}: stripper (last row) is the left-most dot, at the butt-side end`,Math.abs(d.dots[d.dots.length-1].x-BUTT/VIEW)<0.002);
  ck(`${tag}: tip-top ring at the tip end, right of every guide, not a guide`,!!d.tipTop&&!d.tipTopIsGuide&&Math.abs(d.tipTop.x-TIP/VIEW)<0.002&&d.dots.every((x)=>x.x<d.tipTop.x),d.tipTop);
  ck(`${tag}: dots stay round`,d.dots.every((x)=>Math.abs(x.w-x.h)<0.6));
  if(exact)ck(`${tag}: stripper lands on the target (engine diff under 0.5 mm)`,Math.abs(layout.diff)<0.5,layout.diff);
}

async function workshop(browser,base,size){
  const context=await browser.newContext({viewport:size.viewport,hasTouch:size.viewport.width<500});
  await context.route('**/*',(route)=>new URL(route.request().url()).origin===base?route.continue():route.abort('blockedbyclient'));
  const page=await context.newPage();const errors=[];page.on('pageerror',(e)=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'load'});
  await page.evaluate(()=>localStorage.clear());
  for(const f of SCRIPTS)await page.addScriptTag({url:`${base}/js/${f}`});
  await page.evaluate(()=>{window.KLABS_ACCOUNT_ID='cccccccc-0000-0000-0000-00000000059a';document.body.classList.remove('klabs-logged-out','klabs-auth-resolving');goScreen('layoutScreen');render();});
  // Through Spacing and Orientation to Placement, where the blank is shown.
  for(const n of [0,1]){await page.locator(`#layoutScreen [data-guide-stage-continue="${n}"]`).click();await page.waitForTimeout(350);}
  // Entered as the builder types: focus, value, blur (Studio commits on blur).
  const set=async(values)=>{
    await page.evaluate((values)=>{for(const [field,value] of Object.entries(values)){
      const el=document.querySelector(`#layoutScreen [data-field="${field}"]`);
      el.dispatchEvent(new FocusEvent('focus'));el.textContent=String(value);
      el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:String(value)}));el.dispatchEvent(new FocusEvent('blur'));
    }},values);
    await page.waitForTimeout(420);   // dots glide 320 ms to their new place
    return page.evaluate(READ);
  };
  const tag=size.name;
  const first=await set({});
  checkBlank(`${tag} default`,first);
  ck(`${tag}: Butt on the left, Tip-top on the right`,first.ends.length===2&&/^Butt/.test(first.ends[0].t)&&/^Tip-top/.test(first.ends[1].t)&&first.ends[0].x<first.ends[1].x,first.ends);
  if(process.env.Q59_SHOTS)await page.locator('#studioRodContainer').screenshot({path:path.join(process.env.Q59_SHOTS,`q59-workshop-${size.viewport.width}.png`)});
  for(let count=5;count<=20;count++)checkBlank(`${tag} ${count} guides 105/1260`,await set({firstGuide:105,targetStripper:1260,guideCount:count}));
  // Back down: the extra dots must go.
  checkBlank(`${tag} 20 → 5 guides`,await set({guideCount:5}));
  for(const [fg,ts,n] of [[50,500,5],[50,2500,20],[300,2500,5],[300,2500,8],[80,1600,12]])checkBlank(`${tag} ${n} guides ${fg}/${ts}`,await set({firstGuide:fg,targetStripper:ts,guideCount:n}));
  // Guides that cannot fit the target (the engine places them at even spacing past it): still one dot each, in proportion.
  const over=await set({firstGuide:120,targetStripper:600,guideCount:10});
  ck(`${tag}: overshooting layout entered`,over.firstGuide*over.guideCount>over.targetStripper,over);
  checkBlank(`${tag} overshoot ${over.guideCount} guides ${over.firstGuide}/${over.targetStripper}`,over);
  ck(`${tag}: overshooting dots are evenly spread, none piled at the end`,new Set(over.dots.map((x)=>x.x.toFixed(3))).size===over.dots.length);
  ck(`${tag}: no page errors`,errors.length===0,errors);
  await context.close();
}

async function demo(browser,base,size){
  const context=await browser.newContext({viewport:size.viewport,hasTouch:size.viewport.width<500,serviceWorkers:'block'});
  await context.route('**/*',(route)=>new URL(route.request().url()).origin===base?route.continue():route.abort('blockedbyclient'));
  await context.addInitScript((READ_SRC)=>{
    const READ=eval(`(${READ_SRC})`);
    window.__hl=[];
    new MutationObserver((ms)=>ms.forEach((m)=>{
      const el=m.target;if(!el.hasAttribute('data-demo-highlight'))return;
      const r=el.getBoundingClientRect();const dock=document.getElementById('demoModeBar');const top=dock&&!dock.hidden?dock.getBoundingClientRect().bottom:0;
      const bar=document.querySelector('.bottom-nav');const bb=bar?bar.getBoundingClientRect():null;
      // The bottom bar counts where it is on top at the control's lower edge (a sheet can lie over the bar).
      let bottom=innerHeight;
      // A button on the bottom bar itself (Workshop) is not covered by it.
      if(bb&&bb.height>0&&!bar.contains(el)&&r.bottom+6>bb.top){const y=Math.min(innerHeight-1,Math.max(bb.top+1,Math.min(r.bottom,bb.bottom)-1));
        const onTop=document.elementsFromPoint(r.left+r.width/2,y).find((n)=>n.id!=='demoShield'&&!n.closest('[data-demo-player]'));if(onTop&&bar.contains(onTop))bottom=bb.top;}
      const rec={el:el.id||el.getAttribute('data-nav')||el.getAttribute('data-guide-stage-continue')||el.getAttribute('data-workshop-tool-open')||String(el.className).slice(0,40),top:r.top,bottom:r.bottom,clearTop:top,clearBottom:bottom,tall:r.height+12>bottom-top};
      if(el.id==='studioRodContainer')rec.blank=READ();
      window.__hl.push(rec);
    })).observe(document,{subtree:true,attributes:true,attributeFilter:['data-demo-highlight']});
  },READ.toString());
  const page=await context.newPage();const errors=[];page.on('pageerror',(e)=>errors.push(e.message));
  await page.goto(`${base}/?demo&tour=workshop&chapter=1`);
  const tag=`${size.name} Demo Workshop tour`;
  const t0=Date.now();let shot=false;
  for(;;){
    await page.waitForTimeout(300);
    const s=await page.evaluate(()=>({blank:window.__hl.some((h)=>h.el==='studioRodContainer'),done:window.__hl.some((h)=>h.el==='guideSpacingCards'),status:(document.getElementById('demoPlayerStatus')||{}).textContent||''}));
    if(s.blank&&!shot&&process.env.Q59_SHOTS){shot=true;await page.screenshot({path:path.join(process.env.Q59_SHOTS,`q59-demo-${size.viewport.width}.png`)});}
    if(s.done)break;
    if(/paused\. Press Replay/.test(s.status)||Date.now()-t0>240000)throw new Error(`${tag}: demonstration stopped: ${s.status}`);
  }
  const hl=await page.evaluate(()=>window.__hl);
  ck(`${tag}: Spacing, Orientation and Placement chapters play through`,hl.length>=20,hl.length);
  for(const h of hl){
    if(h.tall)ck(`${tag}: tall section ${h.el} starts just below the demo bar`,h.top>=h.clearTop+5,h);
    else ck(`${tag}: ${h.el} shown whole with its highlight, clear of the demo bar and bottom bar`,h.top>=h.clearTop+5&&h.bottom<=h.clearBottom-5,h);
  }
  const blanks=hl.filter((h)=>h.blank);
  ck(`${tag}: the blank is shown`,blanks.length>=1);
  for(const h of blanks)checkBlank(`${tag} blank (${h.blank.guideCount} guides ${h.blank.firstGuide}/${h.blank.targetStripper})`,h.blank);
  ck(`${tag}: no page errors`,errors.length===0,errors);
  await context.close();
}

(async()=>{
  const server=await serve();const base=`http://127.0.0.1:${server.address().port}`;
  const kind=process.env.TDS_BROWSER||'webkit';
  const options={headless:true};
  if(kind==='chromium'&&process.env.CHROMIUM_EXECUTABLE)options.executablePath=process.env.CHROMIUM_EXECUTABLE;
  const browser=await playwright[kind].launch(options);
  try{for(const size of SIZES){await workshop(browser,base,size);await demo(browser,base,size);}}
  finally{await browser.close();server.close();}
  console.log(`\n${passed} passed (${kind})`);
})().catch((e)=>{console.error(e);process.exit(1);});
