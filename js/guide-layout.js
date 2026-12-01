window.calcGuideLayout=function(firstGuide,guideCount,targetStripper){
  let low=0,high=5;
  // The solver only supports non-decreasing gaps and growth factors up to 6.
  const minimum=firstGuide*guideCount;
  const maximum=firstGuide*(Math.pow(1+high,guideCount)-1)/high;
  if(targetStripper<minimum-1e-9)return {rows:[],reason:'below-minimum',limit:minimum};
  if(targetStripper>maximum+1e-9)return {rows:[],reason:'above-maximum',limit:maximum};
  for(let i=0;i<100;i++){
    const mid=(low+high)/2;
    let total=0;
    for(let g=1;g<=guideCount;g++)total+=firstGuide*Math.pow(1+mid,g-1);
    if(total<targetStripper)low=mid;else high=mid;
  }
  const gf=(low+high)/2,rows=[];
  let cum=0;
  for(let g=1;g<=guideCount;g++){
    const spacing=firstGuide*Math.pow(1+gf,g-1);
    cum+=spacing;
    rows.push({g,spacing,cum});
  }
  return {rows,actual:cum,diff:cum-targetStripper,growthFactor:1+gf};
};
