const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
function extract(name){
  const start=source.indexOf(`function ${name}(`);
  assert.notEqual(start,-1,`missing ${name}`);
  const lineStart=source.lastIndexOf('\n',start)+1;
  const end=source.indexOf('\nfunction ',start+1);
  const asyncEnd=source.indexOf('\nasync function ',start+1);
  const next=[end,asyncEnd].filter((value)=>value>=0).sort((a,b)=>a-b)[0];
  return source.slice(lineStart,next<0?undefined:next);
}

function statusHarness(syncStatus,options={}){
  const status={textContent:'',attrs:{},classes:{},classList:{toggle(name,value){status.classes[name]=value;}},
    setAttribute(name,value){status.attrs[name]=value;}};
  const retry={hidden:true,disabled:false,dataset:{},addEventListener(type,handler){retry.handler=handler;}};
  const context=vm.createContext({
    window:{KLABS_BUILD_SYNC:{getStatus:()=>syncStatus},KLABS_ACCESS_STATE:{}},
    $:(id)=>id==='workshopBuildActionsStatus'?status:retry,
    depositValidationMessage:()=>'',
    findCurrentSavedBuildTarget:()=>options.buildSaved===false?null:{record:{id:'build-1'}},
    hasUnsavedQuoteChanges:!!options.dirty,
    quoteAutosaveInFlight:!!options.saving,
    workshopSaveError:options.error||'',
    workshopStatusFlashText:options.flash||'',
    workshopStatusFlashUntil:options.flash?Date.now()+1000:0,
    workshopStatusFlashPending:false,
    Date,
  });
  vm.runInContext(extract('updateQuoteActionPriority'),context);
  context.updateQuoteActionPriority();
  return {status,retry,context};
}

test('build status distinguishes device save, pending cloud sync and completed sync',()=>{
  assert.equal(statusHarness('local').status.textContent,'Saved on device');
  assert.equal(statusHarness('synced').status.textContent,'✓ Synced');
  assert.equal(statusHarness('pending').status.textContent,'Saved on device — syncing');
  assert.equal(statusHarness('failed').status.textContent,'Saved on device — sync will retry');
  assert.equal(statusHarness('synced',{buildSaved:false}).status.textContent,'Draft — not yet saved to build');
  assert.equal(statusHarness('pending',{flash:'Added to build'}).status.textContent,'Added to build — Saved on device — syncing');
});

test('save failures stay visible and expose a retry while unsaved changes remain',()=>{
  const {status,retry}=statusHarness('pending',{dirty:true,error:'Build save failed — retry.'});
  assert.equal(status.textContent,'Build save failed — retry.');
  assert.equal(status.attrs.role,'alert');
  assert.equal(status.attrs['aria-live'],'assertive');
  assert.equal(status.classes['is-error'],true);
  assert.equal(retry.hidden,false);
  const saving=statusHarness('local',{dirty:true,saving:true});
  assert.equal(saving.status.textContent,'Saving…');
  assert.equal(saving.retry.hidden,true);
});

test('autosave confirms only after local persistence resolves and keeps failures dirty',async()=>{
  const state={dirty:true,inFlight:false,error:'',pendingAction:'Added to build',saved:0,updates:0};
  let persist=async()=>({source:'build',index:0});
  const context=vm.createContext({
    window:{},quote:{id:'build-1'},hasUnsavedQuoteChanges:true,quoteAutosaveInFlight:false,
    activeAccountKey:()=> 'account-1',
    persistCurrentQuoteRecord:()=>persist(),
    markQuoteSaved(options){assert.equal(options.feedback,true);state.saved++;state.dirty=false;state.error='';},
    updateQuoteActionPriority(){state.updates++;},
    console:{error(){}},
    workshopPendingActionText:'Added to build',workshopSaveError:'',
  });
  vm.runInContext(extract('runQuoteAutosave'),context);
  await context.runQuoteAutosave();
  assert.equal(state.saved,1);
  assert.equal(context.workshopSaveError,'');

  persist=async()=>{throw new Error('localStorage unavailable');};
  context.hasUnsavedQuoteChanges=true;
  context.quoteAutosaveInFlight=false;
  await context.runQuoteAutosave();
  assert.equal(state.saved,1,'a failed write must not be reported as saved');
  assert.equal(context.hasUnsavedQuoteChanges,true);
  assert.equal(context.workshopSaveError,'Build save failed — retry.');
  assert.equal(context.workshopPendingActionText,'');
});

test('build record persistence rejects an explicit local-storage failure before stock or sync side effects',()=>{
  let reconciled=0,notified=0;
  const context=vm.createContext({
    buildsStorageKey:()=> 'builds',Store:{get:()=>[],set:()=>false},
    findCurrentSavedBuildTarget:()=>null,quoteForPersistence:(record)=>record,
    specificationValue:(value)=>value||'',studioTaxonomyId:()=> 'generated-id',
    reconcileCommittedBuildStock:()=>{reconciled++;},
    window:{KLABS_BUILD_SYNC:{notifyBuildSaved(){notified++;}}},Date,
  });
  vm.runInContext(extract('persistBuildRecord'),context);
  assert.throws(()=>context.persistBuildRecord({buildNumber:'B-1'}),/could not be saved on this device/);
  assert.equal(reconciled,0);
  assert.equal(notified,0);
});

test('component removal queues its confirmation only after the committed row is removed',()=>{
  const context=vm.createContext({
    quote:{components:[{category:'EVA Grip',quantity:1}]},expandedComponentRowIndex:-1,
    isBlankCategory:()=>false,saveQuoteCurrent(){},markQuoteDirty(){},hideComponentRowMenu(){},
    renderQuoteComponents(){},updateQuoteSummary(){},shouldAnimateComponentRows:false,
  });
  vm.runInContext(extract('removeComponentRow'),context);
  context.removeComponentRow(0);
  assert.equal(context.quote.components.length,0);
  assert.equal(context.workshopPendingActionText,'Component removed');
});
