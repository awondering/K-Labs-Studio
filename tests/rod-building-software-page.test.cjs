// Q48: the public introduction to Studio (/rod-building-software/). Static, crawlable HTML; links that resolve; sitemap
// and service-worker routing; styles from Studio's tokens only; and every claim about Studio checked against Studio.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const kb = require('../js/knowledge-base.js');
const gen = require('../scripts/build-knowledge-pages.cjs');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const URL_ = 'https://studio.klabs.co.nz/rod-building-software/';
const html = read('rod-building-software/index.html');
const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

test('SEO head: unique title, description, canonical, robots, Open Graph', () => {
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  assert.equal(title, 'Rod Building Tools for Hobbyists and Professionals | K-Labs Studio');
  // The homepage keeps 'Fishing Rod Building Software'; this page targets tools for hobbyists and professionals, not the same query.
  assert.equal(read('index.html').match(/<title>([^<]+)<\/title>/)[1], 'Fishing Rod Building Software | K-Labs Studio');
  assert.doesNotMatch(html, /Fishing Rod Building Software/);
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(description.length >= 70 && description.length <= 160, `description ${description.length}`);
  assert.match(description, /beginners, hobbyists and professionals/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${URL_}" />`));
  assert.match(html, /<meta name="robots" content="index, follow" \/>/);
  assert.match(html, new RegExp(`<meta property="og:url" content="${URL_}" />`));
  assert.match(html, /<html lang="en">/);
});

test('readable without JavaScript: one H1, ordered H2/H3, no scripts besides structured data', () => {
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.match(html, /<h1[^>]*>Rod Building Tools for Hobbyists and Professionals<\/h1>/);
  const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => +m[1]);
  for (let i = 1; i < levels.length; i++) assert.ok(levels[i] - levels[i - 1] <= 1, `heading jump h${levels[i - 1]} -> h${levels[i]}`);
  assert.ok(levels.filter((l) => l === 2).length >= 9);
  assert.doesNotMatch(html, /<script(?! type="application\/ld\+json")/);
  for (const phrase of ['Your first rod. Your fiftieth. Your next masterpiece.', 'Build for yourself. Build for others. Build with confidence.',
    'Built for rod builders. All rod builders.', 'The Knowledge Base helps you understand the craft. Studio helps you apply that knowledge to your own builds.',
    'For the first-time builder', 'For the hobbyist: no customers required', 'For the experienced builder', 'For the professional workshop', 'Is Studio worth it for you?']) {
    assert.ok(text.includes(phrase), phrase);
  }
});

test('structured data: WebPage about the software, with a matching BreadcrumbList', () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1);
  const ld = JSON.parse(blocks[0][1]);
  const page = ld['@graph'].find((n) => n['@type'] === 'WebPage');
  const crumbs = ld['@graph'].find((n) => n['@type'] === 'BreadcrumbList');
  assert.equal(page.url, URL_);
  assert.equal(page.name, html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1]);
  assert.equal(page.description, html.match(/<meta name="description" content="([^"]+)"/)[1]);
  assert.equal(page.about['@type'], 'SoftwareApplication');
  assert.equal(page.breadcrumb['@id'], crumbs['@id']);
  assert.deepEqual(crumbs.itemListElement.map((i) => [i.position, i.item]), [[1, 'https://studio.klabs.co.nz/'], [2, URL_]]);
  assert.doesNotMatch(blocks[0][1], /aggregateRating|review|offers/i, 'no ratings, reviews or prices claimed');
});

test('every link and asset resolves: Knowledge Base articles are published, the demo is /?demo', () => {
  const hrefs = [...new Set([...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((h) => h.startsWith('/')))];
  const published = new Set(kb.ARTICLES.filter((a) => a.status === 'verified').map((a) => `/knowledge/${a.id}/`));
  let articles = 0;
  for (const h of hrefs) {
    if (h === '/' || h === '/?demo') continue;
    if (/^\/knowledge\/[^/]+\/$/.test(h) && h !== '/knowledge/complete-rod-building-guide/') { /* the guide hub is a generated page, not an article */ assert.ok(published.has(h), `published article ${h}`); articles++; }
    const file = h.endsWith('/') ? `${h.slice(1)}index.html` : h.slice(1);
    assert.ok(fs.existsSync(path.join(root, file)), `${h} -> ${file}`);
  }
  assert.ok(articles >= 15, `links to ${articles} articles`);
  assert.ok(hrefs.includes('/knowledge/how-to-price-a-custom-fishing-rod/'), 'pricing guide');
  assert.ok(hrefs.includes('/?demo') && hrefs.includes('/knowledge/'));
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) assert.match(html, new RegExp(`id="${anchor}"`), anchor);
});

test('sitemap and Knowledge Base pages link it; the service worker never answers it with the app', () => {
  const files = gen.generate(kb);
  assert.equal(read('sitemap.xml'), files['sitemap.xml']);
  assert.ok(read('sitemap.xml').includes(`<loc>${URL_}</loc>\n    <lastmod>2026-12-27</lastmod>`)); // moved with the 27 Dec 2026 Complete Guide link
  assert.ok(html.includes('href="/knowledge/complete-rod-building-guide/"'), 'links the Complete Guide');
  for (const page of ['knowledge/index.html', 'knowledge/how-to-price-a-custom-fishing-rod/index.html']) {
    assert.ok(read(page).includes('<a href="/rod-building-software/">see what it does</a>'), page);
    assert.equal(read(page), files[page]);
  }
  assert.match(read('service-worker.js'), /if\(requestUrl\.pathname\.startsWith\(`\$\{SCOPE_PATH\}rod-building-software\/`\)\)return;/);
  assert.doesNotMatch(read('service-worker.js'), /'rod-building-software/, 'not precached into the app shell');
});

test('styles use Studio\'s global tokens only', () => {
  const css = read('css/rod-building-software.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(css, /rgba?\(\s*\d/);
  for (const token of new Set(css.match(/var\(--[a-z0-9-]+\)/g))) {
    const name = token.slice(4, -1);
    assert.ok(read('css/theme.css').includes(`${name}:`) || read('css/studio.css').includes(`${name}:`), name);
  }
});

test('claims about Studio match Studio: tools, pricing, documents, units and the demonstration build', () => {
  const app = read('index.html');
  const ui = read('js/ui.js');
  const demo = read('js/demo-director.js');
  for (const label of ['Guide Setup', 'KR Guide Layout', 'Grip Wrap', 'Diameter &amp; Circumference', 'Thread Design Studio', 'Components Cost', 'Your Return',
    'Target Return', 'Target Margin', 'Courier / Shipping', 'Deposit Required', 'REPAIR / REFURB', 'Reel Seat Position &mdash; From Butt', 'settingsUnitsImperialFractional']) assert.ok(app.includes(label), label);
  for (const word of ['Customer Quote', 'Build Confirmation', 'Build Summary', 'Customer Invoice', 'Active Jobs']) assert.ok(ui.includes(word) || app.includes(word), word);
  for (const caption of ['Guide Setup works out where every guide goes.', 'Progressive spiral', 'Acute', 'Offset: the stripper set off the reel line.',
    'Spiral to the left or the right.', "Each guide's distance from the tip and its turn from the reel side.", 'KR Guide Layout: a starting layout from the Fuji KR chart.',
    'Stripper, reduction train, choke point and running guides.', 'The layout from the tip, drawn to scale.', 'A diamond cross wrap.',
    'Private workshop notes. Jordan never sees these.', 'Set the expected completion date and add a note.', 'Delivery is charged on top.']) assert.ok(demo.includes(caption), caption);
  const tours = [...app.matchAll(/<button[^>]+class="primary-action demo-intro__start"[^>]*>([^<]+)<\/button>/g)]
    .map(match => match[1].toLowerCase());
  assert.deepEqual(tours, ['business settings', 'components library', 'rod studio', 'workshop']);
  assert.match(text, /four tours on Studio's real screens: Business Settings, Components Library, Rod Studio and Workshop\./);
  assert.match(text, /choose Rod Studio\./);
  // The example build is the demonstration's own build.
  for (const [selectorOrPick, value] of [['#quoteSpecFinishedRodLength', '2134'], ['#quoteSpecReelSeatPosition', '330 mm'], ['#quoteSpecRearGripLength', '75 mm'],
    ['#quoteSpecGripBelowReelSeatLength', '75 mm'], ['#quoteSpecForeGripLength', '100 mm'], ['#quoteTotal', '780']]) {
    assert.ok(demo.includes(`["type", "${selectorOrPick}", "${value}"]`), `${selectorOrPick} ${value}`);
  }
  for (const part of ['7\'0\\" Medium Spin 6-10 kg', 'Medium Spin Guide Set', 'DPS 18', 'EVA Grip 75 mm"], 2]', 'Aluminium Winding Check 16 mm', 'NCP Nylon Thread A Black',
    'Black wraps with gloss finish. Split grip.', 'snapper spin rod']) assert.ok(demo.includes(part), part);
  for (const shown of ['2134 mm', 'DPS 18, rear at 330 mm from the butt', '75 mm rear, 75 mm below the seat, 100 mm fore', '$780, before GST', '16 mm aluminium winding check']) {
    assert.ok(text.includes(shown), shown);
  }
  // Honest positioning: no testimonials, guarantees or ranking claims.
  assert.doesNotMatch(text, /testimonial|★|guarantee(?!s a better rod)|#1|best rod building software|rank/i);
  assert.ok(text.includes('no software guarantees a better rod'));
  assert.ok(text.includes('you may reasonably prefer a notebook'));
});
