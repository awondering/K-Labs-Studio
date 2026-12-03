const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

test('Q62 keeps one standard Create Account action and marks only the current signup flow', () => {
  const read = (file) => readFileSync(join(__dirname, '..', file), 'utf8');
  const html = read('index.html').match(/<form id="authSignUpForm"[\s\S]*?<\/form>/)[0];
  assert.doesNotMatch(html, /type="checkbox"|signUpFollowUp/);
  assert.deepEqual([...html.matchAll(/<button id="([^"]+)"[^>]*type="submit"/g)].map(match => match[1]), ['authSignUp']);
  assert.match(read('js/supabase-client.js'), /registration_follow_up_version: 3/);
  assert.doesNotMatch(read('js/supabase-client.js'), /registration_follow_up_v[12]|signUpFollowUp/);
});

test('Q62 renders the approved subject, personal greeting, fallback and opt-out', async () => {
  const { registrationFollowUpMessage } = await import('../supabase/functions/_shared/registration-follow-up.mjs');
  const message = registrationFollowUpMessage('Aroha <');
  assert.equal(message.subject, 'Can we help with K-Labs Studio?');
  assert.match(message.text, /^Hi Aroha <,[\s\S]*I just wanted to check whether you need any assistance getting started or completing your subscription\.[\s\S]*If you have any questions, please feel free to get in touch\.[\s\S]*Kind regards,\nKevin\nK-Labs Studio/);
  assert.match(message.html, /Hi Aroha &lt;,/);
  const authTemplate = readFileSync(join(__dirname, '../supabase/templates/confirm-signup.html'), 'utf8');
  for (const designToken of ['bgcolor="#060708"', 'bgcolor="#0d1012"', 'border:1px solid #242a2d',
    'font-family:-apple-system,BlinkMacSystemFont', 'padding:36px 34px',
    'https://studio.klabs.co.nz/assets/email/k-labs-studio-mark-144.png']) {
    assert.ok(authTemplate.includes(designToken) && message.html.includes(designToken), designToken);
  }
  assert.match(message.text, /K-Labs Studio\nWaitakaruru, Thames RD6\nWaikato, New Zealand\nkevin@klabs\.co\.nz$/);
  assert.match(message.html, /K-Labs Studio<br>Waitakaruru, Thames RD6<br>Waikato, New Zealand<br>\s*<a href="mailto:kevin@klabs\.co\.nz\?subject=Unsubscribe/);
  assert.match(registrationFollowUpMessage('').text, /^Hi there,/);
});

test('Q62 dispatch authenticates, checks eligibility and retries with the same Resend request', async () => {
  const { createRegistrationFollowUpWorker } = await import('../supabase/functions/_shared/registration-follow-up.mjs');
  const workerSecret = 'synthetic-scheduler-secret-at-least-32';
  let queued;
  const requests = [];
  const calls = [];
  const handler = createRegistrationFollowUpWorker({
    workerSecret, apiKey: 'synthetic-api-key', from: 'K-Labs Studio <sender@example.test>',
    serviceClient: { async rpc(name, args) {
      calls.push(name);
      if (name.includes('_claim_')) {
        const data = queued;
        queued = null;
        return { data };
      }
      if (name.includes('_prepare_')) return { data: args.p_user_id === 'ineligible' ? null :
        { email: 'synthetic-builder@example.test', first_name: 'Aroha' } };
      assert.ok(name.includes('_finish_'));
      return { data: args.p_suppressed ? 'suppressed' : args.p_message_id ? 'accepted' : 'pending' };
    } },
    async fetchImpl(_url, options) {
      const payload = JSON.parse(options.body);
      assert.equal(payload.reply_to, 'kevin@klabs.co.nz');
      assert.deepEqual(payload.to, ['synthetic-builder@example.test']);
      requests.push([options.headers['Idempotency-Key'], payload]);
      return requests.length === 1 ? Response.json({}, { status: 503 }) : Response.json({ id: 'synthetic-message' });
    },
    log: { error() {} }
  });
  const request = (secret, method = 'POST') => new Request('https://fixture.test', {
    method, headers: { 'x-studio-notice-secret': secret }
  });
  assert.equal((await handler(request(workerSecret, 'GET'))).status, 405);
  assert.equal((await handler(request('wrong'))).status, 401);
  assert.deepEqual(calls, []);
  queued = { id: 'ineligible', lease: 'first' };
  assert.equal((await (await handler(request(workerSecret))).json()).suppressed, 1);
  assert.equal(requests.length, 0);
  queued = { id: 'eligible', lease: 'second' };
  assert.equal((await (await handler(request(workerSecret))).json()).pending, 1);
  queued = { id: 'eligible', lease: 'third' };
  assert.equal((await (await handler(request(workerSecret))).json()).accepted, 1);
  assert.equal(requests[0][0], 'klabs-registration-follow-up-eligible');
  assert.deepEqual(requests[1], requests[0]);
});
