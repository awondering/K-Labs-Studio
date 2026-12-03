// Q50: the public Knowledge Base links back to Studio from every page, and articles about a Workshop tool invite the
// reader to the matching chapter of the existing Workshop demonstration. Public pages only; Studio's reader is unchanged.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const kb = require('../js/knowledge-base.js');
const gen = require('../scripts/build-knowledge-pages.cjs');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const files = gen.generate(kb);
const pages = Object.keys(files).filter((f) => f.endsWith('.html'));

test('every public Knowledge Base page has Back to Studio in its brand bar, linking to the Studio homepage', () => {
  assert.ok(pages.length >= 100);
  for (const f of pages) {
    const html = files[f];
    const bar = html.slice(html.indexOf('<header class="topbar">'), html.indexOf('</header>'));
    assert.match(bar, /<a class="knowledge-back-to-studio" href="\/">Back to Studio<\/a>/, f);
    assert.equal(read(f), html, `${f} is regenerated`);
  }
});

test('demo links use only the Workshop demonstration\'s own chapter address, within its real chapters', () => {
  const director = read('js/demo-director.js');
  // The address the demonstration itself builds for Replay and its chapter buttons, and reads back on load.
  assert.match(director, /window\.location\.replace\(`\$\{window\.KLABS_DEMO\.enterUrl\(\)\}\$\{name !== "rod" && JOURNEYS\[name\] \? `&tour=\$\{name\}` : ""\}&chapter=\$\{chapter\}\$\{playbackSpeed === 1 \? "" : `&speed=\$\{playbackSpeed\}`\}`\)/);
  assert.match(director, /tour=\(components\|workshop\|settings\)/);
  assert.match(director, /return n >= 1 && n <= JOURNEYS\[name\]\.length \? n : 0;/);
  const journey = director.slice(director.indexOf('const WORKSHOP_JOURNEY = freeze(['), director.indexOf('const settingsCard ='));
  const titles = [...journey.matchAll(/\{ title: "([^"]+)", steps: \[/g)].map((m) => m[1]);
  assert.deepEqual(titles, gen.WORKSHOP_DEMO_CHAPTERS, 'chapter names match the demonstration');
  for (const [id, [chapter, label]] of Object.entries(gen.DEMO_LINKS)) {
    const article = kb.ARTICLES.find((a) => a.id === id);
    assert.ok(article && article.status === 'verified', id);
    assert.ok(chapter >= 1 && chapter <= titles.length, `${id} chapter ${chapter}`);
    const html = files[`knowledge/${id}/index.html`];
    const href = `/?demo&amp;tour=workshop&amp;chapter=${chapter}`;
    assert.ok(html.includes(`<a href="${href}">${gen.escapeHtml(label)}</a>`), id);
    assert.ok(html.includes(`from its ${titles[chapter - 1]} chapter. Fictional data, no account needed.`), id);
    // After the article's own content, before Related articles: never in front of the teaching.
    const at = html.indexOf('class="knowledge-demo-link"');
    const related = html.indexOf('>Related articles</h2>');
    const lastSection = html.lastIndexOf('<h2 class="knowledge-article__heading">', related < 0 ? html.length : related - 60);
    assert.ok(at > lastSection && (related < 0 || at < related), `${id}: after the article, before Related articles`);
  }
});

test('demo links are contextual: only on Workshop-tool articles, once each, and only on public pages', () => {
  const withLink = pages.filter((f) => files[f].includes('class="knowledge-demo-link"'));
  assert.deepEqual(withLink.sort(), Object.keys(gen.DEMO_LINKS).map((id) => `knowledge/${id}/index.html`).sort());
  for (const f of withLink) assert.equal((files[f].match(/class="knowledge-demo-link"/g) || []).length, 1, f);
  assert.ok(withLink.length <= 12 && withLink.length < pages.length / 5, 'not on every article');
  // Studio's in-app reader has no demo invitation.
  assert.doesNotMatch(read('js/knowledge-base.js'), /knowledge-demo-link|tour=workshop/);
});

test('SEO and access unchanged: canonical, robots, structured data and sitemap; nothing gated', () => {
  for (const f of pages) {
    const html = files[f];
    assert.match(html, /<link rel="canonical" href="https:\/\/studio\.klabs\.co\.nz\/knowledge\//, f);
    assert.match(html, /<meta name="robots" content="index, follow" \/>/, f);
    assert.match(html, /<script type="application\/ld\+json">/, f);
    assert.doesNotMatch(html, /subscribe|sign in to read|log in to/i, f);
  }
  assert.equal(read('sitemap.xml'), files['sitemap.xml']);
  assert.doesNotMatch(files['sitemap.xml'], /demo/);
});

test('styles use Studio\'s global tokens only', () => {
  const css = read('css/knowledge.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const added = css.slice(css.indexOf('.knowledge-public .knowledge-back-to-studio'));
  assert.doesNotMatch(added, /#[0-9a-f]{3,8}\b/i);
  assert.doesNotMatch(added, /rgba?\(\s*\d/);
  assert.match(added, /min-height:44px/);
});

test('public Back to Studio is inside the safe area and uses the shared appearance', () => {
  const css = read('css/knowledge.css');
  assert.match(css, /\.knowledge-public \.topbar\{[^}]*padding:calc\(var\(--ds-space-6\) \+ var\(--safe-top\)\)/);
  assert.match(css, /\.knowledge-public \.knowledge-back-to-studio\{[^}]*min-height:44px/);
  for (const file of pages) {
    assert.match(files[file], /<script src="\/js\/appearance\.js"><\/script>/, file);
    assert.match(files[file], /<link rel="stylesheet" href="\/css\/appearance\.css"/, file);
  }
});
