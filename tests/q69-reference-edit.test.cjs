const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {test}=require('node:test');

const root=path.join(__dirname,'..');
const ui=fs.readFileSync(path.join(root,'js/ui.js'),'utf8');
function extract(name){
  const match=new RegExp(`(?:async )?function ${name}\\(`).exec(ui);
  assert.ok(match,`missing ${name}`);
  const start=match.index;
  const next=[ui.indexOf('\nfunction ',start+1),ui.indexOf('\nasync function ',start+1)].filter((index)=>index>=0);
  return ui.slice(start,next.length?Math.min(...next):ui.length);
}

function harness({accountId='builder-1',reference='KLABS10009',records=[],issuedInvoice=null,canWrite=true,syncStatus='synced',nextNumber=10010}={}){
  const errors=[];
  const calls={allocations:[],persist:0,save:0};
  const quote={id:'build-1',quoteNumber:reference,issuedInvoice};
  const input={value:'',focus(){},select(){}};
  const editor={hidden:true};
  const button={disabled:false,setAttribute(){},removeAttribute(){}};
  const elements={quoteReferenceInput:input,quoteReferenceEditor:editor,quoteReferenceSave:button,quoteBuilderOverviewReference:{textContent:'',hidden:false}};
  const profile={quoteNextNumber:1000};
  const allocator={
    async peek(){return {userId:accountId,nextNumber};},
    async allocate(minimum){calls.allocations.push(minimum);const allocated=Math.max(nextNumber,minimum);nextNumber=allocated+1;return allocated;},
  };
  const context=vm.createContext({
    quote,quoteReferenceEditQuote:quote,
    window:{KLABS_ACCOUNT_ID:accountId,KLABS_CAN_WRITE:()=>canWrite,KLABS_ACCESS_STATE:{},KLABS_QUOTE_NUMBERS:allocator,
      KLABS_BUILD_SYNC:{getStatus:()=>syncStatus}},
    document:{body:{classList:{contains:()=>false}}},
    $:(id)=>elements[id],
    specificationValue:(value)=>String(value??'').trim(),
    savedBuildRecords:()=>records,savedQuoteRecords:()=>[],
    businessProfile:profile,numberOrZero:(value)=>Number(value)||0,saveBusinessProfile(){},
    historicalQuoteSequenceFloor:()=>nextNumber,
    depositValidationMessage:()=>'',
    async runExplicitSave(_button,action){try{return (await action())!==false;}catch(error){errors.push(error.message);return false;}},
    markQuoteDirty(){},clearQuoteAutosaveTimer(){},saveQuoteCurrent(){calls.save++;return true;},
    async persistCurrentQuoteRecord(){calls.persist++;return {source:'builds',index:0,record:quote};},
    markQuoteSaved(){},updateWorkshopBuildOverview(){},updateQuoteSummary(){},flashWorkshopStatus(){},
    openInfoDialog(_title,message){errors.push(message);},
  });
  vm.runInContext([
    extract('canEditCurrentBuild'),extract('quoteReferenceDuplicate'),extract('reserveManualQuoteReference'),
    extract('closeQuoteReferenceEditor'),extract('saveQuoteReference'),
    'globalThis.api={canEditCurrentBuild,quoteReferenceDuplicate,reserveManualQuoteReference,saveQuoteReference,setTarget(value){quoteReferenceEditQuote=value;}};'
  ].join('\n'),context);
  return {context,quote,input,editor,errors,calls,get nextNumber(){return nextNumber;},profile,api:context.api};
}

test('manual reference change saves the current build and advances the signed-in allocator safely',async()=>{
  const h=harness();
  h.input.value='KLABS10010';
  assert.equal(await h.api.saveQuoteReference(),true);
  assert.equal(h.quote.quoteNumber,'KLABS10010');
  assert.deepEqual(h.calls.allocations,[10010]);
  assert.equal(h.nextNumber,10011);
  assert.equal(h.calls.persist,1);
  assert.equal(h.editor.hidden,true);
});

test('changing the reference prefix while retaining its number does not consume or lower the counter',async()=>{
  const h=harness({reference:'KLABS10011',nextNumber:10020});
  h.input.value='CUSTOM10011';
  assert.equal(await h.api.saveQuoteReference(),true);
  assert.equal(h.quote.quoteNumber,'CUSTOM10011');
  assert.deepEqual(h.calls.allocations,[]);
  assert.equal(h.nextNumber,10020);
});

test('an earlier allocated reference number cannot be reassigned to another build',async()=>{
  const h=harness({reference:'KLABS10011',nextNumber:10020});
  h.input.value='KLABS10009';
  assert.equal(await h.api.saveQuoteReference(),false);
  assert.equal(h.quote.quoteNumber,'KLABS10011');
  assert.equal(h.calls.persist,0);
  assert.deepEqual(h.calls.allocations,[]);
  assert.match(h.errors.join(' '),/previously allocated reference number cannot be reused/i);
});

test('duplicate references are rejected before allocation or persistence',async()=>{
  const h=harness({records:[{id:'other-build',quoteNumber:'klabs10010'}]});
  h.input.value='KLABS10010';
  assert.equal(await h.api.saveQuoteReference(),false);
  assert.equal(h.quote.quoteNumber,'KLABS10009');
  assert.deepEqual(h.calls.allocations,[]);
  assert.equal(h.calls.persist,0);
  assert.match(h.errors.join(' '),/already uses this K-Labs Reference/i);
});

test('signed-in reference editing requires completed sync and write permission',async()=>{
  for(const options of [{syncStatus:'syncing'},{canWrite:false}]){
    const h=harness(options);
    h.input.value='KLABS10010';
    assert.equal(await h.api.saveQuoteReference(),false);
    assert.equal(h.calls.persist,0);
    assert.deepEqual(h.calls.allocations,[]);
    assert.notEqual(h.quote.quoteNumber,'KLABS10010');
  }
});

test('issued invoice references remain immutable and are not offered for editing',async()=>{
  const h=harness({issuedInvoice:{jobReference:'KLABS10009'}});
  assert.equal(h.api.canEditCurrentBuild(),false);
  h.api.setTarget(h.quote);
  h.input.value='KLABS10010';
  assert.equal(await h.api.saveQuoteReference(),false);
  assert.equal(h.calls.persist,0);
  assert.equal(h.quote.quoteNumber,'KLABS10009');
});
