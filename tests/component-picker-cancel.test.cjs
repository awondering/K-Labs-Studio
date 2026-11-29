const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','css','studio.css'),'utf8');
function functionSource(name){
  const start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,name);
  return source.slice(start,source.indexOf('\n}',start)+2);
}

function harness(rows=[{category:'',description:'',cost:0,quantity:1}]){
  const addComponentBtn={hidden:false};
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
    renderQuoteComponents(){addComponentBtn.hidden=false;},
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

test('Add Component stages EVA Grip ×2 without creating a build row; Cancel discards only staged picks',()=>{
  const committed={category:'Tip Top',libraryComponentId:'tip-id',quantity:1,cost:4,unitPrice:10};
  const {c,elements,picks,stats}=harness([committed]);
  c.activeChoicePicker={type:'category',index:-1,isAddFlow:true,stage:'component',categoryName:'Grips'};
  c.expandedComponentRowIndex=-1;
  assert.equal(c.quote.components.length,1,'opening Add Component does not insert a blank build row');
  assert.equal(elements.addComponentBtn.hidden,false);
  assert.equal(picks.get('eva-id::').quantity,2,'EVA Grip ×2 is staged, not committed');

  vm.runInContext('cancelChoicePicker()',c);

  assert.equal(elements.choicePickerSheet.hidden,true);
  assert.equal(JSON.stringify(c.quote.components),JSON.stringify([committed]),'cancel keeps committed build data unchanged');
  assert.equal(c.expandedComponentRowIndex,-1);
  assert.equal(elements.addComponentBtn.hidden,false);
  assert.equal(c.componentPickQuantities.size,0,'cancelled staged quantity is cleared');
  assert.equal(stats.saved,0,'cancel does not save or rewrite the build');
  assert.equal(c.restoredFocus,true,'closing returns focus to the build control');

  vm.runInContext("openChoicePicker('category',-1,elements.addComponentBtn,{isAddFlow:true})",c);
  assert.equal(elements.choicePickerSheet.hidden,false,'Add Component can reopen the picker');
  assert.equal(c.activeChoicePicker.index,-1);
  assert.equal(c.activeChoicePicker.isAddFlow,true);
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
  assert.equal(elements.addComponentBtn.hidden,false,'Add Component stays visible while a committed row is expanded');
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

test('the no-draft Add flow enables quantity staging, while an existing build row stays single-select',()=>{
  const c={quote:{components:[]},activeChoicePicker:{type:'category',index:-1,isAddFlow:true},pendingComponentDraftRows:new WeakSet(),
    componentRowIsEffectivelyEmpty:row=>!row.category, specificationValue:v=>String(v||'').trim(),numberOrZero:Number};
  vm.createContext(c);
  vm.runInContext(functionSource('componentPickerUsesQuantities'),c);
  assert.equal(c.componentPickerUsesQuantities(),true);
  c.activeChoicePicker={type:'category',index:0,isAddFlow:false};
  c.quote.components=[{category:'EVA Grip'}];
  assert.equal(c.componentPickerUsesQuantities(),false,'replacement does not use the multi-add quantity flow');
});

test('component picker uses explicit Back and Cancel labels; row actions say Edit, Save Changes and Delete',()=>{
  assert.match(source,/<button id="choicePickerBack"[^>]*>Back<\/button>/);
  assert.match(source,/<button class="component-sheet__action component-sheet__action--cancel"[^>]*>Cancel<\/button>/);
  assert.match(source,/Sizes & Quantities/);
  assert.match(source,/class="quote-component-row__summary-action">\$\{expandedComponentRowIndex===i\?'Close':'Edit'\}/);
  assert.match(source,/>Save Changes<\/button>/);
  assert.match(source,/>Update Library<\/button>/);
  assert.match(source,/aria-label="Delete Component">Delete<\/button>/);
  assert.doesNotMatch(source,/addComponentBtn\.hidden=expandedComponentRowIndex/);
  assert.match(html,/quote-section__components-head[\s\S]*?id="addComponentBtn"[\s\S]*?id="workshopComponentsBody"/);
  assert.match(css,/#workshopScreen \.quote-section__components-head\{[^}]*display:flex/);
});

test('Add to Build stays available after Back returns to Category with staged quantities',()=>{
  const count={textContent:'',hidden:true};
  const action={hidden:true,disabled:true,querySelector:()=>count};
  const c={activeChoicePicker:{type:'category',index:-1,isAddFlow:true,stage:'category'},
    componentPickQuantities:new Map([['a',{quantity:2}],['b',{quantity:1}]]),
    $:id=>id==='choicePickerAddToBuild'?action:null};
  vm.createContext(c);
  vm.runInContext(`${functionSource('componentPickerUsesQuantities')}\n${functionSource('componentPickTotals')}\n${functionSource('syncComponentPickAddAction')}`,c);
  c.syncComponentPickAddAction();
  assert.equal(action.hidden,false);
  assert.equal(action.disabled,false);
  assert.equal(count.textContent,'(3)');
});

test('Delete remains explicit and confirmation cancellation preserves a saved build component',()=>{
  const saved={category:'Fuji Guide',libraryComponentId:'guide-id',quantity:2,cost:4,unitPrice:9};
  const stats={saves:0,dirty:0};
  const c={quote:{components:[saved]},expandedComponentRowIndex:0,dialog:null,stats,
    componentRowIsEffectivelyEmpty:row=>!row.category,isBlankCategory:()=>false,
    openConfirmDialog:(config,callback)=>{c.dialog={config,callback};},
    saveQuoteCurrent(){stats.saves++;},markQuoteDirty(){stats.dirty++;},hideComponentRowMenu(){},
    renderQuoteComponents(){},updateQuoteSummary(){},syncQuoteBlankFromComponents(){}};
  vm.createContext(c);
  vm.runInContext(`${functionSource('removeComponentRow')}\n${functionSource('requestDeleteComponentRow')}`,c);
  c.requestDeleteComponentRow(0);
  assert.equal(c.dialog.config.actions[0].label,'Cancel');
  c.dialog.callback('cancel');
  assert.equal(c.quote.components[0],saved,'cancelling delete preserves the committed row');
  c.requestDeleteComponentRow(0);
  c.dialog.callback('delete');
  assert.equal(c.quote.components.length,0,'confirmed delete removes only the selected build line');
  assert.equal(stats.saves,1);
  assert.equal(stats.dirty,1);
});
