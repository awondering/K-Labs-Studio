// Full migration chain in local PostgreSQL (PGlite). All identities, Stripe references and business records are synthetic.
// Run with PGLITE_MODULE pointing at @electric-sql/pglite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require(process.env.PGLITE_MODULE);

const root = path.join(__dirname, '..');
const registerMigration = 'supabase/migrations/20261130000000_owner_access_register.sql';
const ids = Object.fromEntries(['owner', 'builder', 'missing', 'legacy', 'paid', 'blocked', 'overlap', 'expired'].map(
  (key, index) => [key, `00000000-0000-4000-8000-00000000000${index + 1}`]
));

async function run() {
  const db = new PGlite();
  let passed = 0;
  async function check(label, fn) {
    await fn();
    passed++;
    console.log('PASS', label);
  }

  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to authenticated;
      create table auth.users (
        id uuid primary key, email text, email_confirmed_at timestamptz, created_at timestamptz default now(),
        last_sign_in_at timestamptz, raw_app_meta_data jsonb default '{}', raw_user_meta_data jsonb default '{}',
        banned_until timestamptz, deleted_at timestamptz
      );
      insert into auth.users(id,email,email_confirmed_at) values ('${ids.legacy}', 'legacy@example.test', now());
    `);
    const setup = ['BUILD-SYNC', 'COMPONENT-SYNC', 'COMPONENT-SIZES', 'SETTINGS-SYNC', 'QUOTE-NUMBER-ALLOCATOR']
      .map((name) => `SUPABASE-${name}.sql`);
    const migrations = fs.readdirSync(path.join(root, 'supabase/migrations')).sort()
      .map((name) => `supabase/migrations/${name}`);
    for (const file of [...setup, ...migrations.filter((name) => name < registerMigration)]) await db.exec(fs.readFileSync(path.join(root, file), 'utf8'));
    for (const [key, id] of Object.entries(ids)) {
      if (key !== 'legacy') await db.query('insert into auth.users(id,email,email_confirmed_at) values ($1,$2,now())', [id, `${key}@example.test`]);
    }
    await db.exec(`
      insert into public.klabs_access_admins(user_id, role) values ('${ids.owner}', 'owner');
      delete from public.account_entitlements where user_id in ('${ids.owner}','${ids.missing}');
      update public.account_entitlements set access_state='paid', access_expires_at=now() + interval '20 days' where user_id in ('${ids.paid}','${ids.blocked}');
      update public.account_entitlements set access_state='complimentary', access_expires_at=now() + interval '20 days' where user_id='${ids.overlap}';
      update public.account_entitlements set access_state='complimentary', access_expires_at=now() where user_id='${ids.expired}';
      insert into public.billing_subscriptions(user_id,stripe_customer_id,stripe_subscription_id,status,paid_through)
        values ('${ids.paid}', 'cus_test1', 'sub_test1', 'active', now() + interval '20 days'),
               ('${ids.overlap}', 'cus_test2', 'sub_test2', 'active', now() + interval '10 days');
      insert into public.builds (user_id,client_id,payload) values ('${ids.builder}', 'saved-build', '{"synthetic":true}');
    `);
    async function query(who, sql, params = []) {
      const role = who === 'anon' ? 'anon' : 'authenticated';
      await db.exec(`set role ${role}; set request.jwt.claim.sub = '${who === 'anon' ? '' : ids[who]}';`);
      try { return (await db.query(sql, params)).rows; }
      finally { await db.exec('reset role'); }
    }
    // Seed real block and audit records before the register migration to verify history survives it.
    await query('owner', 'select public.admin_set_builder_block($1, $2, null)', [ids.blocked, 'Synthetic block']);
    const snapshot = async (table) => (await db.query(`select to_jsonb(t) as row from public.${table} t order by to_jsonb(t)::text`)).rows;
    const durable = ['builds', 'components', 'billing_subscriptions', 'stripe_events'];
    const before = await Promise.all(durable.map(snapshot));
    const previousAudit = await snapshot('klabs_access_audit_log');
    const previousEntitlements = await snapshot('account_entitlements');
    const previousNotifications = await snapshot('klabs_access_notifications');
    await db.exec(fs.readFileSync(path.join(root, registerMigration), 'utf8'));

    const list = (search = '', filter = 'all', limit = 50, offset = 0) => query('owner',
      'select *, entitlement_revision::text as revision from public.admin_list_builders($1,$2,$3,$4)', [search, filter, limit, offset]);
    const account = async (key) => (await list(`${key}@example.test`))[0];
    const preview = async (days) => (await query('owner', 'select * from public.admin_preview_complimentary_duration($1)', [days]))[0];
    const grant = async (key, expires, revision, days = null, starts = null, who = 'owner', reason = 'Synthetic access change') =>
      (await query(who, 'select public.admin_set_complimentary_access($1,$2,$3,$4,$5,$6) as result',
        [ids[key], expires, reason, revision, days, starts]))[0].result;
    const revoke = async (key, revision, who = 'owner') =>
      (await query(who, 'select public.admin_revoke_builder_access($1,$2,$3) as result',
        [ids[key], 'Synthetic revocation', revision]))[0].result;

    await check('migration preserves existing entitlements, audit, notices and business records', async () => {
      assert.deepEqual(await snapshot('account_entitlements'), previousEntitlements);
      assert.deepEqual(await snapshot('klabs_access_audit_log'), previousAudit);
      assert.deepEqual(await snapshot('klabs_access_notifications'), previousNotifications);
      assert.deepEqual(await Promise.all(durable.map(snapshot)), before);
    });
    await check('all registered accounts, missing entitlement and owner with no entitlement', async () => {
      assert.equal((await list()).length, Object.keys(ids).length);
      const missing = await account('missing');
      assert.deepEqual([missing.access_state, missing.access_source, missing.entitlement_missing, missing.can_manage_complimentary],
        ['unknown', 'unknown', true, false]);
      const owner = await account('owner');
      assert.deepEqual([owner.access_state, owner.can_write, owner.can_manage_complimentary], ['owner', true, false]);
      assert.equal((await list('', 'unknown')).length, 1);
    });
    await check('case-insensitive search, stable pagination and effective-status filters', async () => {
      assert.equal((await list('  BUILDER@Example.TEST '))[0].builder_user_id, ids.builder);
      const pages = [];
      for (let offset = 0; offset < Object.keys(ids).length; offset += 3) pages.push(...await list('', 'all', 3, offset));
      assert.deepEqual(pages.map((r) => r.builder_user_id), (await list()).map((r) => r.builder_user_id));
      assert.deepEqual((await list('', 'paid')).map((r) => r.builder_user_id), [ids.paid]);
      assert.deepEqual((await list('', 'blocked')).map((r) => r.builder_user_id), [ids.blocked]);
      assert.deepEqual((await list('', 'expired')).map((r) => r.builder_user_id), [ids.expired]);
      await assert.rejects(list('', 'invalid'), /Unsupported access status/);
    });
    await check('Stripe paid through and complimentary source remain distinct; expired grants keep their end date', async () => {
      assert.equal((await account('paid')).access_source, 'stripe');
      assert.ok((await account('paid')).stripe_paid_through);
      assert.equal((await account('overlap')).access_source, 'complimentary');
      assert.ok((await account('overlap')).stripe_paid_through);
      assert.equal((await account('legacy')).access_source, 'grandfathered');
      assert.equal((await account('expired')).access_source, 'complimentary');
      assert.ok((await account('expired')).access_expires_at);
      assert.ok(!Object.keys(await account('paid')).some((key) => /customer_id|subscription_id|payload/.test(key)));
    });
    await check('exact 7/14/30 days across a daylight-saving boundary and precise database-confirmed expiry', async () => {
      await db.exec("set timezone to 'Pacific/Auckland'");
      for (const days of [7, 14, 30]) {
        const dstStart = (await db.query(
          "select '2026-09-26 12:00:00+12'::timestamptz + make_interval(hours => $1 * 24) as expiry", [days])).rows[0].expiry;
        assert.equal(new Date(dstStart).getTime() - Date.parse('2026-09-26T12:00:00+12:00'), days * 86400000);
        const quote = await preview(days);
        const actual = await grant('builder', quote.expires_at, (await account('builder')).revision, days, quote.starts_at);
        assert.equal(new Date(quote.expires_at) - new Date(quote.starts_at), days * 86400000);
        assert.equal(new Date(actual.access_expires_at).toISOString(), new Date(quote.expires_at).toISOString());
        assert.ok(actual.notification_id);
      }
    });
    await check('custom expiry, explicit indefinite grant, audit, expiry change and revocation notifications', async () => {
      const custom = new Date(Date.now() + 45 * 86400000).toISOString();
      const dated = await grant('builder', custom, (await account('builder')).revision);
      assert.equal(new Date(dated.access_expires_at).toISOString(), custom);
      const indefinite = await grant('builder', null, (await account('builder')).revision);
      assert.equal(indefinite.access_expires_at, null);
      assert.ok(indefinite.notification_id);
      const ended = await revoke('builder', (await account('builder')).revision);
      assert.equal(ended.notification_event, 'revoked');
      await db.exec("set timezone to 'UTC'");
      const row = await account('builder');
      assert.deepEqual([row.access_state, row.access_source], ['expired', 'complimentary']);
      assert.equal((await query('owner', 'select * from public.admin_list_access_audit($1)', [ids.builder])).length, 6);
      assert.equal((await query('owner', 'select * from public.admin_list_access_notifications($1)', [ids.builder])).length, 6);
    });
    await check('an existing grant expires automatically and cloud access is denied while records are retained', async () => {
      assert.equal((await query('builder', 'select count(*)::int as n from public.builds'))[0].n, 0);
      const expires = new Date(Date.now() + 1100).toISOString();
      await grant('builder', expires, (await account('builder')).revision);
      assert.equal((await query('builder', 'select count(*)::int as n from public.builds'))[0].n, 1);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      const access = (await query('builder', 'select * from public.klabs_account_access()'))[0];
      assert.deepEqual([access.access_state, access.can_write], ['expired', false]);
      assert.equal((await account('builder')).access_state, 'expired');
      assert.equal((await query('builder', 'select count(*)::int as n from public.builds'))[0].n, 0);
      await assert.rejects(query('builder', "insert into public.builds(user_id, client_id, payload) values ($1,'refused','{}')", [ids.builder]), /row-level security/);
      assert.equal((await snapshot('builds')).length, 1);
    });
    await check('server rejects stale changes, expired previews, mismatched dates and missing reasons', async () => {
      const stale = (await account('builder')).revision;
      await grant('builder', null, stale);
      const revision = (await account('builder')).revision;
      await assert.rejects(grant('builder', null, stale), /Access has changed/);
      await assert.rejects(revoke('builder', stale), /Access has changed/);
      await assert.rejects(grant('builder', null, null), /could not be verified/);
      await assert.rejects(grant('builder', null, revision, 7, new Date(Date.now() - 360000)), /Refresh the duration preview/);
      const quote = await preview(7);
      await assert.rejects(grant('builder', null, revision, 7, quote.starts_at), /does not match/);
      await assert.rejects(grant('builder', null, revision, null, null, 'owner', ' '), /reason/);
      await assert.rejects(grant('builder', new Date(0), revision), /future/);
    });
    await check('paid, grandfathered, overlapping paid-through, owner, blocked and unknown accounts refuse mutations', async () => {
      for (const [key, message] of [
        ['paid', /protected/], ['legacy', /protected/], ['overlap', /protected/], ['owner', /owner account/],
        ['blocked', /protected/], ['missing', /Entitlement record missing/]
      ]) {
        const row = await account(key);
        assert.equal(row.can_manage_complimentary, false);
        await assert.rejects(grant(key, null, row.revision), message);
        await assert.rejects(revoke(key, row.revision), message);
      }
      // Even a stored paid entitlement without a current paid-through date is protected.
      await db.query("update public.account_entitlements set access_expires_at = now() where user_id = $1", [ids.paid]);
      const row = await account('paid');
      assert.equal(row.access_state, 'expired');
      await assert.rejects(grant('paid', null, row.revision), /protected/);
    });
    await check('anon, non-owner, legacy and internal access paths cannot write or list; no protected records changed', async () => {
      await assert.rejects(query('anon', 'select * from public.admin_list_builders()'), /permission denied/);
      await assert.rejects(query('builder', 'select * from public.admin_list_builders()'), /Owner administration permission/);
      await assert.rejects(query('builder', 'select * from public.admin_preview_complimentary_duration(7)'), /Owner administration permission/);
      await assert.rejects(grant('builder', null, (await account('builder')).revision, null, null, 'builder'), /Owner administration permission/);
      await assert.rejects(revoke('builder', (await account('builder')).revision, 'builder'), /Owner administration permission/);
      await assert.rejects(query('owner', "select public.admin_revoke_complimentary_access($1, 'x')", [ids.builder]), /permission denied/);
      await assert.rejects(query('owner', "select public.klabs_write_complimentary_grant($1, null, 'x')", [ids.builder]), /permission denied/);
      await assert.rejects(query('owner', "select public.admin_set_complimentary_access($1, null, 'x')", [ids.builder]), /does not exist/);
      assert.deepEqual(await Promise.all(durable.map(snapshot)), before);
    });
    console.log(`Owner access register: ${passed} groups passed`);
  } finally {
    await db.close();
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
