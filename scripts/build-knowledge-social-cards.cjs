// Renders the 1200 × 630 social preview cards in assets/knowledge/social/ from each Knowledge Base diagram, plus the default card.
// Run after adding or changing a diagram: PW=<path to playwright module> node scripts/build-knowledge-social-cards.cjs .
// The page generator refuses to build a page whose first figure has no card.
'use strict';
const {webkit}=require(process.env.PW);const fs=require('fs');const path=require('path');
const R=process.argv[2];const b64=(f)=>fs.readFileSync(path.join(R,f)).toString('base64');
const logo=`data:image/svg+xml;base64,${b64('assets/logo.svg')}`;
const frame=(inner)=>`<body style="margin:0;width:1200px;height:630px;background:#020303;font-family:system-ui,sans-serif;color:#f1f2f3;display:flex;flex-direction:column;box-sizing:border-box;padding:40px 56px">
<div style="display:flex;align-items:center;gap:16px;font-size:26px;letter-spacing:.04em"><img src="${logo}" style="height:44px"><span><b>K-Labs Studio</b> · KNOWLEDGE BASE</span></div>${inner}</body>`;
const cards=[];
for(const f of fs.readdirSync(path.join(R,'assets/knowledge')).filter(f=>f.endsWith('.svg'))){
  cards.push([f.replace('.svg','.png'),frame(`<div style="flex:1;display:flex;align-items:center;justify-content:center;margin-top:24px"><img src="data:image/svg+xml;base64,${b64('assets/knowledge/'+f)}" style="max-width:100%;max-height:500px;border-radius:14px"></div>`)]);
}
cards.push(['knowledge-base.png',frame(`<div style="flex:1;display:flex;flex-direction:column;justify-content:center"><div style="font-size:76px;font-weight:600;line-height:1.08">Rod Building<br>Knowledge Base</div><div style="font-size:30px;color:#a7b0b6;margin-top:28px">Guides, components, wrapping and finishing for custom rod builders</div></div>`)]);
(async()=>{const br=await webkit.launch();const p=await br.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
for(const [name,html] of cards){await p.setContent(html);await p.waitForTimeout(250);await p.screenshot({path:path.join(R,'assets/knowledge/social',name)});console.log(name);}
await br.close();})();
