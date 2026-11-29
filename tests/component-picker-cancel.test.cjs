const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
function functionSource(name){
  const start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,name);
  return source.slice(start,source.indexOf('\n}',start)+2);
}

function harness(rows=[{category:'',description:'',cost:0,quantity:1}]){
  const addComponentBtn={hidden:true};
  const search={value:''},title={textContent:''},list={scrollTop:0};
  const sheet={hidden:false,contains:()=>false,querySelector:(selector)=>selector==='.component-sheet__body'?{scrollTop:0}:list};
  const elements={choicePickerSheet:sheet,choicePickerAdd:{hidden:true},choicePickerSearch:search,choicePickerTitle:title,
    choicePickerCategoryFilter:{value:'all'},choicePickerBrandFilter:{value:''},choicePickerCustomBox:{hidden:true},
    choicePickerCustomInput:{placeholder:''},choicePickerList:list,addComponentBtn};
  const picks=new Map([['eva-id::',{id:'eva-id',name:'EVA Grip 75 mm',size:'',quantity:2}]]);
  const stats={saved:0,dirty:0,summaryUpdates:0};
  const c={
    elements,
    quote:{components:rows},
    activeChoicePicker:{type:'category',index:rows.length-1,stage:'component',categoryName:'Grips',subcategoryName:'EVA Grips'},
    componentPickQuantities:picks,
    pendingComponentDraftRows:new WeakSet(rows),
    expandedComponentRowIndex:rows.length-1,
    document:{activeElement:null},
    window:{setTimeout:()=>1},
    $:(id)=>elements[id]||null,
    hideChoicePickerMenu(){},unbindChoicePickerViewportHandlers(){},
    syncComponentSizePickerAddAction(){},syncComponentPickAddAction(){},syncComponentPickerBackButton(){},
    choicePickerTitle:()=>'Add Component',renderChoicePickerOptions(){},
    unlockModalLayer:(options)=>{c.restoredFocus=options?.restoreFocus===true;},
    ensureChoicePicker(){},lockModalLayer(){},hideBlankRowMenu(){},syncChoicePickerMenuActions(){},
    syncChoicePickerFilterControls(){},bindChoicePickerViewportHandlers(){},scheduleChoicePickerViewportSync(){},
    saveQuoteCurrent(){stats.saved++;},markQuoteDirty(){stats.dirty++;},
    renderQuoteComponents(){addComponentBtn.hidden=this.expandedComponentRowIndex>=0;},
    updateQuoteSummary(){stats.summaryUpdates++;},
    specificationValue:(v)=>String(v==null?'':v).trim(),numberOrZero:(v)=>Number.isFinite(Number(v))?Number(v):0,
  };
  vm.createContext(c);
  vm.runInContext([
    functionSource('closeComponentSheet'),
    functionSource('componentRowIsEffectivelyEmpty'),
    functionSource('pruneComponentDraftRows'),
    functionSource('persistComponentDraftCleanup'),
    functionSource('cancelChoicePicker'),
    functionSource('openChoicePicker'),
  ].join('\n'),c);
  return {c,elements,picks,stats};
}

test('closing after staged EVA Grip ×2 cancels the empty row and restores Add Component',()=>{
  const {c,elements,picks,stats}=harness();
  assert.equal(c.quote.components.length,1,'Add Component first opens one empty draft row');
  assert.equal(c.expandedComponentRowIndex,0);
  assert.equal(elements.addComponentBtn.hidden,true);
  assert.equal(picks.get('eva-id::').quantity,2,'EVA Grip ×2 is staged, not committed');

  vm.runInContext('cancelChoicePicker()',c);

  assert.equal(elements.choicePickerSheet.hidden,true);
  assert.equal(c.quote.components.length,0,'cancel removes the empty NEW COMPONENT row');
  assert.equal(c.expandedComponentRowIndex,-1);
  assert.equal(elements.addComponentBtn.hidden,false);
  assert.equal(c.componentPickQuantities.size,0,'cancelled staged quantity is cleared');
  assert.equal(stats.saved,1,'removal of the persisted draft is saved');
  assert.equal(c.restoredFocus,true,'closing returns focus to the build control');

  const reopenedDraft={category:'',description:'',cost:0,quantity:1};
  c.quote.components.unshift(reopenedDraft);
  c.pendingComponentDraftRows.add(reopenedDraft);
  c.expandedComponentRowIndex=0;
  vm.runInContext("openChoicePicker('category',0,elements.addComponentBtn)",c);
  assert.equal(elements.choicePickerSheet.hidden,false,'Add Component can reopen the picker');
  assert.equal(c.activeChoicePicker.index,0);
  assert.equal(c.componentPickQuantities.size,0,'reopening starts a fresh staged selection');
});

test('cancelling a new row preserves previously committed build components',()=>{
  const committed={category:'EVA Grip 100 mm',libraryComponentId:'committed-id',quantity:2,cost:11,unitPrice:22};
  const draft={category:'',description:'',cost:0,quantity:1};
  const {c,elements}=harness([committed,draft]);
  vm.runInContext('cancelChoicePicker()',c);
  assert.equal(JSON.stringify(c.quote.components),JSON.stringify([committed]));
  assert.equal(c.expandedComponentRowIndex,-1);
  assert.equal(elements.addComponentBtn.hidden,false);
});

test('closing a picker for a committed component never removes or changes that component',()=>{
  const committed={category:'EVA Grip 75 mm',libraryComponentId:'eva-id',quantity:2,cost:9,unitPrice:18};
  const {c,elements}=harness([committed]);
  c.activeChoicePicker.index=0;
  vm.runInContext('cancelChoicePicker()',c);
  assert.equal(JSON.stringify(c.quote.components),JSON.stringify([committed]));
  assert.equal(c.expandedComponentRowIndex,0,'the committed row remains available in its build context');
  assert.equal(elements.addComponentBtn.hidden,true,'Add Component remains hidden only while the committed row is expanded');
});

test('Escape and the close control both use the cancellation cleanup; hierarchy Back keeps staged quantities',()=>{
  assert.match(source,/if\(actionEl && actionEl\.getAttribute\('data-sheet-action'\)==='close'\)\{\s*cancelChoicePicker\(\);/);
  assert.match(source,/if\(event\.key==='Escape' && \$\('choicePickerSheet'\) && !\$\('choicePickerSheet'\)\.hidden\)\{\s*cancelChoicePicker\(\);/);
  const {c,picks}=harness();
  c.activeChoicePicker.stage='size';
  c.activeChoicePicker.sizeComponent='EVA Grip 75 mm';
  c.activeChoicePicker.sizeComponentId='eva-id';
  c.componentPickerSubcategoryStageOptions=()=>[];
  c.$=()=>({value:'',textContent:''});
  vm.runInContext(`${functionSource('retreatComponentPickerStage')}\nretreatComponentPickerStage()`,c);
  assert.equal(c.activeChoicePicker.stage,'component');
  assert.equal(c.activeChoicePicker.categoryName,'Grips');
  assert.equal(c.componentPickQuantities.get('eva-id::').quantity,picks.get('eva-id::').quantity,'Back retains staged quantity');
});
