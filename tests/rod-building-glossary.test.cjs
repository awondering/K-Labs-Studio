const assert=require('node:assert/strict');
const {test}=require('node:test');
const kb=require('../js/knowledge-base.js');
const pages=require('../scripts/build-knowledge-pages.cjs');

const id='rod-building-glossary';
const glossary=kb.ARTICLES.find((article)=>article.id===id);
const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const termSections=glossary.sections.filter((section)=>/^glossary-[a-z]$/.test(section.id));
const terms=termSections.flatMap((section)=>section.blocks[0].items.map((item)=>({letter:section.heading,...item})));

test('the supplied glossary is complete, unique and alphabetically ordered A–Z',()=>{
  assert.ok(glossary);
  assert.equal(glossary.status,'verified');
  assert.equal(glossary.title,'Rod Building Glossary');
  assert.equal(terms.length,287);
  assert.equal(new Set(terms.map((item)=>item.term.toLocaleLowerCase())).size,287);
  assert.deepEqual(termSections.map((section)=>section.heading),letters);
  for(const section of termSections){
    const entries=section.blocks[0].items;
    assert.equal(section.blocks[0].type,'glossary');
    assert.ok(entries.every((entry)=>entry.term[0].toLocaleUpperCase()===section.heading),section.heading);
    assert.deepEqual(entries.map((entry)=>entry.term),[...entries.map((entry)=>entry.term)].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})),section.heading);
  }
  assert.equal(terms[0].term,'Action');
  assert.equal(terms.at(-1).term,'Zigzag Wrap');
});

test('the existing Studio Knowledge Base search finds glossary terms',()=>{
  for(const query of ['rod building glossary','action angle','inside diameter','reel seat hood','winding check diameter','zigzag wrap']){
    assert.ok(kb.search(query).some((result)=>result.article.id===id),query);
  }
});

test('glossary has its own first card in public and Workshop Knowledge Base, not under Techniques or Latest Articles',()=>{
  assert.deepEqual(kb.CATEGORIES.map((category)=>category.title),['FAQs','Techniques','Troubleshooting','Component Selection','Repairs','Product & Technology Updates']);
  assert.equal(glossary.category,'glossary');
  assert.equal(kb.ARTICLES.filter((article)=>article.category==='glossary').length,1);

  const files=pages.generate(kb);
  const landing=files['knowledge/index.html'];
  const browse=landing.slice(landing.indexOf('aria-label="Browse the Knowledge Base"'),landing.indexOf('aria-labelledby="knowledge-latest"'));
  const cardTitles=[...browse.matchAll(/class="workshop-tool-launch__title knowledge-row__title">([^<]+)<\/h3>/g)].map((match)=>match[1]);
  assert.deepEqual(cardTitles,['Rod Building Glossary',...kb.CATEGORIES.map((category)=>pages.escapeHtml(category.title))]);
  assert.match(browse,/An A–Z reference to rod building terminology\./);
  assert.match(browse,/1 article · 287 terms/);
  assert.doesNotMatch(files['knowledge/category/techniques/index.html'],/href="\/knowledge\/rod-building-glossary\/"/);
  assert.doesNotMatch(files['knowledge/index.html'].slice(files['knowledge/index.html'].indexOf('id="knowledge-latest"')),/href="\/knowledge\/rod-building-glossary\/"/);
  assert.equal((files['sitemap.xml'].match(/https:\/\/studio\.klabs\.co\.nz\/knowledge\/rod-building-glossary\//g)||[]).length,1);
  assert.doesNotMatch(files['sitemap.xml'],/knowledge\/category\/glossary/);

  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../js/knowledge-base.js'),'utf8');
  const home=source.slice(source.indexOf('function renderHome('),source.indexOf('function renderResults('));
  assert.ok(home.indexOf("article.id==='rod-building-glossary'")<home.indexOf('for(const category of CATEGORIES)'));
  assert.match(home,/An A–Z reference to rod building terminology\./);
  assert.match(home,/1 article · \$\{count\} terms/);
});

test('the public static page is indexable, includes all terms and provides working A–Z anchors',()=>{
  const output=pages.generate(kb);
  const page=output[`knowledge/${id}/index.html`];
  assert.ok(page);
  assert.match(page,/<link rel="canonical" href="https:\/\/studio\.klabs\.co\.nz\/knowledge\/rod-building-glossary\/" \/>/);
  assert.match(page,/<meta name="robots" content="index, follow" \/>/);
  assert.match(page,/<nav class="knowledge-glossary-index" aria-label="Glossary letters">/);
  assert.match(page,/href="#glossary-a">A<\/a>/);
  assert.match(page,/href="#glossary-z">Z<\/a>/);
  // A term that has its own explanation links to it (remediation spec §7.2); the rest are plain.
  for(const {term,definition,href} of terms){
    const shown=href?`<a class="knowledge-article__citation" href="${pages.escapeHtml(href)}">${pages.escapeHtml(term)}</a>`:pages.escapeHtml(term);
    assert.ok(page.includes(`<strong>${shown}</strong> — ${pages.escapeHtml(definition)}`),term);
  }
  assert.ok(terms.filter((item)=>item.href).length>0,'some terms link to their explanation');
  assert.ok(letters.every((letter)=>page.includes(`id="glossary-${letter.toLowerCase()}"`)));
  assert.ok(output['knowledge/index.html'].includes(`/knowledge/${id}/`));
  assert.ok(!output['knowledge/category/techniques/index.html'].includes(`/knowledge/${id}/`));
  assert.ok(output['sitemap.xml'].includes(`<loc>https://studio.klabs.co.nz/knowledge/${id}/</loc>`));
  assert.doesNotMatch(page,/Create Account|Sign In|Subscribe/);
});
