const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const policies = read('policies/index.html');
const app = read('index.html');

test('public policy page includes every section and uses the canonical Studio logo', () => {
  for (const id of ['terms', 'privacy', 'subscriptions', 'calculations', 'contact']) {
    assert.match(policies, new RegExp(`<h2 id="${id}"`));
  }
  assert.match(policies, /<img src="\.\.\/assets\/logo\.svg"/);
  assert.doesNotMatch(policies, /<script|<form/);
  for (const [, href] of policies.matchAll(/href="\.\.\/([^"#]+)"/g)) {
    assert.ok(read(href), href);
  }
});

test('signup and rod tools link to the relevant sections without navigating away from their current state', () => {
  const signup = app.match(/<form id="authSignUpForm"[\s\S]*?<\/form>/)?.[0] || '';
  for (const id of ['terms', 'privacy']) {
    assert.match(signup, new RegExp(`href="policies/#${id}" target="_blank" rel="noopener noreferrer"`));
    assert.ok(signup.indexOf(`policies/#${id}`) < signup.indexOf('id="authSignUp"'));
  }
  assert.match(signup, /By creating an account, you agree to the .*Terms of Service/);
  assert.match(read('css/studio.css'), /#authSignUpForm > \.studio-policy-links\{\s*width:min\(100%,420px\);\s*text-align:center;\s*overflow-wrap:anywhere;/);
  assert.doesNotMatch(signup, /type="checkbox"/);
  assert.match(policies, /Where permitted, if you have not subscribed about 24 hours after verifying a new account/);
  for (const screen of ['workshopLandingScreen', 'layoutScreen']) {
    const section = app.slice(app.indexOf(`id="${screen}"`), app.indexOf('</section>', app.indexOf(`id="${screen}"`)));
    assert.match(section, /href="policies\/#calculations" target="_blank" rel="noopener noreferrer"/, screen);
  }
  const account = app.match(/<details [^>]*id="settingsAccountCard"[^>]*>[\s\S]*?<\/details>/)[0];
  assert.match(account, /id="settingsSignOut"[\s\S]*?<a href="policies\/">Studio Policies<\/a>/);
  assert.equal((app.match(/href="policies\/">Studio Policies<\/a>/g) || []).length, 1);
});

test('policy describes paid-period cancellation without an absolute refund exclusion', () => {
  assert.match(policies, /Access continues until the end of the period you have paid for/);
  assert.match(policies, /non-refundable for a change of mind or unused subscription time, except where applicable law requires otherwise/);
  assert.match(policies, /mandatory consumer rights, including any right to withdraw, receive a refund or obtain another remedy/);
  assert.match(policies, /renew[s]? automatically.*cancel before renewal/);
  assert.match(policies, /applicable right to withdraw/);
  assert.doesNotMatch(policies, /all payments are non-refundable|no refunds/i);
});

function billingHarness() {
  function node(tag) {
    return {
      tag, attrs: {}, children: [], textContent: '', dataset: {}, classList: { add() {} }, listeners: {},
      append(...items) { this.children.push(...items); },
      appendChild(item) { this.append(item); },
      replaceChildren() { this.children = []; },
      setAttribute(key, value) {
        this.attrs[key] = value;
        if (key === 'data-billing-currency') this.dataset.billingCurrency = value;
      },
      addEventListener(event, listener) { this.listeners[event] = listener; }
    };
  }
  const window = { KLABS_SUPABASE_CLIENT: { functions: { invoke() { throw new Error('Rendering must not call Stripe'); } } } };
  vm.runInNewContext(read('js/billing.js'), { window, document: { createElement: node } });
  const links = (item) => [item, ...item.children.flatMap(links)];
  return (state) => {
    const container = node('div');
    window.KLABS_BILLING.render(container, state);
    return links(container);
  };
}

test('billing renders one policy link for plans and Manage billing, with existing actions intact', () => {
  const render = billingHarness();
  for (const nodes of [render({}), render({ sub: { status: 'active', stripe_customer_id: 'synthetic' } })]) {
    const policy = nodes.filter(({ tag, attrs }) => tag === 'a' && attrs.href === 'policies/#subscriptions');
    assert.equal(policy.length, 1);
    assert.equal(policy[0].attrs.rel, 'noopener noreferrer');
    assert.equal(policy[0].attrs.target, '_blank');
    const actions = nodes.filter(({ attrs }) => 'data-billing-plan' in attrs || 'data-billing-manage' in attrs);
    assert.ok(actions.length);
    assert.ok(actions.every(({ listeners }) => typeof listeners.click === 'function'));
  }
});

test('policy navigation has spaced, themed links, one contact form link and a clear return to Studio', () => {
  assert.match(policies, /class="knowledge-back-to-studio" href="\.\.\/">Back to Studio/);
  assert.match(policies, /#subscriptions">Subscriptions and Cancellation/);
  assert.match(policies, /\.studio-policies a:any-link \{ color: var\(--ds-text-strong\)/);
  assert.match(policies, /\.studio-policies \.knowledge-crumbs \{ gap: var\(--ds-space-2\) var\(--ds-space-6\)/);
  const contacts = policies.match(/href="https:\/\/klabs\.co\.nz\/contact\/"/g);
  assert.equal(contacts.length, 1);
  const contact = policies.split('<h2 id="contact"')[1];
  assert.match(contact, /access to or correction of your personal information/);
  assert.match(contact, /request account closure/);
});

test('public pages show no personal email or telephone; the K-Labs contact form is the contact method', () => {
  const { execFileSync } = require('node:child_process');
  const root = path.join(__dirname, '..');
  const pages = execFileSync('git', ['ls-files', 'index.html', 'policies', 'knowledge', 'rod-building-software'], { cwd: root, encoding: 'utf8' })
    .split('\n').filter((file) => file.endsWith('.html'));
  assert.ok(pages.length > 100, 'every public page is checked');
  for (const file of pages) {
    const html = read(file);
    assert.doesNotMatch(html, /kevin@klabs\.co\.nz|mailto:|tel:|554\s?4660/, `${file}: no personal contact details`);
  }
  const contact = policies.split('<h2 id="contact"')[1];
  assert.match(contact, /For support, billing enquiries, subscription management, account requests or privacy matters, please use our <a href="https:\/\/klabs\.co\.nz\/contact\/">K-Labs contact form<\/a>\./);
  assert.match(policies, /replying to that email or by contacting us as described in <a href="#contact">Contact K-Labs Studio<\/a>/);
  assert.match(policies, /opt out by using the contact form below or by replying to the follow-up/);
});
