// SEO guide 1: "How to Price a Custom Fishing Rod". Every worked figure in the article is recomputed here, and each
// statement about Studio is checked against Studio's own code and labels. A failure means the guide must not ship.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const kb = require('../js/knowledge-base.js');
const pages = require('../scripts/build-knowledge-pages.cjs');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const ID = 'how-to-price-a-custom-fishing-rod';
const article = kb.ARTICLES.find((x) => x.id === ID);
const text = article ? [article.title, article.summary, ...article.sections.flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => b.items || [b.text])])].join('\n') : '';
const has = (s) => assert.ok(text.includes(s), `article states: ${s}`);
const m = (n) => `$${n.toFixed(2)}`;
const sum = (xs) => Math.round(xs.reduce((s, x) => s + x, 0) * 100) / 100;

test('the guide is published in FAQs, verified, with its title', () => {
  assert.ok(article);
  assert.equal(article.status, 'verified');
  assert.equal(article.category, 'faqs');
  assert.equal(article.title, 'How to Price a Custom Fishing Rod — Costs, Labour & Your Return');
  assert.ok(article.summary.length >= 70 && article.summary.length <= 160, `meta description length ${article.summary.length}`);
});

test('example 1: parts total, Your Return, hourly return, margin and markup', () => {
  has(`7 × $7.20 = ${m(7 * 7.2)}`);
  const cost = sum([165, 38, 32, 14.5, 7 * 7.2, 9.8, 3.5, 2.8, 12]);
  assert.equal(cost, 328);
  has(`Direct cost: ${m(cost)}`);
  has(`$650.00 − ${m(cost)} = ${m(650 - cost)}`);
  has(`$322.00 ÷ 9 = ${m((650 - cost) / 9)}`);
  has(`${((650 - cost) / 650 * 100).toFixed(1)}% margin`);
  has(`${((650 - cost) / cost * 100).toFixed(1)}% markup`);
});

test('example 2: an underpriced surf rod and its repricing', () => {
  has(`6 × $8.50 = ${m(6 * 8.5)}`);
  const cost = sum([240, 45, 28, 22, 14, 6 * 8.5, 12, 18, 4, 15]);
  assert.equal(cost, 449);
  has(`Direct cost: ${m(cost)}`);
  has(`$600.00 − ${m(cost)} = ${m(600 - cost)}`);
  has(`$151.00 ÷ 11 = ${m((600 - cost) / 11)}`);
  has(`At $780.00 the return is ${m(780 - cost)}, or ${m((780 - cost) / 11)} an hour`);
});

test('example 3: target return and target margin use Studio\'s Advanced Pricing formulas', () => {
  has(`$328.00 + $360.00 = ${m(328 + 360)}`);
  const price = Math.round((449 / (1 - 0.45)) * 100) / 100;
  has(`$449.00 ÷ (1 − 0.45) = ${m(price)}`);
  has(`leaves a return of ${m(price - 449)}`);
  const ui = read('js/ui.js');
  assert.match(ui, /return\{price:roundMoney\(cost\+value\)\}/);
  assert.match(ui, /return\{price:roundMoney\(cost\/\(1-value\/100\)\)\}/);
});

test('example 4: overheads, then tax, delivery and a 30% deposit of the total', () => {
  has(`$2,400 a year and you build 40 rods: that is ${m(2400 / 40)} a rod`);
  has(`becomes ${m(322 - 60)} after overheads, or ${m((322 - 60) / 9)} an hour`);
  const tax = 650 * 0.15;
  const delivery = 18 + 6;
  const charge = Math.round(delivery * 1.15 * 100) / 100;
  const total = Math.round((650 + tax + charge) * 100) / 100;
  const deposit = Math.round(total * 30) / 100;
  has(`$650.00 + ${m(tax)} = ${m(650 + tax)}`);
  has(`make ${m(delivery)} of delivery, charged at ${m(charge)} with GST`);
  has(`The total is ${m(total)}, and a 30% deposit is ${m(deposit)}, leaving ${m(total - deposit)} to pay`);
  has(`total ${m(650 + delivery)}, and a 30% deposit is ${m((650 + delivery) * 0.3)}`);
  has('Your Return is still $322.00');
});

test('statements about Studio match Studio\'s code and labels', () => {
  const ui = read('js/ui.js');
  const html = read('index.html');
  for (const label of ['Components Cost', 'Your Return<small>Before overheads and income tax.</small>', 'Advanced Pricing', 'Target Return', 'Target Margin',
    '>Apply<', '>Collection<', 'Courier / Shipping', '<span>Freight</span>', '<span>Packaging</span>', 'Deposit Required',
    'aria-label="Percent of total"', 'aria-label="Dollar amount"', 'Include Tax']) {
    assert.ok(html.includes(label), label);
  }
  // Components Cost is quantity × buy price; delivery is charged at cost (plus tax) and nets out of Your Return.
  assert.match(ui, /Internal Build Cost stays on the Buy Price basis \(qty\\u00d7Buy Price/);
  assert.match(ui, /return\{cost:total,charge:roundMoney\(total\*taxMultiplier\)\}/);
  assert.match(ui, /yourReturn=numberOrZero\(math&&math\.exclusiveRevenue\)-componentsCost-numberOrZero\(math&&math\.freightCost\)/);
  // Deposit: a percentage of the total, or a fixed amount.
  assert.match(ui, /type==='fixed'\?rawValue:\(total\*rawValue\/100\)/);
  // The demonstration's Build a Rod chapter shows the Job Price and Your Return.
  assert.match(read('js/demo-director.js'), /Set the Job Price, before GST\. Your Return updates live\./);
});

test('inline links go to published articles and the demonstration; related articles link back', () => {
  const links = article.sections.flatMap((s) => s.blocks.filter((b) => b.type === 'p')
    .flatMap((b) => kb.articleParagraph(ID, b.text).filter((p) => p.href)));
  assert.deepEqual(links.map((l) => l.href), [
    '/knowledge/how-should-i-compare-component-cost-and-selling-price/',
    '/knowledge/what-information-should-i-collect-before-quoting-a-custom-rod/',
    '/knowledge/how-should-i-record-a-customer-deposit/',
    '/?demo',
  ]);
  for (const l of links.slice(0, 3)) assert.ok(kb.ARTICLES.some((x) => l.href === `/knowledge/${x.id}/` && x.status === 'verified'), l.href);
  for (const id of ['how-should-i-compare-component-cost-and-selling-price', 'what-information-should-i-collect-before-quoting-a-custom-rod', 'how-should-i-record-a-customer-deposit']) {
    assert.ok(kb.ARTICLES.find((x) => x.id === id).related.includes(ID), `${id} links back`);
  }
  // The earlier invoice article keeps its single external citation.
  const ird = kb.articleParagraph('how-should-i-prepare-a-customer-facing-invoice', 'See Inland Revenue’s taxable supply information guidance.');
  assert.equal(ird.filter((p) => p.href).length, 1);
});

test('static page: crawlable HTML with canonical, description, Article and Breadcrumb data, in the sitemap and FAQs', () => {
  const html = read(`knowledge/${ID}/index.html`);
  const url = `https://studio.klabs.co.nz/knowledge/${ID}/`;
  assert.match(html, new RegExp(`<link rel="canonical" href="${url}" />`));
  assert.match(html, /<title>How to Price a Custom Fishing Rod — Costs, Labour &amp; Your Return \| K-Labs Studio<\/title>/);
  assert.match(html, /<meta name="description" content="Price a custom rod from its parts list/);
  assert.match(html, /<meta name="robots" content="index, follow" \/>/);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.equal((html.match(/<h2 class="knowledge-article__heading">/g) || []).length, article.sections.length + 1);
  assert.deepEqual(html.match(/<script[^>]*>/g), ['<script src="/js/appearance.js">', '<script>', '<script type="application/ld+json">'], 'only existing appearance, analytics and metadata scripts');
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const [art, crumbs] = ld['@graph'];
  assert.equal(art['@type'], 'Article');
  assert.equal(art.headline, article.title);
  assert.equal(art.mainEntityOfPage, url);
  assert.equal(crumbs['@type'], 'BreadcrumbList');
  assert.deepEqual(crumbs.itemListElement.map((i) => i.item), ['https://studio.klabs.co.nz/knowledge/', 'https://studio.klabs.co.nz/knowledge/category/faqs/', url]);
  for (const href of ['/knowledge/how-should-i-compare-component-cost-and-selling-price/', '/knowledge/what-information-should-i-collect-before-quoting-a-custom-rod/',
    '/knowledge/how-should-i-record-a-customer-deposit/', '/?demo']) assert.ok(html.includes(`href="${href}"`), href);
  assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>\n    <lastmod>2026-12-27</lastmod>`)) // moved with the 27 Dec 2026 remediation edit;
  assert.ok(read('knowledge/category/faqs/index.html').includes(`href="/knowledge/${ID}/"`));
  // The landing page lists only the latest articles. The FAQ category is the permanent browse path.
  assert.ok(read('knowledge/index.html').includes('href="/knowledge/category/faqs/"'));
  // The committed pages are exactly what the generator produces.
  const files = pages.generate(kb);
  assert.equal(read(`knowledge/${ID}/index.html`), files[`knowledge/${ID}/index.html`]);
  assert.equal(read('sitemap.xml'), files['sitemap.xml']);
});
