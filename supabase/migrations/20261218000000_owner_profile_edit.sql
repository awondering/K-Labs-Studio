-- Owner Administration: Edit Profile and Resend Verification audit actions.
-- Adds 'update_profile' and 'resend_verification' to the existing audit log, so the owner-admin Edge Function can
-- record profile corrections (Full Name, Country, unverified email) and verification resends in Access History.
-- Nothing else changes: entitlements, expiry dates, blocks, Stripe records, builds, customers, components and the
-- other administration functions are untouched. admin_record_account_action is otherwise identical to
-- 20261110000002_owner_administration.sql (owner-only, owner account protected, reason required).
begin;

alter table public.klabs_access_audit_log
  drop constraint if exists klabs_access_audit_log_action_check;
alter table public.klabs_access_audit_log
  add constraint klabs_access_audit_log_action_check
  check (action in (
    'grant_complimentary', 'restore_complimentary',
    'revoke_complimentary', 'revoke_access', 'extend_trial',
    'block_builder', 'unblock_builder', 'invite_builder',
    'delete_builder_started', 'delete_builder_completed',
    'update_profile', 'resend_verification'
  ));

create or replace function public.admin_record_account_action(
  p_target_user_id uuid,
  p_action text,
  p_previous_state jsonb,
  p_new_state jsonb,
  p_reason text
)
returns bigint
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  clean_reason text := btrim(coalesce(p_reason, ''));
  audit_id bigint;
begin
  perform public.klabs_require_owner();
  if p_target_user_id is null then
    raise exception 'A builder account is required';
  end if;
  if p_action not in (
    'invite_builder', 'delete_builder_started', 'delete_builder_completed',
    'update_profile', 'resend_verification'
  ) then
    raise exception 'Unsupported administration audit action';
  end if;
  if exists (
    select 1 from public.klabs_access_admins a
    where a.user_id = p_target_user_id and a.role = 'owner'
  ) then
    raise exception 'The owner account cannot be changed through Owner Administration'
      using errcode = '42501';
  end if;
  if clean_reason = '' or length(clean_reason) > 500 then
    raise exception 'Enter a reason of 1 to 500 characters';
  end if;

  insert into public.klabs_access_audit_log (
    admin_user_id, target_user_id, action, previous_state, new_state, reason
  ) values (
    auth.uid(), p_target_user_id, p_action,
    coalesce(p_previous_state, '{}'::jsonb),
    coalesce(p_new_state, '{}'::jsonb),
    clean_reason
  )
  returning id into audit_id;
  return audit_id;
end;
$$;

revoke all on function public.admin_record_account_action(uuid, text, jsonb, jsonb, text) from public, anon;
grant execute on function public.admin_record_account_action(uuid, text, jsonb, jsonb, text) to authenticated;

commit;
