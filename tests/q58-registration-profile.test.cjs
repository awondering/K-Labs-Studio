// Q58 Registration Name & Country: shared profile module, Create Account rules and the informational-only guarantee.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const auth = read('js/supabase-client.js');
const moduleSource = read('js/account-profile.js');

function loadProfile() {
  const window = {};
  const document = { readyState: 'complete', getElementById: () => null };
  vm.runInNewContext(moduleSource, { window, document, Intl, setTimeout, CustomEvent: class {}, console });
  return window.KLABS_PROFILE;
}
// Values made inside the vm context are compared by content.
const plain = (value) => JSON.parse(JSON.stringify(value));

test('country list: every ISO 3166-1 country, English names, New Zealand by default', () => {
  const p = loadProfile();
  assert.equal(p.COUNTRIES.length, 249);
  assert.equal(new Set(p.COUNTRIES.map((c) => c.code)).size, 249);
  assert.equal(p.DEFAULT_COUNTRY, 'NZ');
  assert.equal(p.countryName('NZ'), 'New Zealand');
  assert.equal(p.countryName('au'), 'Australia');
  assert.equal(p.countryName('US'), 'United States');
  assert.equal(p.isCountry('GB'), true);
  assert.equal(p.isCountry('XX'), false);
  assert.equal(p.isCountry('New Zealand'), false);
});

test('country search: prefix matches first, accents ignored, ISO code accepted', () => {
  const p = loadProfile();
  assert.equal(p.search('new z')[0].code, 'NZ');
  assert.equal(p.search('zeal')[0].code, 'NZ');
  assert.equal(p.search('nz')[0].code, 'NZ');
  assert.ok(p.search('cote').some((c) => c.code === 'CI'), 'Côte d’Ivoire found without accents');
  assert.ok(p.search('aland').some((c) => c.code === 'AX'), 'Åland found without accents');
  assert.deepEqual(plain(p.search('zzzz')), []);
  assert.equal(p.search('').length, 249);
});

test('validation: both Full Name and a listed Country are required', () => {
  const p = loadProfile();
  assert.equal(p.validate('Aroha Te Rangi', 'NZ'), '');
  assert.equal(p.validate('  José   García ', 'ES'), '');
  assert.equal(p.validate('', 'NZ'), 'Enter your full name.');
  assert.equal(p.validate('   ', 'NZ'), 'Enter your full name.');
  assert.equal(p.validate('A', 'NZ'), 'Enter your full name.');
  assert.equal(p.validate('12345', 'NZ'), 'Enter your full name.');
  assert.equal(p.validate('x'.repeat(121), 'NZ'), 'Full name must be 120 characters or fewer.');
  assert.equal(p.validate('Aroha Te Rangi', ''), 'Choose your country from the list.');
  assert.equal(p.validate('Aroha Te Rangi', 'Narnia'), 'Choose your country from the list.');
  assert.equal(p.cleanName('  Jean   Dupont '), 'Jean Dupont');
});

test('existing accounts without details read as incomplete, never as blocked', () => {
  const p = loadProfile();
  assert.deepEqual(plain(p.profileOf({ user_metadata: {} })), { name: '', code: '', complete: false });
  assert.deepEqual(plain(p.profileOf({ user_metadata: { full_name: ' Sam  Lee ', country_code: 'au' } })), { name: 'Sam Lee', code: 'AU', complete: true });
  assert.deepEqual(plain(p.profileOf(null)), { name: '', code: '', complete: false });
  // Nothing in the access or billing path reads the profile.
  for (const file of ['js/billing.js', 'js/public-entry.js']) assert.doesNotMatch(read(file), /KLABS_PROFILE|country_code|full_name/, file);
});

test('Create Account has required Full Name and searchable Country fields before Email', () => {
  const form = html.match(/<form id="authSignUpForm"[\s\S]*?<\/form>/)[0];
  assert.match(form, /Full name\s*<input id="signUpFullName" type="text" autocomplete="name"[^>]*maxlength="120" required>/);
  assert.match(form, /<label for="signUpCountry">Country<\/label>\s*<input id="signUpCountry" type="text"[^>]*required>\s*<ul id="signUpCountryList" class="country-picker__list" hidden><\/ul>/);
  assert.ok(form.indexOf('signUpFullName') < form.indexOf('signUpCountry'));
  assert.ok(form.indexOf('signUpCountry') < form.indexOf('signUpEmail'));
  // Loaded before the sign-in code, and cached with the app shell.
  assert.ok(html.indexOf('js/account-profile.js') < html.indexOf('js/supabase-client.js'));
  assert.match(read('service-worker.js'), /'js\/account-profile\.js',/);
});

test('sign-up validates name and country before calling Supabase, then sends them as the new user’s sign-up data', () => {
  const body = auth.match(/async function klabsSignUp\(\) \{[\s\S]*?\n\}/)[0];
  const check = body.indexOf('profile.validate(fullName, countryCode)');
  const call = body.indexOf('auth.signUp(');
  assert.ok(check > 0 && call > check, 'validation precedes account creation');
  assert.match(body, /if \(profileProblem\) \{\s*message\.textContent = profileProblem;\s*return;\s*\}/);
  assert.match(body, /data: \{ full_name: fullName, country_code: countryCode \}/);
  assert.match(body, /\.\.\.\(klabsAuthRedirectOptions\("emailRedirectTo"\) \|\| \{\}\)/, 'verification redirect kept');
  // The existing email, password and verification messages are unchanged.
  assert.match(body, /Enter a valid email address\./);
  assert.match(body, /Password must be at least 6 characters\./);
  assert.match(body, /Check your email \(" \+ email \+ "\) for a verification link\./);
});

test('Settings lets existing accounts add their details without re-registering; country never reaches billing', () => {
  const form = html.match(/<form id="settingsProfileForm"[\s\S]*?<\/form>/)[0];
  assert.match(form, /Your details/);
  assert.match(form, /Add your full name and country to complete your account\. Your Studio access is not affected\./);
  assert.match(form, /id="settingsProfileSave" class="ghost-action settings-context-action" type="submit">SAVE DETAILS</);
  assert.ok(html.indexOf('id="settingsProfileForm"') > html.indexOf('id="settingsAccountCard"'));
  assert.match(moduleSource, /auth\.updateUser\(\{ data: \{ full_name: fullName, country_code: code \} \}\)/);
  assert.match(auth, /window\.KLABS_PROFILE\?\.renderSettings\(session\.user\);/);
  assert.match(auth, /window\.KLABS_PROFILE\?\.renderSettings\(null\);/);
  for (const dir of ['supabase/functions/billing-checkout', 'supabase/functions/stripe-webhook', 'supabase/functions/billing-portal']) {
    for (const file of fs.readdirSync(path.join(root, dir))) assert.doesNotMatch(read(`${dir}/${file}`), /country_code|full_name|user_metadata/, `${dir}/${file}`);
  }
});

test('the register migration is owner-only, additive and has a rollback', () => {
  const m = read('supabase/migrations/20261201000000_q58_registration_profile.sql');
  assert.match(m, /perform public\.klabs_require_owner\(\);/);
  assert.match(m, /full_name text, country_code text\n\)/);
  assert.match(m, /revoke all on function public\.admin_list_builders\(text, text, integer, integer\) from public, anon;/);
  assert.doesNotMatch(m, /update |insert into|delete from|alter table/i);
  assert.ok(fs.existsSync(path.join(root, 'supabase/rollback/q58_registration_profile_rollback.sql')));
});
