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

test('bottom Studio tab keeps the open build workflow and entered values',()=>{
  const state={studioScreenView:'workflow',activeSavedBuildRef:{id:'saved-1'},quote:{notes:'typed edit stays'},screen:'buildsScreen',
    preserveWorkshopQuoteOnEntry:false};
  state.showStudioLanding=()=>{state.studioScreenView='landing';};
  state.goScreen=id=>{state.screen=id;};
  const context=vm.createContext(state);
  vm.runInContext(functionSource('enterStudioFromBottomNav'),context);
  context.enterStudioFromBottomNav();
  assert.equal(context.screen,'workshopScreen');
  assert.equal(context.studioScreenView,'workflow');
  assert.equal(context.activeSavedBuildRef.id,'saved-1');
  assert.equal(context.quote.notes,'typed edit stays');
});

test('switching from an open build to Active Jobs and back to Studio restores that build in one tap',()=>{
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
  assert.equal(context.studioScreenView,'workflow');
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
