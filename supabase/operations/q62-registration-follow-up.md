# Q62 registration follow-up

This is a one-time optional email. The unchecked signup choice is recorded only on a new Auth user insert. The queue never scans old registrations for consent. Sending starts 24 hours after email confirmation and stops 48 hours after confirmation. The worker checks current account access, email identity and opt-out status immediately before each Resend call. It holds back any account with a Stripe billing row, including an unfinished checkout, to cover the interval before a payment webhook arrives. There are no Stripe API calls or billing writes.

## Activation after owner approval

Before production activation, exercise the same flow in a controlled environment using synthetic addresses only. The automated tests use a local database and a stub Resend transport.

1. Confirm the project is `fdbklophlxdzuevypqwc`. Apply only `supabase/migrations/20261203000000_q62_registration_follow_up.sql` in the Supabase SQL Editor. Existing dependencies are Supabase Auth, Studio entitlements, Owner Administration blocks and owner allowlist, and Q40 billing subscriptions. The migration creates only the Q62 queue, suppression list, scoped RPCs and an Auth insert trigger. Verify the queue starts empty.
2. Verify the existing Edge secrets `RESEND_API_KEY`, `ACCESS_EMAIL_FROM` and `OWNER_REGISTRATION_WORKER_SECRET` are configured. Verify that exactly one Vault secret named `studio_owner_registration_worker_secret` exists and is the one used by the working owner-registration scheduler. Verify names only. Replies from this worker go to the monitored `kevin@klabs.co.nz` mailbox. Deploy only the new function from the reviewed release checkout using the existing authenticated Supabase CLI.

   ```sh
   npx --yes supabase functions deploy registration-follow-up --project-ref fdbklophlxdzuevypqwc --no-verify-jwt
   ```

   This function accepts POST with the existing scheduler credential in `x-studio-notice-secret`. A POST without the credential must return 401. The request body cannot pick the recipient. Keep the existing owner-registration function, secret values and schedule in place.
3. Publish the reviewed web app with the signup checkbox and privacy wording. Confirm the owner can receive and process unsubscribe replies and has approved the international sending requirements before turning the schedule on.
4. In the SQL Editor schedule only this job. It reuses the existing Cron, pg_net and Vault setup. No extension setup or credential rotation is required.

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

5. Verify with one owner-controlled synthetic account that opts in and confirms its email. Leave it unsubscribed and allow the real 24-hour delay. Confirm one provider acceptance, one inbox delivery, the Reply-To, and an unsubscribe reply routed to Kevin. Verify the next scheduler run does not trigger another send. Do not use a real customer's address or edit confirmation timestamps in production.

## Unsubscribe and delivery operations

Monitor the Reply-To mailbox. Record opt-outs promptly, within five working days, and keep the mailbox working for at least 30 days after sending. In the SQL Editor, call `public.klabs_opt_out_registration_follow_up(text)` with the exact address from the unsubscribe request. The procedure stores a normalized address hash so that an opt-out still applies after account deletion and re-registration. Do not log or copy the address into task notes. [New Zealand Department of Internal Affairs unsubscribe guidance](https://www.dia.govt.nz/spam-frequently-asked-questions)

```sql
select status, count(*) as messages, max(last_failure_at) as latest_failure
from public.klabs_registration_follow_ups
group by status
order by status;
```

A leased delivery uses a stable Resend idempotency key, exponential backoff, at most six attempts and a retry window below the provider's 24-hour key expiry. An accepted state means Resend accepted the message for delivery. Check its message ID in Resend for delivery details. For an uncertain outcome, reconcile with Resend before considering any manual action. Never blindly replay a terminal failure. [Resend idempotency keys](https://resend.com/changelog/idempotency-keys)

To pause future invocations, run `select cron.unschedule('studio-registration-follow-up');`. An already-running invocation can finish. To stop collecting new consent, revert the Q62 web change and remove only the Q62 Auth trigger after approval. Keep the queue and suppression evidence. Existing registration and billing run independently of this worker.
