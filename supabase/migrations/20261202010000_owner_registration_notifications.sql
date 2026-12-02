begin;

create table public.klabs_owner_registration_notices (
  user_id uuid primary key references auth.users(id) on delete cascade,
  registered_at timestamptz not null,
  details jsonb,
  status text not null default 'pending' check (status in ('pending','accepted','failed')),
  attempts integer not null default 0,
  first_attempt_at timestamptz,
  next_attempt_at timestamptz not null default clock_timestamp(),
  lease_id uuid,
  lease_expires_at timestamptz,
  provider_message_id text,
  last_failure_at timestamptz
);
alter table public.klabs_owner_registration_notices enable row level security;
revoke all on public.klabs_owner_registration_notices from public, anon, authenticated, service_role, supabase_auth_admin;

create index klabs_owner_registration_pending_idx
  on public.klabs_owner_registration_notices(next_attempt_at) where status = 'pending';

create function public.klabs_queue_owner_registration_notice()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
  if nullif(btrim(new.email), '') is not null and not coalesce(new.is_anonymous, false) then
    insert into public.klabs_owner_registration_notices(user_id, registered_at, details)
    values (new.id, coalesce(new.created_at, clock_timestamp()),
      jsonb_build_object('email', new.email,
        'full_name', new.raw_user_meta_data->>'full_name',
        'country_code', new.raw_user_meta_data->>'country_code'))
    on conflict (user_id) do nothing;
  end if;
  return new;
exception when others then
  -- Owner email is ancillary. Log the queue failure without logging signup data.
  raise log 'Studio registration notice could not be queued (SQLSTATE %)', sqlstate;
  return new;
end;
$$;
revoke all on function public.klabs_queue_owner_registration_notice() from public, anon, authenticated, service_role, supabase_auth_admin;

create trigger klabs_queue_owner_registration_notice
after insert on auth.users for each row
execute function public.klabs_queue_owner_registration_notice();

create function public.klabs_claim_owner_registration_notice()
returns jsonb language plpgsql security definer set search_path = pg_catalog as $$
declare
  claimed public.klabs_owner_registration_notices%rowtype;
  now_at timestamptz := clock_timestamp();
begin
  -- Resend keys last 24 hours. Stop automated retries well inside that window.
  update public.klabs_owner_registration_notices
  set status = 'failed', details = null, lease_id = null, lease_expires_at = null, last_failure_at = now_at
  where status = 'pending' and coalesce(lease_expires_at <= now_at, true)
    and (attempts >= 6 or first_attempt_at <= now_at - interval '23 hours');

  with next_notice as (
    select user_id from public.klabs_owner_registration_notices
    where status = 'pending' and next_attempt_at <= now_at
      and coalesce(lease_expires_at <= now_at, true)
    order by next_attempt_at, user_id
    limit 1 for update skip locked
  )
  update public.klabs_owner_registration_notices n
  set attempts = n.attempts + 1, first_attempt_at = coalesce(n.first_attempt_at, now_at),
    lease_id = gen_random_uuid(), lease_expires_at = now_at + interval '2 minutes'
  from next_notice where n.user_id = next_notice.user_id
  returning n.* into claimed;

  if not found then return null; end if;
  return jsonb_build_object('id', claimed.user_id, 'lease', claimed.lease_id,
    'registered_at', claimed.registered_at, 'details', claimed.details);
end;
$$;

create function public.klabs_finish_owner_registration_notice(
  p_user_id uuid, p_lease_id uuid, p_message_id text
)
returns text language plpgsql security definer set search_path = pg_catalog as $$
declare
  outcome text;
begin
  update public.klabs_owner_registration_notices
  set status = case when p_message_id is not null then 'accepted' when attempts >= 6 then 'failed' else 'pending' end,
    details = case when p_message_id is not null or attempts >= 6 then null else details end,
    provider_message_id = p_message_id,
    last_failure_at = case when p_message_id is null then clock_timestamp() else last_failure_at end,
    next_attempt_at = clock_timestamp() + interval '1 minute' * (1 << (attempts - 1)),
    lease_id = null, lease_expires_at = null
  where user_id = p_user_id and lease_id = p_lease_id and status = 'pending'
  returning status into outcome;
  return outcome;
end;
$$;

revoke all on function public.klabs_claim_owner_registration_notice() from public, anon, authenticated, supabase_auth_admin;
revoke all on function public.klabs_finish_owner_registration_notice(uuid,uuid,text) from public, anon, authenticated, supabase_auth_admin;
grant execute on function public.klabs_claim_owner_registration_notice() to service_role;
grant execute on function public.klabs_finish_owner_registration_notice(uuid,uuid,text) to service_role;

commit;
