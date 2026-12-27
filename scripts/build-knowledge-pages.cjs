#!/usr/bin/env node
// Q42b/Q42c: static public Knowledge Base pages from the SAME articles Studio shows (js/knowledge-base.js).
// Run before committing a content change:   node scripts/build-knowledge-pages.cjs
// Writes, for VERIFIED articles only:
//   /knowledge/                          landing: search (with JavaScript), topics, latest articles
//   /knowledge/category/<category-id>/   every published article in a topic
//   /knowledge/<article-id>/             the article
// and sitemap.xml. Drafts (any status other than 'verified') are never published: no page, no sitemap entry, no link,
// no search result. Plain semantic HTML, readable without JavaScript; Studio's own stylesheets; nothing to install.
// tests/knowledge-pages.test.cjs fails if the committed pages or sitemap differ from what this produces.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const rodGuide = require('./rod-building-guide.cjs');

const SITE = 'https://studio.klabs.co.nz';
const SECTION = '/knowledge/';
const MANIFEST = 'knowledge/.generated-files';
const LATEST = 6;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const RESERVED = new Set(['category', rodGuide.GUIDE.split('/')[2]]);
// Q48: the hand-written public introduction to Studio (not generated); listed in the sitemap and linked from every page.
const INTRO_PAGE = '/rod-building-software/';
const INTRO_UPDATED = '2026-12-27';
// Q50: on the public pages only (not Studio's in-app reader), articles about a Workshop tool link to the chapter of the
// existing Workshop demonstration that shows it. /?demo&tour=workshop&chapter=N is the demonstration's own chapter
// address (js/demo-director.js: requestedTour/requestedChapter); it plays that chapter without the introduction.
const WORKSHOP_DEMO_CHAPTERS = ['Spacing', 'Orientation', 'Placement', 'Straight grip', 'Tapered grip', 'Diameter', 'KR layout', 'Thread design'];
const DEMO_LINKS = {
  'how-do-i-determine-guide-spacing-on-a-spinning-rod': [1, 'See Studio calculate guide spacing'],
  'how-do-i-determine-guide-spacing-on-a-casting-rod': [1, 'See Studio calculate guide spacing'],
  'how-do-i-approach-guide-spacing-for-a-multi-piece-surf-rod': [1, 'See Studio set out a guide spacing baseline'],
  'what-is-a-spiral-wrapped-casting-rod': [2, 'Watch the spiral layout demonstration'],
  'how-do-i-choose-left-or-right-spiral-orientation': [2, 'Watch the spiral layout demonstration'],
  'what-is-an-offset-stripper-guide': [2, 'Watch the guide orientation demonstration, offset stripper included'],
  'how-do-i-use-a-grip-wrap-calculator': [4, 'See the Grip Wrap Calculator'],
  'how-should-i-measure-a-tapered-grip': [5, 'See the Grip Wrap Calculator on a tapered grip'],
  'how-do-i-convert-circumference-to-diameter': [6, 'See Diameter & Circumference in Studio'],
  'what-is-the-kr-concept-guide-system': [7, 'Watch the KR Guide Layout demonstration'],
  'diamond-cross-wrap-layout': [8, 'Explore Thread Design Studio'],
};
const demoUrl = (chapter) => `/?demo&tour=workshop&chapter=${chapter}`;
function demoInvitation(article) {
  const link = DEMO_LINKS[article.id];
  if (!link) return '';
  const [chapter, label] = link;
  return `      <p class="knowledge-demo-link"><a href="${escapeHtml(demoUrl(chapter))}">${escapeHtml(label)}</a><span>Studio's Workshop demonstration, from its ${escapeHtml(WORKSHOP_DEMO_CHAPTERS[chapter - 1])} chapter. Fictional data, no account needed.</span></p>
`;
}

// Diagrams are K-Labs SVG files served as images (no script runs in an <img>), never inline markup from article data.
const FIGURE_SRC = /^\/assets\/knowledge\/[a-z0-9-]+\.svg$/;
// A glossary term may link to the Knowledge Base page that explains it (an article or a guide chapter).
// Each glossary term has a stable anchor, so articles can link a term to its definition.
const termAnchor = (term) => `term-${term.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
const GLOSSARY_HREF = /^\/knowledge\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?$/;
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const articleUrl = (article) => `${SECTION}${article.id}/`;
const categoryUrl = (category) => `${SECTION}category/${category.id}/`;
const published = (articles) => articles.filter((a) => a.status === 'verified');
const humanDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const jsonLd = (data) => `  <script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// Reuse the exact guarded Studio loader on every public page, including guide chapters.
const shell = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const analytics = shell.match(/  <!-- Cloudflare Web Analytics:[\s\S]*?<!-- End Cloudflare Web Analytics -->/g);
if (!analytics || analytics.length !== 1) throw new Error('Expected one Studio analytics loader');

// Social preview image (pattern P3). Social platforms do not render SVG, so every diagram has a 1200 × 630 PNG card at
// /assets/knowledge/social/<diagram name>.png. A page uses the card of its first figure, or the Knowledge Base default.
const SOCIAL_DIR = '/assets/knowledge/social/';
const DEFAULT_SOCIAL = { src: `${SOCIAL_DIR}knowledge-base.png`, alt: 'K-Labs Studio Rod Building Knowledge Base' };
function socialImage(article) {
  const blocks = (article && article.sections || []).flatMap((s) => s.blocks || []);
  const fig = blocks.find((b) => b.type === 'figure');
  if (!fig) return DEFAULT_SOCIAL;
  if (!FIGURE_SRC.test(fig.src || '')) throw new Error(`${article.id}: figure source must be a K-Labs diagram under /assets/knowledge/: ${fig.src}`);
  const src = `${SOCIAL_DIR}${path.basename(fig.src, '.svg')}.png`;
  if (!fs.existsSync(path.join(__dirname, '..', src))) throw new Error(`${article.id}: missing social card ${src}`);
  return { src, alt: fig.alt };
}

const glossaryItems = (article) => (article.sections || []).flatMap((s) => s.blocks || []).filter((b) => b.type === 'glossary').flatMap((b) => b.items || []);

function head({ title, description, canonical, type, image = DEFAULT_SOCIAL }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${SITE}${canonical}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="K-Labs Studio" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${SITE}${canonical}" />
  <meta property="og:image" content="${SITE}${image.src}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeHtml(image.alt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#020303" />
  <link rel="icon" href="/assets/logo.svg" type="image/svg+xml" />
  <script src="/js/appearance.js"></script>
  <!-- Cloudflare Web Analytics -->
${analytics[0].slice(analytics[0].indexOf('  <script>'))}
  <link rel="stylesheet" href="/css/theme.css" />
  <link rel="stylesheet" href="/css/appearance.css" />
  <link rel="stylesheet" href="/css/layout.css" />
  <link rel="stylesheet" href="/css/studio.css" />
  <link rel="stylesheet" href="/css/knowledge.css" />`;
}
const topbar = `  <header class="topbar">
    <a class="brand-lockup" href="${SECTION}">
      <img src="/assets/logo.svg" alt="K-Labs" class="brand-mark" />
      <span class="brand-copy"><strong>K-Labs Studio</strong><small>KNOWLEDGE BASE</small></span>
    </a>
    <a class="knowledge-back-to-studio" href="/">Back to Studio</a>
  </header>`;
const footer = `    <p class="knowledge-public__studio">Written by K-Labs for rod builders. <a href="/knowledge/#about-klabs">About Kevin and K-Labs</a>. <a href="/">K-Labs Studio</a> is our custom rod building suite: <a href="${INTRO_PAGE}">see what it does</a>.</p>`;
function breadcrumbLd(trail) {
  return { '@type': 'BreadcrumbList', itemListElement: trail.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${url}` })) };
}

function articleRow(article, categories, readMinutes) {
  const category = categories.find((c) => c.id === article.category);
  return `        <a class="workshop-tool-launch workshop-tool-launch--landing knowledge-row" href="${articleUrl(article)}">
          <h3 class="workshop-tool-launch__title knowledge-row__title">${escapeHtml(article.title)}</h3>
          <span class="workshop-tool-launch__meta">${escapeHtml(article.summary)}</span>
          <span class="knowledge-row__detail">${escapeHtml(category ? category.title : '')} · ${readMinutes(article)} min read</span>
        </a>`;
}
function glossaryRow(article, termCount) {
  return `        <a class="workshop-tool-launch workshop-tool-launch--landing knowledge-row" href="${articleUrl(article)}">
          <h3 class="workshop-tool-launch__title knowledge-row__title">${escapeHtml(article.title)}</h3>
          <span class="workshop-tool-launch__meta">An A–Z reference to rod building terminology.</span>
          <span class="knowledge-row__detail">1 article · ${termCount} terms</span>
        </a>`;
}
function categoryRow(category, count) {
  return `        <a class="workshop-tool-launch workshop-tool-launch--landing knowledge-row" href="${categoryUrl(category)}">
          <h3 class="workshop-tool-launch__title knowledge-row__title">${escapeHtml(category.title)}</h3>
          <span class="workshop-tool-launch__meta">${escapeHtml(category.meta)}</span>
          <span class="knowledge-row__detail">${plural(count, 'article')}</span>
        </a>`;
}

function block(b, articleId, articleParagraph) {
  if (b.type === 'p') {
    const text = articleParagraph(articleId, b.text, b).map(({ text, href }) => href
      ? `<a class="knowledge-article__citation" href="${escapeHtml(href)}">${escapeHtml(text)}</a>`
      : escapeHtml(text)).join('');
    return `        <p>${text}</p>`;
  }
  if (b.type === 'subheading') return `        <h3 class="knowledge-article__subheading">${escapeHtml(b.text)}</h3>`;
  if (b.type === 'table') {
    if (b.layout !== undefined && b.layout !== 'stack') throw new Error(`Unknown table layout: ${b.layout}`);
    const caption = escapeHtml(b.caption);
    const headers = b.columns.map((c) => `<th scope="col">${escapeHtml(c)}</th>`).join('');
    const rows = b.rows.map(([label, ...cells]) =>
      `              <tr><th scope="row">${escapeHtml(label)}</th>${cells.map((c, i) => `<td data-label="${escapeHtml(b.columns[i + 1])}">${escapeHtml(c)}</td>`).join('')}</tr>`);
    const tableClass = b.layout === 'stack' ? 'knowledge-table knowledge-table--stack' : 'knowledge-table';
    return `        <div class="${tableClass}" role="region" aria-label="${caption}" tabindex="0">
          <table>
            <caption>${caption}</caption>
            <thead><tr>${headers}</tr></thead>
            <tbody>
${rows.join('\n')}
            </tbody>
          </table>
        </div>`;
  }
  if (b.type === 'figure') {
    if (!FIGURE_SRC.test(b.src || '')) throw new Error(`${articleId}: figure source must be a K-Labs diagram under /assets/knowledge/: ${b.src}`);
    return `        <figure class="knowledge-figure">
          <img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.alt)}" width="${Number(b.width) || 720}" height="${Number(b.height) || 360}" loading="lazy" decoding="async" />
          <figcaption>${escapeHtml(b.caption)} <a class="knowledge-figure__full" href="${escapeHtml(b.src)}">Open full size</a></figcaption>
        </figure>`;
  }
  if (b.type === 'caution') return `        <p class="knowledge-article__caution"><strong>Caution. </strong>${escapeHtml(b.text)}</p>`;
  if (b.type === 'glossary-index') return `        <nav class="knowledge-glossary-index" aria-label="Glossary letters">${b.items.map((item) => `<a href="#${escapeHtml(item.id)}">${escapeHtml(item.letter)}</a>`).join('')}</nav>`;
  if (b.type === 'glossary') return `        <div class="knowledge-glossary">\n${b.items.map((item) => {
    if (item.href !== undefined && !GLOSSARY_HREF.test(item.href)) throw new Error(`${articleId}: glossary link must be a Knowledge Base page: ${item.href}`);
    const term = item.href ? `<a class="knowledge-article__citation" href="${escapeHtml(item.href)}">${escapeHtml(item.term)}</a>` : escapeHtml(item.term);
    return `          <p class="knowledge-glossary__entry" id="${termAnchor(item.term)}"><strong>${term}</strong> — ${escapeHtml(item.definition)}</p>`;
  }).join('\n')}\n        </div>`;
  const tag = b.type === 'steps' ? 'ol' : 'ul';
  const cls = b.type === 'steps' ? 'knowledge-article__steps' : 'knowledge-article__list';
  return `        <${tag} class="${cls}">\n${b.items.map((i) => `          <li>${escapeHtml(i)}</li>`).join('\n')}\n        </${tag}>`;
}

function articlePage(article, all, { CATEGORIES, readMinutes, articleParagraph }) {
  const category = CATEGORIES.find((c) => c.id === article.category)
    || (article.id === 'rod-building-glossary' && article.category === 'glossary' ? { id: 'glossary', title: 'Glossary' } : null);
  if (!category) throw new Error(`${article.id}: unknown article category`);
  const related = (article.related || []).map((id) => all.find((a) => a.id === id)).filter(Boolean);
  const description = article.metaDescription || article.summary;
  const title = article.seoTitle || `${article.title} | K-Labs Studio`;
  const image = socialImage(article);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: article.title, description, image: `${SITE}${image.src}`, dateModified: article.updated,
        ...(article.published ? { datePublished: article.published } : {}),
        articleSection: category.title, mainEntityOfPage: `${SITE}${articleUrl(article)}`,
        author: { '@type': 'Organization', name: 'K-Labs', url: 'https://klabs.co.nz/' }, publisher: { '@type': 'Organization', name: 'K-Labs', url: 'https://klabs.co.nz/' } },
      ...(glossaryItems(article).length ? [{ '@type': 'DefinedTermSet', '@id': `${SITE}${articleUrl(article)}#terms`, name: article.title, url: `${SITE}${articleUrl(article)}`,
        hasDefinedTerm: glossaryItems(article).map((i) => ({ '@type': 'DefinedTerm', '@id': `${SITE}${articleUrl(article)}#${termAnchor(i.term)}`, name: i.term, description: i.definition, ...(i.href ? { url: `${SITE}${i.href}` } : {}) })) }] : []),
      breadcrumbLd(article.category === 'glossary'
        ? [['Knowledge Base', SECTION], [article.title, articleUrl(article)]]
        : [['Knowledge Base', SECTION], [category.title, categoryUrl(category)], [article.title, articleUrl(article)]]),
    ],
  };
  return `${head({ title, description, canonical: articleUrl(article), type: 'article', image })}
${jsonLd(ld)}
</head>
<body class="knowledge-public">
${topbar}
  <main class="knowledge-public__main">
    <nav class="knowledge-crumbs" aria-label="Breadcrumb"><a href="${SECTION}">Knowledge Base</a>${article.category === 'glossary' ? '' : `<span aria-hidden="true">›</span><a href="${categoryUrl(category)}">${escapeHtml(category.title)}</a>`}</nav>
    <article class="knowledge-article">
      <p class="knowledge-article__kicker">${escapeHtml(category.title)} · ${readMinutes(article)} min read · Updated <time datetime="${escapeHtml(article.updated)}">${humanDate(article.updated)}</time></p>
      <h1 class="knowledge-article__title">${escapeHtml(article.title)}</h1>
      <div class="knowledge-article__brief">
        <span class="knowledge-article__label">In brief</span>
        <p>${escapeHtml(article.summary)}</p>
      </div>
${article.sections.map((s) => `      <section${s.id ? ` id="${escapeHtml(s.id)}"` : ''} class="knowledge-article__section">
        <h2 class="knowledge-article__heading">${escapeHtml(s.heading)}</h2>
${s.blocks.map((b) => block(b, article.id, articleParagraph)).join('\n')}
      </section>`).join('\n')}
${demoInvitation(article)}${related.length ? `      <section class="knowledge-article__section">
        <h2 class="knowledge-article__heading">Related articles</h2>
        <div class="knowledge-related">
${related.map((r) => `          <a class="knowledge-related__card" href="${articleUrl(r)}">${escapeHtml(r.title)}</a>`).join('\n')}
        </div>
      </section>
` : ''}    </article>
    <a class="knowledge-more" href="${article.category === 'glossary' ? SECTION : categoryUrl(category)}">${article.category === 'glossary' ? 'Back to Knowledge Base' : `More in ${escapeHtml(category.title)}`} ›</a>
${footer}
  </main>
</body>
</html>
`;
}

function categoryPage(category, list, { CATEGORIES, readMinutes }) {
  const sorted = [...list].sort((a, b) => a.title.localeCompare(b.title));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: category.title, description: category.intro, url: `${SITE}${categoryUrl(category)}` },
    breadcrumbLd([['Knowledge Base', SECTION], [category.title, categoryUrl(category)]]),
  ] };
  return `${head({ title: `${category.title} | K-Labs Rod Building Knowledge Base`, description: category.intro, canonical: categoryUrl(category), type: 'website' })}
${jsonLd(ld)}
</head>
<body class="knowledge-public">
${topbar}
  <main class="knowledge-public__main">
    <nav class="knowledge-crumbs" aria-label="Breadcrumb"><a href="${SECTION}">Knowledge Base</a></nav>
    <div class="knowledge-public__intro">
      <h1>${escapeHtml(category.title)}</h1>
      <p>${escapeHtml(category.intro)}</p>
    </div>
    <section class="knowledge-section" aria-label="${escapeHtml(category.title)} articles">
      <p class="knowledge-count">${plural(sorted.length, 'article')}</p>
      <div class="knowledge-list">
${sorted.map((a) => articleRow(a, CATEGORIES, readMinutes)).join('\n')}
      </div>
    </section>
${footer}
  </main>
</body>
</html>
`;
}

function indexPage(articles, { CATEGORIES, readMinutes }, guide) {
  const description = 'Rod building techniques, repairs and answers from K-Labs: practical, step-by-step articles for custom fishing rod builders.';
  const topics = CATEGORIES.map((c) => ({ c, n: articles.filter((a) => a.category === c.id).length })).filter((t) => t.n);
  const latest = [...articles].filter((a) => a.id !== 'rod-building-glossary').sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title)).slice(0, LATEST);
  const glossary = articles.find((a) => a.id === 'rod-building-glossary' && a.category === 'glossary');
  const glossaryTerms = glossary ? glossary.sections.reduce((total, section) => total + section.blocks.reduce((count, block) => count + (block.type === 'glossary' ? block.items.length : 0), 0), 0) : 0;
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'K-Labs Rod Building Knowledge Base', description, url: `${SITE}${SECTION}` };
  return `${head({ title: 'Rod Building Knowledge Base | K-Labs Studio', description, canonical: SECTION, type: 'website' })}
${jsonLd(ld)}
  <script src="/js/knowledge-base.js" defer></script>
  <script src="/js/knowledge-public.js" defer></script>
</head>
<body class="knowledge-public">
${topbar}
  <main class="knowledge-public__main">
    <div class="knowledge-public__intro">
      <h1>Knowledge Base</h1>
      <p>${escapeHtml(description)}</p>
    </div>
    ${guide ? `<section class="knowledge-section rod-guide-feature">
      <a class="workshop-tool-launch workshop-tool-launch--landing knowledge-row" href="${rodGuide.GUIDE}">
        <h2 class="workshop-tool-launch__title">${escapeHtml(rodGuide.TITLE)}</h2>
        <span class="workshop-tool-launch__meta">Build your first fishing rod in ten chapters, with a worked example and worksheet.</span>
      </a>
    </section>` : ''}
    <form class="knowledge-public-search" role="search" action="${SECTION}" method="get" data-knowledge-public-search hidden>
      <input class="studio-components-shell__search" type="search" name="q" placeholder="Search articles" aria-label="Search the Knowledge Base" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" />
      <p class="knowledge-count" role="status" aria-live="polite" data-knowledge-public-status hidden></p>
    </form>
    <div class="knowledge-list" data-knowledge-public-results hidden></div>
    <section class="knowledge-section" aria-label="Browse the Knowledge Base" data-knowledge-public-browse>
      ${glossary ? `<div class="knowledge-list">${glossaryRow(glossary, glossaryTerms)}</div>` : ''}
      <h2 class="knowledge-heading" id="knowledge-topics">Topics</h2>
      <div class="knowledge-list">
${topics.map(({ c, n }) => categoryRow(c, n)).join('\n')}
      </div>
    </section>
    <section class="knowledge-section" aria-labelledby="knowledge-latest" data-knowledge-public-browse>
      <h2 class="knowledge-heading" id="knowledge-latest">Latest articles</h2>
      <div class="knowledge-list">
${latest.map((a) => articleRow(a, CATEGORIES, readMinutes)).join('\n')}
      </div>
    </section>
    <section class="knowledge-section knowledge-public__intro" id="about-klabs" aria-labelledby="about-klabs-heading">
      <h2 class="knowledge-heading" id="about-klabs-heading">About K-Labs</h2>
      <p>Kevin is the rod builder behind K-Labs in New Zealand and the creator of K-Labs Studio.</p>
      <p>The Knowledge Base combines practical workshop experience with established rod-building techniques and manufacturer reference material. Studio was developed to simplify the planning, calculations and everyday tasks involved in building custom fishing rods.</p>
      <p>K-Labs publishes these guides, with drafting and editing assistance from AI. Worked examples are illustrative unless identified as an actual build. Check manufacturer guidance and the physical rod before relying on a calculated layout.</p>
      <p><a class="knowledge-public__link" href="https://klabs.co.nz/">See the rods at K-Labs</a></p>
    </section>
${footer}
  </main>
</body>
</html>
`;
}

function sitemap(articles, categories, guide) {
  const urls = [{ loc: `${SITE}/` }, { loc: `${SITE}${INTRO_PAGE}`, lastmod: INTRO_UPDATED }];
  if (articles.length) {
    const newest = (list) => list.map((a) => a.updated).sort().pop();
    urls.push({ loc: `${SITE}${SECTION}`, lastmod: newest(articles) });
    for (const c of categories) {
      const list = articles.filter((a) => a.category === c.id);
      if (list.length) urls.push({ loc: `${SITE}${categoryUrl(c)}`, lastmod: newest(list) });
    }
    for (const a of articles) urls.push({ loc: `${SITE}${articleUrl(a)}`, lastmod: a.updated });
  }
  if (guide) {
    for (const url of [rodGuide.GUIDE, ...guide.chapters.map((page) => page.url), ...guide.extras.map((page) => page.url)]) {
      urls.push({ loc: SITE + url, lastmod: rodGuide.UPDATED });
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${escapeHtml(u.lastmod)}</lastmod>` : ''}\n  </url>`).join('\n')}
</urlset>
`;
}

// Everything the site should contain for these articles: { 'relative/path': content }.
function generate(kb, { includeGuide = true } = {}) {
  const articles = published(kb.ARTICLES);
  const guide = includeGuide && articles.length ? rodGuide.readGuide() : null;
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  for (const c of kb.CATEGORIES) if (!slug.test(c.id) || !c.intro) throw new Error(`Category ${c.id}: needs a URL-safe id and an intro`);
  const ids = new Set();
  for (const a of articles) {
    if (!slug.test(a.id) || ids.has(a.id) || RESERVED.has(a.id)) throw new Error(`Invalid, reserved or duplicate article id: ${a.id}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.updated || '')) throw new Error(`${a.id}: updated must be YYYY-MM-DD`);
    if (a.published != null && (!/^\d{4}-\d{2}-\d{2}$/.test(a.published) || a.published > a.updated))
      throw new Error(`${a.id}: publication date must not follow the modification date`);
    const standaloneGlossary = a.id === 'rod-building-glossary' && a.category === 'glossary';
    if (!kb.CATEGORIES.some((c) => c.id === a.category) && !standaloneGlossary) throw new Error(`${a.id}: unknown category`);
    ids.add(a.id);
  }
  // Related links point only at published articles; a draft is never linked from a public page.
  const visible = articles.map((a) => ({ ...a, related: (a.related || []).filter((id) => ids.has(id)) }));
  const files = { 'sitemap.xml': sitemap(visible, kb.CATEGORIES, guide) };
  if (visible.length) {
    files['knowledge/index.html'] = indexPage(visible, kb, guide);
    if (guide) Object.assign(files, rodGuide.renderGuide(guide, { head, topbar, escapeHtml, jsonLd, breadcrumbLd, SITE, footer, DEFAULT_SOCIAL }));
    for (const c of kb.CATEGORIES) {
      const list = visible.filter((a) => a.category === c.id);
      if (list.length) files[`knowledge/category/${c.id}/index.html`] = categoryPage(c, list, kb);
    }
    for (const a of visible) files[`knowledge/${a.id}/index.html`] = articlePage(a, visible, kb);
    files[MANIFEST] = Object.keys(files).filter((f) => f.startsWith('knowledge/')).concat(MANIFEST).sort().join('\n') + '\n';
  }
  return files;
}

// Writes the files; removes only pages this script itself generated earlier (listed in the manifest), and then any
// folders under knowledge/ that this left empty.
function write(root, files) {
  const manifestPath = path.join(root, MANIFEST);
  const previous = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8').split('\n').filter(Boolean) : [];
  const knowledgeDir = path.join(root, 'knowledge');
  for (const rel of previous) {
    if (!rel.startsWith('knowledge/') || rel.includes('..') || files[rel] !== undefined) continue;
    const abs = path.join(root, rel);
    if (fs.existsSync(abs)) fs.unlinkSync(abs);
    for (let dir = path.dirname(abs); dir.startsWith(knowledgeDir) && fs.existsSync(dir) && !fs.readdirSync(dir).length; dir = path.dirname(dir)) fs.rmdirSync(dir);
  }
  for (const [rel, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), content);
  }
}

module.exports = { FIGURE_SRC, GLOSSARY_HREF, termAnchor, SOCIAL_DIR, DEFAULT_SOCIAL, socialImage, SITE, SECTION, MANIFEST, generate, write, escapeHtml, humanDate, DEMO_LINKS, WORKSHOP_DEMO_CHAPTERS, demoUrl };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const kb = require(path.join(root, 'js/knowledge-base.js'));
  const files = generate(kb);
  write(root, files);
  const pages = Object.keys(files).filter((f) => f.endsWith('.html'));
  const skipped = kb.ARTICLES.filter((a) => a.status !== 'verified').length;
  console.log(`Knowledge pages: ${pages.length} published (${pages.join(', ') || 'none'}); ${skipped} unverified article(s) skipped (drafts belong in the private store); sitemap.xml updated.`);
}
