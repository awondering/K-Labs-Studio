// Q42b: static public Knowledge Base pages generated from the same articles Studio shows (no browser).
// Real content: js/knowledge-base.js ships verified articles only (none yet), so nothing is published. Proof: synthetic
// fixture articles (tests/fixtures) marked verified in memory. Nothing is written to the repository by these tests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const kb = require('../js/knowledge-base.js');
const gen = require('../scripts/build-knowledge-pages.cjs');
const fixture = require('./fixtures/knowledge-fixture.cjs');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const PROOF = 'fixture-layout-method';
const SECOND = 'fixture-route-choice';
const DRAFT = 'fixture-seat-removal';

// The fixture articles with some marked verified (in memory only).
function verifiedCopy(ids = [PROOF, SECOND]) {
  return { ...kb, ARTICLES: fixture.verified(ids) };
}
const textOf = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<head>[\s\S]*?<\/head>/, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const meta = (html, re) => (html.match(re) || [])[1];

test('real content: exactly the verified articles are published — landing, their topics, each article, sitemap', () => {
  assert.ok(kb.ARTICLES.length >= 1 && kb.ARTICLES.every((a) => a.status === 'verified'));
  const files = gen.generate(kb);
  const topics = kb.CATEGORIES.filter((category) => kb.ARTICLES.some((article) => article.category === category.id)).map((category) => category.id);
  const guide = require('../scripts/rod-building-guide.cjs');
  const { chapters, extras } = guide.readGuide();
  const guidePages = [guide.GUIDE, ...[...chapters, ...extras].map((page) => page.url)];
  assert.deepEqual(Object.keys(files).filter((f) => f.endsWith('.html')).sort(), ['knowledge/index.html',
    ...guidePages.map((url) => `${url.slice(1)}index.html`), ...topics.map((c) => `knowledge/category/${c}/index.html`), ...kb.ARTICLES.map((a) => `knowledge/${a.id}/index.html`)].sort());
  const locs = [...files['sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const a of kb.ARTICLES) assert.ok(locs.includes(`https://studio.klabs.co.nz/knowledge/${a.id}/`), a.id);
  // Studio, the public introduction (Q48), the index, topics and articles.
  assert.equal(locs.length, 3 + topics.length + kb.ARTICLES.length + guidePages.length);
  for (const url of guidePages) assert.ok(locs.includes(gen.SITE + url), url);
  // Nothing else under /knowledge/ but what the generator made.
  const onDisk = [];
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : onDisk.push(path.relative(root, path.join(dir, e.name)))));
  walk(path.join(root, 'knowledge'));
  assert.deepEqual(onDisk.sort(), Object.keys(files).filter((f) => f.startsWith('knowledge/')).sort());
});

test('committed sitemap and pages match the generator exactly (run scripts/build-knowledge-pages.cjs)', () => {
  const files = gen.generate(kb);
  for (const [rel, content] of Object.entries(files)) assert.equal(read(rel), content, `${rel} is out of date`);
});

test('every article has a stable, URL-safe id and a YYYY-MM-DD updated date', () => {
  for (const a of [...kb.ARTICLES, ...fixture.articles]) {
    assert.match(a.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.match(a.updated, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('proof: a verified article becomes a crawlable page with readable text, metadata and canonical URL', () => {
  const files = gen.generate(verifiedCopy([PROOF]), { includeGuide: false });
  const page = files[`knowledge/${PROOF}/index.html`];
  const a = fixture.articles.find((x) => x.id === PROOF);
  assert.ok(page);
  assert.match(page, /^<!doctype html>\n<html lang="en">/);
  assert.equal(meta(page, /<title>([^<]+)<\/title>/), `${a.title} | K-Labs Studio`);
  assert.equal(meta(page, /<meta name="description" content="([^"]+)"/), gen.escapeHtml(a.summary));
  assert.equal(meta(page, /<link rel="canonical" href="([^"]+)"/), `https://studio.klabs.co.nz/knowledge/${PROOF}/`);
  assert.match(page, /<meta name="robots" content="index, follow" \/>/);
  // Readable without JavaScript: the whole article is in the HTML.
  const text = textOf(page);
  assert.ok(text.includes(a.title) && text.includes(a.summary));
  assert.ok(!text.includes(a.source), 'article evidence stays out of the rendered page');
  for (const s of a.sections) {
    assert.ok(text.includes(s.heading), s.heading);
    for (const b of s.blocks) for (const t of b.items || [b.text]) assert.ok(text.includes(t), t.slice(0, 40));
  }
  // Semantic structure: one h1, section h2s, numbered steps in an ol.
  assert.equal(page.match(/<h1\b/g).length, 1);
  assert.equal((page.match(/<h2 class="knowledge-article__heading">/g) || []).length, a.sections.length);
  assert.match(page, /<main[\s\S]*<article class="knowledge-article">[\s\S]*<\/article>[\s\S]*<\/main>/);
  assert.match(page, /<nav class="knowledge-crumbs" aria-label="Breadcrumb">/);
  // The shared appearance preference, guarded analytics loader and structured data are the only scripts on articles.
  const scripts = page.match(/<script[^>]*>/g);
  assert.deepEqual(scripts, ['<script src="/js/appearance.js">', '<script>', '<script type="application/ld+json">']);
  const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const [article, crumbs] = ld['@graph'];
  assert.equal(article['@type'], 'Article');
  assert.equal(article.headline, a.title);
  assert.equal(article.dateModified, a.updated);
  assert.deepEqual(crumbs.itemListElement.map((i) => i.item), ['https://studio.klabs.co.nz/knowledge/',
    'https://studio.klabs.co.nz/knowledge/category/techniques/', `https://studio.klabs.co.nz/knowledge/${PROOF}/`]);
  // Breadcrumb links to the topic page; the date reads naturally; a link to more in the same topic closes the page.
  assert.match(page, /<a href="\/knowledge\/">Knowledge Base<\/a><span aria-hidden="true">›<\/span><a href="\/knowledge\/category\/techniques\/">Techniques<\/a>/);
  assert.match(page, /Updated <time datetime="2026-11-27">27 November 2026<\/time>/);
  assert.match(page, /<a class="knowledge-more" href="\/knowledge\/category\/techniques\/">More in Techniques ›<\/a>/);
  // No draft wording on a published page.
  assert.doesNotMatch(page, /Draft · Unverified|knowledge-status/);
});

test('article presentation keeps related links and renders only a named inline citation', () => {
  const id = 'how-should-i-prepare-a-customer-facing-invoice';
  const article = kb.ARTICLES.find((a) => a.id === id);
  const page = gen.generate(kb)[`knowledge/${id}/index.html`];
  const citation = /<a class="knowledge-article__citation" href="https:\/\/www\.ird\.govt\.nz\/[^"]+">Inland Revenue’s taxable supply information guidance<\/a>/;
  assert.match(page, citation);
  assert.doesNotMatch(page, /knowledge-article__source/);
  assert.match(article.source, /Inland Revenue/);
  const links = [...page.matchAll(/class="knowledge-related__card" href="\/knowledge\/([^/]+)\/"/g)];
  assert.deepEqual(links.map((match) => match[1]), article.related);
});

test('titles, descriptions and canonical URLs are unique across the published pages', () => {
  const files = gen.generate(verifiedCopy(), { includeGuide: false });
  const pages = Object.entries(files).filter(([f]) => f.endsWith('.html'));
  assert.equal(pages.length, 5); // landing, two topic pages, two articles
  for (const re of [/<title>([^<]+)</, /<meta name="description" content="([^"]+)"/, /<link rel="canonical" href="([^"]+)"/]) {
    const values = pages.map(([, html]) => meta(html, re));
    assert.equal(new Set(values).size, values.length, String(re));
  }
});

test('internal links resolve: every href and src points at a generated page or an existing site file', () => {
  const files = gen.generate(verifiedCopy(), { includeGuide: false });
  const exists = (url) => {
    const p = url.replace(/^https:\/\/studio\.klabs\.co\.nz/, '');
    if (p === '/') return fs.existsSync(path.join(root, 'index.html'));
    const rel = p.slice(1);
    return files[rel] !== undefined || files[`${rel}index.html`] !== undefined || fs.existsSync(path.join(root, rel));
  };
  let count = 0;
  for (const [f, html] of Object.entries(files)) {
    if (!f.endsWith('.html')) continue;
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      count++;
      if (url === 'https://klabs.co.nz/') continue;
      assert.match(url, /^(\/|https:\/\/studio\.klabs\.co\.nz\/)/, `${f}: ${url} is not a site path`);
      assert.ok(exists(url.split('#')[0]), `${f}: ${url} does not resolve`);
    }
  }
  assert.ok(count > 15);
});

test('drafts are never linked: related links and the index show verified articles only', () => {
  const files = gen.generate(verifiedCopy([PROOF, SECOND]), { includeGuide: false });
  const all = Object.values(files).join('\n');
  assert.doesNotMatch(all, /fixture-seat-removal|taking off a test reel seat/i); // still a draft
  const rebuild = files[`knowledge/${SECOND}/index.html`];
  assert.doesNotMatch(rebuild, /Related articles/); // its only related article is a draft
  const index = files['knowledge/index.html'];
  assert.match(index, /href="\/knowledge\/fixture-layout-method\/"/);
  assert.match(index, /href="\/knowledge\/fixture-route-choice\/"/);
  assert.match(index, /href="\/knowledge\/category\/techniques\/"[\s\S]*?Techniques<\/h3>[\s\S]*?1 article</);
  assert.doesNotMatch(index, /FAQs|Troubleshooting|category\/faqs/); // empty topics get no row and no page
  assert.equal(files['knowledge/category/faqs/index.html'], undefined);
});

test('sitemap lists exactly Studio, the index and the verified articles, with lastmod', () => {
  const sm = gen.generate(verifiedCopy(), { includeGuide: false })['sitemap.xml'];
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, ['https://studio.klabs.co.nz/', 'https://studio.klabs.co.nz/rod-building-software/', 'https://studio.klabs.co.nz/knowledge/',
    'https://studio.klabs.co.nz/knowledge/category/techniques/', 'https://studio.klabs.co.nz/knowledge/category/repairs/',
    'https://studio.klabs.co.nz/knowledge/fixture-route-choice/', 'https://studio.klabs.co.nz/knowledge/fixture-layout-method/']);
  assert.equal((sm.match(/<lastmod>2026-11-27<\/lastmod>/g) || []).length, 5);
  assert.match(read('robots.txt'), /Sitemap: https:\/\/studio\.klabs\.co\.nz\/sitemap\.xml/);
});

test('text is escaped, never interpreted as markup', () => {
  const evil = verifiedCopy([PROOF]);
  evil.ARTICLES = evil.ARTICLES.map((a) => (a.id === PROOF ? { ...a, title: 'A <script>x</script> & "B"', summary: '</title><b>' } : a));
  const page = gen.generate(evil)[`knowledge/${PROOF}/index.html`];
  assert.doesNotMatch(page, /<script>x|<b>|<\/title><b>/);
  assert.match(page, /A &lt;script&gt;x&lt;\/script&gt; &amp; &quot;B&quot;/);
  assert.throws(() => gen.generate({ ...kb, ARTICLES: [{ ...fixture.articles[0], id: 'Bad Id', status: 'verified' }] }), /Invalid/);
  assert.throws(() => gen.generate({ ...kb, ARTICLES: [{ ...fixture.articles[0], id: 'category', status: 'verified' }] }), /reserved/);
});

test('write(): publishing then un-publishing removes only the pages the generator made', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'klabs-kb-pages-'));
  try {
    fs.mkdirSync(path.join(dir, 'knowledge'));
    fs.writeFileSync(path.join(dir, 'knowledge', 'keep.txt'), 'not generated');
    gen.write(dir, gen.generate(verifiedCopy(), { includeGuide: false }));
    assert.ok(fs.existsSync(path.join(dir, `knowledge/${PROOF}/index.html`)));
    gen.write(dir, gen.generate({ ...kb, ARTICLES: [] })); // the articles go back to draft
    assert.equal(fs.existsSync(path.join(dir, `knowledge/${PROOF}`)), false);
    assert.equal(fs.existsSync(path.join(dir, 'knowledge/index.html')), false);
    assert.equal(fs.existsSync(path.join(dir, 'knowledge/category')), false, 'emptied topic folders removed');
    assert.ok(fs.existsSync(path.join(dir, 'knowledge/keep.txt')), 'unrelated file kept');
    assert.doesNotMatch(fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8'), /knowledge/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('generator needs nothing installed (Node built-ins only)', () => {
  const src = read('scripts/build-knowledge-pages.cjs');
  const requires = [...src.matchAll(/require\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);
  assert.deepEqual(requires, ['node:fs', 'node:path', './rod-building-guide.cjs']);
  const guide = read('scripts/rod-building-guide.cjs');
  assert.deepEqual([...guide.matchAll(/require\(['"]([^'"]+)['"]\)/g)].map((match) => match[1]), ['node:fs', 'node:path']);
});

test('one shared stylesheet: Studio and the public pages both load css/knowledge.css; studio.css has no copy', () => {
  assert.match(read('index.html'), /href="css\/studio\.css" \/>\n\s*<link rel="stylesheet" href="css\/knowledge\.css" \/>/);
  assert.match(read('service-worker.js'), /'css\/knowledge\.css'/);
  assert.doesNotMatch(read('css/studio.css'), /\.knowledge-/);
  const page = gen.generate(verifiedCopy([PROOF]), { includeGuide: false })[`knowledge/${PROOF}/index.html`];
  assert.match(page, /href="\/css\/theme\.css" \/>\n\s*<link rel="stylesheet" href="\/css\/appearance\.css" \/>\n\s*<link rel="stylesheet" href="\/css\/layout\.css" \/>\n\s*<link rel="stylesheet" href="\/css\/studio\.css" \/>\n\s*<link rel="stylesheet" href="\/css\/knowledge\.css" \/>/);
  assert.doesNotMatch(page, /style=|<style/);
});

// Runs the real service worker's fetch handler: Studio's offline shell is unchanged, /knowledge/ goes to the network.
test('offline: the service worker still serves Studio from its cache but leaves /knowledge/ pages to the network', () => {
  const handlers = {};
  const self = { registration: { scope: 'https://studio.klabs.co.nz/' }, addEventListener: (type, fn) => { handlers[type] = fn; }, clients: {}, skipWaiting() {} };
  const caches = { open: () => Promise.resolve({ match: () => Promise.resolve(null), put: () => Promise.resolve() }), keys: () => Promise.resolve([]), match: () => Promise.resolve(null) };
  vm.runInNewContext(read('service-worker.js'), { self, caches, URL, Promise, fetch: () => Promise.reject(new Error('offline')), console });
  const respond = (url, mode = 'navigate') => {
    let answered = false;
    handlers.fetch({ request: { method: 'GET', url, mode }, respondWith: (p) => { answered = true; p.catch(() => {}); } });
    return answered;
  };
  assert.equal(respond('https://studio.klabs.co.nz/'), true);
  assert.equal(respond('https://studio.klabs.co.nz/index.html'), true);
  assert.equal(respond('https://studio.klabs.co.nz/css/knowledge.css', 'no-cors'), true);
  assert.equal(respond('https://studio.klabs.co.nz/knowledge/'), false);
  assert.equal(respond(`https://studio.klabs.co.nz/knowledge/${PROOF}/`), false);
  assert.equal(respond('https://studio.klabs.co.nz/knowledgeable'), true); // only the /knowledge/ folder is excluded
  // Q48: the public introduction is a web page, never the app shell.
  assert.equal(respond('https://studio.klabs.co.nz/rod-building-software/'), false);
  assert.equal(respond('https://studio.klabs.co.nz/css/rod-building-software.css', 'no-cors'), true);
});

test('topic pages: every published article in the topic, its intro as heading text and description, canonical, breadcrumb', () => {
  const files = gen.generate(verifiedCopy(), { includeGuide: false });
  const page = files['knowledge/category/techniques/index.html'];
  const c = kb.CATEGORIES.find((x) => x.id === 'techniques');
  assert.equal(meta(page, /<title>([^<]+)<\/title>/), 'Techniques | K-Labs Rod Building Knowledge Base');
  assert.equal(meta(page, /<meta name="description" content="([^"]+)"/), gen.escapeHtml(c.intro));
  assert.equal(meta(page, /<link rel="canonical" href="([^"]+)"/), 'https://studio.klabs.co.nz/knowledge/category/techniques/');
  assert.match(page, /<h1>Techniques<\/h1>/);
  assert.match(page, /<p class="knowledge-count">1 article<\/p>/);
  assert.match(page, /href="\/knowledge\/fixture-layout-method\/"/);
  assert.doesNotMatch(page, /fixture-route-choice/); // another topic
  assert.match(page, /<nav class="knowledge-crumbs" aria-label="Breadcrumb"><a href="\/knowledge\/">Knowledge Base<\/a><\/nav>/);
});

test('landing: search field hidden until JavaScript runs, topics and latest articles readable without it', () => {
  const index = gen.generate(verifiedCopy(), { includeGuide: false })['knowledge/index.html'];
  assert.match(index, /<form class="knowledge-public-search" role="search" action="\/knowledge\/" method="get" data-knowledge-public-search hidden>/);
  assert.match(index, /<input class="studio-components-shell__search" type="search" name="q"[^>]*aria-label="Search the Knowledge Base"/);
  assert.match(index, /<script src="\/js\/knowledge-base\.js" defer><\/script>\n\s*<script src="\/js\/knowledge-public\.js" defer><\/script>/);
  const text = textOf(index);
  for (const t of ['Topics', 'Latest articles', 'Techniques', 'Repairs', 'Fixture: laying out a test pattern']) assert.ok(text.includes(t), t);
  assert.equal(meta(index, /<title>([^<]+)<\/title>/), 'Rod Building Knowledge Base | K-Labs Studio');
});

test('public search reuses the Studio search and highlighter, shows verified articles only, text only', () => {
  const src = read('js/knowledge-public.js');
  assert.match(src, /KB\.search\(query\)\.filter\(\(r\)=>r\.article\.status==='verified'\)/);
  assert.match(src, /KB\.marked\(/);
  assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|outerHTML/);
  assert.equal(typeof kb.marked, 'function');
  // The Studio app does not load the public script.
  assert.doesNotMatch(read('js/public-entry.js'), /knowledge-public/);
  assert.doesNotMatch(read('index.html'), /knowledge-public\.js/);
});

test('article wording: clear, search-friendly titles and summaries; no stock filler phrases', () => {
  const titles = new Set();
  const summaries = new Set();
  const filler = /\b(delve|unlock|elevate|seamless(?:ly)?|game[- ]changer|ultimate guide|comprehensive guide|in this article|whether you're|look no further|dive into|it's important to note|in today's|navigate the|tapestry|embark)\b/i;
  for (const a of [...kb.ARTICLES, ...fixture.articles]) {
    // 65: allows the owner-specified title of SEO guide 1 (63 characters); keep titles short enough not to be cut off.
    assert.ok(a.title.length >= 20 && a.title.length <= 65, `${a.id} title length ${a.title.length}`);
    assert.ok(a.summary.length >= 70 && a.summary.length <= 160, `${a.id} summary length ${a.summary.length}`);
    assert.ok(!titles.has(a.title) && !summaries.has(a.summary), a.id);
    titles.add(a.title); summaries.add(a.summary);
    assert.doesNotMatch(JSON.stringify([a.title, a.summary, a.sections]), filler, a.id);
    assert.ok(!a.summary.toLowerCase().startsWith(a.title.toLowerCase()), `${a.id}: summary repeats the title`);
  }
  for (const c of kb.CATEGORIES) assert.ok(c.intro.length >= 50 && c.intro.length <= 160, `${c.id} intro`);
});

test('Knowledge Base styles use Studio\'s global tokens only: no literal colours, radii or spacing scale of their own', () => {
  const css = read('css/knowledge.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'literal hex colour');
  assert.doesNotMatch(css, /rgba?\(\s*\d/, 'literal rgb colour');
  for (const [, value] of css.matchAll(/border-radius:([^;}]+)/g)) assert.match(value, /^(var\(--ds-radius-(sm|md|lg)\)|0 var\(--ds-radius-md\) var\(--ds-radius-md\) 0|999px)$/, value);
  for (const [, value] of css.matchAll(/(?:^|[;{])gap:([^;}]+)/g)) assert.match(value, /var\(--ds-space-\d\)/, `gap ${value}`);
  for (const token of new Set(css.match(/var\(--[a-z0-9-]+\)/g))) {
    const name = token.slice(4, -1);
    assert.ok(read('css/theme.css').includes(`${name}:`) || read('css/studio.css').includes(`${name}:`), `${name} is not a global token`);
  }
});

test('dates read naturally', () => {
  assert.equal(gen.humanDate('2026-11-27'), '27 November 2026');
  assert.equal(gen.humanDate('2027-01-05'), '5 January 2027');
});

test('K-Labs workshop source citations appear as links on the public pages', () => {
  let count = 0;
  for (const article of kb.ARTICLES) {
    const sources = [...article.source.matchAll(/\((https:\/\/klabs\.co\.nz\/[a-z0-9-]+\/)\)/g)];
    if (!sources.length) continue;
    const html = fs.readFileSync(path.join(__dirname, '..', 'knowledge', article.id, 'index.html'), 'utf8');
    for (const [, url] of sources) {
      assert.ok(html.includes(`href="${url}"`), `${article.id}: ${url}`);
      count++;
    }
  }
  assert.ok(count >= 19);
});


test('flagship guide is public, sequential and links to its three searchable workshop articles', () => {
  const { GUIDE, readGuide } = require('../scripts/rod-building-guide.cjs');
  const { chapters, extras } = readGuide();
  const files = gen.generate(kb);
  const home = files['knowledge/index.html'];
  assert.ok(home.indexOf(`href="${GUIDE}"`) < home.indexOf('role="search"'));
  assert.equal(chapters.length, 10);
  assert.equal(extras.length, 2);
  for (const [index, chapter] of chapters.entries()) {
    const html = files[`${chapter.url.slice(1)}index.html`];
    assert.ok(html.includes(`rel="canonical" href="${gen.SITE}${chapter.url}"`));
    assert.ok(html.includes(`href="${GUIDE}">Back to Guide`));
    if (index > 0) assert.ok(html.includes(`href="${chapters[index - 1].url}">Previous chapter`));
    if (index < 9) assert.ok(html.includes(`href="${chapters[index + 1].url}">Next chapter`));
    assert.doesNotMatch(html, /owner review|standalone.*draft|Level [23] —|sign-in|registration required/i);
  }
  for (const [query, id] of [
    ['EVA grip compression marks', 'how-to-remove-dents-from-eva-fishing-rod-grips'],
    ['grip epoxy coverage', 'keeping-glue-where-it-belongs-on-a-rod-handle'],
    ['guide wrap practice', 'how-to-practise-wrapping-a-rod-guide']
  ]) {
    const article = kb.ARTICLES.find((item) => item.id === id);
    assert.ok(article.aliases.includes(query));
    assert.ok(kb.search(query).some((match) => match.id === id || match.article?.id === id));
    assert.ok(files[`knowledge/${id}/index.html`].includes(`href="${GUIDE}`));
    assert.ok(chapters.some((chapter) => files[`${chapter.url.slice(1)}index.html`].includes(`href="/knowledge/${id}/"`)));
  }
  for (const [file, html] of Object.entries(files).filter(([file]) => file.startsWith(GUIDE.slice(1)))) {
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(url, gen.SITE);
      if (target.origin !== gen.SITE) continue;
      const pathname = target.pathname.slice(1);
      const relative = target.pathname.endsWith('/') ? pathname + 'index.html' : pathname;
      assert.ok(files[relative] || fs.existsSync(path.join(root, relative)), `${file}: ${url}`);
    }
  }
  const example = files[`${GUIDE.slice(1)}worked-example/index.html`];
  assert.match(example, /illustrative/);
  assert.match(example, /rear seat shoulder at 170 mm/);
  assert.match(example, /both grips meet the seat squarely with no exposed gap/);
});

test('public profile is reachable, with transparent editorial attribution and a link to K-Labs', () => {
  const files = gen.generate(kb);
  const index = files['knowledge/index.html'];
  assert.match(index, /id="about-klabs"/);
  assert.match(index, /Kevin is the rod builder behind K-Labs/);
  assert.match(index, /drafting and editing assistance from AI/);
  assert.match(index, /href="https:\/\/klabs\.co\.nz\/">See the rods at K-Labs/);
  for (const a of kb.ARTICLES) {
    const html = files[`knowledge/${a.id}/index.html`];
    assert.match(html, /href="\/knowledge\/#about-klabs"/);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(data['@graph'][0].author, { '@type': 'Organization', name: 'K-Labs', url: 'https://klabs.co.nz/' });
  }
});

test('five focused article updates retain examples and cite the relevant workshop references', () => {
  const files = gen.generate(kb);
  const cases = {
    'how-to-price-a-custom-fishing-rod': ['Check the change before you approve it', '$28.70', 'illustrative'],
    'what-is-the-kr-concept-guide-system': ['Work through the reduction train on the bench', 'https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf'],
    'how-do-i-determine-guide-spacing-on-a-spinning-rod': ['A spacing record you can use again', '155 and 160 mm', '/knowledge/complete-rod-building-guide/guide-selection-and-placement/'],
    'what-is-a-spiral-wrapped-casting-rod': ['Write down the clock positions', 'orientation examples', 'https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf'],
    'how-do-i-use-a-grip-wrap-calculator': ['Check the estimate against the grip', '942 mm', '/knowledge/how-do-i-verify-a-printed-wrap-template-is-to-scale/'],
  };
  for (const [id, expected] of Object.entries(cases)) {
    const article = kb.ARTICLES.find(a => a.id === id);
    // These pages were updated on 26 December 2026; later substantive edits may move the date forward, never back.
    assert.ok(article.updated >= '2026-12-26', `${id} updated ${article.updated}`);
    for (const text of expected) assert.ok(files[`knowledge/${id}/index.html`].includes(text), id + ': ' + text);
  }
  assert.equal((650 - 328 - 35) / 10, 28.7);
  assert.equal(400 - 245, 155);
  assert.equal(560 - 400, 160);
  assert.equal(Math.round(Math.PI * 25 * 12), 942);
});

test('Fuji MC has a single public route with contextual links, metadata and searchable content', () => {
  const slug = 'fuji-mc-guides';
  const url = '/knowledge/' + slug + '/';
  const files = gen.generate(kb);
  const html = files[url.slice(1) + 'index.html'];
  const article = kb.ARTICLES.find(a => a.id === slug);
  const canonical = gen.SITE + url;
  const [schema, crumbs] = JSON.parse(meta(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))['@graph'];
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.equal(meta(html, /rel="canonical" href="([^"]+)"/), canonical);
  assert.equal(meta(html, /<title>(.*?)<\/title>/), gen.escapeHtml(article.seoTitle));
  assert.equal(meta(html, /name="description" content="([^"]+)"/), gen.escapeHtml(article.metaDescription));
  assert.equal(meta(html, /property="og:url" content="([^"]+)"/), canonical);
  assert.match(html, /name="robots" content="index, follow"/);
  assert.equal(schema.headline, article.title);
  assert.equal(schema.description, article.metaDescription);
  assert.equal(schema.mainEntityOfPage, canonical);
  assert.equal(schema.dateModified, article.updated);
  assert.equal(schema.datePublished, article.published ?? undefined);
  assert.equal(crumbs.itemListElement[1].name, 'Product & Technology Updates');
  assert.equal(files['sitemap.xml'].split('<loc>' + canonical + '</loc>').length, 2);
  // The landing page's "Latest articles" list is ordered by update date, so newer articles can move Fuji MC off it;
  // the landing page must still reach it through its topic.
  assert.ok(files['knowledge/index.html'].includes('href="/knowledge/category/product-updates/"'), 'landing links the Fuji MC topic');
  for (const page of ['category/product-updates/', 'what-is-the-kr-concept-guide-system/',
    'how-do-i-determine-guide-spacing-on-a-spinning-rod/']) {
    assert.ok(files['knowledge/' + page + 'index.html'].includes('href="' + url + '"'), page);
  }
  for (const query of ['MC40', 'MC vs KW', 'Fuji MC guide size chart']) assert.equal(kb.search(query)[0].article.id, slug);
  assert.ok(textOf(html).split(/\s+/).length > 1300);
  for (const source of ['2026AutumnNew_MC-MDS.pdf','2026AutumnNew_MC-HDS.pdf','6Cj4zEwFJfg',
    'www.fujitackle.com/news/worldwide/15100/', 'www.fujitackle.com/news/info/15384/']) {
    assert.ok(html.includes(source + '"'), source);
  }
  const released = gen.generate({ ...kb, ARTICLES: [{...article, published: article.updated}] }, { includeGuide: false });
  assert.ok(released['knowledge/fuji-mc-guides/index.html'].includes('"datePublished":"' + article.updated + '"'));
});

test('Fuji MC tables keep published dimensions separate from the MC40 preview', () => {
  const html = read('knowledge/fuji-mc-guides/index.html');
  const tables = [...html.matchAll(/<table>([\s\S]*?)<\/table>/g)];
  assert.equal(tables.length, 3);
  assert.equal((html.match(/class="knowledge-table" role="region"[^>]*tabindex="0"/g) || []).length, 3);
  const rows = [...tables[2][1].matchAll(/<tr><th scope="row">([\s\S]*?)<\/tr>/g)];
  assert.deepEqual(rows.map(row => row[1].replace(/<[^>]+>/g, ' ').trim().split(/\s+/).map(Number)), [
    [8,13.4,5.7,5.7,22.2], [10,16.2,7.2,7.2,27.4], [12,19.4,8.6,8.6,32.2],
    [16,24.3,10.1,10.1,38.7], [20,32.5,12,12,49], [25,43.1,14,14,59.3], [30,55.6,16,16,72]
  ]);
  assert.match(read('css/knowledge.css'), /\.knowledge-table\{[^}]*overflow-x:auto/);
});

test('diagrams: K-Labs SVG figures render with alt text and caption, exist on disk, and other sources are refused', () => {
  const figures = kb.ARTICLES.flatMap((a) => a.sections.flatMap((s) => s.blocks.filter((b) => b.type === 'figure').map((b) => [a, b])));
  assert.ok(figures.length >= 2, 'the exemplar diagrams are published');
  const files = gen.generate(kb, { includeGuide: false });
  for (const [a, b] of figures) {
    assert.match(b.src, gen.FIGURE_SRC, a.id);
    assert.ok(fs.existsSync(path.join(__dirname, '..', b.src)), `${b.src} exists`);
    assert.ok(b.alt && b.alt.length > 40 && b.caption, `${a.id}: figure has descriptive alt text and a caption`);
    const html = files[`knowledge/${a.id}/index.html`];
    assert.ok(html.includes(`<img src="${b.src}" alt="${gen.escapeHtml(b.alt)}"`), a.id);
    assert.ok(html.includes(`<figcaption>${gen.escapeHtml(b.caption)} <a class="knowledge-figure__full" href="${b.src}">Open full size</a></figcaption>`), a.id);
    const svg = fs.readFileSync(path.join(__dirname, '..', b.src), 'utf8');
    assert.doesNotMatch(svg, /<script|on[a-z]+=|href="(?!#)/i, `${b.src} is a static drawing`);
  }
  const bad = { ...figures[0][0], sections: [{ heading: 'Bad', blocks: [{ type: 'figure', src: 'https://example.com/x.svg', alt: 'x', caption: 'x' }] }] };
  assert.throws(() => gen.generate({ ...kb, ARTICLES: [...kb.ARTICLES.filter((x) => x.id !== bad.id), bad] }, { includeGuide: false }), /figure source/);
});

const pngSize = (file) => { const b = fs.readFileSync(file); assert.equal(b.toString('ascii', 1, 4), 'PNG', `${file} is a PNG`); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('social previews: every public page names a 1200 × 630 PNG card that exists; pages with a diagram use its card', () => {
  const files = gen.generate(kb);
  const pages = Object.entries(files).filter(([f]) => f.endsWith('.html'));
  assert.ok(pages.length > 100);
  for (const [f, html] of pages) {
    const og = meta(html, /property="og:image" content="([^"]+)"/);
    assert.ok(og && og.startsWith(`${gen.SITE}${gen.SOCIAL_DIR}`), `${f}: og:image`);
    assert.deepEqual(pngSize(path.join(root, og.slice(gen.SITE.length))), [1200, 630], `${f}: card size`);
    assert.ok(meta(html, /property="og:image:alt" content="([^"]+)"/), `${f}: og:image:alt`);
    assert.match(html, /name="twitter:card" content="summary_large_image"/, f);
    const ld = html.match(/"@type":"Article"[^]*?"image":"([^"]+)"/);
    if (/"@type":"Article"/.test(html)) assert.equal(ld && ld[1], og, `${f}: Article image matches og:image`);
  }
  for (const a of kb.ARTICLES.filter((x) => x.status === 'verified')) {
    const fig = a.sections.flatMap((s) => s.blocks).find((b) => b.type === 'figure');
    if (!fig) continue;
    const html = files[`knowledge/${a.id}/index.html`];
    assert.ok(html.includes(`content="${gen.SITE}${gen.SOCIAL_DIR}${path.basename(fig.src, '.svg')}.png"`), `${a.id} uses its diagram card`);
  }
  const missing = { ...kb.ARTICLES[0], sections: [{ heading: 'X', blocks: [{ type: 'figure', src: '/assets/knowledge/no-card-yet.svg', alt: 'x'.repeat(50), caption: 'x' }] }] };
  assert.throws(() => gen.socialImage(missing), /missing social card/);
});

test('mobile tables: a stacked table labels every data cell with its column; unknown layouts are refused', () => {
  const stacked = kb.ARTICLES.flatMap((a) => a.sections.flatMap((s) => s.blocks.filter((b) => b.type === 'table' && b.layout === 'stack').map((b) => [a, b])));
  assert.ok(stacked.length >= 2, 'the exemplar key tables stack on phones');
  const files = gen.generate(kb, { includeGuide: false });
  for (const [a, b] of stacked) {
    const html = files[`knowledge/${a.id}/index.html`];
    assert.ok(html.includes(`class="knowledge-table knowledge-table--stack" role="region" aria-label="${gen.escapeHtml(b.caption)}"`), a.id);
    for (const c of b.columns.slice(1)) assert.ok(html.includes(`<td data-label="${gen.escapeHtml(c)}">`), `${a.id}: ${c}`);
  }
  assert.match(read('css/knowledge.css'), /@media \(max-width:40rem\)\{[^]*\.knowledge-table--stack td::before\{content:attr\(data-label\)/);
  const bad = { ...stacked[0][0], sections: [{ heading: 'Bad', blocks: [{ type: 'table', caption: 'x', columns: ['a', 'b'], rows: [['1', '2']], layout: 'grid' }] }] };
  assert.throws(() => gen.generate({ ...kb, ARTICLES: [...kb.ARTICLES.filter((x) => x.id !== bad.id), bad] }, { includeGuide: false }), /Unknown table layout/);
});


test('glossary: linked terms point at existing Knowledge Base pages, other links are refused, and every term is in the DefinedTermSet', () => {
  const g = kb.ARTICLES.find((a) => a.id === 'rod-building-glossary');
  const items = g.sections.flatMap((s) => s.blocks).filter((b) => b.type === 'glossary').flatMap((b) => b.items);
  const linked = items.filter((i) => i.href);
  assert.ok(linked.length >= 40, 'key terms link to the page that explains them');
  const files = gen.generate(kb);
  for (const i of linked) {
    assert.match(i.href, gen.GLOSSARY_HREF, i.term);
    assert.ok(files[`${i.href.slice(1)}index.html`], `${i.term}: ${i.href} is a generated page`);
  }
  const html = files['knowledge/rod-building-glossary/index.html'];
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
  const set = ld['@graph'].find((n) => n['@type'] === 'DefinedTermSet');
  assert.equal(set.hasDefinedTerm.length, items.length);
  assert.equal(set.hasDefinedTerm.filter((d) => d.url).length, linked.length);
  const bad = { ...g, sections: [{ heading: 'X', blocks: [{ type: 'glossary', items: [{ term: 'X', definition: 'Y', href: 'https://example.com/' }] }] }] };
  assert.throws(() => gen.generate({ ...kb, ARTICLES: [...kb.ARTICLES.filter((x) => x.id !== g.id), bad] }, { includeGuide: false }), /glossary link/);
});

test('guide pages carry dated Article data, a visible author and date, sized figures and the worksheet links', () => {
  const guide = require('../scripts/rod-building-guide.cjs');
  const { chapters, extras } = guide.readGuide();
  const files = gen.generate(kb);
  const hub = files[`${guide.GUIDE.slice(1)}index.html`];
  assert.match(hub, new RegExp(`<title>${guide.HUB_TITLE} \\| K-Labs Studio</title>`));
  const [collection] = JSON.parse(meta(hub, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))['@graph'];
  assert.equal(collection['@type'], 'CollectionPage');
  assert.equal(collection.hasPart.length, chapters.length + extras.length);
  assert.ok(hub.indexOf('id="build-along"') < hub.indexOf('id="chapters"'), 'worksheet and worked example are signposted before chapter 1');
  for (const page of [...chapters, ...extras]) {
    const html = files[`${page.url.slice(1)}index.html`];
    const [article] = JSON.parse(meta(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))['@graph'];
    assert.equal(article['@type'], 'Article', page.url);
    assert.equal(article.datePublished, guide.PUBLISHED); assert.equal(article.dateModified, guide.UPDATED);
    assert.deepEqual(article.author, { '@type': 'Organization', name: 'K-Labs', url: 'https://klabs.co.nz/' });
    assert.ok(html.includes(`By K-Labs · Updated <time datetime="${guide.UPDATED}">`), page.url);
    assert.ok(html.includes('href="/knowledge/#about-klabs"'), `${page.url}: About link`);
    for (const img of html.match(/<figure class="rod-guide-figure"><img [^>]*>/g) || []) assert.match(img, /width="\d+" height="\d+"/, img);
    assert.doesNotMatch(html, /Level [12]\b/, page.url);
  }
  const ws = files['knowledge/complete-rod-building-guide/worksheet/index.html'];
  const worked = files['knowledge/complete-rod-building-guide/worked-example/index.html'];
  assert.ok(ws.includes('href="/knowledge/complete-rod-building-guide/worked-example/"'));
  assert.ok(worked.includes('href="/knowledge/complete-rod-building-guide/worksheet/"'));
  assert.ok(worked.includes('illustrative') && worked.includes('no K-Labs build or test has been completed'));
  assert.ok(files['knowledge/complete-rod-building-guide/final-inspection-and-testing/index.html'].includes('href="/knowledge/complete-rod-building-guide/worksheet/"'));
});

test('glossary term links: each resolves to a term anchor, links once per page, at most three per article', () => {
  const files = gen.generate(kb);
  const glossary = files['knowledge/rod-building-glossary/index.html'];
  const anchors = new Set([...glossary.matchAll(/id="(term-[a-z0-9-]+)"/g)].map((m) => m[1]));
  assert.ok(anchors.size > 250, 'every glossary entry has an anchor');
  let pages = 0;
  for (const a of kb.ARTICLES) {
    const html = files[`knowledge/${a.id}/index.html`];
    const terms = [...html.matchAll(/href="\/knowledge\/rod-building-glossary\/#(term-[a-z0-9-]+)"/g)].map((m) => m[1]);
    for (const t of terms) assert.ok(anchors.has(t), `${a.id}: #${t}`);
    assert.equal(new Set(terms).size, terms.length, `${a.id}: a term links once`);
    assert.ok(terms.length <= 3, `${a.id}: ${terms.length} term links`);
    if (terms.length) pages++;
  }
  assert.ok(pages >= 40, `${pages} articles link the glossary`);
});
