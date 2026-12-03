const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { PGlite } = require(process.env.PGLITE_MODULE);

const migration = readFileSync(join(__dirname, '../supabase/migrations/20261203000000_q62_registration_follow_up.sql'), 'utf8');
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

test('Q62 queues only new consent, waits 24 hours, leases once and checks current access at dispatch', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role; create role supabase_auth_admin;
      create schema auth;
      create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, is_anonymous boolean,
        invited_at timestamptz, banned_until timestamptz, deleted_at timestamptz, raw_user_meta_data jsonb);
      create table public.account_entitlements(user_id uuid primary key, access_state text);
      create table public.klabs_access_admins(user_id uuid primary key);
      create table public.klabs_access_blocks(user_id uuid primary key);
      create table public.billing_subscriptions(user_id uuid primary key);`);
    const read = async (sql, args) => (await db.query(sql, args)).rows[0];
    async function signup(n, consent, { ageHours = null, invited = false, anonymous = false } = {}) {
      await db.query(`insert into auth.users values ($1,$2, now()-$3::int*interval '1 hour',$4,
        case when $5 then now() end,null,null,$6)`,
      [id(n), `builder-${n}@example.test`, ageHours, anonymous, invited, { registration_follow_up_v1: consent, full_name: 'Āroha Te Rangi' }]);
      await db.query("insert into public.account_entitlements values ($1,'trial_eligible')", [id(n)]);
    }
    const claim = async () => (await read('select public.klabs_claim_registration_follow_up() as item')).item;
    const prepare = async ({ id, lease }) => (await read('select public.klabs_prepare_registration_follow_up($1,$2) as item', [id, lease])).item;
    const finish = async ({ id, lease }, message = null, suppressed = false) =>
      (await read('select public.klabs_finish_registration_follow_up($1,$2,$3,$4) as state', [id, lease, message, suppressed])).state;

    await signup(1, true, { ageHours: 25 });
    await db.exec(migration);
    await signup(2, false, { ageHours: 25 });
    await signup(3, 'true', { ageHours: 25 });
    await signup(4, true, { ageHours: 25, invited: true });
    await signup(5, true, { ageHours: 25, anonymous: true });
    await signup(6, true, { ageHours: 23 });
    await signup(7, true);
    assert.equal(await claim(), null);
    assert.equal((await read('select count(*)::int as n from public.klabs_registration_follow_ups')).n, 2);
    assert.deepEqual(await read(`select
      has_table_privilege('authenticated','public.klabs_registration_follow_ups','SELECT') as read,
      has_function_privilege('anon','public.klabs_claim_registration_follow_up()','EXECUTE') as anon_claim,
      has_function_privilege('service_role','public.klabs_claim_registration_follow_up()','EXECUTE') as service_claim`),
    { read: false, anon_claim: false, service_claim: true });

    await signup(8, true, { ageHours: 25 });
    const claims = await Promise.all([claim(), claim()]);
    const notice = claims.find(Boolean);
    assert.equal(claims.filter(Boolean).length, 1);
    assert.equal(notice.id, id(8));
    assert.equal(await prepare({ ...notice, lease: id(99) }), null);
    assert.deepEqual(await prepare(notice), { first_name: 'Āroha', email: 'builder-8@example.test' });

    // The billing record may appear after the job is leased, before a verified Stripe payment arrives.
    await db.query('insert into public.billing_subscriptions values ($1)', [id(8)]);
    assert.equal(await prepare(notice), null);
    assert.equal(await finish(notice, null, true), 'suppressed');

    const exclusions = [
      ["update public.account_entitlements set access_state='paid' where user_id=$1"],
      ["update public.account_entitlements set access_state='complimentary' where user_id=$1"],
      ["update public.account_entitlements set access_state='grandfathered' where user_id=$1"],
      ['insert into public.klabs_access_admins values ($1)'],
      ['insert into public.klabs_access_blocks values ($1)'],
      ['update auth.users set deleted_at=now() where id=$1'],
      ["update auth.users set banned_until=now()+interval '1 day' where id=$1"],
      ["update auth.users set email='changed@example.test' where id=$1"],
      ['delete from public.account_entitlements where user_id=$1'],
      ['delete from auth.users where id=$1', true]
    ];
    for (const [index, [sql, deleted]] of exclusions.entries()) {
      const n = index + 10;
      await signup(n, true, { ageHours: 25 });
      const claimed = await claim();
      assert.equal(claimed.id, id(n));
      await db.query(sql, [id(n)]);
      assert.equal(await prepare(claimed), null, sql);
      assert.equal(await finish(claimed, null, true), deleted ? null : 'suppressed');
    }

    await signup(30, true, { ageHours: 25 });
    const retry = await claim();
    assert.equal(await finish(retry), 'pending');
    assert.equal(await claim(), null, 'backoff applies');
    await db.query('update public.klabs_registration_follow_ups set next_attempt_at=now() where user_id=$1', [id(30)]);
    const retryLease = await claim();
    assert.notEqual(retryLease.lease, retry.lease);
    assert.equal(await finish(retry, 'stale'), null);
    assert.equal(await finish(retryLease, 'message-30'), 'accepted');
    assert.equal(await claim(), null, 'accepted work cannot be sent again');

    await signup(31, true, { ageHours: 25 });
    const optedOut = await claim();
    await db.exec("select public.klabs_opt_out_registration_follow_up(' Builder-31@example.test ')");
    assert.equal(await prepare(optedOut), null);
    assert.equal(await finish(optedOut, null, true), 'suppressed');

    await signup(32, true, { ageHours: 25 });
    await db.query("update public.klabs_registration_follow_ups set first_attempt_at=now()-interval '23 hours' where user_id=$1", [id(32)]);
    assert.equal(await claim(), null, 'fails closed within the provider idempotency window');
    assert.equal((await read('select status from public.klabs_registration_follow_ups where user_id=$1', [id(32)])).status, 'failed');

    await signup(33, true);
    await db.exec(readFileSync(join(__dirname, '../supabase/migrations/20261203030000_q62_schedule_after_verification.sql'), 'utf8'));
    const state = async n => read(`select status, next_attempt_at::text as due
      from public.klabs_registration_follow_ups where user_id=$1`, [id(n)]);
    assert.equal((await state(33)).status, 'suppressed');
    assert.equal((await state(30)).status, 'accepted');
    await signup(34, true, { ageHours: 25 });
    assert.equal(await state(34), undefined, 'legacy signup metadata cannot queue');

    const signupCurrent = (n, confirmed = null) => db.query(`insert into auth.users
      (id,email,email_confirmed_at,is_anonymous,raw_user_meta_data)
      values ($1,$2,$3,false,'{"registration_follow_up_version":3,"full_name":"New Builder"}')`,
      [id(n), `builder-${n}@example.test`, confirmed]);
    await signupCurrent(35);
    assert.equal((await state(35)).due, 'infinity', 'new signup is not scheduled before verification');
    assert.equal(await claim(), null);
    await db.query("update auth.users set email_confirmed_at=now()-interval '23 hours' where id=$1", [id(35)]);
    const due = (await state(35)).due;
    assert.equal((await read(`select q.next_attempt_at=u.email_confirmed_at+interval '24 hours' as matches
      from auth.users u join public.klabs_registration_follow_ups q on u.id=q.user_id where u.id=$1`, [id(35)])).matches, true);
    assert.equal(await claim(), null, '23 hours is too early');
    await db.query("update auth.users set email_confirmed_at=now() where id=$1", [id(35)]);
    assert.equal((await state(35)).due, due, 'later updates do not restart the clock');
    await db.query(`update auth.users set email_confirmed_at=now()-interval '25 hours',
      raw_user_meta_data='{"registration_follow_up_version":3}' where id=$1`, [id(34)]);
    assert.equal(await state(34), undefined, 'metadata edits and later verification do not enrol legacy signups');

    await signupCurrent(36);
    await db.query("insert into public.account_entitlements values ($1,'trial_eligible')", [id(36)]);
    await db.query("update auth.users set email_confirmed_at=now()-interval '25 hours' where id=$1", [id(36)]);
    const automatic = await claim();
    assert.equal(automatic.id, id(36));
    assert.equal((await prepare(automatic)).email, 'builder-36@example.test');
    assert.equal(await finish(automatic, 'automatic-message'), 'accepted');
    assert.equal(await claim(), null, 'accepted automatic message cannot be repeated');

  } finally {
    await db.close();
  }
});
