begin;

-- Preserve history and close pending entries from older signup flows.
update public.klabs_registration_follow_ups
set status = 'suppressed', first_name = null, lease_id = null, lease_expires_at = null
where status = 'pending';

create or replace function public.klabs_queue_registration_follow_up()
returns trigger language plpgsql security definer set search_path = pg_catalog as $$
begin
  if tg_op = 'INSERT' then
    -- This marker identifies the new signup flow. It does not represent consent.
    -- Only an Auth insert can make a row eligible; later metadata edits cannot enrol old accounts.
    if new.raw_user_meta_data->'registration_follow_up_version' = '3'::jsonb
        and not coalesce(new.is_anonymous, false) and new.invited_at is null
        and nullif(btrim(new.email), '') is not null then
      insert into public.klabs_registration_follow_ups(user_id, email_hash, first_name, next_attempt_at)
      values (new.id, public.klabs_follow_up_email_hash(new.email),
        left((regexp_split_to_array(btrim(new.raw_user_meta_data->>'full_name'), '[[:space:]]+'))[1], 60),
        coalesce(new.email_confirmed_at + interval '24 hours', 'infinity'::timestamptz))
      on conflict (user_id) do nothing;
    end if;
  elsif old.email_confirmed_at is null and new.email_confirmed_at is not null then
    update public.klabs_registration_follow_ups
    set next_attempt_at = new.email_confirmed_at + interval '24 hours'
    where user_id = new.id and status = 'pending' and next_attempt_at = 'infinity'::timestamptz
      and email_hash = public.klabs_follow_up_email_hash(new.email);
  end if;
  return new;
exception when others then
  raise log 'Studio registration follow-up schedule could not be recorded (SQLSTATE %)', sqlstate;
  return new;
end;
$$;

revoke all on function public.klabs_queue_registration_follow_up()
  from public, anon, authenticated, service_role, supabase_auth_admin;

create trigger klabs_schedule_registration_follow_up_after_verification
after update of email_confirmed_at on auth.users
for each row execute function public.klabs_queue_registration_follow_up();

commit;
