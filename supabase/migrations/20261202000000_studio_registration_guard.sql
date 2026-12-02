begin;

create table public.klabs_invitation_permits (
  permit uuid primary key default gen_random_uuid(),
  email text not null,
  expires_at timestamptz not null default (clock_timestamp() + interval '2 minutes')
);
alter table public.klabs_invitation_permits enable row level security;
revoke all on public.klabs_invitation_permits from public, anon, authenticated, service_role, supabase_auth_admin;

create function public.klabs_issue_invitation_permit(p_email text)
returns uuid language plpgsql security definer set search_path = pg_catalog as $$
declare
  issued uuid;
begin
  delete from public.klabs_invitation_permits where expires_at <= clock_timestamp();
  insert into public.klabs_invitation_permits (email)
  values (lower(btrim(p_email))) returning permit into issued;
  return issued;
end;
$$;
revoke all on function public.klabs_issue_invitation_permit(text) from public, anon, authenticated, supabase_auth_admin;
grant execute on function public.klabs_issue_invitation_permit(text) to service_role;

create function public.klabs_before_user_created(event jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog as $$
declare
  profile jsonb := event #> '{user,user_metadata}';
  email_address text := lower(btrim(event #>> '{user,email}'));
  invite_permit text := profile->>'klabs_invitation_permit';
  full_name text := btrim(regexp_replace(profile->>'full_name', '[[:space:]]+', ' ', 'g'));
  country text := upper(profile->>'country_code');
begin
  -- The hook also runs for Admin invitations. Only an unused server-issued permit
  -- bound to the invited address can waive the registration fields.
  if invite_permit ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    delete from public.klabs_invitation_permits
    where permit = invite_permit::uuid and email = email_address and expires_at > clock_timestamp();
    if found then
      return '{}'::jsonb;
    end if;
  end if;

  if coalesce(
     jsonb_typeof(profile->'full_name') = 'string'
     and char_length(full_name) between 2 and 120
     and full_name ~ '[[:alpha:]]'
     and jsonb_typeof(profile->'country_code') = 'string'
     and country = any (string_to_array(
       'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW ' ||
       'BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO ' ||
       'FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO ' ||
       'JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS ' ||
       'MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW QA RE RO RS RU ' ||
       'RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA ' ||
       'UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW', ' ')),
     false) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 400, 'message', 'Enter your full name and choose your country in Studio.'
  ));
end;
$$;
revoke all on function public.klabs_before_user_created(jsonb) from public, anon, authenticated, service_role;
grant execute on function public.klabs_before_user_created(jsonb) to supabase_auth_admin;

commit;
