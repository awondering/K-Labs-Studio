begin;

create table public.klabs_registration_follow_ups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  consent_at timestamptz not null default clock_timestamp(),
  email_hash bytea not null,
  first_name text,
  status text not null default 'pending' check (status in ('pending','accepted','failed','suppressed')),
  attempts integer not null default 0,
  first_attempt_at timestamptz,
  next_attempt_at timestamptz not null default clock_timestamp(),
  lease_id uuid,
  lease_expires_at timestamptz,
  provider_message_id text,
  last_failure_at timestamptz
);
create index klabs_registration_follow_ups_pending
  on public.klabs_registration_follow_ups(next_attempt_at) where status = 'pending';

create table public.klabs_registration_follow_up_opt_outs (
  email_hash bytea primary key,
  requested_at timestamptz not null default clock_timestamp()
);
alter table public.klabs_registration_follow_ups enable row level security;
alter table public.klabs_registration_follow_up_opt_outs enable row level security;
revoke all on public.klabs_registration_follow_ups, public.klabs_registration_follow_up_opt_outs
  from public, anon, authenticated, service_role, supabase_auth_admin;

create function public.klabs_follow_up_email_hash(p_email text)
returns bytea language sql immutable strict set search_path = pg_catalog as $$
  select sha256(convert_to(lower(btrim(p_email)), 'UTF8'));
$$;

create function public.klabs_opt_out_registration_follow_up(p_email text)
returns void language sql security definer set search_path = pg_catalog as $$
  insert into public.klabs_registration_follow_up_opt_outs(email_hash)
  select public.klabs_follow_up_email_hash(p_email)
  where nullif(btrim(p_email), '') is not null
  on conflict do nothing;
$$;

create function public.klabs_queue_registration_follow_up()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
  -- Snapshot the optional consent at account creation. Later metadata edits cannot opt in.
  if new.raw_user_meta_data->'registration_follow_up_v1' = 'true'::jsonb
      and not coalesce(new.is_anonymous, false) and new.invited_at is null
      and nullif(btrim(new.email), '') is not null then
    insert into public.klabs_registration_follow_ups(user_id, email_hash, first_name)
    values (new.id, public.klabs_follow_up_email_hash(new.email),
      left((regexp_split_to_array(btrim(new.raw_user_meta_data->>'full_name'), '[[:space:]]+'))[1], 60))
    on conflict (user_id) do nothing;
  end if;
  return new;
exception when others then
  raise log 'Studio registration follow-up consent could not be recorded (SQLSTATE %)', sqlstate;
  return new;
end;
$$;
create trigger klabs_queue_registration_follow_up after insert on auth.users
for each row execute function public.klabs_queue_registration_follow_up();

create function public.klabs_claim_registration_follow_up()
returns jsonb language plpgsql security definer set search_path = pg_catalog as $$
declare
  claimed public.klabs_registration_follow_ups%rowtype;
  now_at timestamptz := clock_timestamp();
begin
  update public.klabs_registration_follow_ups
  set status = 'failed', first_name = null, lease_id = null, lease_expires_at = null, last_failure_at = now_at
  where status = 'pending' and coalesce(lease_expires_at <= now_at, true)
    and (attempts >= 6 or first_attempt_at <= now_at - interval '23 hours');

  with next_notice as (
    select q.user_id from public.klabs_registration_follow_ups q
    join auth.users u on u.id = q.user_id
    where q.status = 'pending' and q.next_attempt_at <= now_at
      and coalesce(q.lease_expires_at <= now_at, true)
      and u.email_confirmed_at + interval '24 hours' <= now_at
    order by q.next_attempt_at, q.user_id
    limit 1 for update of q skip locked
  )
  update public.klabs_registration_follow_ups q
  set attempts = q.attempts + 1, first_attempt_at = coalesce(q.first_attempt_at, now_at),
      lease_id = gen_random_uuid(), lease_expires_at = now_at + interval '2 minutes'
  from next_notice where q.user_id = next_notice.user_id
  returning q.* into claimed;

  if not found then return null; end if;
  return jsonb_build_object('id', claimed.user_id, 'lease', claimed.lease_id);
end;
$$;

-- Fresh eligibility snapshot at the point of dispatch, including retries.
create function public.klabs_prepare_registration_follow_up(p_user_id uuid, p_lease_id uuid)
returns jsonb language sql security definer set search_path = pg_catalog as $$
  select jsonb_build_object('email', lower(btrim(u.email)), 'first_name', q.first_name)
  from public.klabs_registration_follow_ups q
  join auth.users u on u.id = q.user_id
  join public.account_entitlements e on e.user_id = u.id
  where q.user_id = p_user_id and q.lease_id = p_lease_id and q.status = 'pending'
    and q.lease_expires_at > clock_timestamp()
    and u.email_confirmed_at + interval '24 hours' <= clock_timestamp()
    and u.email_confirmed_at + interval '48 hours' > clock_timestamp()
    and u.deleted_at is null and coalesce(u.banned_until <= clock_timestamp(), true)
    and not coalesce(u.is_anonymous, false) and u.invited_at is null
    and public.klabs_follow_up_email_hash(u.email) = q.email_hash
    and e.access_state in ('trial_eligible', 'trial', 'expired')
    and not exists (select 1 from public.klabs_access_admins a where a.user_id = u.id)
    and not exists (select 1 from public.klabs_access_blocks b where b.user_id = u.id)
    -- Checkout stores a billing row before Stripe sends any payment webhook. Fail closed during that gap.
    and not exists (select 1 from public.billing_subscriptions s where s.user_id = u.id)
    and not exists (select 1 from public.klabs_registration_follow_up_opt_outs o where o.email_hash = q.email_hash);
$$;

create function public.klabs_finish_registration_follow_up(
  p_user_id uuid, p_lease_id uuid, p_message_id text, p_suppressed boolean
)
returns text language plpgsql security definer set search_path = pg_catalog as $$
declare outcome text;
begin
  update public.klabs_registration_follow_ups
  set status = case when p_suppressed then 'suppressed' when p_message_id is not null then 'accepted'
    when attempts >= 6 then 'failed' else 'pending' end,
    first_name = case when p_suppressed or p_message_id is not null or attempts >= 6 then null else first_name end,
    provider_message_id = p_message_id,
    last_failure_at = case when p_message_id is null and not p_suppressed then clock_timestamp() else last_failure_at end,
    next_attempt_at = clock_timestamp() + interval '1 minute' * (1 << (attempts - 1)),
    lease_id = null, lease_expires_at = null
  where user_id = p_user_id and lease_id = p_lease_id and status = 'pending'
  returning status into outcome;
  return outcome;
end;
$$;

revoke all on function public.klabs_follow_up_email_hash(text), public.klabs_opt_out_registration_follow_up(text),
  public.klabs_queue_registration_follow_up(), public.klabs_claim_registration_follow_up(),
  public.klabs_prepare_registration_follow_up(uuid,uuid),
  public.klabs_finish_registration_follow_up(uuid,uuid,text,boolean)
  from public, anon, authenticated, service_role, supabase_auth_admin;
grant execute on function public.klabs_claim_registration_follow_up(),
  public.klabs_prepare_registration_follow_up(uuid,uuid),
  public.klabs_finish_registration_follow_up(uuid,uuid,text,boolean) to service_role;

commit;
