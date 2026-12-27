// Evidence checks for VERIFIED Knowledge Base articles (the shipped js/knowledge-base.js). Calculations stated in an
// article are recomputed here; statements about Studio are checked against Studio's own code. A failing check means the
// article no longer meets the K-Labs evidence rules and must not be published.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const kb = require('../js/knowledge-base.js');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const textOf = (a) => [a.title, a.summary, ...a.sections.flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => b.items || [b.text])])].join('\n');
const decimals = (n) => (String(n).split('.')[1] || '').length;

test('shipped articles are verified only, and link only to verified articles', () => {
  const ids = new Set(kb.ARTICLES.map((a) => a.id));
  for (const a of kb.ARTICLES) {
    assert.equal(a.status, 'verified', a.id);
    for (const r of a.related) assert.ok(ids.has(r), `${a.id} links to unpublished ${r}`);
  }
});

test('every "x × π = y" and "x ÷ π = y" in a verified article is correct to the decimals it states', () => {
  let checked = 0;
  for (const a of kb.ARTICLES) {
    for (const [, x, op, y] of textOf(a).matchAll(/(\d+(?:\.\d+)?) ([×÷]) π = (\d+(?:\.\d+)?)/g)) {
      const value = op === '×' ? Number(x) * Math.PI : Number(x) / Math.PI;
      assert.equal(value.toFixed(decimals(y)), y, `${a.id}: ${x} ${op} π = ${y}`);
      checked++;
    }
  }
  assert.ok(checked >= 3, 'worked examples found');
});

test('diameter and circumference: formulas, rounding figures and the Studio tool statement', () => {
  const a = kb.ARTICLES.find((x) => x.id === 'how-do-i-convert-circumference-to-diameter');
  assert.ok(a, 'the first verified article is published');
  const text = textOf(a);
  // Formulas and π to the figures stated.
  assert.match(text, /Circumference = π × diameter/);
  assert.match(text, /Diameter = circumference ÷ π/);
  assert.equal(Math.PI.toFixed(5), '3.14159');
  assert.equal(Math.PI.toFixed(4), '3.1416');
  // "Using 3.14 puts every result about 0.05% out, which is 0.02 mm on the circumference of a 12 mm blank."
  assert.match(text, /about 0\.05% out, which is 0\.02 mm on the circumference of a 12 mm blank/);
  assert.equal(((1 - 3.14 / Math.PI) * 100).toFixed(2), '0.05');
  assert.equal((12 * (Math.PI - 3.14)).toFixed(2), '0.02');
  // Non-round sections: circumference ÷ π is the diameter of the circle with the same perimeter (exact by definition).
  const perimeter = 100;
  assert.equal(Math.PI * (perimeter / Math.PI), perimeter);
  // "Workshop → Diameter & Circumference converts either way ... in the measurement units chosen in Settings."
  assert.match(text, /Workshop → Diameter & Circumference converts either way/);
  const html = read('index.html');
  const ui = read('js/ui.js');
  assert.match(html, /data-workshop-tool-open="diameter">\s*<span class="workshop-tool-launch__title">Diameter &amp; Circumference<\/span>/);
  assert.match(ui, /const circumferenceMm=validDiameter\?state\.diameterMm\*Math\.PI:null;/);
  assert.match(ui, /state\.diameterMm=Number\.isFinite\(value\)\?\(source==='circumference'\?value\/Math\.PI:value\):null;/);
  assert.match(ui, /state\.unit=activeMeasurementUnits\(\);/);
  assert.match(ui, /function activeMeasurementUnits\(\)\{\n\s*return normalizeMeasurementUnits\(studioSettings&&studioSettings\.measurementUnits\);/);
  assert.match(html, /<span class="settings-disclosure__title">Measurement Units<\/span>/);
});

test('the merged duplicate question and its search phrases find the one article', () => {
  for (const q of ['convert circumference to diameter', 'calculate circumference from diameter', 'diameter circumference', 'circumference']) {
    assert.equal(kb.search(q)[0]?.article.id, 'how-do-i-convert-circumference-to-diameter', q);
  }
});

// ---------- Batch 01 (27 Nov 2026) ----------
const article = (id) => { const a = kb.ARTICLES.find((x) => x.id === id); assert.ok(a, `${id} is published`); return textOf(a); };
const has = (text, s) => assert.ok(text.includes(s), `article states: ${s}`);
const fixed = (n, d) => n.toFixed(d);

test('millimetres and inches: exact 25.4 conversion, worked examples, rounding and the Studio statements', () => {
  const t = article('how-should-i-record-measurements-in-millimetres-and-inches');
  for (const s of ['Millimetres = inches × 25.4', 'Inches = millimetres ÷ 25.4', '84 × 25.4 = 2133.6 mm', '300 ÷ 25.4 = 11.811 in',
    '1/8 in = 0.125 in = 3.175 mm', '5/16 in = 0.3125 in = 7.9375 mm', 'converts back to 299.72 mm, 0.28 mm short', '1833.6 mm from the butt']) has(t, s);
  assert.equal(7 * 12, 84);
  assert.equal(fixed(84 * 25.4, 1), '2133.6');
  assert.equal(fixed(300 / 25.4, 3), '11.811');
  assert.equal(1 / 8, 0.125); assert.equal(fixed(0.125 * 25.4, 3), '3.175');
  assert.equal(5 / 16, 0.3125); assert.equal(fixed(0.3125 * 25.4, 4), '7.9375');
  assert.equal(fixed(11.8 * 25.4, 2), '299.72'); assert.equal(fixed(300 - 11.8 * 25.4, 2), '0.28');
  assert.equal(fixed(2133.6 - 300, 1), '1833.6');
  const html = read('index.html');
  has(t, 'Settings → Measurement Units offers Metric (mm), Decimal Inches and Fractional Inches');
  for (const [v, label] of [['metric', 'METRIC \\(MM\\)'], ['decimal-inch', 'DECIMAL INCHES'], ['fractional-inch', 'FRACTIONAL INCHES']]) {
    assert.match(html, new RegExp(`data-settings-measurement-display="${v}"[^>]*>${label}<`));
  }
  has(t, 'Guide Setup lists guide positions from the tip');
  assert.match(html, /data-workshop-tool-open="guide-spacing">\s*<span class="workshop-tool-launch__title">Guide Setup<\/span>/);
  assert.match(html, /<small>Position from tip \(<span data-guide-position-unit>/);
  has(t, 'reel seat position is recorded from the butt');
  assert.match(html, /Reel Seat Position &mdash; From Butt/);
});

test('guide positions and spacing: differences, offsets and tip/butt conversion', () => {
  const t = article('how-should-i-measure-guide-positions');
  for (const s of ['Tip to guide 1: 110 mm', '235 − 110 = 125 mm', '380 − 235 = 145 mm', 'a guide 380 mm from the tip is 1720 mm from the butt']) has(t, s);
  assert.equal(235 - 110, 125); assert.equal(380 - 235, 145); assert.equal(2100 - 380, 1720);
  // One guide measured to its foot (offset e): the spacing before it gains e and the one after loses e.
  const pos = [110, 235, 380]; const e = 7; const off = [110, 235 + e, 380];
  assert.deepEqual([off[1] - off[0] - (pos[1] - pos[0]), off[2] - off[1] - (pos[2] - pos[1])], [e, -e]);
  // Spacing is the same measured from either end.
  const L = 2100; const butt = pos.map((p) => L - p);
  assert.deepEqual([butt[0] - butt[1], butt[1] - butt[2]], [pos[1] - pos[0], pos[2] - pos[1]]);
  has(t, 'Workshop → Guide Setup lists each guide\'s position measured from the tip, in the measurement units chosen in Settings.');
  assert.match(read('index.html'), /Position from tip \(<span data-guide-position-unit>mm<\/span>\)/);
  assert.match(read('js/ui.js'), /const units=measurementUnitSuffix\(\);[\s\S]{0,400}querySelectorAll\('\[data-guide-position-unit\]'\)\.forEach\(\(el\)=>\{el\.textContent=units;\}\);/);
});

test('printed template scale: width is one circumference; scale arithmetic; Thread Design Studio template text', () => {
  const t = article('how-do-i-verify-a-printed-wrap-template-is-to-scale');
  has(t, 'A template stating 37.7 mm that measures 35.8 mm is approximately 95% of actual size');
  assert.equal(fixed(35.8 / 37.7 * 100, 0), '95');
  has(t, 'compare the distance between two consecutive marks in the same column');
  assert.match(read('thread-studio/src/crosswrap.js'), /crossings every .*L\.S.*Line A on the left, line C on the right/);
  const app = read('thread-studio/src/app.js'); const engine = read('thread-studio/src/engine.js');
  assert.match(engine, /const C = Math\.PI \* d\.diameterMm/);
  assert.match(app, /W = L\.C,/); // the outlined pattern is W wide
  assert.match(app, /<rect x="0" y="0" width="\$\{W\.toFixed\(2\)\}"/);
  assert.match(app, /Thread Design Studio · wrapping template<\/h3><p[^>]*>Rod diameter \$\{f1\(d\.diameterMm\)\} mm · circumference \$\{L\.C\.toFixed\(1\)\} mm · \$\{L\.N\} marks, \$\{L\.markSpacingMm\.toFixed\(2\)\} mm apart · print at 100% \(no scaling\)/);
  assert.match(app, /width="\$\{W\.toFixed\(2\)\}mm"/); // drawn in real millimetres
});

test('calculated vs measured: input error, unit mix-up', () => {
  const t = article('why-do-calculations-differ-from-measurements-on-the-rod');
  has(t, 'a circumference of 37.70 mm instead of 38.01 mm: 0.31 mm short');
  assert.equal(fixed(12 * Math.PI, 2), '37.70'); assert.equal(fixed(12.1 * Math.PI, 2), '38.01'); assert.equal(fixed(0.1 * Math.PI, 2), '0.31');
  has(t, '12 in is 304.8 mm, not 12 mm');
  assert.equal(fixed(12 * 25.4, 1), '304.8');
  has(t, 'guides 380 mm and 500 mm from the tip are 1720 mm and 1600 mm from the butt');
  assert.deepEqual([380, 500].map((fromTip) => 2100 - fromTip), [1720, 1600]);
});

test('margin and markup: formulas, worked example, conversions, target price, tax', () => {
  const t = article('how-should-i-compare-component-cost-and-selling-price');
  const markup = (cost, price) => (price - cost) / cost * 100;
  const margin = (cost, price) => (price - cost) / price * 100;
  has(t, 'That is a 50% markup but a 33.3% margin');
  assert.equal(markup(40, 60), 50); assert.equal(fixed(margin(40, 60), 1), '33.3');
  has(t, 'Margin = markup ÷ (100 + markup) × 100'); has(t, 'Markup = margin ÷ (100 − margin) × 100');
  for (const [c, p] of [[40, 60], [10, 13], [25, 80]]) {
    assert.ok(Math.abs(margin(c, p) - markup(c, p) / (100 + markup(c, p)) * 100) < 1e-9);
    assert.ok(Math.abs(markup(c, p) - margin(c, p) / (100 - margin(c, p)) * 100) < 1e-9);
  }
  has(t, 'A 50% markup is a 33.3% margin, and a 50% margin needs a 100% markup');
  assert.equal(fixed(50 / 150 * 100, 1), '33.3'); assert.equal(50 / (100 - 50) * 100, 100);
  has(t, '$40 ÷ 0.6 = $66.67');
  assert.equal(fixed(40 / (1 - 40 / 100), 2), '66.67'); assert.equal(fixed(margin(40, 40 / 0.6), 6), '40.000000');
  has(t, 'a $69.00 tax-inclusive price is $60.00 before tax');
  assert.equal(fixed(69 / 1.15, 2), '60.00');
});

test('batch 01: merged questions find their one article', () => {
  for (const [q, id] of [['convert inches to millimetres', 'how-should-i-record-measurements-in-millimetres-and-inches'],
    ['prevent inconsistent measurements', 'how-should-i-record-measurements-in-millimetres-and-inches'],
    ['effective guide spacing', 'how-should-i-measure-guide-positions'], ['measure guide positions', 'how-should-i-measure-guide-positions'],
    ['template scale', 'how-do-i-verify-a-printed-wrap-template-is-to-scale'], ['markup vs margin', 'how-should-i-compare-component-cost-and-selling-price'],
    ['calculation does not match measurement', 'why-do-calculations-differ-from-measurements-on-the-rod']]) {
    assert.equal(kb.search(q)[0]?.article.id, id, q);
  }
});

// ---------- Remediation batch 15 (27 Dec 2026) ----------
test('batch 15 figures: fractional rounding, oval section, offset vs scale, grip calculator output', () => {
  const u = article('how-should-i-record-measurements-in-millimetres-and-inches');
  for (const s of ['To the nearest 1/16 in that is 11 13/16 in, which is 300.04 mm', 'To the nearest 1/8 in it is 11 3/4 in, which is 298.45 mm, 1.55 mm short']) has(u, s);
  const inches = 300 / 25.4;
  assert.equal(Math.round(inches * 16), 189); assert.equal(189 / 16, 11 + 13 / 16); assert.equal(fixed(189 / 16 * 25.4, 2), '300.04');
  assert.equal(Math.round(inches * 8), 94); assert.equal(94 / 8, 11.75); assert.equal(fixed(11.75 * 25.4, 2), '298.45'); assert.equal(fixed(300 - 11.75 * 25.4, 2), '1.55');
  const c = article('how-do-i-convert-circumference-to-diameter');
  has(c, 'is about 38.02 mm around');
  const [a, b] = [6.2, 5.9]; const h = ((a - b) / (a + b)) ** 2; // Ramanujan's ellipse perimeter approximation
  assert.equal(fixed(Math.PI * (a + b) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))), 2), '38.02');
  assert.ok(12.2 > 38.02 / Math.PI && 12.2 < 12.4, 'the bore passes the circumference test but not the widest direction');
  const tables = (id) => JSON.stringify(kb.ARTICLES.find((x) => x.id === id).sections); // includes table cells
  const o = tables('why-do-calculations-differ-from-measurements-on-the-rod');
  for (const [planned, offset, scaled] of [[100, 105, 98], [500, 505, 490], [1000, 1005, 980]]) {
    has(o, `reads ${offset} mm`); has(o, `reads ${scaled} mm`);
    assert.equal(planned + 5, offset); assert.equal(Math.round(planned * 0.98), scaled);
  }
  const g = tables('how-do-i-use-a-grip-wrap-calculator');
  for (const s of ['11.90', '942.478 mm', '989.6 mm', '78.5 × 120 ÷ 10']) has(g, s);
  const src = read('js/ui.js'); const start = src.indexOf('function gripWrapCoverage'); const end = src.indexOf('// Square, flush finished end');
  const gripWrapCoverage = new Function('numberOrZero', `${src.slice(start, end)}; return gripWrapCoverage;`)((v) => Number(v) || 0);
  const out = gripWrapCoverage(25, 25, 120, 10);
  assert.equal(out.revolutions.toFixed(2), '11.90'); assert.equal(out.lengthMm.toFixed(3), '942.478'); assert.equal((out.lengthMm * 1.05).toFixed(1), '989.6');
  assert.match(src, /allowancePercent:5,/);
});

// Codex final audit (27 Dec 2026): the worked figures it found wrong or inconsistent are recomputed here.
test('Codex final-audit figures: tip repair spans, leverage, balance, surf stripper geometry, margins, pricing, repair time', () => {
  const art = (id) => textOf(kb.ARTICLES.find((a) => a.id === id)) + '\n' + kb.ARTICLES.find((a) => a.id === id).sections.flatMap((s) => s.blocks.flatMap((b) => (b.rows || []).map((r) => r.join(' / ')))).join('\n');
  const has = (id, s) => assert.ok(art(id).includes(s), `${id}: ${s}`);
  // [7] 20 mm lost with guide 1 intact: 100 → 80; break takes guide 1, cut 150 mm: 220 − 150 = 70 to guide 2.
  assert.equal(100 - 20, 80); assert.equal(220 - 150, 70);
  has('recording-a-rod-tip-repair', 'Tip to guide 1: 80'); has('recording-a-rod-tip-repair', 'Tip to guide 2: 70');
  // [55] 2 g at 1,800 mm = 3,600 g·mm; ÷ 450 mm = 8 g.
  assert.equal(2 * 1800, 3600); assert.equal(3600 / 450, 8);
  has('why-does-my-rod-feel-tip-heavy', '2 × 1,800 = 3,600 g·mm'); has('why-does-my-rod-feel-tip-heavy', '3,600 ÷ 450 = 8 g');
  // [57] 400 g × 50 mm = 20,000 g·mm; divisor is the distance behind the new balance point: 20,000 ÷ 450 = 44.4 g.
  assert.equal((400 * 50 / 450).toFixed(1), '44.4');
  has('how-do-i-check-rod-balance-before-bonding-grips', '20,000 ÷ 450 ≈ 44.4 g');
  // [113] x = (H − h) / tan θ with H = 60 mm, θ = 4°: a taller frame sits closer to the reel.
  const x = (h) => Math.round((60 - h) / Math.tan(4 * Math.PI / 180));
  assert.equal(x(20), 572); assert.equal(x(30), 429); assert.ok(x(30) < x(20));
  has('how-should-i-select-a-surf-rod-stripper-guide', 'About 572 mm'); has('how-should-i-select-a-surf-rod-stripper-guide', 'About 429 mm, closer to the reel');
  // [119] $40 → $60: 50% markup, 33.3% margin; 40% margin on $40 = $66.67; $69.00 incl. 15% GST = $60.00.
  assert.equal((20 / 60 * 100).toFixed(1), '33.3'); assert.equal((40 / 0.6).toFixed(2), '66.67'); assert.equal((69 / 1.15).toFixed(2), '60.00');
  has('how-should-i-compare-component-cost-and-selling-price', 'margin is exactly 100%; markup cannot be calculated');
  // [120] $650 − $328 = $322 over 9 h = $35.78; 49.5% margin, 98.2% markup; GST, delivery, deposit carried through.
  assert.equal((322 / 9).toFixed(2), '35.78'); assert.equal((322 / 650 * 100).toFixed(1), '49.5'); assert.equal((322 / 328 * 100).toFixed(1), '98.2');
  assert.equal((650 * 1.15).toFixed(2), '747.50'); assert.equal((24 * 1.15).toFixed(2), '27.60');
  const total = 747.5 + 27.6; assert.equal(total.toFixed(2), '775.10');
  assert.equal((total * 0.3).toFixed(2), '232.53'); assert.equal((total - 232.53).toFixed(2), '542.57');
  assert.equal((449 / 0.55).toFixed(2), '816.36'); assert.equal((151 / 11).toFixed(2), '13.73'); assert.equal((262 / 9).toFixed(2), '29.11');
  for (const s of ['$35.78', '49.5% margin and a 98.2% markup', '$775.10', '$232.53', '$542.57', '$816.36', '$29.11']) has('how-to-price-a-custom-fishing-rod', s);
  // [72] stage minimums 10+15+15+10+15 = 65, maximums 15+30+30+10+15 = 100; the brief matches the table.
  assert.equal(10 + 15 + 15 + 10 + 15, 65); assert.equal(15 + 30 + 30 + 10 + 15, 100);
  has('how-do-i-estimate-time-for-a-rod-repair', '65–100 minutes of work'); has('how-do-i-estimate-time-for-a-rod-repair', 'Total / 65–100 min');
});
