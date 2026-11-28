// Grip Wrap cut template: square, flush finished ends (against a winding check or butt cap).
// The reference geometry is derived here independently: the cut drawn on the template is mapped back onto the grip
// surface (unrolled), with the tape laid in butted turns, and must land on a line square to the rod axis.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGripCutTemplate } = require('./helpers/grip-cut-template-harness.cjs');

const G = loadGripCutTemplate();
const deg = (r) => (r * 180) / Math.PI;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

// Independent model. Unroll the grip: X runs round it (0..C), Y along the axis away from the start end. Tape of width w is
// wound edge to edge. One turn goes C round and p along, so the tape's direction is (C, p)/L with L = sqrt(C^2 + p^2), and
// neighbouring turns touch when the distance between them measured square to the tape equals w: p*C/L = w, i.e.
// sin(beta) = w/C where beta is the tape's angle to the grip end.
function wrapModel(C, w) {
  const p = (w * C) / Math.sqrt(C * C - w * w);           // axial advance per turn for butted edges
  const L = Math.hypot(C, p);
  const u = [C / L, p / L];                               // along the tape (wrap direction)
  const nrm = [-p / L, C / L];                            // across the tape, from the start-side edge to the finish-side edge
  return { p, L, u, nrm, toGrip: (s, t) => [s * u[0] + t * nrm[0], s * u[1] + t * nrm[1]] };
}
// Template coordinates -> tape coordinates: s along (x), t up from the start-side (bottom) edge.
function cutOnGrip(svg, C, w) {
  const cut = svg.match(/data-cut="([^"]+)"/)[1].split(',').map(Number);
  const [top, bottom] = svg.match(/data-edges="([^"]+)"/)[1].split(',').map(Number);
  near(bottom - top, w, 1e-3, 'printed tape width');
  const M = wrapModel(C, w);
  const B = M.toGrip(cut[0], bottom - cut[1]);
  const A = M.toGrip(cut[2], bottom - cut[3]);
  return { A, B, M, cut, top, bottom };
}

const CASES = [
  { name: 'straight 25 mm / 25 mm tape', start: 25, width: 25 },
  { name: 'straight 28 mm / 25 mm tape', start: 28, width: 25 },
  { name: 'straight 22 mm / 20 mm tape', start: 22, width: 20 },
  { name: 'tapered 30 -> 24 mm / 25 mm tape', start: 30, end: 24, width: 25, length: 280 },
  { name: 'narrow tape 25 mm / 6 mm', start: 25, width: 6 },
  { name: 'cord 30 mm / 3 mm', start: 30, width: 3 },
  { name: 'wide tape 12 mm / 35 mm', start: 12, width: 35 },
  { name: 'thin grip 8 mm / 2 mm cord', start: 8, width: 2 },
];

test('reference: 25 mm grip with 25 mm tape needs a taper of about 74 mm', () => {
  const C = Math.PI * 25;
  const g = G.gripSquareCutGeometry(C, 25);
  near(g.taperMm, Math.sqrt(C * C - 625), 1e-9, 'taper');
  near(g.taperMm, 74.454, 0.001, 'taper value');
  near(g.offSquareDeg, 90 - deg(Math.asin(25 / C)), 1e-9, 'off square');
  near(g.offSquareDeg, 71.44, 0.01, 'off square value');
  near(g.cutEdgeMm, C, 1e-9, 'cut edge goes once round');
  assert.equal(G.gripCutAngleLabel(G.gripCutAngleDegrees(C, 25)), '71.4 deg off square');
});

for (const c of CASES) {
  test(`cut lands square to the rod axis at both ends: ${c.name}`, () => {
    const page = G.printPage({ startDiameterMm: c.start, endDiameterMm: c.end ?? c.start, widthMm: c.width, lengthMm: c.length ?? 250 });
    for (const [end, D] of [['start', c.start], ['finish', c.end ?? c.start]]) {
      const C = Math.PI * D;
      const svg = page.html.match(new RegExp(`<svg[^>]*data-end="${end}"[\\s\\S]*?</svg>`))[0];
      const { A, B, M, cut, bottom } = cutOnGrip(svg, C, c.width);
      // 1. the cut edge sits on one line square to the axis (equal Y), and runs exactly once round (X span = C)
      near(A[1], B[1], 1e-2, `${end}: cut square to the axis`);
      near(Math.abs(A[0] - B[0]), C, 1e-2, `${end}: cut goes once round`);
      // 2. the tape kept is on the grip side of that line, the waste beyond it
      const keepS = end === 'start' ? cut[2] + 5 : cut[0] - 5;
      const keepY = M.toGrip(keepS, c.width / 2)[1];
      assert.ok(end === 'start' ? keepY > A[1] : keepY < A[1], `${end}: kept tape lies on the grip`);
      // 3. the drawn taper equals sqrt(C^2 - w^2), at 1:1 (svg mm size equals its viewBox size)
      near(cut[2] - cut[0], Math.sqrt(C * C - c.width ** 2), 1e-2, `${end}: taper`);
      const [, wMm, hMm, vbW, vbH] = svg.match(/width="([\d.]+)mm" height="([\d.]+)mm" viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
      assert.equal(wMm, vbW); assert.equal(hMm, vbH);
      // 4. butted turns: one turn along the tape (L) moves the start-side edge onto the previous finish-side edge line
      const Q = M.toGrip(cut[2] + M.L, 0); Q[0] -= C;      // start-side edge one turn on, brought back round by C
      const R = M.toGrip(0, c.width);                     // any point on this turn's finish-side edge
      near((Q[0] - R[0]) * M.nrm[0] + (Q[1] - R[1]) * M.nrm[1], 0, 1e-9, `${end}: turns butt edge to edge`);
      assert.ok(bottom > 0);
    }
  });
}

test('tapered grips use each end\'s own circumference', () => {
  const page = G.printPage({ startDiameterMm: 30, endDiameterMm: 24, widthMm: 25, lengthMm: 280 });
  near(page.startGeometry.taperMm, Math.sqrt((Math.PI * 30) ** 2 - 625), 1e-9, 'start');
  near(page.finishGeometry.taperMm, Math.sqrt((Math.PI * 24) ** 2 - 625), 1e-9, 'finish');
  assert.match(page.html, /Start Cut Angle<\/span><strong>74\.6 deg off square/);
  assert.match(page.html, /Finish Cut Angle<\/span><strong>70\.6 deg off square/);
});

test('tape as wide as the grip circumference has no square cut, and no template', () => {
  const C = Math.PI * 8;
  for (const w of [C, C + 1, 40]) {
    const g = G.gripSquareCutGeometry(C, w);
    assert.equal(g.feasible, false);
    assert.equal(G.gripCutAngleLabel(G.gripCutAngleDegrees(C, w)), 'Tape too wide for this grip');
    assert.equal(G.buildGripCutEndGuideSvg({ end: 'start', geometry: g }).svg, '');
  }
  assert.equal(G.gripSquareCutGeometry(0, 5).feasible, false);
  assert.equal(G.gripSquareCutGeometry(C, 0).feasible, false);
});

test('a template wider than A4 turns on its side; one longer still is given as measurements, never scaled', () => {
  const horizontal = G.buildGripCutEndGuideSvg({ end: 'start', geometry: G.gripSquareCutGeometry(Math.PI * 30, 25) });
  assert.equal(horizontal.orientation, 'horizontal');
  assert.ok(horizontal.widthMm <= 180);
  const vertical = G.buildGripCutEndGuideSvg({ end: 'start', geometry: G.gripSquareCutGeometry(Math.PI * 45, 25) });
  assert.equal(vertical.orientation, 'vertical');
  assert.ok(vertical.widthMm <= 180 && vertical.heightMm <= 225);
  assert.match(vertical.svg, /rotate\(90\)/);
  const measured = G.printPage({ startDiameterMm: 70, widthMm: 25 });
  assert.match(measured.html, /Too long to print at 1:1 on A4\. Mark it by measuring/);
  assert.doesNotMatch(measured.html, /data-end="start"/);
  for (const page of [G.printPage({ startDiameterMm: 25, widthMm: 25 }), G.printPage({ startDiameterMm: 45, widthMm: 25 })]) {
    assert.doesNotMatch(page.html, /scale\(|zoom|fit-content/);
    for (const m of page.html.matchAll(/<svg[^>]*width="([\d.]+)mm" height="([\d.]+)mm" viewBox="0 0 ([\d.]+) ([\d.]+)"/g)) {
      assert.equal(+m[1], +m[3]); assert.equal(+m[2], +m[4]);
    }
  }
});

test('print page: A4, actual size, a 50 mm check line on each template page, deliberate page break, no overlap source', () => {
  const page = G.printPage({ startDiameterMm: 30, endDiameterMm: 24, widthMm: 25, lengthMm: 280 });
  assert.match(page.html, /@page \{ size: A4 portrait; margin: 14mm; \}/);
  assert.match(page.html, /PRINT AT 100% \/ ACTUAL SIZE/);
  assert.equal((page.html.match(/class="calibration-line" style="width:50\.00mm"/g) || []).length, 3);
  assert.match(page.html, /\.block\{ display:block; margin:0 0 5mm; break-inside:avoid; page-break-inside:avoid; \}/);
  assert.match(page.html, /\.template--first\{ break-before:page; page-break-before:always; \}/);
  assert.doesNotMatch(page.html, /display:grid/);
  // instructions come before the templates, so nothing can print over a template
  assert.ok(page.html.indexOf('How to use') < page.html.indexOf('data-end="start"'));
  assert.ok(page.html.indexOf('data-end="start"') < page.html.indexOf('data-end="finish"'));
});

test('straight grips also get a finish template, and the orientation is spelled out', () => {
  const page = G.printPage({ startDiameterMm: 25, widthMm: 25 });
  assert.match(page.html, /data-end="start"/);
  assert.match(page.html, /data-end="finish"/);
  for (const label of ['START-SIDE EDGE', 'FINISH-SIDE EDGE', 'WRAP DIRECTION', 'KEEP', 'WASTE (hatched)', '>A<', '>B<']) {
    assert.ok(page.html.includes(label), label);
  }
  assert.match(page.html, /Either face may be up: use whichever puts that edge on the line\./);
  assert.match(page.html, /B to A along the tape: 74\.5 mm/);
  assert.match(page.html, /have not been bench tested/);
  assert.match(page.preview, /data-end="start"/);
  assert.match(page.preview, /data-end="finish"/);
});

test('fractional inches mark the taper to 1/32 in', () => {
  const page = G.printPage({ startDiameterMm: 25, widthMm: 25, unit: 'imperial', imperialDisplay: 'fractional' });
  // 74.454 mm = 2.931 in -> 2 15/16 (nearest 1/32 is 2 30/32 = 2 15/16)
  assert.match(page.html, /B to A along the tape: 2 15\/16 in/);
});
