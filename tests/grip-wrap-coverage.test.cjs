const test = require('node:test');
const assert = require('node:assert/strict');
const { loadGripCutTemplate } = require('./helpers/grip-cut-template-harness.cjs');

const { gripWrapCoverage } = loadGripCutTemplate();
const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected} by more than ${tolerance}`);

test('straight grips use the pitch that brings adjacent strips into contact', () => {
  for (const [diameter, width, length] of [[28, 25, 280], [25, 6, 150], [12, 35, 280], [30, 3, 200]]) {
    const circumference = Math.PI * diameter;
    const angle = Math.asin(width / circumference);
    const pitch = circumference * Math.tan(angle);
    const result = gripWrapCoverage(diameter, diameter, length, width);
    near(result.revolutions, length / pitch);
    near(result.lengthMm, result.revolutions * Math.hypot(circumference, pitch));
    near(pitch * Math.cos(angle), width);
  }
});

test('the standard 28 mm grip reproduces the independently calculated reference', () => {
  const result = gripWrapCoverage(28, 28, 280, 25);
  near(result.revolutions, 10.738151, 0.000001);
  near(result.lengthMm, 985.203456, 0.000001);
});

test('a taper uses the developed annular sector area and local turn estimate in either direction', () => {
  const length = 250;
  const width = 20;
  const outer = 30 * Math.PI;
  const inner = 24 * Math.PI;
  const slant = Math.hypot(length, 3);
  const angle = (outer - inner) / slant;
  const annularArea = angle * ((outer / angle) ** 2 - (inner / angle) ** 2) / 2;
  // Analytical integral of the local turn density, independent of the engine's midpoint rule.
  const primitive = (c) => Math.sqrt(c ** 2 - width ** 2) - width * Math.acos(width / c);
  const expectedTurns = slant * (primitive(outer) - primitive(inner)) / ((outer - inner) * width);
  for (const [start, end] of [[30, 24], [24, 30]]) {
    const result = gripWrapCoverage(start, end, length, width);
    near(result.lengthMm, annularArea / width);
    near(result.revolutions, expectedTurns, 0.00001);
  }
});

test('zero coverage and tape too wide at either end do not produce misleading estimates', () => {
  const empty = gripWrapCoverage(30, 24, 0, 20);
  assert.equal(empty.lengthMm, 0);
  assert.equal(empty.revolutions, 0);
  assert.equal(gripWrapCoverage(30, 10, 250, 35), null);
  assert.equal(gripWrapCoverage(10, 30, 250, 35), null);
  assert.equal(gripWrapCoverage(10, 10, 250, 10 * Math.PI), null);
  assert.equal(gripWrapCoverage(28, 28, 250, 0), null);
});
