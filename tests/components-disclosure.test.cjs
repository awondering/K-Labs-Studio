const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'js','ui.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'css','studio.css'),'utf8');

function functionSource(name){
  const start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,name);
  return source.slice(start,source.indexOf('\n}',start)+2);
}

function harness(){
  const classes=new Set(['quote-section--collapsed']);
  const attributes={'aria-controls':'workshopComponentsBody','aria-expanded':'false'};
  const listeners={};
  const trigger={
    getAttribute:name=>attributes[name],
    setAttribute(name,value){attributes[name]=value;},
    getBoundingClientRect:()=>({top:120}),
    addEventListener(name,handler){listeners[name]=handler;},
    closest:()=>section,
  };
  const section={
    classList:{
      contains:name=>classes.has(name),
      toggle(name,enabled){if(enabled)classes.add(name);else classes.delete(name);},
    },
    querySelector:()=>trigger,
  };
  const body={style:{},scrollHeight:240,offsetHeight:240,closest:()=>section};
  const addListeners={};
  const add={addEventListener(name,handler){addListeners[name]=handler;}};
  const input={value:'Unsaved wrap description',selectionStart:7,selectionEnd:12};
  const record={id:'existing',description:'Unsaved wrap description',cost:12.34,qty:2};
  const calls=[];
  const c=vm.createContext({
    $:id=>id==='workshopComponentsBody'?body:id==='addComponentBtn'?add:null,
    document:{querySelectorAll:()=>[trigger],activeElement:input},
    window:{setTimeout:()=>1,clearTimeout(){},scrollY:0,scrollTo(){}},
    workshopTopUiOffset:()=>0,
    workshopSectionExpandTimers:new Map(),
    scrollWorkshopSectionIntoView(){},
    quote:{components:[record]},
    openChoicePicker:(...args)=>calls.push(['picker',...args]),
  });
  const registry=source.match(/const WORKSHOP_COLLAPSIBLE_SECTION_IDS=\[[^\n]+;/);
  assert.ok(registry);
  vm.runInContext(registry[0],c);
  for(const name of ['scrollWorkshopWindowTo','holdWorkshopScrollAnchor','workshopVisibleAnchor','runWithWorkshopScrollAnchor','setWorkshopSectionCollapsed','animateWorkshopSectionBody','expandWorkshopCollapsibleSection','bindWorkshopCollapsibleSections']){
    vm.runInContext(functionSource(name),c);
  }
  c.bindWorkshopCollapsibleSections();
  const start=source.indexOf("  const addComponentBtn=$('addComponentBtn');",source.indexOf('function bindWorkshopQuoteBuilder('));
  const end=source.indexOf("  const toggleStatusBtn=",start);
  assert.ok(start>=0 && end>start);
  vm.runInContext(source.slice(start,end),c);
  return {c,attributes,listeners,add,addListeners,record,input,body,calls};
}

test('Components uses a separate native heading and Add button alongside the disclosure trigger',()=>{
  const section=html.slice(html.indexOf('<article id="workshopComponentsSection"'),html.indexOf('<article id="workshopPricingSection"'));
  const heading=section.slice(0,section.indexOf('<div id="workshopComponentsBody"'));
  assert.match(heading,/<button[^>]+type="button"[^>]+data-collapsible-trigger[^>]+aria-expanded="false"[^>]+aria-controls="workshopComponentsBody"/);
  assert.match(heading,/id="workshopComponentsCountText"/);
  assert.match(heading,/class="quote-section__chevron" aria-hidden="true"/);
  assert.match(heading,/<\/button>\s*<button id="addComponentBtn"[^>]+type="button"/);
  assert.match(section,/<div id="workshopComponentsBody" class="quote-section__body">\s*<div id="quoteComponentsList" class="quote-components"><\/div>/);
  assert.match(css,/#workshopScreen #workshopComponentsSection\.quote-section--collapsed #workshopComponentsBody\{\s*display:none;/);
  assert.match(css,/#workshopScreen #addComponentBtn\{[^}]*min-height:44px;/);
  assert.match(css,/#workshopScreen \.quote-section__components-toggle\{[^}]*min-height:50px;/);
  assert.match(css,/#workshopScreen \.quote-section__components-toggle:focus-visible,\s*#workshopScreen #addComponentBtn:focus-visible\{\s*outline:/);
});

test('Heading toggles expanded state without rendering or discarding unsaved component values',()=>{
  const h=harness();
  const before=JSON.stringify(h.c.quote);
  h.listeners.click();
  assert.equal(h.attributes['aria-expanded'],'true');
  h.listeners.click();
  assert.equal(h.attributes['aria-expanded'],'false');
  h.listeners.click();
  assert.equal(h.attributes['aria-expanded'],'true');
  assert.equal(JSON.stringify(h.c.quote),before);
  assert.equal(h.c.quote.components[0],h.record);
  assert.equal(h.input.value,'Unsaved wrap description');
  assert.equal(h.input.selectionStart,7);
  assert.equal(h.input.selectionEnd,12);
  assert.deepEqual(h.calls,[]);
  assert.equal(h.c.document.activeElement,h.input);
});

test('Add opens the existing category flow once without collapsing or modifying existing records',()=>{
  const h=harness();
  assert.equal(h.attributes['aria-expanded'],'false');
  const before=JSON.stringify(h.record);
  let stopped=0;
  h.addListeners.click({stopPropagation(){stopped++;}});
  assert.equal(stopped,1);
  assert.equal(h.attributes['aria-expanded'],'true');
  assert.equal(h.c.quote.components.length,1);
  assert.equal(h.c.quote.components[0],h.record);
  assert.equal(JSON.stringify(h.record),before);
  assert.equal(h.calls.length,1);
  const [action,picker,index,opener,options]=h.calls[0];
  assert.equal(action,'picker');
  assert.equal(picker,'category');
  assert.equal(index,-1);
  assert.equal(opener,h.add);
  assert.equal(options.isAddFlow,true);
  assert.equal(h.input.value,'Unsaved wrap description');
});
