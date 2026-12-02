const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { PGlite } = require(process.env.PGLITE_MODULE);

const migration = readFileSync(join(__dirname, '../supabase/migrations/20261202010000_owner_registration_notifications.sql'), 'utf8');
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

test('registration notices are commit-bound, private, leased and retried with a single user key', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role; create role supabase_auth_admin;
      create schema auth;
      create table auth.users(id uuid primary key, email text, created_at timestamptz not null default now(),
        is_anonymous boolean not null default false, raw_user_meta_data jsonb);`);
    const signup = (n, email = 'builder@example.test', anonymous = false) => db.query(
      'insert into auth.users(id,email,is_anonymous,raw_user_meta_data) values ($1,$2,$3,$4)',
      [id(n), email, anonymous, JSON.stringify({ full_name: 'Āroha Te Rangi', country_code: 'NZ' })]);
    const read = async (query, params) => (await db.query(query, params)).rows[0];
    await signup(1);
    await db.exec(migration);
    assert.equal((await read('select count(*)::int as n from public.klabs_owner_registration_notices')).n, 0, 'no backfill');
    await db.exec('begin');
    await signup(2);
    await db.exec('rollback');
    await signup(3, null);
    await signup(4, 'anon@example.test', true);
    await signup(5);
    assert.equal((await read('select count(*)::int as n from public.klabs_owner_registration_notices')).n, 1);
    for (const role of ['anon', 'authenticated', 'supabase_auth_admin', 'service_role']) {
      const permissions = await read(`select has_table_privilege($1,'public.klabs_owner_registration_notices','SELECT') as direct,
        has_function_privilege($1,'public.klabs_claim_owner_registration_notice()','EXECUTE') as claim`, [role]);
      assert.deepEqual(permissions, { direct: false, claim: role === 'service_role' });
    }
    const claim = async () => (await read('select public.klabs_claim_owner_registration_notice() as item')).item;
    const finish = async (notice, messageId) => (await read('select public.klabs_finish_owner_registration_notice($1,$2,$3) as status',
      [notice.id, notice.lease, messageId])).status;
    const first = await claim();
    assert.equal(first.id, id(5));
    assert.equal(first.details.full_name, 'Āroha Te Rangi');
    assert.equal(await claim(), null);
    assert.equal(await finish({ ...first, lease: id(9) }, 'wrong'), null);
    assert.equal(await finish(first, null), 'pending');
    assert.equal(await claim(), null);
    await db.exec("update public.klabs_owner_registration_notices set next_attempt_at = now() - interval '1 second'");
    await db.query('update auth.users set email=$1 where id=$2', ['edited@example.test', id(5)]);
    const retry = await claim();
    assert.equal(retry.id, first.id);
    assert.notEqual(retry.lease, first.lease);
    assert.equal(retry.details.email, 'builder@example.test');
    assert.equal(await finish(retry, 'resend-id'), 'accepted');
    assert.equal(await claim(), null);
    assert.deepEqual(await read('select status, details, attempts, provider_message_id from public.klabs_owner_registration_notices'), {
      status: 'accepted', details: null, attempts: 2, provider_message_id: 'resend-id'
    });

    await signup(6);
    await db.query("update public.klabs_owner_registration_notices set attempts=1, first_attempt_at=now() - interval '23 hours 1 second' where user_id=$1", [id(6)]);
    assert.equal(await claim(), null);
    assert.deepEqual(await read('select status,details from public.klabs_owner_registration_notices where user_id=$1', [id(6)]), { status: 'failed', details: null });
    await signup(7);
    await db.query('update public.klabs_owner_registration_notices set attempts=5 where user_id=$1', [id(7)]);
    assert.equal(await finish(await claim(), null), 'failed');

    await db.exec('alter table public.klabs_owner_registration_notices add constraint force_queue_error check (false) not valid');
    await signup(8);
    assert.equal((await read('select email from auth.users where id=$1', [id(8)])).email, 'builder@example.test', 'queue error did not reject signup');
  } finally {
    await db.close();
  }
});
