const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
const start=source.indexOf('function updateQuoteActionPriority(');
const end=source.indexOf('\nfunction ',start+1);
const code=source.slice(start,end);

function run(status,flash='',options={}){
  const element={textContent:'',attrs:{},classList:{toggle(name,value){element.pending=value;}},setAttribute(name,value){element.attrs[name]=value;}};
  const retry={hidden:true,disabled:false,dataset:{},addEventListener(){}};
  const context=vm.createContext({
    window:{KLABS_BUILD_SYNC:{getStatus:()=>status}},
    $:(id)=>id==='workshopBuildActionsStatus'?element:retry,workshopStatusFlashText:flash,workshopStatusFlashUntil:Date.now()+10000,
    workshopStatusFlashPending:false,quoteAutosaveInFlight:!!options.saving,hasUnsavedQuoteChanges:!!options.dirty,
    workshopSaveError:options.error||'',findCurrentSavedBuildTarget:()=>({record:{id:'build-1'}}),depositValidationMessage:()=>options.depositError||'',Date,
  });
  vm.runInContext(code,context);
  context.updateQuoteActionPriority();
  return element;
}

test('sync errors and pending sync cannot be hidden by a local saved flash',()=>{
  assert.equal(run('error','Saved').textContent,'Not synced — review required');
  assert.equal(run('pending','✓ Saved').textContent,'Saved on device — syncing');
  assert.equal(run('synced').textContent,'✓ Synced');
  assert.equal(run('local').textContent,'Saved on device');
  assert.equal(run('failed','✓ Saved').textContent,'Saved on device — sync will retry','a connection or session failure is not a review-required conflict');
});
test('unsaved draft and validation errors take precedence over a prior synced state or flash',()=>{
  assert.equal(run('synced','✓ Saved',{dirty:true}).textContent,'Saving…');
  assert.equal(run('pending','Saved',{depositError:'invalid'}).textContent,'Not saved: correct the deposit requirement');
  assert.equal(run('local','Saved').textContent,'Saved — Saved on device');
});
