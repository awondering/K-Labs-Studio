// Q58 Registration Name & Country, in a real browser at iPhone sizes. Supabase Auth is replaced by a recorder: no
// network, no real account. Run with: PLAYWRIGHT_MODULE=/path/to/playwright [TDS_BROWSER=webkit|chromium]
//   [CHROMIUM_EXECUTABLE=/path] [Q58_SHOTS=/dir] node tests/q58-registration-profile-browser.cjs
//  - Create Account: Full Name and Country (New Zealand by default) before Email; the country list is searchable by
//    typing and by tap, with 44px options; both fields are required before any sign-up call; the sign-up call carries
//    full_name and country_code with the existing verification redirect.
//  - Settings → Account → Your details: an existing account with no details sees the prompt, keeps Studio access,
//    and saves name and country through updateUser for that same user; the prompt then clears.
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
const ACCOUNT='cccccccc-0000-0000-0000-00000000058a';

function serve(){
  const server=http.createServer((req,res)=>{
    const p=new URL(req.url,'http://x').pathname;const file=path.resolve(root,'.'+(p==='/'?'/index.html':decodeURIComponent(p)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
    res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(file));
  });
  return new Promise((r)=>server.listen(0,'127.0.0.1',()=>r(server)));
}
async function newPage(browser,base,viewport){
  const context=await browser.newContext({viewport,hasTouch:true});
  await context.route('**/*',(route)=>new URL(route.request().url()).origin===base?route.continue():route.abort('blockedbyclient'));
  const page=await context.newPage();const errors=[];page.on('pageerror',(e)=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'load'});
  await page.evaluate(()=>localStorage.clear());
  return {context,page,errors};
}

async function signup(browser,base,viewport,name){
  const {context,page,errors}=await newPage(browser,base,viewport);
  // Record sign-up calls instead of contacting Supabase.
  await page.evaluate(()=>{
    window.__signUps=[];
    window.KLABS_SUPABASE_CLIENT=window.KLABS_SUPABASE_CLIENT||{auth:{}};
    window.KLABS_SUPABASE_CLIENT.auth.signUp=async(args)=>{window.__signUps.push(JSON.parse(JSON.stringify(args)));return {data:{session:null,user:{id:'new'}},error:null};};
    document.getElementById('authScreen').style.display='block';
    klabsShowAuthMode('signup');
  });
  const country=page.locator('#signUpCountry');
  ck(`${name}: Country defaults to New Zealand`,await country.inputValue()==='New Zealand');
  const order=await page.evaluate(()=>['signUpFullName','signUpCountry','signUpEmail'].map((id)=>document.getElementById(id).getBoundingClientRect().top));
  ck(`${name}: Full name, Country, then Email`,order[0]<order[1]&&order[1]<order[2],order);
  const fill=async(fullName,email='new.builder@example.test')=>{
    await page.fill('#signUpFullName',fullName);await page.fill('#signUpEmail',email);
    await page.fill('#signUpPassword','synthetic-pass-1');await page.fill('#signUpConfirm','synthetic-pass-1');
  };
  const submit=async()=>{await page.click('#authSignUp');await page.waitForTimeout(150);return page.evaluate(()=>({msg:document.getElementById('authMessage').textContent,calls:window.__signUps.length}));};

  await fill('');
  let r=await submit();
  ck(`${name}: missing name blocks account creation`,r.msg==='Enter your full name.'&&r.calls===0,r);

  await fill('Aroha Te Rangi');
  await country.click();
  ck(`${name}: tapping Country opens the full list`,await page.locator('#signUpCountryList [role=option]').count()===249);
  await country.fill('Narn');
  ck(`${name}: unmatched search says so`,(await page.locator('#signUpCountryList').innerText()).includes('No matching country'));
  await page.locator('#signUpFullName').click();
  r=await submit();
  ck(`${name}: an unlisted country blocks account creation`,r.msg==='Choose your country from the list.'&&r.calls===0,r);

  await country.click();await country.fill('austr');
  const first=page.locator('#signUpCountryList [role=option]').first();
  ck(`${name}: search puts Australia first for "austr"`,(await first.innerText())==='Australia');
  const box=await first.boundingBox();
  ck(`${name}: country options are at least 44px tall`,box.height>=44,box);
  const list=await page.locator('#signUpCountryList').boundingBox();
  ck(`${name}: the list fits the screen width`,list.x>=0&&list.x+list.width<=viewport.width+0.5,list);
  if(process.env.Q58_SHOTS)await page.screenshot({path:path.join(process.env.Q58_SHOTS,`q58-signup-${viewport.width}.png`)});
  await first.tap();
  ck(`${name}: tapping a country selects it and closes the list`,(await country.inputValue())==='Australia'&&await page.locator('#signUpCountryList').isHidden());

  r=await submit();
  const call=await page.evaluate(()=>window.__signUps[0]);
  ck(`${name}: one sign-up call after both fields are valid`,r.calls===1,r);
  ck(`${name}: sign-up data carries full_name and country_code`,call.options.data.full_name==='Aroha Te Rangi'&&call.options.data.country_code==='AU',call);
  ck(`${name}: verification redirect is kept`,/^http:\/\/127\.0\.0\.1:\d+\/$/.test(call.options.emailRedirectTo),call.options);
  ck(`${name}: existing verification message shown`,/Check your email \(new\.builder@example\.test\) for a verification link\./.test(r.msg),r.msg);
  ck(`${name}: no page errors`,errors.length===0,errors);
  await context.close();
}

async function settings(browser,base,viewport,name){
  const {context,page,errors}=await newPage(browser,base,viewport);
  for(const f of SCRIPTS)await page.addScriptTag({url:`${base}/js/${f}`});
  await page.evaluate((a)=>{
    window.KLABS_ACCOUNT_ID=a;document.body.classList.remove('klabs-logged-out','klabs-auth-resolving');
    window.__updates=[];
    window.KLABS_SUPABASE_CLIENT=window.KLABS_SUPABASE_CLIENT||{auth:{}};
    const user={id:a,email:'existing@example.test',user_metadata:{}};
    window.KLABS_SUPABASE_CLIENT.auth.updateUser=async(args)=>{window.__updates.push(JSON.parse(JSON.stringify(args)));return {data:{user:{...user,user_metadata:{...user.user_metadata,...args.data}}},error:null};};
    document.getElementById('settingsAccountEmail').textContent=user.email;
    window.KLABS_PROFILE.renderSettings(user);
  },ACCOUNT);
  await page.click('.bottom-nav button[data-nav="settingsScreen"]');await page.waitForTimeout(250);
  ck(`${name}: Account summary flags missing details`,(await page.locator('#settingsAccountEmail').innerText())==='existing@example.test · Add your details');
  await page.locator('#settingsAccountCard > summary').scrollIntoViewIfNeeded();
  await page.click('#settingsAccountCard > summary');await page.waitForTimeout(400);
  ck(`${name}: Your details prompt is shown`,await page.locator('#settingsProfileMissing').isVisible());
  ck(`${name}: Log Out is still available (access not affected)`,await page.locator('#settingsSignOut').isVisible());
  ck(`${name}: Country defaults to New Zealand`,(await page.inputValue('#settingsProfileCountry'))==='New Zealand');
  await page.click('#settingsProfileSave');await page.waitForTimeout(150);
  ck(`${name}: saving without a name is refused`,(await page.locator('#settingsProfileStatus').innerText())==='Enter your full name.'&&(await page.evaluate(()=>window.__updates.length))===0);
  await page.fill('#settingsProfileName','Sam  Lee');
  await page.click('#settingsProfileCountry');await page.fill('#settingsProfileCountry','united k');
  await page.locator('#settingsProfileCountryList [role=option]').first().tap();
  const save=await page.locator('#settingsProfileSave').boundingBox();
  ck(`${name}: Save Details is at least 44px tall`,save.height>=44,save);
  if(process.env.Q58_SHOTS)await page.screenshot({path:path.join(process.env.Q58_SHOTS,`q58-settings-${viewport.width}.png`)});
  await page.click('#settingsProfileSave');await page.waitForTimeout(200);
  const updates=await page.evaluate(()=>window.__updates);
  ck(`${name}: details saved for the signed-in user through updateUser`,updates.length===1&&updates[0].data.full_name==='Sam Lee'&&updates[0].data.country_code==='GB',updates);
  ck(`${name}: saved confirmation shown and prompt cleared`,(await page.locator('#settingsProfileStatus').innerText())==='✓ Saved'&&await page.locator('#settingsProfileMissing').isHidden());
  ck(`${name}: Account summary no longer flags details`,(await page.locator('#settingsAccountEmail').innerText())==='existing@example.test');
  const overflowX=await page.evaluate(()=>document.scrollingElement.scrollWidth-document.scrollingElement.clientWidth);
  ck(`${name}: no horizontal overflow`,overflowX<=1,overflowX);
  ck(`${name}: no page errors`,errors.length===0,errors);
  await context.close();
}

(async()=>{
  const server=await serve();const base=`http://127.0.0.1:${server.address().port}`;
  const kind=process.env.TDS_BROWSER||'webkit';
  const options={headless:true};
  if(kind==='chromium'&&process.env.CHROMIUM_EXECUTABLE)options.executablePath=process.env.CHROMIUM_EXECUTABLE;
  const browser=await playwright[kind].launch(options);
  try{
    for(const [name,viewport] of [['iPhone 13 390x844',{width:390,height:844}],['320x568',{width:320,height:568}]]){
      await signup(browser,base,viewport,`Sign-up ${name}`);
      await settings(browser,base,viewport,`Settings ${name}`);
    }
  }finally{await browser.close();server.close();}
  console.log(`\n${passed} passed (${kind})`);
})().catch((e)=>{console.error(e);process.exit(1);});
