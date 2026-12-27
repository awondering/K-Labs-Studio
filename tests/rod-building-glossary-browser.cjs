// Public Rod Building Glossary: real WebKit at phone, tablet and desktop widths.
// Usage: PLAYWRIGHT_MODULE=... PLAYWRIGHT_BROWSERS_PATH=... node tests/rod-building-glossary-browser.cjs [screenshots dir]
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const playwright=require(process.env.PLAYWRIGHT_MODULE||'playwright');

const root=path.join(__dirname,'..');
const shots=process.argv[2]||'';
if(shots&&!(fs.existsSync(shots)&&fs.statSync(shots).isDirectory()))throw new Error(`Screenshots folder does not exist: ${shots}`);
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  let rel=decodeURIComponent(new URL(req.url,'http://local').pathname);
  if(rel.endsWith('/'))rel+='index.html';
  const file=path.resolve(root,`.${rel}`);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});
  res.end(fs.readFileSync(file));
});

(async()=>{
  await new Promise((resolve)=>server.listen(0,'127.0.0.1',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  const browser=await playwright.webkit.launch();
  try{
    for(const device of [{name:'iphone-320',width:320,mobile:true},{name:'iphone-390',width:390,mobile:true},{name:'ipad-768',width:768,mobile:true},{name:'desktop-1280',width:1280,mobile:false}]){
      const context=await browser.newContext({viewport:{width:device.width,height:900},isMobile:device.mobile,hasTouch:device.mobile,deviceScaleFactor:device.mobile?2:1,javaScriptEnabled:false});
      const page=await context.newPage();
      const failures=[];
      page.on('response',(response)=>{if(response.status()>=400)failures.push(`${response.status()} ${response.url()}`);});
      await page.goto(`${base}/knowledge/rod-building-glossary/`);
      const rendered=await page.evaluate(()=>({
        title:document.querySelector('h1')?.textContent.trim(),
        entries:document.querySelectorAll('.knowledge-glossary__entry').length,
        index:[...document.querySelectorAll('.knowledge-glossary-index a')].map((a)=>({label:a.textContent.trim(),href:a.getAttribute('href'),height:a.getBoundingClientRect().height,target:!!document.querySelector(`section${a.getAttribute('href')}`)})),
        terms:[...document.querySelectorAll('.knowledge-glossary__entry strong')].length,
        first:document.querySelector('.knowledge-glossary__entry')?.innerText,
        last:[...document.querySelectorAll('.knowledge-glossary__entry')].at(-1)?.innerText,
        overflow:document.scrollingElement.scrollWidth-window.innerWidth,
        fontSize:parseFloat(getComputedStyle(document.querySelector('.knowledge-glossary__entry')).fontSize),
        authenticatedUi:/Create Account|Sign In|Subscribe/.test(document.body.innerText),
      }));
      assert.equal(rendered.title,'Rod Building Glossary',device.name);
      assert.equal(rendered.entries,287,device.name);
      assert.equal(rendered.terms,287,device.name);
      assert.equal(rendered.index.map((item)=>item.label).join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ',device.name);
      assert.ok(rendered.index.every((item)=>item.height>=44),`${device.name}: A–Z touch targets`);
      assert.ok(rendered.index.every((item)=>item.target),`${device.name}: letter anchor targets`);
      assert.ok(rendered.overflow<=0,`${device.name}: horizontal overflow ${rendered.overflow}`);
      assert.ok(rendered.fontSize>=15,`${device.name}: glossary text ${rendered.fontSize}px`);
      assert.equal(rendered.authenticatedUi,false,`${device.name}: public page has no account gate`);
      assert.match(rendered.first,/^Action\s+—/);
      assert.match(rendered.last,/^Zigzag Wrap\s+—/);
      if(shots)await page.screenshot({path:path.join(shots,`${device.name}-glossary.png`),fullPage:true});
      await page.locator('.knowledge-glossary-index a[href="#glossary-w"]').click();
      assert.equal(new URL(page.url()).hash,'#glossary-w',`${device.name}: A–Z navigation`);
      assert.ok(await page.locator('#glossary-w').isVisible(),`${device.name}: W section visible`);
      assert.deepEqual(failures,[],`${device.name}: failed page or asset requests`);
      await context.close();
    }

    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await page.goto(`${base}/knowledge/`);
    const search=page.locator('[data-knowledge-public-search] input');
    await search.fill('Winding Check Diameter');
    const result=page.locator('[data-knowledge-public-results] a[href="/knowledge/rod-building-glossary/"]');
    await result.waitFor({state:'visible'});
    assert.equal(await result.locator('.knowledge-row__title').textContent(),'Rod Building Glossary');
    await result.click();
    // The query stays on the landing page's address (?q=), so Back from the glossary returns to the same results.
    await page.waitForURL('**/knowledge/rod-building-glossary/');
    assert.equal(await page.locator('.knowledge-glossary__entry strong').count(),287);
    await page.goBack();
    await page.waitForURL('**/knowledge/?q=*');
    assert.equal(await search.inputValue(),'Winding Check Diameter');
    await page.close();
  }finally{
    await browser.close();
    server.close();
  }
  console.log('PASS: public glossary renders 287 terms, A–Z jumps, and mobile search at 320/390, iPad 768 and desktop 1280.');
})().catch((error)=>{server.close();console.error(error);process.exitCode=1;});
