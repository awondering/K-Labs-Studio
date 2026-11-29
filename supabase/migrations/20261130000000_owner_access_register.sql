-- Account and access metadata only. The existing Q45 write/audit/notification transaction is reused.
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
  entitlement_revision timestamptz, entitlement_missing boolean, can_manage_complimentary boolean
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
      and stored_state not in ('paid', 'grandfathered') and (paid_through is null or paid_through <= now())
  from access
  where coalesce(p_status, 'all') = 'all' or effective_state = p_status
  order by is_blocked desc, created_at desc, id
  limit greatest(1, least(coalesce(p_limit, 50), 100))
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

-- Expose a short-lived confirmation timestamp; the saved expiry matches the reviewed instant.
-- Hours are used deliberately: seven days means 168 elapsed hours across daylight-saving changes.
create function public.admin_preview_complimentary_duration(p_days integer)
returns table (starts_at timestamptz, expires_at timestamptz)
language plpgsql stable security definer set search_path = public, pg_temp
as $$
begin
  perform public.klabs_require_owner();
  if p_days is null or p_days not in (7, 14, 30) then
    raise exception 'Choose 7, 14 or 30 days';
  end if;
  return query select date_trunc('second', now()), date_trunc('second', now()) + make_interval(hours => p_days * 24);
end;
$$;

-- Lock the billing row before the entitlement, in the same order as the Stripe webhook.
-- This check and the existing Q45 writer run in the same transaction.
create function public.klabs_require_editable_complimentary(p_target_user_id uuid, p_expected_revision timestamptz)
returns public.account_entitlements
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  current_access public.account_entitlements;
  stripe_paid_until timestamptz;
begin
  perform public.klabs_require_owner();
  if public.admin_target_is_owner(p_target_user_id) then
    raise exception 'The owner account is protected' using errcode = '42501';
  end if;

  select case when s.stripe_subscription_id is not null then s.paid_through end into stripe_paid_until
  from public.billing_subscriptions s
  where s.user_id = p_target_user_id
  for share;

  select * into current_access
  from public.account_entitlements e
  where e.user_id = p_target_user_id
  for update;
  if not found then
    raise exception 'Entitlement record missing. Review the account before changing access.';
  end if;
  if current_access.access_state in ('paid', 'grandfathered') or stripe_paid_until > now() then
    raise exception 'Paid and grandfathered access are protected';
  end if;
  if exists (select 1 from public.klabs_access_blocks b where b.user_id = p_target_user_id) then
    raise exception 'Unblock the builder before changing complimentary access';
  end if;
  if current_access.access_state = 'trial' and current_access.trial_expires_at is null then
    raise exception 'Account access is unknown. Review the account before changing access.';
  end if;
  if p_expected_revision is null or current_access.updated_at is distinct from p_expected_revision then
    raise exception 'Access has changed or could not be verified. Refresh the account and try again.';
  end if;
  return current_access;
end;
$$;

alter function public.admin_set_complimentary_access(uuid, timestamptz, text) rename to klabs_write_complimentary_grant;
alter function public.admin_revoke_builder_access(uuid, text) rename to klabs_write_complimentary_revocation;
revoke all on function public.klabs_write_complimentary_grant(uuid, timestamptz, text) from public, anon, authenticated;
revoke all on function public.klabs_write_complimentary_revocation(uuid, text) from public, anon, authenticated;
-- The obsolete pre-Q45 entry point would bypass the guard and notifications.
revoke all on function public.admin_revoke_complimentary_access(uuid, text) from public, anon, authenticated;

create function public.admin_set_complimentary_access(
  p_target_user_id uuid, p_expires_at timestamptz, p_reason text, p_expected_revision timestamptz,
  p_duration_days integer default null, p_starts_at timestamptz default null
)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  perform public.klabs_require_editable_complimentary(p_target_user_id, p_expected_revision);
  if p_duration_days is not null then
    if p_duration_days not in (7, 14, 30) or p_starts_at is null
      or p_starts_at > now() or p_starts_at < now() - interval '5 minutes' then
      raise exception 'Refresh the duration preview and confirm the expiry again';
    end if;
    if p_expires_at is distinct from p_starts_at + make_interval(hours => p_duration_days * 24) then
      raise exception 'Expiry does not match the confirmed duration';
    end if;
    p_expires_at := p_starts_at + make_interval(hours => p_duration_days * 24);
  elsif p_starts_at is not null then
    raise exception 'Choose a duration for the expiry preview';
  end if;
  return public.klabs_write_complimentary_grant(p_target_user_id, p_expires_at, p_reason);
end;
$$;

create function public.admin_revoke_builder_access(
  p_target_user_id uuid, p_reason text, p_expected_revision timestamptz
)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  current_access public.account_entitlements;
begin
  current_access := public.klabs_require_editable_complimentary(p_target_user_id, p_expected_revision);
  if current_access.access_state <> 'complimentary' then
    raise exception 'Only active complimentary access can be revoked here';
  end if;
  return public.klabs_write_complimentary_revocation(p_target_user_id, p_reason);
end;
$$;

revoke all on function public.klabs_require_editable_complimentary(uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.admin_list_builders(text, text, integer, integer) from public, anon;
revoke all on function public.admin_preview_complimentary_duration(integer) from public, anon;
revoke all on function public.admin_set_complimentary_access(uuid, timestamptz, text, timestamptz, integer, timestamptz) from public, anon;
revoke all on function public.admin_revoke_builder_access(uuid, text, timestamptz) from public, anon;
grant execute on function public.admin_list_builders(text, text, integer, integer) to authenticated;
grant execute on function public.admin_preview_complimentary_duration(integer) to authenticated;
grant execute on function public.admin_set_complimentary_access(uuid, timestamptz, text, timestamptz, integer, timestamptz) to authenticated;
grant execute on function public.admin_revoke_builder_access(uuid, text, timestamptz) to authenticated;

commit;
