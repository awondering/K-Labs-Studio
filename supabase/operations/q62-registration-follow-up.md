# Q62 registration follow-up

A normal signup records the current web flow. An Auth insert records a new account in the existing Q62 queue and email confirmation makes its single follow-up due 24 hours later. The marker and queue timestamps are scheduling data. They do not establish permission to send. Existing delivery-time eligibility, billing and unsubscribe checks and the provider idempotency key still apply.

## Release with Cron disabled

The original Q62 migration and worker are installed. Keep the current Cron, Vault, Stripe, sender and other Edge Functions in place. The rejected manual and two-button migration drafts are excluded from this release.

1. On project `fdbklophlxdzuevypqwc`, leave the Q62 schedule disabled and apply only `supabase/migrations/20261203030000_q62_schedule_after_verification.sql`. It suppresses prior pending entries, preserves history and schedules only registrations created through the new signup flow. It does not backfill old accounts.
2. Update only the existing Q62 worker from the reviewed release checkout and preserve its current JWT setting and credentials.

   ```sh
   npx --yes supabase functions deploy registration-follow-up --project-ref fdbklophlxdzuevypqwc --no-verify-jwt
   ```

   Confirm that the worker is active and that a POST without the scheduler credential returns 401.
3. Publish v346. Verify there is one Create Account action and no Q62-specific registration control. The Terms and Privacy Policy describe the follow-up subject to applicable sending rules.

## Activation and acceptance

Do not activate automatic sending until there is a documented basis to send this one email to the eligible audience. Signup, verification and the policy amendments do not establish that basis by themselves. The sufficiency of the owner-approved public location as a mailing address for international sending is also unresolved. These are Q62 sending requirements only and do not block commercial launch.

Once the release and both sending requirements above are cleared, schedule only this job in SQL Editor. It reuses the existing Cron, pg_net and Vault setup. No extension setup or credential rotation is required.

   ```sql
   select cron.schedule(
     'studio-registration-follow-up',
     '*/10 * * * *',
     $job$
     select net.http_post(
       url := 'https://fdbklophlxdzuevypqwc.supabase.co/functions/v1/registration-follow-up',
       headers := jsonb_build_object(
         'Content-Type', 'application/json',
         'x-studio-notice-secret', secret.decrypted_secret
       ),
       body := '{}'::jsonb
     )
     from vault.decrypted_secrets secret
     where secret.name = 'studio_owner_registration_worker_secret';
     $job$
   );
   ```

Verify with one owner-controlled synthetic account created on the new registration screen and confirm its email. Leave it unsubscribed and allow the real 24-hour delay. Confirm one provider acceptance, one inbox delivery, the Reply-To, and an unsubscribe reply routed to Kevin. Verify the next scheduler run does not trigger another send. Do not use a real customer's address or edit confirmation timestamps in production.

## Unsubscribe and delivery operations

1. Kevin monitors `kevin@klabs.co.nz` for replies and direct withdrawal requests. Keep the mailbox and published mailing address valid for at least 60 days after sending.
2. Record the sender’s address as soon as possible and within five working days. In the production Supabase SQL Editor, run this statement with the actual address in place of the example. If an address contains an apostrophe, double it inside the SQL string.

   ```sql
   select public.klabs_opt_out_registration_follow_up('builder@example.test');
   ```

3. A successful call records the suppression. Repeating it is safe. The address is stored as a normalized hash and checked before each send, including for a later registration. Keep unsubscribe requests in the monitored mailbox and leave addresses out of task notes.

[New Zealand Department of Internal Affairs unsubscribe guidance](https://www.dia.govt.nz/spam-frequently-asked-questions) · [Canadian CRTC guidance](https://crtc.gc.ca/eng/com500/faq500.htm)

```sql
select status, count(*) as messages, max(last_failure_at) as latest_failure
from public.klabs_registration_follow_ups
group by status
order by status;
```

A leased delivery uses a stable Resend idempotency key, exponential backoff, at most six attempts and a retry window below the provider's 24-hour key expiry. An accepted state means Resend accepted the message for delivery. Check its message ID in Resend for delivery details. For an uncertain outcome, reconcile with Resend before considering any manual action. Never blindly replay a terminal failure. [Resend idempotency keys](https://resend.com/changelog/idempotency-keys)

To pause future invocations, run `select cron.unschedule('studio-registration-follow-up');`. An already-running invocation can finish. To stop collecting new scheduling records, revert the v346 signup marker after approval. Keep the queue and suppression evidence. Existing registration and billing run independently of this worker.
