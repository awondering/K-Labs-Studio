-- Q58 Registration Name & Country: the Owner Administration Register also returns each account's Full Name and
-- Country (ISO 3166-1 alpha-2), read from the Auth user's sign-up data (raw_user_meta_data full_name / country_code).
-- Informational only: nothing here touches entitlements, Stripe, prices, currency or customer records. The function
-- stays owner-only (klabs_require_owner) and otherwise matches 20261130000000_owner_access_register.sql exactly.
begin;

drop function public.admin_list_builders(text, text, integer, integer);
create function public.admin_list_builders(
  p_search text default '', p_status text default 'all',
  p_limit integer default 50, p_offset integer default 0
)
returns table (
  builder_user_id uuid, email text, email_confirmed boolean, account_created_at timestamptz,
  access_state text, can_write boolean, trial_available boolean, trial_started_at timestamptz,
  trial_expires_at timestamptz, access_expires_at timestamptz, blocked boolean,
  blocked_at timestamptz, block_reason text, access_source text, stripe_paid_through timestamptz,
  entitlement_revision timestamptz, entitlement_missing boolean, can_manage_complimentary boolean,
  full_name text, country_code text
)
language plpgsql stable security definer set search_path = public, pg_temp
as $$
begin
  perform public.klabs_require_owner();
  if coalesce(p_status, 'all') not in (
    'all', 'trial_eligible', 'trial', 'expired', 'grandfathered', 'complimentary',
    'paid', 'blocked', 'owner', 'unknown'
  ) then
    raise exception 'Unsupported access status filter';
  end if;

  return query
  with accounts as (
    select u.id, u.email::text as address, u.email_confirmed_at is not null as verified, u.created_at,
      e.access_state as stored_state, e.trial_started_at, e.trial_expires_at, e.access_expires_at,
      e.updated_at, e.user_id is null as missing, b.user_id is not null as is_blocked, b.blocked_at, b.reason,
      a.user_id is not null as is_owner,
      -- Q58: self-declared at signup (or later in Settings); informational only. Trimmed, single-spaced, capped.
      nullif(left(regexp_replace(btrim(coalesce(u.raw_user_meta_data->>'full_name', '')), '\s+', ' ', 'g'), 120), '') as profile_name,
      case when upper(btrim(coalesce(u.raw_user_meta_data->>'country_code', ''))) ~ '^[A-Z]{2}$'
        then upper(btrim(u.raw_user_meta_data->>'country_code')) end as profile_country,
      case when s.stripe_subscription_id is not null then s.paid_through end as paid_through,
      h.previous_state->>'access_state' as revoked_state,
      (h.previous_state->>'access_expires_at')::timestamptz as revoked_expiry
    from auth.users u
    left join public.account_entitlements e on e.user_id = u.id
    left join public.klabs_access_blocks b on b.user_id = u.id
    left join public.klabs_access_admins a on a.user_id = u.id and a.role = 'owner'
    left join public.billing_subscriptions s on s.user_id = u.id
    left join lateral (
      select l.previous_state
      from public.klabs_access_audit_log l
      where e.access_state = 'expired' and l.target_user_id = u.id and l.action = 'revoke_access'
        and (l.new_state->>'updated_at')::timestamptz = e.updated_at
      order by l.created_at desc, l.id desc
      limit 1
    ) h on true
    where nullif(btrim(coalesce(p_search, '')), '') is null
      or u.email ilike '%' || btrim(p_search) || '%'
      or coalesce(u.raw_user_meta_data->>'full_name', '') ilike '%' || btrim(p_search) || '%'
  ), access as (
    select accounts.*,
      case
        when is_blocked then 'blocked'
        when is_owner then 'owner'
        when missing then 'unknown'
        when stored_state = 'trial' and accounts.trial_expires_at is null then 'unknown'
        when stored_state = 'trial' and accounts.trial_expires_at <= now() then 'expired'
        when stored_state in ('grandfathered', 'complimentary', 'paid') and accounts.access_expires_at <= now() then 'expired'
        else stored_state
      end as effective_state,
      case
        when is_owner then 'owner'
        when coalesce(revoked_state, stored_state) = 'complimentary' then 'complimentary'
        when coalesce(revoked_state, stored_state) = 'grandfathered' then 'grandfathered'
        when coalesce(revoked_state, stored_state) = 'trial' then 'trial'
        when coalesce(revoked_state, stored_state) = 'paid'
          and paid_through = coalesce(revoked_expiry, accounts.access_expires_at) then 'stripe'
        when stored_state = 'trial_eligible' then 'none'
        else 'unknown'
      end as source
    from accounts
  )
  select id, address, verified, created_at, effective_state,
    effective_state = 'owner' or (verified and effective_state in ('trial', 'grandfathered', 'complimentary', 'paid')),
    false, access.trial_started_at, access.trial_expires_at,
    case when is_owner then null else access.access_expires_at end, is_blocked, access.blocked_at, reason,
    source, paid_through, updated_at, missing,
    not is_blocked and not is_owner and effective_state <> 'unknown'
      and stored_state not in ('paid', 'grandfathered') and (paid_through is null or paid_through <= now()),
    profile_name, profile_country
  from access
  where coalesce(p_status, 'all') = 'all' or effective_state = p_status
  order by is_blocked desc, created_at desc, id
  limit greatest(1, least(coalesce(p_limit, 50), 100))
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

revoke all on function public.admin_list_builders(text, text, integer, integer) from public, anon;
grant execute on function public.admin_list_builders(text, text, integer, integer) to authenticated;

commit;
