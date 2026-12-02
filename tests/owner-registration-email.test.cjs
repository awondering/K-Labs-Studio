const assert = require('node:assert/strict');
const { test } = require('node:test');

const fixture = {
  id: 'test-notice',
  lease: 'test-lease',
  registered_at: '2026-12-01T23:30:00Z',
  details: { full_name: 'Ada <Builder>', email: 'builder@example.test', country_code: 'NZ' }
};
const secret = 'synthetic-worker-secret-only-for-test';

test('registration notice has the exact subject, escaped builder details and Auckland time', async () => {
  const { registrationMessage } = await import('../supabase/functions/_shared/owner-registration-email.mjs');
  const { subject, html, text } = registrationMessage(fixture);
  assert.equal(subject, 'K-Labs Studio — New Builder Registration');
  assert.match(text, /Ada <Builder>[\s\S]*builder@example.test[\s\S]*New Zealand \(NZ\)[\s\S]*2 December 2026.*12:30/);
  assert.match(html, /Ada &lt;Builder&gt;/);
  assert.doesNotMatch(html, /<Builder>/);
});

test('worker authenticates, targets the configured owner and reuses the idempotency key on retries', async () => {
  const { createRegistrationNoticeWorker } = await import('../supabase/functions/_shared/owner-registration-email.mjs');
  let queued = fixture;
  let finish;
  let sends = 0;
  const errors = [];
  const handler = createRegistrationNoticeWorker({
    serviceClient: { async rpc(name, args) {
      if (name === 'klabs_claim_owner_registration_notice') {
        const data = queued;
        queued = null;
        return { data };
      }
      assert.equal(name, 'klabs_finish_owner_registration_notice');
      finish = args;
      return { data: args.p_message_id ? 'accepted' : 'pending' };
    } },
    workerSecret: secret,
    recipient: 'owner@example.test', apiKey: 'synthetic-resend-key',
    from: 'K-Labs Studio <studio@example.test>', replyTo: 'studio@klabs.co.nz',
    async fetchImpl(_url, init) {
      sends++;
      const request = JSON.parse(init.body);
      assert.deepEqual(request.to, ['owner@example.test']);
      assert.equal(init.headers['Idempotency-Key'], 'klabs-owner-registration-test-notice');
      assert.equal(request.reply_to, 'studio@klabs.co.nz');
      assert.doesNotMatch(request.html + request.text, /synthetic-resend-key|test-lease/);
      return sends === 1 ? Response.json({ message: 'provider error detail' }, { status: 503 }) : Response.json({ id: 'accepted-id' });
    },
    log: { error: (message) => errors.push(message) }
  });
  const request = (token) => new Request('https://fixture.test', {
    method: 'POST', headers: { 'x-studio-notice-secret': token }, body: '{"recipient":"untrusted@example.test"}'
  });
  assert.equal((await handler(request('wrong'))).status, 401);
  assert.equal(sends, 0);
  assert.deepEqual(await (await handler(request(secret))).json(), { accepted: 0, retry: 1, failed: 0 });
  assert.deepEqual(finish, { p_user_id: fixture.id, p_lease_id: fixture.lease, p_message_id: null });
  queued = { ...fixture, lease: 'retry-lease' };
  assert.deepEqual(await (await handler(request(secret))).json(), { accepted: 1, retry: 0, failed: 0 });
  assert.equal(finish.p_message_id, 'accepted-id');
  assert.equal(sends, 2);
  assert.deepEqual(errors, ['Studio owner registration email will retry.']);
});
