// Owner Administration Edit Profile: the audit log accepts 'update_profile' and 'resend_verification' through the
// owner-only recorder, and nothing else changes. Full migration chain in local PostgreSQL (PGlite); all identities
// are synthetic. Run with PGLITE_MODULE pointing at @electric-sql/pglite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require(process.env.PGLITE_MODULE);

const root = path.join(__dirname, '..');
const migration = 'supabase/migrations/20261218000000_owner_profile_edit.sql';
const rollback = 'supabase/rollback/owner_profile_edit_rollback.sql';
const ids = Object.fromEntries(['owner', 'builder', 'invited'].map((key, index) => [key, `00000000-0000-4000-8000-00000000020${index + 1}`]));

async function run() {
  const db = new PGlite();
  let passed = 0;
  const check = async (label, fn) => { await fn(); passed++; console.log('PASS', label); };
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls; create role supabase_auth_admin;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to authenticated;
      create table auth.users (
        id uuid primary key, email text, email_confirmed_at timestamptz, created_at timestamptz default now(),
        last_sign_in_at timestamptz, raw_app_meta_data jsonb default '{}', raw_user_meta_data jsonb default '{}',
        banned_until timestamptz, deleted_at timestamptz, invited_at timestamptz, is_anonymous boolean default false
      );
    `);
    const setup = ['BUILD-SYNC', 'COMPONENT-SYNC', 'COMPONENT-SIZES', 'SETTINGS-SYNC', 'QUOTE-NUMBER-ALLOCATOR'].map((n) => `SUPABASE-${n}.sql`);
    const migrations = fs.readdirSync(path.join(root, 'supabase/migrations')).sort().map((n) => `supabase/migrations/${n}`);
    for (const file of [...setup, ...migrations.filter((n) => n < migration)]) await db.exec(fs.readFileSync(path.join(root, file), 'utf8'));
    await db.query('insert into auth.users(id,email,email_confirmed_at) values ($1,$2,now()),($3,$4,now()),($5,$6,null)',
      [ids.owner, 'owner@example.test', ids.builder, 'builder@example.test', ids.invited, 'invited@exmaple.test']);
    await db.exec(`
      insert into public.klabs_access_admins(user_id, role) values ('${ids.owner}', 'owner');
      insert into public.builds (user_id,client_id,payload) values ('${ids.builder}', 'saved-build', '{"synthetic":true}');
    `);
    async function as(who, sql, params = []) {
      await db.exec(`set role authenticated; set request.jwt.claim.sub = '${ids[who]}';`);
      try { return (await db.query(sql, params)).rows; } finally { await db.exec('reset role'); }
    }
    const recordAs = (who, target, action, reason = 'Test') => as(who,
      'select public.admin_record_account_action($1,$2,$3,$4,$5) as id',
      [ids[target], action, { full_name: 'beon Jacobs' }, { full_name: 'Bevon Jacobs' }, reason]);
    const snapshot = async (table) => (await db.query(`select to_jsonb(t) as row from public.${table} t order by to_jsonb(t)::text`)).rows;
    const durable = ['builds', 'account_entitlements', 'billing_subscriptions', 'klabs_access_blocks', 'klabs_access_audit_log'];
    const before = await Promise.all(durable.map(snapshot));

    await check('before the migration the new actions are refused', async () => {
      await assert.rejects(recordAs('owner', 'invited', 'update_profile'), /Unsupported administration audit action/);
    });

    await db.exec(fs.readFileSync(path.join(root, migration), 'utf8'));

    await check('the migration changes no entitlement, subscription, block, build or audit record', async () => {
      assert.deepEqual(await Promise.all(durable.map(snapshot)), before);
    });
    await check('the owner can record update_profile and resend_verification with full before/after detail', async () => {
      await recordAs('owner', 'invited', 'update_profile', 'Name typo');
      await recordAs('owner', 'invited', 'resend_verification');
      const rows = await as('owner', 'select action, previous_state, new_state, reason from public.admin_list_access_audit($1)', [ids.invited]);
      assert.deepEqual(rows.map((r) => r.action).sort(), ['resend_verification', 'update_profile']);
      const profile = rows.find((r) => r.action === 'update_profile');
      assert.equal(profile.previous_state.full_name, 'beon Jacobs');
      assert.equal(profile.new_state.full_name, 'Bevon Jacobs');
      assert.equal(profile.reason, 'Name typo');
    });
    await check('a non-owner cannot record either action, and the owner account stays protected', async () => {
      await assert.rejects(recordAs('builder', 'invited', 'update_profile'));
      await assert.rejects(recordAs('builder', 'invited', 'resend_verification'));
      await assert.rejects(recordAs('owner', 'owner', 'update_profile'), /owner account cannot be changed/);
      await assert.rejects(recordAs('owner', 'invited', 'update_profile', '  '), /reason/);
      await assert.rejects(recordAs('owner', 'invited', 'grant_everything'), /Unsupported/);
    });
    await check('existing actions keep working after the migration (constraint and recorder)', async () => {
      await recordAs('owner', 'invited', 'invite_builder');
      for (const action of ['grant_complimentary', 'restore_complimentary', 'revoke_complimentary', 'revoke_access',
        'extend_trial', 'block_builder', 'unblock_builder', 'delete_builder_started', 'delete_builder_completed']) {
        await db.query("insert into public.klabs_access_audit_log(admin_user_id,target_user_id,action,previous_state,new_state,reason) values ($1,$2,$3,'{}','{}','x')",
          [ids.owner, ids.invited, action]);
      }
    });
    await check('the profile actions never touch access: the unverified account still has no entitlement change', async () => {
      const [entBefore, entAfter] = [before[1], await snapshot('account_entitlements')];
      assert.deepEqual(entAfter, entBefore);
    });

    await db.exec(fs.readFileSync(path.join(root, rollback), 'utf8'));
    await check('rollback stops new profile records but keeps the history already recorded', async () => {
      await assert.rejects(recordAs('owner', 'invited', 'update_profile'), /Unsupported administration audit action/);
      const rows = await as('owner', 'select action from public.admin_list_access_audit($1)', [ids.invited]);
      assert.ok(rows.some((r) => r.action === 'update_profile'));
      await recordAs('owner', 'invited', 'invite_builder');
    });
    console.log(`Owner profile edit isolated: ${passed} checks passed`);
  } finally {
    await db.close();
  }
}

run().catch((error) => { console.error(error); process.exit(1); });
