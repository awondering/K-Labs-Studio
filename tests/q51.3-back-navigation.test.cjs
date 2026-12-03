const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
function functionSource(name){
  let start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,`Missing ${name}`);
  if(source.slice(start-6,start)==='async ')start-=6;
  return source.slice(start,source.indexOf('\n}',start)+2);
}

function activeBuildReturnHarness(){
  const events={};
  const state={
    activeScreen:'workshopScreen',studioScreenView:'workflow',workflowReturnOrigin:'builds',
    workflowCustomerReturnKey:'',preserveWorkshopQuoteOnEntry:true,
    activeSavedBuildRef:{source:'build',id:'saved-1',buildNumber:'B-41'},
    quote:{buildNumber:'B-41',notes:'typed edit stays'},
    scrollForget:[],scrollTo:[],
    clearWorkflowCustomerOrigin(){this.workflowReturnOrigin='';this.workflowCustomerReturnKey='';},
    window:{KLABS_NAV:{forgetScreenScroll(id){state.scrollForget.push(id);}},scrollTo(x,y){state.scrollTo.push(y);}},
    $(id){return id==='activeBuildReturnBtn'?{
      getAttribute(){return '';},setAttribute(){},addEventListener(type,handler){events.click=handler;},
    }:null;},
  };
  state.showStudioLanding=()=>{state.studioScreenView='landing';};
  state.goScreen=id=>{state.activeScreen=id;};
  const start=source.indexOf("  const activeBuildReturnBtn=$('activeBuildReturnBtn');",source.indexOf('function bindWorkshopQuoteBuilder('));
  const end=source.indexOf('  // Rename lives',start);
  assert.ok(start>=0&&end>start,'active build return handler exists');
  const context=vm.createContext(state);
  vm.runInContext(source.slice(start,end),context);
  return {context,click:()=>events.click()};
}

test('bottom Studio tab shows the menu and retains entered job values',()=>{
  const state={studioScreenView:'workflow',activeSavedBuildRef:{id:'saved-1'},quote:{notes:'typed edit stays'},screen:'buildsScreen',
    preserveWorkshopQuoteOnEntry:false};
  state.showStudioLanding=()=>{state.studioScreenView='landing';};
  state.goScreen=id=>{state.screen=id;};
  const context=vm.createContext(state);
  vm.runInContext(functionSource('enterStudioFromBottomNav'),context);
  context.enterStudioFromBottomNav();
  assert.equal(context.screen,'workshopScreen');
  assert.equal(context.studioScreenView,'landing');
  assert.equal(context.activeSavedBuildRef.id,'saved-1');
  assert.equal(context.quote.notes,'typed edit stays');
});

test('switching from an open build through Active Jobs to Studio opens the menu with the job retained',()=>{
  const state={studioScreenView:'workflow',activeSavedBuildRef:{id:'saved-2'},quote:{notes:'unsaved editor text'},screen:'workshopScreen',
    preserveWorkshopQuoteOnEntry:false,closeCurrentBuildActionsMenu(){}};
  state.showStudioLanding=()=>{state.studioScreenView='landing';};
  state.goScreen=id=>{state.screen=id;};
  const context=vm.createContext(state);
  vm.runInContext(`${functionSource('openActiveBuildsList')}\n${functionSource('enterStudioFromBottomNav')}`,context);
  context.openActiveBuildsList();
  assert.equal(context.screen,'buildsScreen');
  assert.equal(context.studioScreenView,'workflow');
  context.enterStudioFromBottomNav();
  assert.equal(context.screen,'workshopScreen');
  assert.equal(context.studioScreenView,'landing');
  assert.equal(context.activeSavedBuildRef.id,'saved-2');
  assert.equal(context.quote.notes,'unsaved editor text');
});

test('Back from a build opened in Active Jobs returns to that list without resetting its scroll',()=>{
  const h=activeBuildReturnHarness();
  h.click();
  assert.equal(h.context.activeScreen,'buildsScreen');
  assert.equal(h.context.studioScreenView,'workflow');
  assert.equal(h.context.activeSavedBuildRef.id,'saved-1');
  assert.equal(h.context.quote.notes,'typed edit stays');
  assert.deepEqual(h.context.scrollForget,[]);
  assert.deepEqual(h.context.scrollTo,[]);
});

test('new-build selection carries the actual Home or Builds screen through customer selection',async()=>{
  for(const [screenId,expected] of [['homeScreen','home'],['buildsScreen','builds']]){
    let received=null;
    const context=vm.createContext({
      customerFinderOrigin:{screenId,studioView:'landing'},customerFinderNewJobType:'build',
      customerFinderMatchesKey:()=>false,allSavedEntries:()=>[],normalizeNameKey:value=>String(value||'').trim().toLowerCase(),
      closeCustomerFinderSheet(){this.customerFinderOrigin=null;},
      runNewBuildStartAction(action){action();},
      async startFreshQuoteForCustomer(record,options){received={record,options};return true;},
      flashWorkshopStatus(){},
    });
    const originFn=source.includes('function workflowReturnOriginFromScreen(')
      ?functionSource('workflowReturnOriginFromScreen'):'function workflowReturnOriginFromScreen(){return "customer";}';
    vm.runInContext(`${originFn}\n${functionSource('handleCustomerSelectionForNewBuild')}`,context);
    context.handleCustomerSelectionForNewBuild('new-customer','New Customer');
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(received&&received.options&&received.options.origin,expected,`${screenId} origin`);
  }
});

test('startFreshQuoteForCustomer keeps a Home origin on the workflow it creates',async()=>{
  const state={
    quoteStartInFlight:false,quote:{},workflowReturnOrigin:'',workflowCustomerReturnKey:'',activeSavedBuildRef:{id:'old'},
    newQuoteTemplate:()=>({customerName:'',components:[]}),applyCustomerFieldsToQuoteFromRecord:(target,record)=>Object.assign(target,record),
    normalizeNewJobRequest:value=>value||'build',clearQuoteAutosaveTimer(){},closeCurrentBuildActionsMenu(){},
    clearLayoutEntryOrigin(){},clearWorkflowCustomerOrigin(){this.workflowReturnOrigin='';this.workflowCustomerReturnKey='';},
    ensureCurrentQuoteNumber:async()=>{},saveQuoteCurrent(){},markQuoteSaved(){},
    renderWorkshopQuote(){},collapseWorkshopSections(){},preserveWorkshopQuoteOnEntry:false,
    window:{setTimeout(){}},nextWorkshopSectionId:()=>'',focusWorkshopSection(){},normalizeQuote:value=>value,
    normalizeNameKey:value=>String(value||'').trim().toLowerCase(),specificationValue:value=>String(value||'').trim(),flashWorkshopStatus(){},
  };
  state.clearActiveSavedBuildRef=()=>{state.activeSavedBuildRef=null;};
  state.showStudioWorkflow=()=>{state.studioScreenView='workflow';};
  state.goScreen=id=>{state.screen=id;};
  const context=vm.createContext(state);
  vm.runInContext(functionSource('startFreshQuoteForCustomer'),context);
  await context.startFreshQuoteForCustomer({customerName:'Home Customer'},{jobType:'build',origin:'home'});
  assert.equal(context.workflowReturnOrigin,'home');
  assert.equal(context.quote.customerName,'Home Customer');
  assert.equal(context.activeSavedBuildRef,null);
  assert.equal(context.studioScreenView,'workflow');
});

test('creating a new customer from Home also retains Home as the build return destination',async()=>{
  let received=null;
  const context=vm.createContext({
    customerFinderCreateInFlight:false,customerFinderOrigin:{screenId:'homeScreen',studioView:'landing'},
    customerFinderIntent:'new-build',customerFinderNewJobType:'build',
    customerFinderDraftFromForm:()=>({customerName:'New Home Customer'}),setCustomerFinderNameValidation(){},
    saveCustomerRecordFromDraft:record=>record,normalizeNameKey:value=>String(value||'').trim().toLowerCase(),specificationValue:value=>String(value||'').trim(),
    setCustomerFinderCreateButtonState(){},renderCustomerFinder(){},renderBuilds(){},$:()=>null,
    window:{setTimeout:callback=>{callback();}},
    closeCustomerFinderSheet(){this.customerFinderOrigin=null;},
    runNewBuildStartAction(action){action();},
    async startFreshQuoteForCustomer(record,options){received={record,options};return true;},flashWorkshopStatus(){},
  });
  vm.runInContext(`${functionSource('workflowReturnOriginFromScreen')}\n${functionSource('commitCreateCustomerFromNewBuildForm')}`,context);
  context.commitCreateCustomerFromNewBuildForm();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(received.record.customerName,'New Home Customer');
  assert.equal(received.options.origin,'home');
});

test('a Home-origin build shows Home as its return destination, not Customers',()=>{
  assert.equal(source.includes("workflowReturnOrigin==='home'"),true,'Home origin has a distinct Back destination');
  assert.equal(source.includes("workflowReturnOrigin==='builds'"),true,'build-list origin has a distinct Back destination');
});

test('workflow return controls label and show the recorded destination',()=>{
  for(const [origin,filter,expected,showReturn,showCustomer] of [['home','active','HOME',true,false],['builds','active','ACTIVE JOBS',true,false],['builds','quote','QUOTES',true,false],['customer','active','STUDIO',false,true]]){
    const labels={return:'',customer:''};
    const elements=new Map();
    for(const [id,key] of [['activeBuildReturnBtn','return'],['customerFinderReturnBtn','customer']]){
      elements.set(id,{hidden:true,setAttribute(){},querySelector(){return {set textContent(value){labels[key]=value;}};}});
    }
    for(const id of ['studioLandingPanel','studioWorkflowPanel','studioComponentsPanel','studioTaxonomyPanel'])elements.set(id,{hidden:false});
    const context=vm.createContext({
      studioScreenView:'workflow',workflowReturnOrigin:origin,buildsStatusFilter:filter,activeSavedBuildRef:origin==='customer'?{id:'saved'}:null,
      quote:{customerName:'Alex'},$:id=>elements.get(id)||null,specificationValue:value=>String(value||'').trim(),
    });
    vm.runInContext(functionSource('renderStudioScreenMode'),context);
    context.renderStudioScreenMode();
    assert.equal(elements.get('activeBuildReturnBtn').hidden,!showReturn);
    assert.equal(labels.return,expected);
    assert.equal(elements.get('customerFinderReturnBtn').hidden,!showCustomer);
  }
});

for(const theme of ['dark','light']){
  test(`retained Home repair returns to the three-option Studio menu in ${theme}`,()=>{
    const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
    const html=read('index.html');
    const menu=html.slice(html.indexOf('id="studioLandingActions"'),html.indexOf('id="studioComponentsPanel"'));
    assert.deepEqual([...menu.matchAll(/data-studio-action="([^"]+)"/g)].map(match=>match[1]),['open-builds','customers','components']);

    const events={};
    const element=(id,active=false)=>{
      let label='';
      return {
        id,dataset:{},classList:{contains:()=>active,toggle:(_,value)=>{active=value;}},
        getAttribute(){},setAttribute(){},querySelector:()=>({set textContent(value){label=value;}}),
        label:()=>label,addEventListener:(_,handler)=>{events[id]=handler;}
      };
    };
    const screens=['homeScreen','workshopScreen','workshopLandingScreen','settingsScreen','buildsScreen']
      .map(id=>element(id,id==='homeScreen'));
    const navs=screens.map(({id})=>({dataset:{nav:id},classList:{toggle(){}}}));
    const root=element('html'), landing=element('studioLandingPanel'), editor=element('studioWorkflowPanel'), back=element('activeBuildReturnBtn');
    const nodes=new Map([...screens,landing,editor,back].map(node=>[node.id,node]));
    const active=()=>screens.find(node=>node.classList.contains('active'));
    const stored={id:'repair-17',buildNumber:'B-17',jobType:'repair',quoteStatus:'quote',notes:'saved notes',payments:[{amount:25}]};
    const quote={...stored,notes:'pending repair notes'};
    const ref={id:stored.id,buildNumber:stored.buildNumber};
    const scroll=[];
    const writes=[];
    const state={
      document:{
        documentElement:root,body:element('body'),getElementById:id=>nodes.get(id),
        querySelector:selector=>selector==='.screen.active'?active():null,
        querySelectorAll:selector=>selector==='.screen'?screens:selector==='[data-nav]'?navs:[],
        addEventListener:(type,handler)=>{events[type]=handler;}
      },
      window:{KLABS_UI:{},scrollY:220,scrollTo:(_,y)=>scroll.push(y),addEventListener(){},setTimeout(){}},
      $:id=>nodes.get(id),scrollTo:(_,y)=>scroll.push(y),requestAnimationFrame(){},
      localStorage:{getItem:()=>theme,setItem:()=>writes.push('theme')},
      studioScreenView:'workflow',workflowReturnOrigin:'home',buildsStatusFilter:'quote',
      preserveWorkshopQuoteOnEntry:true,activeSavedBuildRef:ref,quote,hasUnsavedQuoteChanges:true,
      quoteAutosaveInFlight:false,quoteAutosaveTimer:17,
      specificationValue:value=>String(value||'').trim(),clearWorkflowCustomerOrigin(){},
      getSavedEntryBySource:()=>stored,clearQuoteAutosaveTimer:()=>writes.push('cancel autosave'),
      resetWorkshopEntryTransientState(){},clearLayoutEntryOrigin(){},setActiveSavedBuildRef(){},
      normalizeQuote:value=>({...value}),save:()=>writes.push('save'),saveQuoteCurrent:()=>writes.push('save draft'),
      render(){},markQuoteSaved:()=>writes.push('mark saved'),renderWorkshopQuote(){},collapseWorkshopSections(){}
    };
    const context=vm.createContext(state);
    const start=source.indexOf("  const activeBuildReturnBtn=$('activeBuildReturnBtn');",source.indexOf('function bindWorkshopQuoteBuilder('));
    const end=source.indexOf('  // Rename lives',start);
    const functions=['resetStudioScreenScrollMemory','renderStudioScreenMode','showStudioLanding','showStudioWorkflow',
      'enterStudioFromBottomNav','enterStudio','isSameOpenBuild','openSavedBuildRecord'];
    vm.runInContext([
      read('js/appearance.js'),read('js/navigation.js'),...functions.map(functionSource),source.slice(start,end),
      'window.KLABS_UI={enterStudioFromBottomNav,onScreenChange(id){if(id==="workshopScreen")renderStudioScreenMode()}};'
    ].join('\n'),context);
    const tab=id=>events.click({target:{closest:()=>navs.find(nav=>nav.dataset.nav===id)}});
    assert.equal(root.dataset.appearance,theme==='light'?'light':undefined);

    // From the original Home-started repair, Back remains Home. The tab never resumes the editor.
    context.enterStudio();
    assert.equal(back.label(),'HOME');
    events.activeBuildReturnBtn();
    assert.equal(active().id,'homeScreen');
    for(const from of ['homeScreen','workshopLandingScreen','settingsScreen','workshopScreen']){
      tab(from);
      assert.equal(active().id,from);
      tab('workshopScreen');
      assert.equal(active().id,'workshopScreen');
      assert.equal(landing.hidden,false);
      assert.equal(editor.hidden,true);
      assert.equal(scroll.at(-1),0);
      assert.strictEqual(context.quote,quote);
      assert.strictEqual(context.activeSavedBuildRef,ref);
    }
    // Reopening the same saved repair while its autosave is pending uses the newer draft.
    context.openSavedBuildRecord('build',0,{openAtTop:true,origin:'builds'});
    assert.equal(editor.hidden,false);
    assert.equal(back.label(),'QUOTES');
    assert.strictEqual(context.quote,quote);
    assert.equal(context.quote.notes,'pending repair notes');
    assert.equal(context.quote.payments[0].amount,25);
    assert.equal(stored.notes,'saved notes');
    assert.equal(context.quoteAutosaveTimer,17);
    assert.deepEqual(writes,[]);
    events.activeBuildReturnBtn();
    assert.equal(active().id,'buildsScreen');
    tab('workshopScreen');
    assert.equal(landing.hidden,false);
  });
}

test('Workshop tools start at the top and keep the launcher scroll separate from tool scroll',()=>{
  let active='workshopLandingScreen';
  const screens=['workshopLandingScreen','layoutScreen','homeScreen'].map(id=>({
    id, classList:{toggle(_name,on){if(on)active=id;}}
  }));
  const window={scrollY:180};
  const context=vm.createContext({
    document:{
      body:{classList:{toggle(){}}},
      querySelector:()=>screens.find(screen=>screen.id===active),
      querySelectorAll:selector=>selector==='.screen'?screens:[],
      addEventListener(){},
    },
    window, scrollTo(_x,y){window.scrollY=y;}, requestAnimationFrame(callback){callback();}
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/navigation.js'),'utf8'),context);
  vm.runInContext(`${functionSource('openWorkshopTool')}\n${functionSource('goToWorkshopLandingScreen')}
    const workshopToolsState={activeTool:'list'};
    let workshopLandingReturnFocusTool='';
    function clearLayoutEntryOrigin(){}
  `,context);
  window.setTimeout=()=>{};
  const run=code=>vm.runInContext(code,context);
  run("openWorkshopTool('grip')");
  assert.equal(window.scrollY,0);
  window.scrollY=510;
  run('goToWorkshopLandingScreen()');
  assert.equal(window.scrollY,180);
  run("openWorkshopTool('diameter')");
  assert.equal(window.scrollY,0);
  window.scrollY=260;
  run('goToWorkshopLandingScreen()');
  assert.equal(window.scrollY,180);
  run("openWorkshopTool('grip')");
  assert.equal(window.scrollY,0);
});
