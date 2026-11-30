const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const source=fs.readFileSync(path.join(__dirname,'..','js','ui.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','css','studio.css'),'utf8');

function fn(name){
  const start=source.indexOf(`function ${name}(`);
  assert.ok(start>=0,name);
  return source.slice(start,source.indexOf('\n}',start)+2);
}

function model(specs,{rodLengthMm=2000,seatLength=130,reference='rear'}={}){
  const c={
    quote:{buildSpecifications:specs},
    state:{firstGuide:0,guideCount:0,targetStripper:0},
    workshopToolsState:{spiral:{guides:[]}},
    normalizeBuildLayout:()=>({rodLengthMm,reelSeat:{lengthMm:seatLength},reelSeatPositionRef:reference}),
    calcGuideLayout:()=>({rows:[]}),
    buildGuideView:()=>null,
    formatGuideListMeasurement:(mm)=>`${mm} mm`,
    parseMeasurementInputValue:(text)=>Number(text),
    parseImperialInchesInput:Number,
    inchesToMm:(v)=>v*25.4,
    reelSeatComponentLabel:()=>'',
    specificationValue:(v)=>String(v||'').trim()
  };
  vm.createContext(c);
  vm.runInContext(`${fn('buildSpecMeasurementMm')}\n${fn('rodLayoutModel')}`,c);
  return c.rodLayoutModel();
}

const base={rearGripLength:'280 mm',gripBelowReelSeatLength:'90 mm',reelSeatPosition:'350 mm'};
const keys=(m)=>m.items.map((item)=>item.key);

test('grip inputs are ordered Rear, Lower, Fore',()=>{
  const at=(id)=>html.indexOf(`id="${id}"`);
  assert.ok(at('quoteSpecRearGripLength')<at('quoteSpecGripBelowReelSeatLength'));
  assert.ok(at('quoteSpecGripBelowReelSeatLength')<at('quoteSpecForeGripLength'));
  assert.match(html,/<span>Rear Grip<\/span>/);
});

test('seat reference and rod style share the segmented shape; measurements use an aligned grid',()=>{
  const c=vm.createContext({});
  vm.runInContext(`${fn('rodLayoutSeatRefLabels')}\n${fn('rodLayoutSeatRefChoice')}`,c);
  const markup=c.rodLayoutSeatRefChoice('centre');
  assert.match(markup,/class="quote-job-type__options rod-layout__choice"/);
  const buttons=[...markup.matchAll(/class="quote-job-type__option" data-layout-seat-ref="([^"]+)" aria-pressed="([^"]+)"/g)];
  assert.deepEqual(buttons.map(([,ref,active])=>[ref,active]),[['rear','false'],['centre','true'],['front','false']]);
  assert.match(css,/\.quote-job-type__options\.rod-layout__choice\{\s*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css,/\.build-details__rod-grid\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/s);
  assert.match(css,/\.build-details__grips\{\s*grid-column:1 \/ -1;\s*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/s);
  const rodGrid=html.slice(html.indexOf('class="quote-grid__full build-details__rod-grid"'),html.indexOf('id="quoteWorkshopNotesField"'));
  const fields=['quoteSpecFinishedRodLength','quoteSpecReelSeatPosition','quoteSpecReelSeatRef',
    'quoteSpecRearGripLength','quoteSpecGripBelowReelSeatLength','quoteSpecForeGripLength'];
  for(let i=0;i<fields.length;i++){
    const position=rodGrid.indexOf(`id="${fields[i]}"`);
    assert.ok(position>=0 && (!i || position>rodGrid.indexOf(`id="${fields[i-1]}"`)),fields[i]);
  }
  assert.match(html,/class="spiral-rod-style__options ds-segmented"/);
  assert.match(css,/#workshopToolSpiral \.ds-segmented__option,\s*#workshopScreen #studioWorkflowPanel :is\(\.ds-segmented__option,\.quote-job-type__option\)\{[^}]*border-radius:999px/s);
  assert.match(css,/\.build-details__rod-grid input\{[^}]*min-height:44px/s);
  assert.match(html,/aria-describedby="quoteSpecFinishedRodLengthNote"/);
});

test('blank and zero foregrip omit the foregrip item without prompts or NaN',()=>{
  for(const fore of [undefined,'','   ','0','0 mm','0.0','0cm']){
    const m=model({...base,foreGripLength:fore});
    assert.deepEqual([...keys(m)].sort(),['lowerGrip','reelSeat','rearGrip'].sort(),String(fore));
    assert.ok(!keys(m).includes('foreGrip'),String(fore));
    assert.equal(m.prompts.length,0,String(fore));
    assert.equal(m.waiting.length,0,String(fore));
    assert.ok(m.items.every((item)=>Number.isFinite(item.startMm)&&Number.isFinite(item.endMm)&&item.endMm>item.startMm));
    assert.ok(Number.isFinite(m.scaleMm));
  }
});

test('positive foregrip still renders from the front of the reel seat',()=>{
  const m=model({...base,foreGripLength:'70 mm'});
  const seat=m.items.find((item)=>item.key==='reelSeat');
  const fore=m.items.find((item)=>item.key==='foreGrip');
  assert.ok(fore);
  assert.equal(fore.startMm,seat.endMm);
  assert.equal(fore.endMm,seat.endMm+70);
  assert.ok(m.items.some((item)=>item.key==='rearGrip'));
  assert.ok(m.items.some((item)=>item.key==='lowerGrip'));
});

test('the demo split grips leave a 175 mm gap with the seat rear at 330 mm',()=>{
  const m=model({rearGripLength:'80 mm',gripBelowReelSeatLength:'75 mm',foreGripLength:'100 mm',
    reelSeatPosition:'330 mm from butt'},{rodLengthMm:2134,seatLength:null});
  const bounds=Object.fromEntries(m.items.map(({key,startMm,endMm})=>[key,[startMm,endMm]]));
  assert.deepEqual(bounds,{rearGrip:[0,80],reelSeat:[330,460],lowerGrip:[255,330],foreGrip:[460,560]});
  assert.equal(m.seatRef,'rear');
  assert.ok(!m.overlaps&&!m.approximateOverlap&&!m.exceeds);
});

test('unreadable foregrip text and zero rear/lower grips are still flagged',()=>{
  assert.equal(model({...base,foreGripLength:'abc'}).prompts.length,1);
  const m=model({...base,rearGripLength:'0',gripBelowReelSeatLength:'0',foreGripLength:''});
  assert.equal(m.prompts.length,2);
});

test('grip summaries omit a blank or zero foregrip but keep positive values',()=>{
  const summaries=(specs)=>{
    const c={
      quote:{buildSpecifications:specs},
      specificationValue:(v)=>String(v||'').trim(),
      customerSafeText:(v)=>String(v||'').trim(),
      parseMeasurementInputValue:(text)=>Number(text),
      parseImperialInchesInput:Number,
      inchesToMm:(v)=>v*25.4
    };
    vm.createContext(c);
    vm.runInContext(`${fn('buildSpecMeasurementMm')}\n${fn('customerGripConfigurationValue')}\n${fn('customerGripFeatureSummary')}`,c);
    return [c.customerGripConfigurationValue(),c.customerGripFeatureSummary()];
  };
  const [, threeGrips]=summaries({rearGripLength:'80 mm',gripBelowReelSeatLength:'75 mm',foreGripLength:'100 mm'});
  assert.equal(threeGrips,'Grip layout with rear grip 80 mm, lower grip 75 mm, and fore grip 100 mm.');
  for(const fore of ['','0','0 mm']){
    const [internal,customer]=summaries({rearGripLength:'280 mm',gripBelowReelSeatLength:'90 mm',foreGripLength:fore});
    assert.equal(internal,'Rear 280 mm \u2022 Lower 90 mm');
    assert.doesNotMatch(customer,/fore/i);
  }
  const [internal,customer]=summaries({rearGripLength:'280 mm',gripBelowReelSeatLength:'90 mm',foreGripLength:'70 mm'});
  assert.match(internal,/Fore 70 mm/);
  assert.match(customer,/fore grip 70 mm/);
  assert.match(summaries({rearGripLength:'',foreGripLength:'0'})[1],/^$/);
});
