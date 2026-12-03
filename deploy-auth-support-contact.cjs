#!/usr/bin/env node
'use strict';

const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');

const project = 'fdbklophlxdzuevypqwc';
const commit = '507cb30a740852a5c0d0a2724236a571394644a5';
const tree = '81c1a3ae3eef1bdec46b45190f6e031f4fdca298';
const { SUPPORT_FOOTER } = require('./scripts/build-auth-emails.cjs');
const templates = [
  ['confirmation', 'confirm-signup.html', 'Confirm your K-Labs Studio account'],
  ['recovery', 'reset-password.html', 'Reset your K-Labs Studio password'],
  ['invite', 'invite-user.html', 'You’re invited to K-Labs Studio'],
  ['email_change', 'change-email.html', 'Confirm your K-Labs Studio email change'],
  ['magic_link', 'magic-link.html', 'Your K-Labs Studio sign-in link'],
  ['reauthentication', 'reauthentication.html', 'Your K-Labs Studio verification code']
];

class SafeError extends Error {}
function stop(message) { throw new SafeError(message); }

function git(...args) {
  const result = spawnSync('git', args, { cwd: __dirname, encoding: 'utf8', timeout: 10000 });
  if (result.status !== 0 || !result.stdout) stop('Could not read the pinned v331 release from this worktree.');
  return result.stdout;
}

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

async function authConfig(token, method, payload) {
  const uncertain = method === 'PATCH' || payload === null;
  const stage = uncertain ? 'Installation is unverified. Check the dashboard before retrying.' : 'No template update started.';
  let response;
  try {
    response = await fetch(`https://api.supabase.com/v1/projects/${project}/config/auth`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: method === 'PATCH' ? JSON.stringify(payload) : undefined,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(20000)
    });
  } catch { stop(`${stage} Supabase Management API could not be reached.`); }
  if (!response.ok) {
    if (response.status === 401) stop(`${stage} Supabase rejected the existing CLI login.`);
    if (response.status === 403) stop(`${stage} The existing login lacks production Auth configuration permission.`);
    stop(`${stage} Supabase returned HTTP ${response.status}.`);
  }
  if (method === 'PATCH') return;
  try { return await response.json(); } catch { stop(`${stage} Supabase returned an unreadable configuration response.`); }
}

async function main() {
  if (process.argv.length !== 2) stop('Unexpected arguments.');
  if (git('rev-parse', `${commit}^{tree}`).trim() !== tree) stop('The reviewed v331 Git tree could not be verified.');
  const token = savedCliToken();
  if (!token || !/^[A-Za-z0-9._~-]+$/.test(token)) {
    stop('No usable Supabase CLI login could be read from this Terminal or Keychain. No template update started.');
  }

  const expected = templates.map(([kind, file, subject]) => {
    const path = `supabase/templates/${file}`;
    const previous = git('show', `${commit}:${path}`);
    const body = readFileSync(join(__dirname, path), 'utf8');
    if (body.split(SUPPORT_FOOTER).length !== 2 || body.replace(SUPPORT_FOOTER, '') !== previous) {
      stop(`${file} differs from v331 beyond the approved support line. No template update started.`);
    }
    return { kind, subject, previous, body };
  });

  const before = await authConfig(token, 'GET');
  const changes = {};
  for (const { kind, subject, previous, body } of expected) {
    const key = `mailer_templates_${kind}_content`;
    const current = before?.[key];
    if (before?.[`mailer_subjects_${kind}`] !== subject || (current !== previous && current !== body)) {
      stop(`Production ${kind} subject or body differs from the reviewed baseline. No template update started.`);
    }
    if (current !== body) changes[key] = body;
  }
  if (Object.keys(changes).length) await authConfig(token, 'PATCH', changes);
  const after = await authConfig(token, 'GET', null);
  if (expected.some(({ kind, subject, body }) =>
    after?.[`mailer_subjects_${kind}`] !== subject || after?.[`mailer_templates_${kind}_content`] !== body)) {
    stop('Production did not return the six expected subjects and updated bodies. Check the dashboard before retrying.');
  }
  console.log('Verified the support footer in all six production Auth templates and all six original subjects.');
}

main().catch((error) => {
  console.error(error instanceof SafeError ? error.message : 'Deployment stopped. Check the dashboard before retrying.');
  process.exitCode = 1;
});
