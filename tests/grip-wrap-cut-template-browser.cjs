// Grip Wrap cut template printed to PDF in Chromium at A4, 100%.
// Usage: PLAYWRIGHT_MODULE=... PLAYWRIGHT_BROWSERS_PATH=... node tests/grip-wrap-cut-template-browser.cjs [pdf output folder]
// Checks, per grip: the page count Chromium produces equals the pages implied by the unbreakable blocks (so no block, and
// no template, is split across pages); every block fits a page; templates print at 1:1; the 50 mm check lines measure
// 50 mm; inside each template no two labels overlap and every label stays on the drawing; the cut line is complete.
const fs = require('node:fs');
const path = require('node:path');
const { loadGripCutTemplate } = require('./helpers/grip-cut-template-harness.cjs');

const playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const outDir = process.argv[2] || '';
const G = loadGripCutTemplate();
const PAGE_W_MM = 182, PAGE_H_MM = 269;   // A4 portrait inside 14 mm margins
const PX_PER_MM = 96 / 25.4;

const CASES = [
  { id: 'straight-25-w25', startDiameterMm: 25, widthMm: 25, pages: 2 },
  { id: 'straight-28-w25', startDiameterMm: 28, widthMm: 25, pages: 2 },
  { id: 'straight-22-w20', startDiameterMm: 22, widthMm: 20, pages: 2 },
  { id: 'tapered-30-24-w25', startDiameterMm: 30, endDiameterMm: 24, widthMm: 25, lengthMm: 280, pages: 2 },
  { id: 'narrow-25-w6', startDiameterMm: 25, widthMm: 6, pages: 2 },
  { id: 'cord-30-w3', startDiameterMm: 30, widthMm: 3, pages: 2 },
  { id: 'wide-40-w60', startDiameterMm: 40, widthMm: 60 },
  { id: 'large-45-w25-sideways', startDiameterMm: 45, widthMm: 25 },
  { id: 'imperial-fraction-25-w25', startDiameterMm: 25, widthMm: 25, unit: 'imperial', imperialDisplay: 'fractional', pages: 2 },
];

let passed = 0, failed = 0;
const ck = (tag, name, ok, detail) => {
  if (ok) { passed += 1; console.log(`PASS [${tag}] ${name}`); }
  else { failed += 1; console.log(`FAIL [${tag}] ${name}`); if (detail !== undefined) console.log('     ', JSON.stringify(detail).slice(0, 600)); }
};

(async () => {
  const browser = await playwright.chromium.launch();
  try {
    for (const c of CASES) {
      const { html } = G.printPage(c);
      const page = await browser.newPage({ viewport: { width: Math.round(PAGE_W_MM * PX_PER_MM), height: 1100 } });
      await page.setContent(html);
      await page.emulateMedia({ media: 'print' });
      const m = await page.evaluate(({ PX_PER_MM }) => {
        const mm = (px) => px / PX_PER_MM;
        const blocks = [...document.querySelectorAll('.sheet > .block')].map((b) => {
          const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
          return { label: b.getAttribute('aria-label') || b.className, height: mm(r.height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom)), breakBefore: cs.breakBefore === 'page' };
        });
        const svgs = [...document.querySelectorAll('svg.cut-guide-svg')].map((s) => {
          const box = s.getBoundingClientRect(), vb = s.viewBox.baseVal;
          const texts = [...s.querySelectorAll('text')].map((t) => { const r = t.getBoundingClientRect(); return { t: t.textContent, l: r.left, r: r.right, top: r.top, b: r.bottom }; });
          const overlaps = [];
          for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
            const a = texts[i], b = texts[j];
            if (a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.top < b.b - 0.5 && b.top < a.b - 0.5) overlaps.push([a.t, b.t]);
          }
          const outside = texts.filter((t) => t.l < box.left - 0.5 || t.r > box.right + 0.5 || t.top < box.top - 0.5 || t.b > box.bottom + 0.5).map((t) => t.t);
          const cut = s.querySelector('.gw-cut').getBoundingClientRect();
          return { end: s.dataset.end, orientation: s.dataset.orientation, scale: mm(box.width) / vb.width, widthMm: mm(box.width), heightMm: mm(box.height),
            overlaps, outside, cutInside: cut.left >= box.left - 0.5 && cut.right <= box.right + 0.5 && cut.top >= box.top - 0.5 && cut.bottom <= box.bottom + 0.5,
            minFontMm: Math.min(...[...s.querySelectorAll('text')].map((t) => +t.getAttribute('font-size'))) };
        });
        const lines = [...document.querySelectorAll('.calibration-line')].map((l) => mm(l.getBoundingClientRect().width));
        return { blocks, svgs, lines };
      }, { PX_PER_MM });
      // pages implied by unbreakable blocks laid one after another (with a forced break before the first template)
      let pages = 1, used = 0;
      for (const b of m.blocks) {
        if ((b.breakBefore && used > 0) || used + b.height > PAGE_H_MM + 0.01) { pages += 1; used = 0; }
        used += b.height;
      }
      const pdf = await page.pdf({ preferCSSPageSize: true });
      if (outDir) fs.writeFileSync(path.join(outDir, `${c.id}.pdf`), pdf);
      const text = pdf.toString('latin1');
      const pdfPages = (text.match(/\/Type\s*\/Page[^s]/g) || []).length;
      const box = text.match(/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/);
      const a4 = box && Math.abs((+box[1] * 25.4) / 72 - 210) < 0.5 && Math.abs((+box[2] * 25.4) / 72 - 297) < 0.5;
      ck(c.id, 'A4 portrait', a4, box && box.slice(1));
      ck(c.id, `every block fits on one page (tallest ${Math.max(...m.blocks.map((b) => b.height)).toFixed(1)} mm of ${PAGE_H_MM})`, m.blocks.every((b) => b.height <= PAGE_H_MM));
      ck(c.id, `PDF has ${pdfPages} pages, as the unbreakable blocks imply (${pages}): nothing split or overprinted`, pdfPages === pages, { pdfPages, pages });
      if (c.pages) ck(c.id, `${c.pages} pages: summary and instructions, then the templates`, pdfPages === c.pages, pdfPages);
      ck(c.id, 'both start and finish templates are drawn', m.svgs.map((s) => s.end).join() === 'start,finish', m.svgs.map((s) => s.end));
      ck(c.id, 'every 50 mm check line prints at 50 mm', m.lines.length === 3 && m.lines.every((l) => Math.abs(l - 50) < 0.05), m.lines);
      for (const s of m.svgs) {
        ck(c.id, `${s.end}: 1:1 (scale ${s.scale.toFixed(4)}), ${s.orientation}, ${s.widthMm.toFixed(1)} x ${s.heightMm.toFixed(1)} mm within the page`,
          Math.abs(s.scale - 1) < 0.001 && s.widthMm <= PAGE_W_MM && s.heightMm <= PAGE_H_MM, s);
        ck(c.id, `${s.end}: no overlapping labels, all labels on the drawing, the cut line complete`, !s.overlaps.length && !s.outside.length && s.cutInside, s);
        ck(c.id, `${s.end}: smallest label ${s.minFontMm} mm (about ${(s.minFontMm * 72 / 25.4).toFixed(1)} pt)`, s.minFontMm >= 2.4);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`grip wrap cut template browser: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((error) => { console.error(error); process.exit(1); });
