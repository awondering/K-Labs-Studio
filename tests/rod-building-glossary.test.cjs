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

test('the public static page is indexable, includes all terms and provides working A–Z anchors',()=>{
  const output=pages.generate(kb);
  const page=output[`knowledge/${id}/index.html`];
  assert.ok(page);
  assert.match(page,/<link rel="canonical" href="https:\/\/studio\.klabs\.co\.nz\/knowledge\/rod-building-glossary\/" \/>/);
  assert.match(page,/<meta name="robots" content="index, follow" \/>/);
  assert.match(page,/<nav class="knowledge-glossary-index" aria-label="Glossary letters">/);
  assert.match(page,/href="#glossary-a">A<\/a>/);
  assert.match(page,/href="#glossary-z">Z<\/a>/);
  for(const {term,definition} of terms){
    assert.ok(page.includes(`<strong>${pages.escapeHtml(term)}</strong> — ${pages.escapeHtml(definition)}`),term);
  }
  assert.ok(letters.every((letter)=>page.includes(`id="glossary-${letter.toLowerCase()}"`)));
  assert.ok(output['knowledge/index.html'].includes(`/knowledge/${id}/`));
  assert.ok(output['knowledge/category/techniques/index.html'].includes(`/knowledge/${id}/`));
  assert.ok(output['sitemap.xml'].includes(`<loc>https://studio.klabs.co.nz/knowledge/${id}/</loc>`));
  assert.doesNotMatch(page,/Create Account|Sign In|Subscribe/);
});
