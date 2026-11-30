// Q58 Registration Name & Country: the Owner Administration Register returns Full Name and Country from each Auth
// user's sign-up data. Full migration chain in local PostgreSQL (PGlite); all identities are synthetic.
// Run with PGLITE_MODULE pointing at @electric-sql/pglite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require(process.env.PGLITE_MODULE);

const root = path.join(__dirname, '..');
const q58Migration = 'supabase/migrations/20261201000000_q58_registration_profile.sql';
const rollback = 'supabase/rollback/q58_registration_profile_rollback.sql';
const ids = Object.fromEntries(['owner', 'named', 'legacy', 'messy', 'builder', 'paid'].map(
  (key, index) => [key, `00000000-0000-4000-8000-00000000010${index + 1}`]
));

async function run() {
  const db = new PGlite();
  let passed = 0;
  const check = async (label, fn) => { await fn(); passed++; console.log('PASS', label); };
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
    `);
    const setup = ['BUILD-SYNC', 'COMPONENT-SYNC', 'COMPONENT-SIZES', 'SETTINGS-SYNC', 'QUOTE-NUMBER-ALLOCATOR']
      .map((name) => `SUPABASE-${name}.sql`);
    const migrations = fs.readdirSync(path.join(root, 'supabase/migrations')).sort().map((name) => `supabase/migrations/${name}`);
    for (const file of [...setup, ...migrations.filter((name) => name < q58Migration)]) await db.exec(fs.readFileSync(path.join(root, file), 'utf8'));
    const meta = {
      owner: {},
      named: { full_name: 'Aroha Te Rangi', country_code: 'NZ' },
      legacy: {},                                                            // created before Q58: no details
      messy: { full_name: '  Jean   Dupont  ', country_code: ' fr ' },     // trimmed, single-spaced, upper-cased
      builder: { full_name: 'x'.repeat(300), country_code: 'France' },     // capped name; invalid code ignored
      paid: { full_name: 'Sam Paid', country_code: 'AU' },
    };
    for (const [key, id] of Object.entries(ids)) {
      await db.query('insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values ($1,$2,now(),$3)', [id, `${key}@example.test`, meta[key]]);
    }
    await db.exec(`
      insert into public.klabs_access_admins(user_id, role) values ('${ids.owner}', 'owner');
      update public.account_entitlements set access_state='paid', access_expires_at=now() + interval '20 days' where user_id='${ids.paid}';
      insert into public.billing_subscriptions(user_id,stripe_customer_id,stripe_subscription_id,status,paid_through)
        values ('${ids.paid}', 'cus_q58', 'sub_q58', 'active', now() + interval '20 days');
      insert into public.builds (user_id,client_id,payload) values ('${ids.named}', 'saved-build', '{"synthetic":true}');
    `);
    async function query(who, sql, params = []) {
      const role = who === 'anon' ? 'anon' : 'authenticated';
      await db.exec(`set role ${role}; set request.jwt.claim.sub = '${who === 'anon' ? '' : ids[who]}';`);
      try { return (await db.query(sql, params)).rows; } finally { await db.exec('reset role'); }
    }
    const list = (search = '') => query('owner', "select * from public.admin_list_builders($1,'all',50,0)", [search]);
    const snapshot = async (table) => (await db.query(`select to_jsonb(t) as row from public.${table} t order by to_jsonb(t)::text`)).rows;
    const durable = ['builds', 'billing_subscriptions', 'account_entitlements', 'klabs_access_audit_log'];
    const before = await Promise.all(durable.map(snapshot));
    const previous = await list();
    const strip = (rows) => rows.map(({ full_name, country_code, ...rest }) => rest);

    await db.exec(fs.readFileSync(path.join(root, q58Migration), 'utf8'));

    await check('the migration leaves entitlements, subscriptions, builds and the audit log unchanged', async () => {
      assert.deepEqual(await Promise.all(durable.map(snapshot)), before);
    });
    await check('every existing register column and value is unchanged; only full_name and country_code are added', async () => {
      const rows = await list();
      assert.deepEqual(strip(rows), previous);
      assert.deepEqual(Object.keys(rows[0]).slice(-2), ['full_name', 'country_code']);
    });
    await check('Full Name and Country come from sign-up data, cleaned and validated', async () => {
      const by = Object.fromEntries((await list()).map((r) => [r.email.split('@')[0], r]));
      assert.equal(by.named.full_name, 'Aroha Te Rangi'); assert.equal(by.named.country_code, 'NZ');
      assert.equal(by.messy.full_name, 'Jean Dupont'); assert.equal(by.messy.country_code, 'FR');
      assert.equal(by.builder.full_name.length, 120); assert.equal(by.builder.country_code, null);
      assert.equal(by.paid.full_name, 'Sam Paid'); assert.equal(by.paid.country_code, 'AU');
      assert.equal(by.paid.access_state, 'paid'); assert.equal(by.paid.access_source, 'stripe');
    });
    await check('accounts created before Q58 still appear, with no details and their access unchanged', async () => {
      const legacy = (await list('legacy@example.test'))[0];
      assert.equal(legacy.full_name, null); assert.equal(legacy.country_code, null);
      assert.equal(legacy.access_state, previous.find((r) => r.email === 'legacy@example.test').access_state);
    });
    await check('the owner can search the register by name as well as email', async () => {
      assert.deepEqual((await list('te rangi')).map((r) => r.email), ['named@example.test']);
      assert.deepEqual((await list('paid@example')).map((r) => r.email), ['paid@example.test']);
    });
    await check('the register stays owner-only: builders and anonymous callers are refused', async () => {
      await assert.rejects(query('named', "select * from public.admin_list_builders('','all',50,0)"));
      await assert.rejects(query('anon', "select * from public.admin_list_builders('','all',50,0)"));
    });
    await check('rollback restores the previous register exactly and keeps the sign-up data', async () => {
      await db.exec(fs.readFileSync(path.join(root, rollback), 'utf8'));
      assert.deepEqual(await list(), previous);
      const kept = (await db.query("select raw_user_meta_data->>'full_name' as n from auth.users where id=$1", [ids.named])).rows[0].n;
      assert.equal(kept, 'Aroha Te Rangi');
      await db.exec(fs.readFileSync(path.join(root, q58Migration), 'utf8'));
      assert.equal((await list('named@example.test'))[0].country_code, 'NZ');
    });
    console.log(`\n${passed} passed`);
  } finally {
    await db.close();
  }
}
run().catch((error) => { console.error(error); process.exit(1); });
