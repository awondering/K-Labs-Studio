# Owner registration notifications

A committed email account insert queues one owner notice. Unconfirmed accounts are included because the notice records registration, not verification. Existing users are not backfilled. Owner invitations create Auth accounts too. Missing profile details on an invitation are shown as “Not provided”. Auth confirmation, access, billing and customer records use their existing paths.

## Verified production configuration

The owner received the single labelled controlled registration email in production. This verifies the scheduled delivery path through Resend to the owner inbox. A genuine new registration remains a separate acceptance check, alongside complimentary-access delivery and Stripe owner alerts.

| Component | Production configuration |
| --- | --- |
| Supabase Cron | pg_cron 1.6.4. Job `studio-owner-registration-email` runs every two minutes via the named `cron.schedule(text,text,text)` overload. |
| pg_net | The scheduled job POSTs to the production `owner-registration-notifications` Edge Function. |
| Vault | `studio_owner_registration_worker_secret` holds the scheduler credential. The job reads it at execution. The helper reads metadata and compares a digest. |
| Edge Function | `owner-registration-notifications` accepts POST with its scheduler credential. Its Edge secret name is `OWNER_REGISTRATION_WORKER_SECRET`. Other functions retain their own JWT settings. |
| Resend | Existing `RESEND_API_KEY` sending credential. `ACCESS_EMAIL_FROM` is `K-Labs Studio <studio@notify.klabs.co.nz>`. `ACCESS_EMAIL_REPLY_TO` and `OWNER_REGISTRATION_EMAIL_TO` route to `kevin@klabs.co.nz`. |

The version-controlled helper `activate-owner-registration-notices.mjs` uses the existing Supabase CLI login. From the release worktree, `node activate-owner-registration-notices.mjs --activate` verifies an already active deployment without enabling extensions again. The helper pins reviewed release `46ebc3f`. `--check-scheduler` is read-only. `--verify-delivery` queues one test against the existing verified owner account with a **CONTROLLED TEST** label. A repeat call cannot queue a second test. No Auth account is created or changed by that command.

## Release sequence

1. Apply only `supabase/migrations/20261202010000_owner_registration_notifications.sql`; keep the registration guard enabled. Verify the new trigger and empty queue before starting the worker. Registrations committed in the interim are queued.
2. Confirm the existing Edge secrets `RESEND_API_KEY`, `ACCESS_EMAIL_FROM` and `ACCESS_EMAIL_REPLY_TO` are available. Set `OWNER_REGISTRATION_EMAIL_TO` to the approved monitored owner mailbox. Generate one random secret of at least 32 characters and save the same value in the Edge secret `OWNER_REGISTRATION_WORKER_SECRET` and in Supabase Vault as `studio_owner_registration_worker_secret`. Enter it through the dashboards. Keep values out of source, shell arguments and logs.
3. Deploy only `owner-registration-notifications` with JWT verification disabled for this new function. It accepts only POST with the configured scheduler secret. Preserve the existing JWT configuration of every other function.
4. In the existing production project confirm Supabase Cron and pg_net are available. Use the SQL Editor to schedule this one job after the worker and secrets are ready. The statement contains a Vault reference only. [Supabase scheduling reference](https://supabase.com/docs/guides/functions/schedule-functions)

```sql
select cron.schedule(
  'studio-owner-registration-email',
  '*/2 * * * *',
  $job$
  select net.http_post(
    url := 'https://fdbklophlxdzuevypqwc.supabase.co/functions/v1/owner-registration-notifications',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-studio-notice-secret', secret.decrypted_secret
    ),
    body := '{}'::jsonb
  )
  from vault.decrypted_secrets as secret
  where secret.name = 'studio_owner_registration_worker_secret';
  $job$
);
```

5. With approval, register one owner-controlled synthetic builder and allow the schedule to run. Check that the registration succeeds, Resend logs show one acceptance, the owner receives one message at the configured address, and all four fields render correctly. Never use existing builder addresses as test recipients. Stop the schedule if credentials or destination require correction.

## Failure handling

The worker claims one row at a time with a two-minute lease. A failure is recorded and retried with exponential backoff, capped at six attempts and bounded inside Resend’s 24-hour idempotency window. A lost worker response can be retried with the same key. Accepted or terminally failed rows discard the copied profile details. Provider acceptance does not prove mailbox receipt.

Use the Edge Function logs and the following read-only query. Provider message IDs can be matched in the existing Resend dashboard. Do not blindly replay a terminal failure, especially after the idempotency window. First establish whether Resend already accepted the message.

```sql
select status, count(*) as notices, max(last_failure_at) as latest_failure
from public.klabs_owner_registration_notices
group by status
order by status;
```

To pause delivery without touching accounts or losing queued work, run
`select cron.unschedule('studio-owner-registration-email');`.
The worker and trigger are separate from existing Auth and billing configuration.

## Stripe owner notices

Stripe documents team notification preferences for successful and failed payments. Check the owner’s **Communication preferences** and actual coverage for first paid subscription, cancellation and failed renewal before proposing a separate Studio notice. A generic successful-payment alert is not specific to the first subscription payment. Do not add duplicate emails or change Stripe as part of this release. [Stripe account email notifications](https://support.stripe.com/questions/set-up-account-email-notifications)
