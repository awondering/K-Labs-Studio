-- Rollback for 20261218000000_owner_profile_edit.sql.
-- Restores admin_record_account_action's original allow-list, so no new 'update_profile' or 'resend_verification'
-- entries can be recorded. The table constraint keeps both values so that any entries already recorded remain in
-- Access History (deleting audit history is never part of a rollback). Deploy the previous owner-admin Edge Function
-- (without the update_profile / resend_verification actions) before or together with this rollback.
begin;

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
    'invite_builder', 'delete_builder_started', 'delete_builder_completed'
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
