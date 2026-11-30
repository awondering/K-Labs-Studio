-- Run as the database owner in Supabase SQL Editor. This is a report, not a migration.
begin transaction read only;

select
  case
    when event_type = 'invoice.payment_failed' then 'invoice_payment_failed'
    when event_type = 'invoice.payment_action_required' then 'invoice_payment_action_required'
    else 'webhook_review'
  end as signal,
  received_at as observed_at,
  stripe_subscription_id,
  event_id as stripe_event_id,
  result as detail
from public.stripe_events
where received_at >= now() - interval '24 hours'
  and (event_type in ('invoice.payment_failed', 'invoice.payment_action_required')
    or result not in ('access_granted', 'owner_grant_kept', 'access_ended', 'no_access'))

union all

select 'current_payment_issue', b.updated_at, b.stripe_subscription_id, b.last_event_id,
  coalesce(b.renewal_state, b.status)
from public.billing_subscriptions b
where b.status in ('past_due', 'unpaid', 'incomplete', 'incomplete_expired')
  or b.renewal_state in ('failed', 'action_required')

union all

select 'paid_access_review', b.updated_at, b.stripe_subscription_id, b.last_event_id,
  case
    when blocks.user_id is not null then 'account_blocked'
    when e.user_id is null then 'entitlement_missing'
    else 'entitlement_does_not_cover_paid_period'
  end
from public.billing_subscriptions b
left join public.account_entitlements e on e.user_id = b.user_id
left join public.klabs_access_blocks blocks on blocks.user_id = b.user_id
where b.status in ('active', 'past_due')
  and b.paid_through > now()
  and not exists (
    select 1 from public.klabs_access_admins a where a.user_id = b.user_id and a.role = 'owner'
  )
  and (
    blocks.user_id is not null
    or e.user_id is null
    or not (
      e.access_state in ('paid', 'complimentary', 'grandfathered')
      and (e.access_expires_at is null or e.access_expires_at >= b.paid_through)
    )
  )
order by observed_at desc, signal, stripe_event_id;

rollback;
