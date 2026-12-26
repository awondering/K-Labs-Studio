'use strict';
const fs = require('node:fs');
const path = require('node:path');

const GUIDE = '/knowledge/complete-rod-building-guide/';
const TITLE = 'The Complete Guide to Custom Rod Building';
const UPDATED = '2026-12-06';
const chapterDetails = [
  ['getting-started', 'Plan the fishing job, make a hand wrapper and prepare a safe workbench.'],
  ['blank-and-components', 'Match the blank, seat, grips, guides and tip-top to the intended fishing.'],
  ['preparation-and-dry-fit', 'Inspect the blank, measure the parts in place and rehearse installation.'],
  ['grip-reamers', 'Make a tapered hand reamer and fit cork or EVA without cutting the bore oversize.'],
  ['reel-seat-arbors', 'Centre the reel seat, establish the structural bond and seal both ends.'],
  ['handle-assembly', 'Bond full and split handles, align the stack and seal bonded junctions.'],
  ['guide-selection-and-placement', 'Set out a guide train and inspect its line path under load.'],
  ['guide-thread-wrapping', 'Prepare guide feet, wrap with controlled tension and tie off with a pull-through loop.'],
  ['thread-finish', 'Mix and apply finish, manage bubbles and recognise full cure.'],
  ['final-inspection-and-testing', 'Inspect, test cast and maintain the finished fishing rod.']
];
const extras = [
  ['worksheet', 'Record the parts, dimensions, adhesive and final checks for your first rod.'],
  ['worked-example', 'Follow an illustrative 7 ft spinning rod from component selection to staged handle assembly and final checks.']
];
const figures = {
  'blank-and-components': [['winding-check', 'Two dimensions matter. Match the check bore to the blank and its outer edge to the grip shoulder.']],
  'preparation-and-dry-fit': [['component-layout', 'Lay out the physical order first, then check which end each part must enter from.']],
  'grip-reamers': [['tapered-reamer', 'Wind the abrasive in an even spiral on sound tapered stock, and leave the large end bare as a handhold. Home-made reamers are for hand use only.']],
  'reel-seat-arbors': [['arbor-seals', 'Illustrative 110 mm seat with four 15 mm bands, 10 mm clear gaps and both ends sealed completely around the blank.']],
  'guide-thread-wrapping': [
    ['starting-a-wrap', 'Trap the start tag under adjacent turns, trim it and climb the prepared foot.'],
    ['pull-through-loop', 'Both legs pass under the wraps. Feed the cut tag through the opening, pull both tails towards the start, then trim the tag clear of the blank.']
  ]
};

function readGuide() {
  const content = fs.readFileSync(path.join(__dirname, '../content/complete-rod-building-guide.md'), 'utf8');
  const [intro, ...sections] = content.trim().split(/^## /m);
  const details = [...chapterDetails, ...extras];
  if (details.length !== sections.length) throw new Error('Rod-building guide chapter inventory changed');
  const pages = sections.map((section, index) => {
    const firstLine = section.indexOf('\n');
    const [slug, description] = details[index];
    const title = section.slice(0, firstLine);
    if (index < chapterDetails.length && !title.startsWith(`${index + 1}. `)) throw new Error(`Out-of-order guide chapter: ${title}`);
    return { slug, description, title, url: `${GUIDE}${slug}/`, body: section.slice(firstLine + 1).trim() };
  });
  return { intro: intro.trim(), chapters: pages.slice(0, chapterDetails.length), extras: pages.slice(chapterDetails.length) };
}

function inline(text, esc) {
  let result = '';
  let start = 0;
  for (const match of text.matchAll(/\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:\/(?!\/)|https:\/\/)[^\s)]+)\)/g)) {
    result += esc(text.slice(start, match.index));
    result += match[1] ? `<strong>${esc(match[1])}</strong>` : `<a href="${esc(match[3])}">${esc(match[2])}</a>`;
    start = match.index + match[0].length;
  }
  return result + esc(text.slice(start));
}

function bodyHtml(body, esc) {
  return body.split(/\n\s*\n/).map((block) => {
    const lines = block.trim().split('\n');
    if (lines[0].startsWith('### ')) return `<h2 class="knowledge-article__heading">${inline(lines[0].slice(4), esc)}</h2>`;
    if (lines.every((line) => /^\d+\. /.test(line))) {
      return `<ol class="knowledge-article__steps">${lines.map((line) => `<li>${inline(line.replace(/^\d+\. /, ''), esc)}</li>`).join('')}</ol>`;
    }
    if (lines.every((line) => line.startsWith('|'))) {
      const [headers, , ...rows] = lines.map((line) => line.split('|').slice(1, -1).map((value) => inline(value.trim(), esc)));
      return `<table class="rod-guide-table"><thead><tr>${headers.map((cell) => `<th scope="col">${cell}</th>`).join('')}</tr></thead><tbody>${rows.map(([field, value]) => `<tr><th scope="row">${field}</th><td>${value}</td></tr>`).join('')}</tbody></table>`;
    }
    if (block.includes('[ ]')) {
      const [label, ...items] = block.split('[ ]');
      return `<p>${inline(label.trim(), esc)}</p><ul class="knowledge-article__list">${items.map((item) => `<li>${inline(item.trim(), esc)}</li>`).join('')}</ul>`;
    }
    return `<p>${inline(lines.join(' '), esc)}</p>`;
  }).join('\n');
}

function renderGuide(guide, { head, topbar, escapeHtml: esc, jsonLd, breadcrumbLd }) {
  const link = (url, label) => `<a href="${esc(url)}">${esc(label)}</a>`;
  const list = (pages) => pages.map((page) => `<li>${link(page.url, page.title.replace(/^\d+\. /, ''))}</li>`).join('\n');
  const pageHtml = (title, description, url, contents, nav = '') => {
    const trail = [['Knowledge Base', '/knowledge/'], [TITLE, GUIDE]];
    if (url !== GUIDE) trail.push([title, url]);
    return `${head({ title: `${title} | K-Labs Studio`, description, canonical: url, type: 'article' })}
${jsonLd({ '@context': 'https://schema.org', ...breadcrumbLd(trail) })}
</head>
<body class="knowledge-public">
${topbar}
  <main class="knowledge-public__main">
    <nav class="knowledge-crumbs" aria-label="Breadcrumb">${link('/knowledge/', 'Knowledge Base')}${url === GUIDE ? '' : `<span aria-hidden="true">›</span>${link(GUIDE, 'Complete Guide')}`}</nav>
    <article class="knowledge-article rod-guide">
      <h1 class="knowledge-article__title">${esc(title)}</h1>
      ${contents}
      ${nav}
    </article>
  </main>
</body>
</html>
`;
  };
  const files = {};
  files[`${GUIDE.slice(1)}index.html`] = pageHtml(TITLE, 'A free step-by-step guide from a bare blank to a finished fishing rod, with a build worksheet and worked spinning-rod example.', GUIDE,
    `<h2 class="knowledge-article__heading">Level 1 — Building Your First Fishing Rod</h2>
      ${bodyHtml(guide.intro, esc)}
      <p class="rod-guide-start">${link(guide.chapters[0].url, 'Start with chapter 1')}</p>
      <ol class="knowledge-article__steps">${list(guide.chapters)}</ol>
      <h2 class="knowledge-article__heading">Build along</h2>
      <ul class="knowledge-article__list">${list(guide.extras)}</ul>`);
  for (const [index, page] of [...guide.chapters, ...guide.extras].entries()) {
    const isChapter = index < guide.chapters.length;
    const previous = isChapter && guide.chapters[index - 1];
    const next = isChapter && guide.chapters[index + 1];
    const diagrams = (figures[page.slug] || []).map(([name, caption]) => `<figure class="rod-guide-figure"><img src="/assets/rod-building-guide/${name}.svg" alt="${esc(caption)}" loading="lazy"><figcaption>${esc(caption)}</figcaption></figure>`).join('\n');
    const nav = `<nav class="rod-guide-nav" aria-label="Guide navigation">${previous ? link(previous.url, 'Previous chapter') : ''}${link(GUIDE, 'Back to Guide')}${next ? link(next.url, 'Next chapter') : ''}</nav>`;
    files[`${page.url.slice(1)}index.html`] = pageHtml(page.title, page.description, page.url, bodyHtml(page.body, esc) + diagrams, nav);
  }
  return files;
}

module.exports = { GUIDE, TITLE, UPDATED, readGuide, renderGuide };
