const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
const plain=(value)=>JSON.parse(JSON.stringify(value));

function fn(name){
  const start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,name);
  const prefix=source.slice(Math.max(0,start-6),start)==='async '?'async ':'';
  return prefix+source.slice(start,source.indexOf('\n}',start)+2);
}

function harness({persist}={}){
  const writes=[];
  const calls={goScreen:[],info:[]};
  const workshop={firstGuide:150,guideCount:12,targetStripper:1800,locked:false,workshopIndex:3};
  const c={
    state:{...workshop},
    quote:{buildNumber:'B-1',guideSpecification:null},
    workshopGuideSnapshot:null,
    layoutEntryOrigin:'build',
    layoutEntryBuildRef:{buildNumber:'B-1'},
    workshopToolsState:{spiral:{method:'offset',direction:'right',offsetStartAngle:45,rodStyle:'spinning',guideCount:12,expandedGuideIndex:-1,
      guides:Array.from({length:12},(_,i)=>({positionMm:100*i,odMm:8,angleDeg:i}))}},
    SPIRAL_MAPPER_DEFAULT_STATE:{method:'progressive',direction:'left',offsetStartAngle:20},
    Store:{set:(key,value)=>writes.push({key,value})},
    numberOrZero:(v)=>Number.isFinite(Number(v))?Number(v):0,
    clampValue:(v,min,max)=>Math.min(max,Math.max(min,Number(v))),
    clampMeasurementValue:(v,min,max)=>Math.min(max,Math.max(min,Number(v))),
    normalizeSpiralMethod:(v)=>v||'progressive',
    normalizeSpiralDirection:(v)=>v||'left',
    normalizeRodStyle:(v)=>v||'',
    clampSpiralAngle:Number,
    clampSpiralStripperAngle:Number,
    formatDecimal:(value)=>String(value),
    syncSpiralWithGuideLayout(){
      const spiral=c.workshopToolsState.spiral;
      spiral.guideCount=c.state.guideCount;
      if(spiral.guides.length!==c.state.guideCount)spiral.guides=Array.from({length:c.state.guideCount},(_,i)=>({positionMm:0,odMm:null,angleDeg:i}));
    },
    render(){},
    normalizeNameKey:(v)=>String(v||'').trim().toLowerCase(),
    clearQuoteAutosaveTimer(){},
    markQuoteSaved(){},
    saveQuoteCurrent(){},
    showStudioWorkflow(){},
    renderWorkshopQuote(){},
    focusWorkshopSection(){},
    goScreen:(id)=>calls.goScreen.push(id),
    openInfoDialog:(title,message)=>calls.info.push({title,message}),
    console:{error(){}},
    persistCurrentQuoteRecord:persist||(async()=>({source:'build',index:0})),
  };
  vm.createContext(c);
  const engine={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/guide-layout.js'),'utf8'),engine);
  c.calcGuideLayout=engine.window.calcGuideLayout;
  vm.runInContext([
    'save','clearLayoutEntryOrigin','applyGuideLayoutDefaults','captureLiveGuideState','beginBuildGuideEdit',
    'endBuildGuideEdit','buildGuideView','captureGuideSpecificationSnapshot','hasGuideNumber','normalizeGuideSpecification',
    'applyGuideSpecificationSnapshot','guideSpacingWarning','renderGuideSpacingValidation','returnToOriginatingBuildFromGuideLayout',
  ].map(fn).join('\n'),c);
  return {c,writes,calls,workshop};
}

test('new build: no layout is assigned and nothing is captured from Workshop',()=>{
  const {c}=harness();
  assert.equal(c.buildGuideView(),null);
  c.beginBuildGuideEdit(c.quote.guideSpecification);
  assert.equal(c.state.guideCount,9);
  assert.equal(c.state.firstGuide,105);
  assert.equal(c.workshopToolsState.spiral.rodStyle,'');
  assert.equal(c.quote.guideSpecification,null);
  assert.equal(c.buildGuideView(),null);
  assert.doesNotMatch(fn('quoteForPersistence'),/captureGuideSpecificationSnapshot/);
});

test('Q5: a job saved with an empty Guide Setup still shows no layout after it is normalised again (not 5 guides at 50 / 500 mm)',()=>{
  const {c}=harness();
  const empty={guideCount:null,firstGuideMm:null,targetStripperMm:null,spiralMethod:'',spiralDirection:'',spiralOffsetStartAngle:null,spiralAngles:[]};
  c.quote.guideSpecification=c.normalizeGuideSpecification(c.normalizeGuideSpecification(empty));
  assert.equal(c.quote.guideSpecification.guideCount,null);
  assert.equal(c.buildGuideView(),null,'Studio shows Configure Guide Layout, no guide rows');
  c.beginBuildGuideEdit(c.quote.guideSpecification);
  assert.equal(c.state.guideCount,9,'Guide Setup opens on the neutral defaults, not the minimums');
  assert.equal(c.state.firstGuide,105);
  assert.equal(c.state.targetStripper,1260);
});

test('existing build loads and displays its own saved layout, not Workshop values',()=>{
  const {c}=harness();
  c.quote.guideSpecification={guideCount:7,firstGuideMm:90,targetStripperMm:1100,spiralMethod:'acute',spiralDirection:'left',spiralOffsetStartAngle:20,spiralAngles:[0,0,0,0,0,90,180]};
  const view=c.buildGuideView();
  assert.equal(view.guideCount,7);
  assert.equal(view.rows.length,7);
  assert.equal(view.method,'acute');
  c.beginBuildGuideEdit(c.quote.guideSpecification);
  assert.equal(c.state.guideCount,7);
  assert.equal(c.state.firstGuide,90);
  assert.equal(c.workshopToolsState.spiral.method,'acute');
});

test('Workshop keeps its own last-used settings through a build edit',()=>{
  const {c,writes,workshop}=harness();
  const spiralBefore=plain(c.workshopToolsState.spiral);
  c.beginBuildGuideEdit(null);
  c.state.guideCount=6;
  c.save();
  assert.equal(writes.length,0,'build-context edits are never written as last-used');
  c.clearLayoutEntryOrigin();
  assert.deepEqual(plain(c.state),workshop);
  assert.deepEqual(plain(c.workshopToolsState.spiral),spiralBefore);
  c.save();
  assert.equal(writes.length,1);
  assert.equal(writes[0].value.guideCount,12);
});

test('SAVE TO BUILD & RETURN captures the layout, persists, restores Workshop and returns',async()=>{
  const {c,calls,workshop}=harness();
  c.beginBuildGuideEdit(null);
  c.state.guideCount=8;
  c.state.firstGuide=95;
  c.syncSpiralWithGuideLayout();
  await c.returnToOriginatingBuildFromGuideLayout();
  assert.equal(c.quote.guideSpecification.guideCount,8);
  assert.equal(c.quote.guideSpecification.firstGuideMm,95);
  assert.equal(c.layoutEntryOrigin,'');
  assert.deepEqual(calls.goScreen,['workshopScreen']);
  assert.deepEqual(plain(c.state),workshop);
  assert.match(source,/'SAVE TO BUILD & RETURN'/);
});

test('save failure stays in Guide Setup, keeps entries and the previous layout, and reports an error',async()=>{
  const {c,calls}=harness({persist:async()=>{throw new Error('offline');}});
  c.beginBuildGuideEdit(null);
  c.state.guideCount=8;
  await c.returnToOriginatingBuildFromGuideLayout();
  assert.equal(c.quote.guideSpecification,null);
  assert.equal(c.state.guideCount,8);
  assert.equal(c.layoutEntryOrigin,'build');
  assert.deepEqual(calls.goScreen,[]);
  assert.equal(calls.info.length,1);
  assert.match(calls.info[0].message,/could not be saved/);
});

test('leaving Guide Setup by other navigation clears the Studio return context',()=>{
  assert.match(source,/screenId!=='layoutScreen' && layoutEntryOrigin==='build'\)clearLayoutEntryOrigin\(\)/);
  assert.match(fn('clearLayoutEntryOrigin'),/endBuildGuideEdit\(\)/);
});

test('impossible spacing warns, hides misleading results and cannot overwrite a build',async()=>{
  let saves=0;
  const {c,calls}=harness({persist:async()=>{saves++;return {source:'build',index:0};}});
  c.beginBuildGuideEdit(null);
  Object.assign(c.state,{firstGuide:300,guideCount:20,targetStripper:500});
  const elements=Object.fromEntries(['guideSpacingWarning','studioRodContainer','guideSpacingPanel','guideOrientationView'].map(id=>[id,{}]));
  c.$=(id)=>elements[id];
  const impossible=c.calcGuideLayout(300,20,500);
  assert.equal(impossible.rows.length,0);
  c.renderGuideSpacingValidation(impossible);
  assert.match(elements.guideSpacingWarning.textContent,/too short.*6000 mm.*guide count or first spacing/);
  assert.equal(elements.guideSpacingWarning.hidden,false);
  assert.ok(['studioRodContainer','guideSpacingPanel','guideOrientationView'].every(id=>elements[id].hidden));
  await c.returnToOriginatingBuildFromGuideLayout();
  assert.equal(saves,0);
  assert.equal(c.quote.guideSpecification,null);
  assert.equal(c.state.targetStripper,500);
  assert.match(calls.info[0].message,/6000 mm/);

  Object.assign(c.state,{firstGuide:100,guideCount:5,targetStripper:744.16});
  const corrected=c.calcGuideLayout(100,5,744.16);
  c.renderGuideSpacingValidation(corrected);
  assert.equal(elements.guideSpacingWarning.hidden,true);
  assert.ok(['studioRodContainer','guideSpacingPanel','guideOrientationView'].every(id=>!elements[id].hidden));
  assert.equal(corrected.rows.length,5);
  assert.ok(Math.abs(corrected.actual-744.16)<1e-9);
  await c.returnToOriginatingBuildFromGuideLayout();
  assert.equal(saves,1);
});
test('exact equal gaps remain valid; targets beyond the solver range return no rows',()=>{
  const {c}=harness();
  const boundary=c.calcGuideLayout(100,5,500);
  assert.equal(boundary.actual,500);
  assert.equal(boundary.growthFactor,1);
  const far=c.calcGuideLayout(50,2,351);
  assert.equal(far.rows.length,0);
  assert.match(c.guideSpacingWarning(far),/too far.*350 mm/);
});
