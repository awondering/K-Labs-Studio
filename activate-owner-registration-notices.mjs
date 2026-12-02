import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const worktree = dirname(fileURLToPath(import.meta.url));
const project = 'fdbklophlxdzuevypqwc';
const commit = '46ebc3f4ebbe3c7e34b90840cb64b3699437d03e';
const tree = 'f0c62c60fab9768dcb5a5cbfb4d6ec66a4853343';
const recipient = 'kevin@klabs.co.nz';
const slug = 'owner-registration-notifications';
const jobName = 'studio-owner-registration-email';
const vaultName = 'studio_owner_registration_worker_secret';
const recipientKey = 'OWNER_REGISTRATION_EMAIL_TO';
const workerKey = 'OWNER_REGISTRATION_WORKER_SECRET';
const existingKeys = ['RESEND_API_KEY', 'ACCESS_EMAIL_FROM', 'ACCESS_EMAIL_REPLY_TO'];
const endpoint = `https://${project}.supabase.co/functions/v1/${slug}`;

class SafeError extends Error {}
function stop(message) { throw new SafeError(message); }

function savedCliToken() {
  const shellToken = process.env.SUPABASE_ACCESS_TOKEN?.trim();
  if (shellToken) return shellToken;
  if (process.platform === 'darwin' && process.env.SUPABASE_NO_KEYRING !== '1') {
    const profile = process.env.SUPABASE_PROFILE || 'supabase';
    for (const account of new Set([profile, 'access-token'])) {
      const entry = spawnSync('/usr/bin/security', [
        'find-generic-password', '-s', 'Supabase CLI', '-a', account, '-w'
      ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
      const value = entry.status === 0 ? entry.stdout.trim() : '';
      if (value) return value;
    }
  }
  const home = process.env.SUPABASE_HOME || join(homedir(), '.supabase');
  try { return readFileSync(join(home, 'access-token'), 'utf8').trim(); } catch { return ''; }
}

async function management(token, path, method = 'GET', body) {
  let response;
  try {
    response = await fetch(`https://api.supabase.com/v1/projects/${project}/${path}`, {
      method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body), redirect: 'error',
      cache: 'no-store', signal: AbortSignal.timeout(30000)
    });
  } catch { stop(`Supabase did not answer for ${path}. Check the last completed stage before retrying.`); }
  if (!response.ok) {
    const body = await response.text();
    // Emit only recognized PostgreSQL codes. Provider error text can contain input values.
    const codes = ['42501','42P01','42883','25006','42601','42P02','XX000'];
    const code = codes.find((candidate) => new RegExp(`\\b${candidate}\\b`).test(body));
    stop(`Supabase ${path} returned HTTP ${response.status}${code ? ` (SQLSTATE ${code})` : ''}. No further stage was started.`);
  }
  const text = await response.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { stop(`Supabase returned an unreadable response for ${path}.`); }
}

function sql(token, query, parameters = [], readOnly = true) {
  return management(token, 'database/query', 'POST', { query, parameters, read_only: readOnly });
}

function git(...args) {
  const result = spawnSync('git', args, { cwd: worktree, encoding: 'utf8', timeout: 10000 });
  if (result.status !== 0 || !result.stdout) stop('Could not read the reviewed release from Git.');
  return result.stdout;
}

function digestMatches(value, expected) {
  return typeof value === 'string' && (value === expected ||
    value.toLowerCase() === createHash('sha256').update(expected).digest('hex'));
}

async function listSecrets(token) {
  const rows = await management(token, 'secrets');
  if (!Array.isArray(rows) || rows.some((row) => typeof row?.name !== 'string')) {
    stop('The Management API returned an unexpected Edge secret list. No secret names could be verified.');
  }
  return new Map(rows.map(({ name, value }) => [name, value]));
}

async function workerInfo(token) {
  const rows = await management(token, 'functions');
  if (!Array.isArray(rows)) stop('The Edge Function list could not be verified.');
  return rows.find((row) => row.slug === slug);
}

function activeWorker(record) {
  return record?.status === 'ACTIVE' && record.verify_jwt === false && Number.isSafeInteger(record.version);
}

const cronCommand = `select net.http_post(
  url := '${endpoint}',
  headers := jsonb_build_object('Content-Type', 'application/json', 'x-studio-notice-secret', secret.decrypted_secret),
  body := '{}'::jsonb
) from vault.decrypted_secrets as secret where secret.name = '${vaultName}';`;

function runCli(args, cwd, timeout = 60000) {
  const authKeys = new Set(['SUPABASE_ACCESS_TOKEN','SUPABASE_PROFILE','SUPABASE_HOME','SUPABASE_NO_KEYRING']);
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('SUPABASE_') || authKeys.has(name)));
  const result = spawnSync('npx', ['--yes', 'supabase', ...args], {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout
  });
  if (result.status !== 0) stop('Supabase CLI did not complete this stage. Check the existing login, permissions and connectivity.');
  return result.stdout;
}

function prepareWorker() {
  const staging = mkdtempSync(join(tmpdir(), 'klabs-owner-registration-'));
  try {
    const help = runCli(['functions','deploy','--help'], staging);
    const target = /\s--remote\b/.test(help) ? '--remote' : /\s--project-ref\b/.test(help) ? '--project-ref' : null;
    if (!target || !help.includes('--use-api') || !help.includes('--no-verify-jwt') || !help.includes('--yes')) {
      stop('The installed CLI does not support the required explicit deployment options.');
    }
    for (const file of [
      `supabase/functions/${slug}/index.ts`, 'supabase/functions/_shared/owner-registration-email.mjs',
      'supabase/functions/_shared/access-email.mjs', 'supabase/functions/_shared/billing-core.mjs'
    ]) {
      const filename = join(staging, file);
      mkdirSync(dirname(filename), { recursive: true });
      writeFileSync(filename, git('show', `${commit}:${file}`), { mode: 0o600 });
    }
    writeFileSync(join(staging,'supabase/config.toml'),
      `project_id = "${project}"\n\n[functions.${slug}]\nverify_jwt = false\n`, { mode: 0o600 });
    return { staging, target };
  } catch (error) {
    rmSync(staging, { recursive:true, force:true });
    throw error;
  }
}

const schedulerComponents = [
  { name: 'pg_cron', label: 'Supabase Cron', enable: 'create extension if not exists pg_cron with schema pg_catalog' },
  { name: 'pg_net', label: 'pg_net', enable: 'create extension if not exists pg_net with schema extensions' },
  { name: 'supabase_vault', label: 'Vault', enable: 'create extension if not exists supabase_vault' }
];

async function schedulerStatus(token) {
  const rows = await sql(token, `with cron_objects as (
    select to_regclass('cron.job') as job_table,
      to_regprocedure('cron.schedule(text,text,text)') as text_schedule,
      to_regprocedure('cron.schedule(name,text,text)') as name_schedule
  )
  select requested.name,
    available.name is not null as available,
    installed.extname is not null as installed,
    installed.extversion as version,
    case when requested.name = 'pg_cron' then job_table is not null end as cron_job_table,
    case when requested.name = 'pg_cron' then
      case when text_schedule is not null then 'text'
           when name_schedule is not null then 'name' end
    end as cron_job_name_type,
    case requested.name
      when 'pg_cron' then job_table is not null
        and coalesce(has_table_privilege(job_table, 'SELECT'), false)
        and (select count(*) = 4 from pg_attribute where attrelid=job_table
          and attname in ('jobname','schedule','command','active') and not attisdropped)
        and coalesce(has_function_privilege(coalesce(text_schedule,name_schedule), 'EXECUTE'), false)
      when 'pg_net' then to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is not null
      when 'supabase_vault' then to_regclass('vault.decrypted_secrets') is not null
        and (to_regprocedure('vault.create_secret(text,text,text)') is not null
          or to_regprocedure('vault.create_secret(text,text,text,uuid)') is not null)
    end as objects_ready
    from (values ('pg_cron'),('pg_net'),('supabase_vault')) as requested(name)
    cross join cron_objects
    left join pg_available_extensions available on available.name=requested.name
    left join pg_extension installed on installed.extname=requested.name`);
  if (!Array.isArray(rows) || rows.length !== schedulerComponents.length) stop('Could not read all three scheduler prerequisites.');
  return schedulerComponents.map((component) => {
    const row = rows.find((item) => item.name === component.name);
    if (!row || ['available','installed','objects_ready'].some((key) => typeof row[key] !== 'boolean')) {
      stop('Supabase returned an incomplete scheduler prerequisite check.');
    }
    return { ...component, ...row };
  });
}

function printSchedulerStatus(components) {
  for (const item of components) {
    const state = item.installed
      ? item.objects_ready ? 'ready' : 'installed, but required objects are missing'
      : item.objects_ready ? 'objects exist without the expected extension record'
        : item.available ? 'available, but not enabled' : 'unavailable in this project';
    const cron = item.name === 'pg_cron' && item.installed
      ? ` v${item.version}; cron.job ${item.cron_job_table ? 'present' : 'missing'}; named cron.schedule ${item.cron_job_name_type ? `(${item.cron_job_name_type}, text, text)` : 'missing'}` : '';
    console.log(`${item.label}: ${state}.${cron}`);
    if (cron && item.cron_job_table && item.cron_job_name_type && !item.objects_ready) {
      console.log('Cron exists, but the login lacks SELECT/EXECUTE or the job table lacks a required column.');
    }
  }
}

async function prepareScheduler(token, enable) {
  const components = await schedulerStatus(token);
  printSchedulerStatus(components);
  if (!enable) {
    if (components.some((item) => !item.installed || !item.objects_ready)) stop('Scheduler prerequisites are not ready. No production changes were made.');
    return;
  }
  if (components.some((item) => item.installed !== item.objects_ready || (!item.installed && !item.available))) {
    stop('A scheduler prerequisite needs review. No extensions were changed.');
  }
  for (const item of components.filter((component) => !component.installed)) {
    await sql(token, item.enable, [], false);
    console.log(`Enabled ${item.label}.`);
  }
  const final = await schedulerStatus(token);
  if (final.some((item) => !item.installed || !item.objects_ready)) {
    printSchedulerStatus(final);
    stop('The required scheduler components could not all be verified. Activation did not start.');
  }
  console.log('Cron, pg_net and Vault are ready.');
}

async function readDatabaseState(token) {
  const [setup] = await sql(token, `select
    exists(select 1 from public.klabs_access_admins a join auth.users u on u.id=a.user_id
      where a.role='owner' and u.email_confirmed_at is not null and lower(u.email)=lower($1)) as owner_matches,
    to_regclass('public.klabs_owner_registration_notices') is not null as queue_present,
    exists(select 1 from pg_trigger where tgrelid='auth.users'::regclass
      and tgname='klabs_queue_owner_registration_notice' and tgenabled='O'
      and tgfoid=to_regprocedure('public.klabs_queue_owner_registration_notice()')) as trigger_enabled,
    to_regprocedure('public.klabs_claim_owner_registration_notice()') is not null and
    to_regprocedure('public.klabs_finish_owner_registration_notice(uuid,uuid,text)') is not null as rpc_ready`, [recipient]);
  if (!setup || ['owner_matches','queue_present','trigger_enabled','rpc_ready'].some((key) => typeof setup[key] !== 'boolean')) {
    stop('Could not verify the owner and notice migration objects.');
  }
  return setup;
}

async function readSetup(token) {
  const setup = await readDatabaseState(token);
  if (!setup?.owner_matches) stop('The configured recipient does not match the verified Studio owner account.');
  const components = await schedulerStatus(token);
  if (components.some((item) => !item.installed || !item.objects_ready)) {
    printSchedulerStatus(components);
    stop('Run --prepare-scheduler to enable only the missing supported prerequisites, then rerun activation.');
  }
  return { ...setup, cronJobNameType: components.find((item) => item.name === 'pg_cron').cron_job_name_type };
}

async function readCron(token) {
  const jobs = await sql(token, 'select schedule, command, active from cron.job where jobname=$1', [jobName]);
  if (jobs.length > 1 || (jobs.length === 1 &&
      (jobs[0].schedule !== '*/2 * * * *' || jobs[0].command !== cronCommand || jobs[0].active !== true))) {
    stop('A differently configured registration notice schedule already exists. No changes were made to it.');
  }
  return jobs.length === 1;
}

async function readVault(token) {
  // Only fixed SELECTs use the privileged SQL endpoint here. The API's read-only
  // role is not needed for this Vault check, and no plaintext is returned.
  const rows = await sql(token, `select count(*)::integer as matches from vault.secrets
    where name = 'studio_owner_registration_worker_secret'`, [], false);
  const count = rows?.[0]?.matches;
  if (count === 0) return undefined;
  if (count !== 1) stop('The scheduler secret name is ambiguous or Vault metadata could not be verified.');
  const hashes = await sql(token, `select encode(pg_catalog.sha256(convert_to(decrypted_secret, 'UTF8')), 'hex') as digest
    from vault.decrypted_secrets where name = 'studio_owner_registration_worker_secret'`, [], false);
  if (hashes?.length !== 1 || !/^[a-f0-9]{64}$/.test(hashes[0]?.digest || '')) {
    stop('The configured Vault scheduler secret could not be verified.');
  }
  return hashes[0].digest;
}

async function reportComplimentaryMailHistory(token) {
  const rows = await sql(token, `select count(*)::integer as total,
    count(*) filter (where status = 'accepted' and provider_message_id is not null)::integer as accepted,
    count(*) filter (where status = 'failed' and last_error = 'Email sending is not configured on the server.')::integer as missing_config,
    max(accepted_at) filter (where status = 'accepted' and provider_message_id is not null) as last_accepted
    from public.klabs_access_notifications`);
  const history = rows?.[0];
  if (!history || !Number.isInteger(history.total) || !Number.isInteger(history.accepted) ||
      !Number.isInteger(history.missing_config)) stop('Could not verify complimentary-access email history.');
  const last = Date.parse(history.last_accepted);
  console.log(`Complimentary access history: ${history.total} recorded; ${history.accepted} provider-accepted; ${history.missing_config} failed for missing sender/key configuration.`);
  if (history.accepted > 0 && Number.isFinite(last)) console.log(`Most recent recorded provider acceptance: ${new Date(last).toISOString()}.`);
}

function verifyConfigured(secrets, vaultDigest) {
  if (!digestMatches(secrets.get(recipientKey), recipient)) stop('The owner recipient could not be verified.');
  const edgeSecret = secrets.get(workerKey);
  if (!vaultDigest || typeof edgeSecret !== 'string' || !digestMatches(vaultDigest, edgeSecret)) {
    stop('The Vault and Edge scheduler secrets could not be verified as matching.');
  }
}

async function activationPreflight(token) {
  const issues = [];
  const checks = [
    ['scheduler', () => schedulerStatus(token)],
    ['owner and migration', () => readDatabaseState(token)],
    ['Cron job', () => readCron(token)],
    ['Edge secrets', () => listSecrets(token)],
    ['Vault scheduler secret', () => readVault(token)],
    ['Edge worker metadata', () => workerInfo(token)],
    ['CLI and reviewed deployment bundle', () => prepareWorker()],
    ['complimentary-access email history', () => reportComplimentaryMailHistory(token)]
  ];
  const outcomes = await Promise.allSettled(checks.map(async ([, run]) => run()));
  const [components, setup, scheduled, secrets, vaultDigest, before, bundle] = outcomes.map((result, index) => {
    if (result.status === 'fulfilled') return result.value;
    issues.push(`${checks[index][0]}: ${result.reason instanceof SafeError ? result.reason.message : 'could not verify'}`);
  });

  if (components) {
    for (const component of components) {
      if (!component.installed || !component.objects_ready) issues.push(`${component.label} is not ready.`);
    }
  }
  if (setup) {
    if (!setup.owner_matches) issues.push('The configured mailbox does not match the verified Studio owner account.');
    if (setup.queue_present !== setup.trigger_enabled || setup.queue_present !== setup.rpc_ready) {
      issues.push('Partial notice migration objects exist. Verify them before applying SQL.');
    }
  }
  if (secrets) {
    const missing = existingKeys.filter((name) => !secrets.has(name));
    if (missing.length) {
      issues.push(`Missing exact Edge Function secret name(s): ${missing.join(', ')}. Restore only the existing approved value(s) in Edge Function Secrets. Supabase Auth SMTP settings are separate.`);
      const variants = [...secrets.keys()].filter((name) => missing.some((key) => name.toUpperCase() === key));
      if (variants.length) issues.push(`Case-mismatched names found: ${variants.join(', ')}.`);
    } else {
      console.log('Existing Resend key, sender and Reply-To names verified.');
    }
    if (secrets.has(recipientKey) && !digestMatches(secrets.get(recipientKey), recipient)) {
      issues.push('The existing owner recipient does not match the approved mailbox or could not be verified.');
    }
    if (outcomes[4].status === 'fulfilled' && (vaultDigest || secrets.has(workerKey) || scheduled)) {
      try { verifyConfigured(secrets, vaultDigest); } catch (error) { issues.push(error.message); }
    }
  }
  if (before && before.verify_jwt !== false) issues.push('The worker slot already has a different JWT setting.');
  if (scheduled && (!setup?.queue_present || !setup.trigger_enabled || !setup.rpc_ready || !activeWorker(before))) {
    issues.push('The existing schedule is active, but the worker or database prerequisites do not match.');
  }

  if (issues.length) {
    if (bundle) rmSync(bundle.staging, { recursive: true, force: true });
    stop(`Production preflight stopped before changes:\n- ${[...new Set(issues)].join('\n- ')}`);
  }
  console.log('Production scheduler, owner account, database state, Edge metadata, secrets and deployment bundle preflight passed.');
  return { setup, scheduled, secrets, vaultDigest, before, ...bundle };
}

async function activate(token) {
  const { setup, scheduled, secrets, vaultDigest, before, staging, target } = await activationPreflight(token);
  try {
    if (scheduled) {
      console.log(`Already active. Worker v${before.version}, schedule and owner recipient ${recipient} verified.`);
      return;
    }
    if (!setup.queue_present) {
      await sql(token, git('show', `${commit}:supabase/migrations/20261202010000_owner_registration_notifications.sql`), [], false);
    }
    const database = await readSetup(token);
    if (!database.queue_present || !database.trigger_enabled || !database.rpc_ready) stop('The registration notice migration could not be verified.');
    console.log('Registration notice migration verified.');

    if (!vaultDigest && !secrets.has(workerKey)) {
      const secret = randomBytes(32).toString('hex');
      await sql(token, 'select vault.create_secret($1, $2, $3) is not null as saved',
        [secret, vaultName, 'Studio owner registration worker scheduler'], false);
      await management(token, 'secrets', 'POST', [
        { name: recipientKey, value: recipient }, { name: workerKey, value: secret }
      ]);
    }
    verifyConfigured(await listSecrets(token), await readVault(token));

    runCli(['functions','deploy',slug,`${target}=${project}`,'--use-api','--no-verify-jwt','--yes'], staging, 300000);
    const deployed = await workerInfo(token);
    if (!activeWorker(deployed) || (before && (before.id !== deployed.id || deployed.version <= before.version))) {
      stop('The new worker could not be verified active. The schedule was not enabled.');
    }
    if (await readCron(token)) stop('A schedule appeared during deployment. Stop for review.');
    const scheduleSql = database.cronJobNameType === 'name'
      ? 'select cron.schedule($1::name, $2::text, $3::text) as job_id'
      : 'select cron.schedule($1::text, $2::text, $3::text) as job_id';
    await sql(token, scheduleSql, [jobName, '*/2 * * * *', cronCommand], false);
    if (!await readCron(token)) stop('The schedule was not confirmed active.');
    console.log(`Active worker v${deployed.version}, two-minute schedule and owner recipient ${recipient} verified.`);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

async function verifyDelivery(token) {
  const setup = await readSetup(token);
  if (!setup.queue_present || !setup.trigger_enabled || !setup.rpc_ready ||
      !await readCron(token) || !activeWorker(await workerInfo(token))) stop('Activate the production rollout before verification.');
  verifyConfigured(await listSecrets(token), await readVault(token));
  const [row] = await sql(token, `with owner_account as (
    select u.id, u.email from public.klabs_access_admins a join auth.users u on u.id=a.user_id
    where a.role='owner' and u.email_confirmed_at is not null and lower(u.email)=lower($1)
  )
  insert into public.klabs_owner_registration_notices (user_id, registered_at, details)
  select id, clock_timestamp(), jsonb_build_object(
    'full_name','CONTROLLED TEST — existing owner account', 'email',email, 'country_code','NZ')
  from owner_account on conflict (user_id) do nothing returning status`, [recipient], false);
  if (row?.status === 'pending') console.log(`One labelled delivery test queued for ${recipient}. No Auth account was created or changed.`);
  else console.log('A notice already exists for the owner account. No second test was queued.');
  console.log('Allow the next scheduled run, then confirm one labelled email in the owner inbox.');
}

async function main() {
  const mode = process.argv[2] || '--activate';
  if (process.argv.length > 3 || !['--activate','--verify-delivery','--check-scheduler','--prepare-scheduler'].includes(mode)) {
    stop('Use --check-scheduler, --prepare-scheduler, --activate or --verify-delivery.');
  }
  if (git('rev-parse', `${commit}^{tree}`).trim() !== tree) stop('The reviewed release tree could not be verified.');
  const token = savedCliToken();
  if (!token || !/^[A-Za-z0-9._~-]+$/.test(token)) stop('The existing Supabase CLI login is unavailable.');
  if (mode === '--check-scheduler' || mode === '--prepare-scheduler') await prepareScheduler(token, mode === '--prepare-scheduler');
  else if (mode === '--verify-delivery') await verifyDelivery(token);
  else await activate(token);
}

main().catch((error) => {
  console.error(error instanceof SafeError ? error.message : 'Activation stopped. Check the last completed production stage before retrying.');
  process.exitCode = 1;
});
