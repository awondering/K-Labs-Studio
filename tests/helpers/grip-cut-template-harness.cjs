// Loads Grip Wrap's cut geometry and its print-template builder from js/ui.js into a sandbox (DOM stubbed), so tests can
// check the real functions and the exact print page Studio sends to the printer.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', '..', 'js', 'ui.js'), 'utf8');
function extract(name) {
  const start = source.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`Missing function ${name}`);
  const next = source.indexOf('\nfunction ', start + 1);
  return source.slice(start, next < 0 ? source.length : next);
}
function extractConst(name) {
  const match = source.match(new RegExp(`^const ${name}=[^;]*;`, 'm'));
  if (!match) throw new Error(`Missing const ${name}`);
  return match[0];
}

function loadGripCutTemplate() {
  let sheet = null;
  let printed = null;
  const element = () => ({ setAttribute() {}, addEventListener() {}, className: '', set srcdoc(v) { printed = v; }, get srcdoc() { return printed; } });
  const context = vm.createContext({
    $: (id) => (id === 'gripTemplatePreviewSheet' ? sheet : null),
    openInfoDialog() {}, lockModalLayer() {}, unlockModalLayer() {},
    document: { createElement: () => { const e = element(); if (!sheet) sheet = e; return e; }, body: { appendChild() {} }, activeElement: null },
    window: { requestAnimationFrame() {}, setTimeout() {} },
    gripCutTemplateSnapshot: null,
  });
  ['numberOrZero', 'mmToInches', 'trimTrailingZeroes', 'gcd', 'formatDecimal', 'escapeHtml', 'normalizeWorkshopUnit', 'normalizeWorkshopImperialDisplay',
    'workshopUnitSuffix', 'formatImperialFractionInches', 'formatWorkshopMeasurementNumber', 'formatWorkshopMeasurementValue',
    'gripWrapCoverage', 'gripSquareCutGeometry', 'gripCutAngleDegrees', 'gripCutAngleLabel', 'buildGripCutEndGuideSvg', 'gripTemplateInstructionItems', 'openGripCutTemplatePrint']
    .forEach((name) => vm.runInContext(extract(name), context));
  ['GRIP_TEMPLATE_MAX_WIDTH_MM', 'GRIP_TEMPLATE_MAX_HEIGHT_MM'].forEach((name) => vm.runInContext(extractConst(name).replace(/^const /, 'var '), context));

  // The print page for one grip, as Studio builds it (render -> snapshot -> Print Template).
  function printPage({ startDiameterMm, endDiameterMm = startDiameterMm, widthMm, lengthMm = 250, unit = 'metric', imperialDisplay = 'decimal' }) {
    const tapered = endDiameterMm !== startDiameterMm;
    const startGeometry = context.gripSquareCutGeometry(Math.PI * startDiameterMm, widthMm);
    const finishGeometry = context.gripSquareCutGeometry(Math.PI * endDiameterMm, widthMm);
    context.gripCutTemplateSnapshot = {
      profile: tapered ? 'tapered' : 'straight', unit, imperialDisplay, gripTypeLabel: tapered ? 'Tapered Grip' : 'Straight Grip',
      gripDiameterText: `${startDiameterMm} mm`, startDiameterText: `${startDiameterMm} mm`, endDiameterText: `${endDiameterMm} mm`,
      coverWidthMm: widthMm, startCutAngle: startGeometry.offSquareDeg, finishCutAngle: finishGeometry.offSquareDeg, startGeometry, finishGeometry,
      coveringWidthText: `${widthMm} mm`, gripLengthText: `${lengthMm} mm`, requiredLengthText: '1000 mm', allowanceText: '5%', dateText: '29/11/2026',
    };
    sheet = null; printed = null;
    context.openGripCutTemplatePrint();
    const preview = sheet.innerHTML;
    sheet.onclick({ target: { closest: () => ({ getAttribute: () => 'print' }) } });
    return { html: printed, preview, startGeometry, finishGeometry };
  }
  return { ...context, printPage, context };
}

module.exports = { loadGripCutTemplate, source };
