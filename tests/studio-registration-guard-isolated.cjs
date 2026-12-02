const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { PGlite } = require(process.env.PGLITE_MODULE);

const sql = readFileSync(join(__dirname, '../supabase/migrations/20261202000000_studio_registration_guard.sql'), 'utf8');

test('registration hook validates profiles and grants a single address-bound owner invitation exception', async () => {
  const db = new PGlite();
  try {
    await db.exec('create role anon; create role authenticated; create role service_role; create role supabase_auth_admin;');
    await db.exec(sql);
    const verify = async (email, profile) => {
      await db.exec('set role supabase_auth_admin');
      try {
        const { rows } = await db.query('select public.klabs_before_user_created($1) as result',
          [JSON.stringify({ user: { email, user_metadata: profile } })]);
        return rows[0].result;
      } finally {
        await db.exec('reset role');
      }
    };
    const issue = async (email) => {
      await db.exec('set role service_role');
      try {
        const { rows } = await db.query('select public.klabs_issue_invitation_permit($1) as permit', [email]);
        return rows[0].permit;
      } finally {
        await db.exec('reset role');
      }
    };
    assert.deepEqual(await verify('test@example.test', { full_name: '李 明', country_code: 'CN' }), {});
    assert.deepEqual(await verify('test@example.test', { full_name: 'Āroha Te Rangi', country_code: 'nz' }), {});
    for (const profile of [{}, { full_name: '  ', country_code: 'NZ' },
      { full_name: '1234', country_code: 'NZ' }, { full_name: ['Aroha'], country_code: 'NZ' },
      { full_name: 'Aroha', country_code: 'XX' }, { full_name: 'x'.repeat(121), country_code: 'NZ' },
      { klabs_invitation_permit: '00000000-0000-4000-8000-000000000000' }]) {
      assert.equal((await verify('test@example.test', profile)).error.http_code, 400);
    }
    const token = await issue(' INVITED@example.test ');
    const metadata = { klabs_invitation_permit: token };
    assert.equal((await verify('different@example.test', metadata)).error.http_code, 400);
    assert.deepEqual(await verify('invited@example.test', metadata), {});
    assert.equal((await verify('invited@example.test', metadata)).error.http_code, 400);
    const expired = await issue('invited@example.test');
    await db.query("update public.klabs_invitation_permits set expires_at = now() - interval '1 second' where permit = $1", [expired]);
    assert.equal((await verify('invited@example.test', { klabs_invitation_permit: expired })).error.http_code, 400);
    const { rows: [grants] } = await db.query(`
      select has_function_privilege('anon','public.klabs_before_user_created(jsonb)','execute') as anon_hook,
             has_function_privilege('authenticated','public.klabs_issue_invitation_permit(text)','execute') as public_issuer,
             has_function_privilege('supabase_auth_admin','public.klabs_issue_invitation_permit(text)','execute') as hook_issuer,
             has_table_privilege('service_role','public.klabs_invitation_permits','select') as service_table
    `);
    assert.deepEqual(grants, { anon_hook: false, public_issuer: false, hook_issuer: false, service_table: false });
  } finally {
    await db.close();
  }
});
