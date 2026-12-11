-- Run with psql against an empty disposable database, never Studio's database.
\set ON_ERROR_STOP on
create role authenticated;
create role anon;
create schema auth;
create function auth.uid() returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function public.klabs_entitlement_can_write(uuid) returns boolean language sql stable
as $$ select $1 = auth.uid() $$;
create table public.builds(
  user_id uuid not null, client_id text not null, build_number text not null default '',
  payload jsonb not null, updated_at timestamptz not null default now(),
  primary key(user_id,client_id)
);
alter table public.builds enable row level security;
create policy own_builds on public.builds to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
grant usage on schema auth to authenticated;
grant select,insert,update,delete on public.builds to authenticated;
\ir ../SUPABASE-BUILD-WRITE-GUARD-DRAFT.sql
\ir ../supabase/migrations/20261111000000_financial_safeguards.sql
\ir ../supabase/migrations/20261120000000_financial_pricing_pending.sql
\ir ../supabase/migrations/20261123000000_q32_record_removal.sql
\ir ../supabase/migrations/20261211000000_atomic_build_invoice.sql
\ir ../supabase/migrations/20261211010000_unify_job_invoice_confirmation.sql
set request.jwt.claim.sub='aaaaaaaa-0000-0000-0000-000000000001';

-- Representative saved inputs, including past receipts, a repair, and an editable quote.
insert into public.builds (user_id,client_id,payload)
select auth.uid(), id, jsonb_build_object(
  'id',id,'quoteNumber','KLABS' || seq,'quoteStatus',stage,'jobType',job_type,
  'finalCustomerPrice',200,'jobCurrency',currency,'fulfilmentMethod',fulfilment,'payments',payments)
from (values
 ('quote',1,'quote','build','NZD','collection','[]'::jsonb),
 ('existing',2,'quote','build','NZD','collection','[]'::jsonb),
 ('legacy',3,'active','build','AUD','shipping','[{"id":"p","amount":200,"date":"2026-12-01","type":"balance"}]'::jsonb),
 ('part-paid',4,'active','build','NZD','collection','[{"id":"p","amount":50,"date":"2026-12-01","type":"deposit"}]'::jsonb),
 ('repair',5,'quote','repair','NZD','collection','[]'::jsonb),
 ('refurbishment',8,'quote','repair','NZD','collection','[]'::jsonb),
 ('order',9,'quote','build','NZD','collection','[]'::jsonb),
 ('empty-order',10,'quote','build','NZD','collection','[]'::jsonb),
 ('pending-order',11,'active','build','NZD','collection','[]'::jsonb),
 ('concurrent',6,'quote','build','NZD','collection','[]'::jsonb),
 ('legacy-overpaid',7,'active','build','NZD','collection','[{"id":"p","amount":210,"date":"2026-12-01","type":"balance"}]'::jsonb)
) cases(id,seq,stage,job_type,currency,fulfilment,payments);

update builds set payload=payload || jsonb_build_object(
  'jobKind','components','pricePending',true,
  'components',case when client_id='empty-order' then '[]'::jsonb
    else '[{"description":"Fitting","unitPrice":200},{"description":"Spare","unitPrice":0}]'::jsonb end)
where client_id in ('order','empty-order','pending-order');

set role authenticated;
do $$
declare
  initial public.builds%rowtype;
  current_row public.builds%rowtype;
  request jsonb;
  issued jsonb;
  result jsonb;
  legacy_id text;
begin
  select * into initial from builds where client_id='quote';
  request := jsonb_build_object('invoice',jsonb_build_object(
    'number','INV-' || replace(auth.uid()::text,'-','') || '-' || encode(convert_to('quote','UTF8'),'hex'),
    'displayNumber','INV-1','issuedDate','2026-12-11','total',200,'currency','NZD',
    'jobReference','KLABS1','delivery',0,'tax',null,'payments',initial.payload->'payments'
  ));
  begin
    perform klabs_financial_operation('quote',initial.updated_at,gen_random_uuid(),'confirm_build',
      jsonb_set(request,'{invoice,total}','199'));
    raise exception 'Bad invoice unexpectedly confirmed';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'Invoice does not match the saved build.' then raise; end if;
  end;
  select * into current_row from builds where client_id='quote';
  assert current_row.payload=initial.payload and current_row.updated_at=initial.updated_at, 'validation must leave both status and invoice unchanged';

  result := klabs_financial_operation('quote',initial.updated_at,'00000000-0000-0000-0000-000000000001','confirm_build',request);
  assert result#>>'{payload,quoteStatus}'='active', 'quote must become active';
  issued := result#>'{payload,issuedInvoice}';
  assert issued=request->'invoice', 'invoice must retain snapshot and numbering';
  assert result=klabs_financial_operation('quote',initial.updated_at,'00000000-0000-0000-0000-000000000001','confirm_build',request), 'lost response must replay the entire result';
  begin
    perform klabs_financial_operation('quote',initial.updated_at,gen_random_uuid(),'confirm_build',request);
    raise exception 'Stale duplicate unexpectedly succeeded';
  exception when sqlstate 'P0001' then
    if sqlerrm not like 'The build changed.%' then raise; end if;
  end;
  result := klabs_financial_operation('quote',(result->>'updated_at')::timestamptz,gen_random_uuid(),'add_payment',
    '{"id":"deposit","amount":50,"type":"deposit","date":"2026-12-11"}');
  begin
    perform klabs_financial_operation('quote',(result->>'updated_at')::timestamptz,gen_random_uuid(),'add_payment',
      '{"id":"over","amount":151,"type":"balance","date":"2026-12-12"}');
    raise exception 'Overpayment unexpectedly succeeded';
  exception when sqlstate 'P0001' then
    if sqlerrm not like 'Payments cannot exceed%' then raise; end if;
  end;
  result := klabs_financial_operation('quote',(result->>'updated_at')::timestamptz,gen_random_uuid(),'add_payment',
    '{"id":"balance","amount":150,"type":"balance","date":"2026-12-12"}');
  assert result#>'{payload,issuedInvoice}'=issued, 'payment changes must leave the issued snapshot unchanged';
  assert jsonb_array_length(result#>'{payload,payments}')=2, 'both receipts must remain';
  result := klabs_financial_operation('quote',(result->>'updated_at')::timestamptz,gen_random_uuid(),'correct_payment',
    '{"id":"balance","amount":140,"type":"balance","date":"2026-12-12","reason":"Correct receipt"}');
  assert result#>'{payload,issuedInvoice}'=issued and result#>>'{payload,payments,1,amount}'='140', 'correction must update only the receipt';

  for legacy_id in select unnest(array['existing','legacy','part-paid']) loop
    select * into initial from builds where client_id=legacy_id;
    request := jsonb_build_object('invoice',jsonb_build_object(
      'number','INV-' || replace(auth.uid()::text,'-','') || '-' || encode(convert_to(legacy_id,'UTF8'),'hex'),
      'issuedDate','2026-12-11','total',200,'currency',initial.payload->'jobCurrency',
      'jobReference',initial.payload->'quoteNumber','delivery',case when legacy_id='legacy' then 25 else 0 end,
      'tax',case when legacy_id='legacy' then '{"name":"GST","amount":18.18}'::jsonb else 'null'::jsonb end,
      'payments',initial.payload->'payments'
    ));
    if legacy_id='existing' then
      result := klabs_financial_operation(legacy_id,initial.updated_at,gen_random_uuid(),'issue_invoice',request);
      result := klabs_financial_operation(legacy_id,(result->>'updated_at')::timestamptz,gen_random_uuid(),'confirm_build','{}');
      assert result#>>'{payload,quoteStatus}'='active', 'a quote with an invoice can still be confirmed';
    else
      result := klabs_financial_operation(legacy_id,initial.updated_at,gen_random_uuid(),'issue_legacy_invoice',request);
    end if;
    assert result#>'{payload,issuedInvoice}'=request->'invoice', 'issued terms must match';
    assert result#>'{payload,payments}'=initial.payload->'payments', 'prior receipts must remain identical';
    assert result#>'{payload,quoteNumber}'=initial.payload->'quoteNumber', 'the reference cannot change';
  end loop;

  -- Q32 removal must stay an intentional operation. View Invoice may not silently reissue it.
  select * into current_row from builds where client_id='part-paid';
  update builds set payload=(current_row.payload - 'issuedInvoice') ||
    jsonb_build_object('_expectedBuildRevision',current_row.updated_at) where client_id='part-paid';
  select * into current_row from builds where client_id='part-paid';
  begin
    perform klabs_financial_operation('part-paid',current_row.updated_at,gen_random_uuid(),'issue_legacy_invoice',request);
    raise exception 'A deliberately removed invoice was reissued';
  exception when sqlstate 'P0010' then
    if sqlerrm not like 'This invoice was previously removed.%' then raise; end if;
  end;
  assert (select not (payload ? 'issuedInvoice') from builds where client_id='part-paid'), 'removed invoice must remain absent';

  select * into current_row from builds where client_id='legacy-overpaid';
  request := jsonb_build_object('invoice',jsonb_build_object(
    'number','INV-' || replace(auth.uid()::text,'-','') || '-' || encode(convert_to('legacy-overpaid','UTF8'),'hex'),
    'issuedDate','2026-12-11','total',200,'payments',current_row.payload->'payments'
  ));
  begin
    perform klabs_financial_operation('legacy-overpaid',current_row.updated_at,gen_random_uuid(),'issue_legacy_invoice',request);
    raise exception 'A legacy overpayment was automatically invoiced';
  exception when sqlstate 'P0001' then
    if sqlerrm not like 'Recorded payments exceed the saved price.%' then raise; end if;
  end;
  assert (select payload=current_row.payload from builds where client_id='legacy-overpaid'), 'historical overpayment remains untouched';

  foreach legacy_id in array array['repair','refurbishment','order'] loop
    select * into initial from builds where client_id=legacy_id;
    request := jsonb_build_object('invoice',jsonb_build_object(
      'number','INV-' || replace(auth.uid()::text,'-','') || '-' || encode(convert_to(legacy_id,'UTF8'),'hex'),
      'issuedDate','2026-12-11','total',200,'payments',initial.payload->'payments'
    ));
    if legacy_id='order' then
      begin
        perform klabs_financial_operation(legacy_id,initial.updated_at,gen_random_uuid(),'confirm_build',request);
        raise exception 'A no-charge line was not acknowledged';
      exception when sqlstate 'P0001' then
        if sqlerrm not like 'Confirm the no-charge%' then raise; end if;
      end;
      request := request || '{"acknowledgeNoCharge":true}'::jsonb;
      begin
        perform klabs_financial_operation(legacy_id,initial.updated_at,gen_random_uuid(),'confirm_build',
          jsonb_set(request,'{invoice,total}','201'::jsonb));
        raise exception 'An incorrect order price was accepted';
      exception when sqlstate 'P0001' then
        if sqlerrm not like 'Invoice does not match%' then raise; end if;
      end;
      assert (select payload=initial.payload from builds where client_id=legacy_id), 'refusal must leave pricing and status untouched';
    end if;
    result := klabs_financial_operation(legacy_id,initial.updated_at,gen_random_uuid(),'confirm_build',request);
    assert result#>>'{payload,quoteStatus}'='active';
    assert result#>'{payload,issuedInvoice}'=request->'invoice';
    assert result#>'{payload,payments}'=initial.payload->'payments';
    assert result#>'{payload,quoteNumber}'=initial.payload->'quoteNumber';
    if legacy_id='order' then
      assert result#>'{payload,pricePending}'='false'::jsonb;
      assert result#>'{payload,components}'=initial.payload->'components';
    end if;
  end loop;

  foreach legacy_id in array array['empty-order','pending-order'] loop
    select * into initial from builds where client_id=legacy_id;
    begin
      perform klabs_financial_operation(legacy_id,initial.updated_at,gen_random_uuid(),
        case when legacy_id='empty-order' then 'confirm_build' else 'issue_legacy_invoice' end,'{}');
      raise exception 'An empty or still-pending order was invoiced';
    exception when sqlstate 'P0001' then
      if sqlerrm not like 'Add the components%' and sqlerrm not like 'Pricing to be confirmed%' then raise; end if;
    end;
    assert (select payload=initial.payload from builds where client_id=legacy_id);
  end loop;
end;
$$;
