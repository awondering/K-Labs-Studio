const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'css','admin-access.css'),'utf8');
const worker=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
const entry=fs.readFileSync(path.join(root,'js','public-entry.js'),'utf8');
const auth=fs.readFileSync(path.join(root,'js','supabase-client.js'),'utf8');
const migration=fs.readFileSync(path.join(root,'supabase/migrations/20261110000001_owner_access_manager.sql'),'utf8');
const administrationMigration=fs.readFileSync(path.join(root,'supabase/migrations/20261110000002_owner_administration.sql'),'utf8');
const allAccountsMigration=fs.readFileSync(path.join(root,'supabase/migrations/20261110000003_owner_admin_all_accounts.sql'),'utf8');
const entitlementMigrationForTests=fs.readFileSync(path.join(root,'supabase/migrations/20261110000000_account_entitlements.sql'),'utf8');
const panel=fs.readFileSync(path.join(root,'js','admin-panel.js'),'utf8');
const navigation=fs.readFileSync(path.join(root,'js','navigation.js'),'utf8');

function adminHarness(isOwner, initialBuilder, extraBuilders=[]){
  const elements=new Map();
  const calls=[];
  const confirmations=[];
  let owner=isOwner;
  let nextAction;
  let builder=initialBuilder||{
    builder_user_id:'fictional-builder',
    email:'builder@example.invalid',
    account_created_at:'2026-10-10T00:00:00Z',
    access_state:'trial_eligible',
    entitlement_revision:'2026-11-10T00:00:00Z',
    can_manage_complimentary:true,
    can_write:false,
    trial_available:true,
    trial_started_at:null,
    trial_expires_at:null,
    access_expires_at:null
  };
  let audit=[];
  function makeElement(tagName='div'){
    return {
      tagName:tagName.toUpperCase(),children:[],dataset:{},listeners:{},attributes:{},hidden:false,
      value:'',textContent:'',disabled:false,className:'',
      setAttribute(name,value){this.attributes[name]=value;},
      focus(){document.activeElement=this;},
      showModal(){this.open=true;},
      close(){this.open=false;this.listeners.close?.();},
      classList:{toggle(name,value){this[name]=value;}},
      addEventListener(name,fn){this.listeners[name]=fn;},
      append(...items){this.children.push(...items);},
      appendChild(item){this.children.push(item);},
      replaceChildren(...items){this.children=[...items];},
      dispatchEvent(){},
      querySelectorAll(selector){
        if(selector==='[data-admin-status]')return this.children;
        if(selector!=='.admin-builder-row')return [];
        return this.children.flatMap((item)=>item.children||[]).filter((item)=>item.className.split(/\s+/).includes('admin-builder-row'));
      }
    };
  }
  const document={
    getElementById(id){
      if(!elements.has(id))elements.set(id,{...makeElement(),id});
      return elements.get(id);
    },
    createElement:tag=>makeElement(tag),
    querySelector(selector){
      return selector==='.screen.active' ? this.querySelectorAll('.screen').find(item=>item.classList.active) : null;
    },
    querySelectorAll(selector){
      return selector==='.screen' ? ['settingsScreen','adminAccessScreen','adminBuilderScreen'].map(id=>this.getElementById(id)) : [];
    },
    addEventListener(){},
    body:{classList:{toggle(){}}}
  };
  const statusOption=document.createElement('button');
  statusOption.dataset.adminStatus='expired';
  statusOption.textContent='Expired';
  document.getElementById('adminStatusPicker').children.push(statusOption);
  let notifications=[];
  const window={
    confirm(message){confirmations.push(message);return true;},
    scrollY:0,
    KLABS_SUPABASE_CLIENT:{
      // Q45: the owner-admin Edge Function, as tests/q45-access-email.test.cjs exercises it: saves, then emails.
      functions:{async invoke(name,{body}){
        calls.push({name:`${name}:${body.action}`,body});
        if (nextAction) return nextAction;
        if(body.action==='set_complimentary'){
          builder={...builder,access_state:'complimentary',can_write:true,trial_available:false,access_expires_at:body.expiresAt};
          audit.unshift({action:'grant_complimentary',created_at:'2026-11-10T00:00:00Z',reason:body.reason});
          notifications.unshift({id:`n${notifications.length+1}`,event:'granted',status:'accepted',created_at:'2026-11-10T00:00:00Z',accepted_at:'2026-11-10T00:00:01Z'});
          return {data:{ok:true,accessSaved:true,message:'Access saved. The email to the builder was accepted by the email service (this does not confirm delivery).'},error:null};
        }
        if(body.action==='revoke_access'){
          builder={...builder,access_state:'expired',can_write:false,access_expires_at:'2026-11-10T00:00:00Z'};
          audit.unshift({action:'revoke_access',created_at:'2026-11-10T00:00:00Z',reason:body.reason});
          notifications.unshift({id:`n${notifications.length+1}`,event:'revoked',status:'failed',last_error:'The email service could not be reached.',created_at:'2026-11-10T00:00:00Z'});
          return {data:{ok:true,accessSaved:true,message:'Access saved. The email to the builder was NOT sent: The email service could not be reached. Use Retry email under Access emails.'},error:null};
        }
        if(body.action==='extend_trial'){
          builder={...builder,trial_expires_at:body.expiresAt};
          audit.unshift({action:'extend_trial',previous_state:{access_state:'trial'},new_state:{access_state:'trial'},created_at:'2026-11-10T00:00:00Z',reason:body.reason || 'Owner extended the active trial expiry.'});
          return {data:{ok:true,message:'Access expiry updated successfully.'},error:null};
        }
        if(body.action==='retry_access_email'){
          notifications=notifications.map((n)=>n.id===body.notificationId?{...n,status:'accepted',last_error:null,accepted_at:'2026-11-10T00:05:00Z'}:n);
          return {data:{ok:true,message:'The email was accepted by the email service (this does not confirm delivery).'},error:null};
        }
        throw new Error(`unexpected owner action ${body.action}`);
      }},
      async rpc(name,args){
        calls.push({name,args});
        if(name==='klabs_is_owner')return {data:owner,error:null};
        if(name==='admin_list_builders'){
          const data=[builder,...extraBuilders].filter(item=>
            (!args?.p_search || item.email.includes(args.p_search)) &&
            (!args?.p_status || args.p_status==='all' || item.access_state===args.p_status));
          return {data:data.slice(args.p_offset,args.p_offset+args.p_limit).map(item=>({...item})),error:null};
        }
        if(name==='admin_preview_complimentary_duration'){
          const starts_at='2026-11-30T00:00:00Z';
          const expires_at=new Date(Date.parse(starts_at)+args.p_days*86400000).toISOString();
          return {data:[{starts_at,expires_at}],error:null};
        }
        if(name==='admin_list_access_audit')return {data:[...audit],error:null};
        if(name==='admin_list_access_notifications')return {data:[...notifications],error:null};
        if(name==='admin_set_complimentary_access'){
          builder={...builder,access_state:'complimentary',can_write:true,trial_available:false,access_expires_at:args.p_expires_at};
          audit.unshift({action:'grant_complimentary',created_at:'2026-11-10T00:00:00Z',reason:args.p_reason});
          return {data:{...builder},error:null};
        }
        if(name==='admin_revoke_builder_access'){
          builder={...builder,access_state:'expired',can_write:false,access_expires_at:'2026-11-10T00:00:00Z'};
          audit.unshift({action:'revoke_access',created_at:'2026-11-10T00:00:00Z',reason:args.p_reason});
          return {data:{...builder},error:null};
        }
        if(name==='admin_extend_builder_trial'){
          builder={...builder,trial_expires_at:args.p_trial_expires_at};
          audit.unshift({action:'extend_trial',created_at:'2026-11-10T00:00:00Z',reason:args.p_reason});
          return {data:{...builder},error:null};
        }
        throw new Error(`unexpected RPC ${name}`);
      }
    }
  };
  vm.runInNewContext(navigation+'\n'+panel,{window,document,Intl,Date,Promise,Error,String,Number,Event,console,
    scrollTo:(_x,y)=>{window.scrollY=y;},requestAnimationFrame:fn=>fn()});
  return {window,document,elements,calls,confirmations,setOwner(value){owner=value;},setBuilder(value){builder=value;},setNextAction(value){nextAction=value;}};
}

async function submitAdminAction(h, id, { reason, duration, date, email } = {}) {
  const get = (key) => h.document.getElementById(key);
  get(id).listeners.click({ currentTarget: get(id) });
  if (reason !== undefined) get("adminActionReason").value = reason;
  if (duration !== undefined) {
    get("adminComplimentaryDuration").value = duration;
    await get("adminComplimentaryDuration").listeners.change();
  }
  if (date !== undefined) {
    get("adminComplimentaryExpiry").value = date;
    await get("adminComplimentaryExpiry").listeners.change();
  }
  if (email !== undefined) get("adminDeleteEmailConfirm").value = email;
  return get("adminActionForm").listeners.submit({ preventDefault() {} });
}

test('owner authorization is a trusted single-owner allowlist with no client table grants',()=>{
  assert.match(migration,/create table if not exists public\.klabs_access_admins/i);
  assert.match(migration,/create unique index if not exists klabs_access_admins_single_owner/i);
  assert.match(migration,/alter table public\.klabs_access_admins enable row level security/i);
  assert.match(migration,/revoke all on public\.klabs_access_admins from public, anon, authenticated/i);
  assert.match(migration,/revoke all on public\.klabs_access_audit_log from public, anon, authenticated/i);
  assert.match(migration,/where a\.user_id = auth\.uid\(\) and a\.role = 'owner'/i);
  assert.match(migration,/raise exception 'Owner administration permission required' using errcode = '42501'/i);
});

test('all admin RPCs enforce the server-side owner check and do not read business records',()=>{
  const protectedFunctions=[
    'admin_list_builders',
    'admin_list_access_audit',
    'admin_set_complimentary_access',
    'admin_revoke_complimentary_access',
    'admin_extend_builder_trial'
  ];
  for(const name of protectedFunctions){
    const start=migration.indexOf(`create or replace function public.${name}(`);
    assert.ok(start>=0,`${name} exists`);
    const end=migration.indexOf('$$;',start);
    assert.ok(end>start,`${name} has a complete body`);
    assert.match(migration.slice(start,end),/perform public\.klabs_require_owner\(\)/i,`${name} checks owner role`);
  }
  assert.doesNotMatch(migration,/from public\.(builds|components|studio_settings)\b/i);
  assert.match(migration,/join auth\.users u on u\.id = l\.admin_user_id/i);
  assert.match(migration,/previous_state jsonb not null/i);
  assert.match(migration,/new_state jsonb not null/i);
  assert.match(migration,/reason text not null/i);
});

test('all-account migration keeps trial extension history and permits ordinary access revocation',()=>{
  assert.match(allAccountsMigration,/perform public\.klabs_require_owner\(\)/i);
  assert.match(allAccountsMigration,/before_row\.access_state <> 'trial'[\s\S]*?before_row\.trial_expires_at <= now\(\)/i);
  assert.match(allAccountsMigration,/trial_expires_at = p_trial_expires_at/i);
  assert.doesNotMatch(allAccountsMigration,/set access_state\s*=\s*'trial_eligible'/i);
  assert.match(allAccountsMigration,/set access_state = 'expired',\s*access_expires_at = now\(\)/i);
  assert.match(migration,/on public\.klabs_access_admins \(role\)/i);
});

test('the owner entry is hidden until server authorization and admin code loads only after auth',()=>{
  assert.match(html, /id="settingsScreen">\s*<div class="screen-head">[^\n]*<\/div>\s*<details[^>]*id="settingsAdminEntry" hidden>/);
  assert.match(html,/id="adminAccessScreen" hidden/);
  assert.match(entry,/js\/admin-panel\.js/);
  assert.doesNotMatch(html,/<script src="js\/admin-panel\.js"><\/script>/);
  assert.match(auth,/KLABS_ADMIN_ACCESS\?\.onAuthStateChanged\?\.\(session\)/);
  assert.match(panel,/rpc\("klabs_is_owner"\)/);
  assert.match(panel,/data === true/);
  assert.match(panel,/if \(!state\.owner \|\| !adminScreen\) return/);
  assert.match(worker,/'js\/admin-panel\.js'/);
  assert.match(worker,/'css\/admin-access\.css'/);
});

test('the Access Manager exposes entitlement dates and billing limitations without customer data',()=>{
  for(const id of ['adminBuilderSearch','adminBuilderStatusFilter','adminBuilderList','adminBuilderDates','adminGrantComplimentaryBtn','adminExtendTrialBtn','adminRevokeComplimentaryBtn','adminAuditList']){
    assert.match(html,new RegExp(`id="${id}"`));
  }
  assert.match(panel,/Stripe paid through/);
  assert.match(panel,/Entitlement record missing/);
  assert.match(panel,/admin_list_builders/);
  assert.match(panel,/admin_list_access_audit/);
  assert.match(panel,/actionDialog\.showModal\(\)/);
  assert.match(panel,/email\.textContent = emailAddress/);
  assert.match(css,/@media \(max-width:520px\)[\s\S]*?\.admin-access-toolbar/);
  assert.match(css,/min-height:44px/);
  assert.match(css,/#adminAccessScreen\.active~#offlineReadyStatus\s*\{\s*display:none;\s*\}/);
  assert.match(worker,/const APP_SHELL_VERSION='build148-v385';/);
});

test('browser code never uses an email or client-supplied role as administrator authority',()=>{
  assert.doesNotMatch(panel,/user\.email|auth\.user\(\)\.email|role\s*===\s*["']owner["']/i);
  assert.doesNotMatch(panel,/from\(["'](?:account_entitlements|klabs_access_admins|klabs_access_audit_log)["']\)/);
  // Q45: complimentary grants and revocations go through the owner-admin Edge Function, which emails the builder.
  assert.match(panel,/action: "set_complimentary"/);
  assert.match(panel,/action: "revoke_access"/);
  assert.match(panel,/action: "retry_access_email"/);
  assert.doesNotMatch(panel,/rpc\("admin_set_complimentary_access"|rpc\("admin_revoke_builder_access"|"admin_set_complimentary_access"|"admin_revoke_builder_access"/);
  assert.match(panel,/body.action = "extend_trial"/);
  assert.match(panel,/functions\.invoke\("owner-admin"/);
});

test('ordinary accounts stay gated while an owner can grant, revoke, and audit complimentary access',async()=>{
  const h=adminHarness(false);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'ordinary-user'}});
  assert.equal(h.window.KLABS_ADMIN_ACCESS.isOwner(),false);
  assert.equal(h.document.getElementById('settingsAdminEntry').hidden,true);
  await h.window.KLABS_ADMIN_ACCESS.open();
  assert.equal(h.calls.some((call)=>call.name==='admin_list_builders'),false);

  h.setOwner(true);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  assert.equal(h.window.KLABS_ADMIN_ACCESS.isOwner(),true);
  assert.equal(h.document.getElementById('settingsAdminEntry').hidden,false);
  await h.window.KLABS_ADMIN_ACCESS.open();
  const row=h.document.getElementById('adminBuilderList').children[0].children[0];
  await row.listeners.click();
  assert.equal(h.document.getElementById('adminGrantComplimentaryBtn').hidden,false);

  await submitAdminAction(h, 'adminGrantComplimentaryBtn', { duration:'none', reason:'Approved workshop grant' });
  const grant=h.calls.find((call)=>call.name==='owner-admin:set_complimentary');
  assert.deepEqual(JSON.parse(JSON.stringify(grant.body)),{action:'set_complimentary',targetUserId:'fictional-builder',expectedRevision:'2026-11-10T00:00:00Z',expiresAt:null,durationDays:null,startsAt:null,reason:'Approved workshop grant'});
  assert.ok(!h.calls.some((call)=>call.name==='admin_set_complimentary_access'),'never directly from the browser');
  assert.match(h.document.getElementById('adminChangeStatus').textContent,/^Complimentary access granted successfully\. The email to the builder was accepted by the email service \(this does not confirm delivery\)\.$/);
  const sentNotice=h.document.getElementById('adminNotificationList').children[0];
  assert.match(sentNotice.children[0].textContent,/^Access granted · /);
  assert.match(sentNotice.children[1].textContent,/^Accepted by the email service .*Delivery is not confirmed\.$/);
  assert.equal(sentNotice.children.length,2,'no Retry for an accepted email');
  assert.equal(h.document.getElementById('adminRevokeComplimentaryBtn').hidden,false);
  assert.match(h.document.getElementById('adminAuditList').children[0].children[0].textContent,/grant complimentary/i);

  await submitAdminAction(h, 'adminRevokeComplimentaryBtn', { reason:'Grant period complete' });
  assert.ok(h.calls.some((call)=>call.name==='owner-admin:revoke_access'&&call.body.targetUserId==='fictional-builder'&&call.body.reason==='Grant period complete'));
  assert.equal(h.document.getElementById('adminBuilderStatus').textContent,'Expired');
  assert.match(h.document.getElementById('adminAuditList').children[0].children[0].textContent,/revoke access/i);
  // Q45: access saved, email failed - said plainly, with Retry on that email.
  assert.match(h.document.getElementById('adminChangeStatus').textContent,/^Complimentary access revoked successfully\. The email to the builder was NOT sent: .*Use Retry email under Access emails\.$/);
  const failed=h.document.getElementById('adminNotificationList').children[0];
  assert.match(failed.children[0].textContent,/^Access ended · /);
  assert.equal(failed.children[1].textContent,'Not sent: The email service could not be reached.');
  const retry=failed.children[2];
  assert.equal(retry.textContent,'RETRY EMAIL');
  await retry.listeners.click();
  assert.ok(h.calls.some((call)=>call.name==='owner-admin:retry_access_email'&&call.body.notificationId==='n2'));
  assert.equal(h.document.getElementById('adminChangeStatus').textContent,'The email was accepted by the email service (this does not confirm delivery).');
  assert.match(h.document.getElementById('adminNotificationList').children[0].children[1].textContent,/^Accepted by the email service/);
});

test('complimentary duration review uses the database preview and confirms the exact expiry',async()=>{
  const h=adminHarness(true);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  await h.document.getElementById('adminBuilderList').children[0].children[0].listeners.click();
  for(const days of [7,14,30]){
    await submitAdminAction(h, 'adminGrantComplimentaryBtn', { duration:String(days), reason:'Approved workshop access' });
    const preview=h.calls.filter((call)=>call.name==='admin_preview_complimentary_duration').at(-1);
    const grant=h.calls.filter((call)=>call.name==='owner-admin:set_complimentary').at(-1);
    assert.equal(preview.args.p_days,days);
    assert.equal(grant.body.durationDays,days);
    assert.equal(Date.parse(grant.body.expiresAt)-Date.parse(grant.body.startsAt),days*86400000);
    assert.ok(h.document.getElementById('adminActionExpiryPreview').textContent.includes(grant.body.expiresAt));
  }
});

test('missing entitlement is visible and flagged for review without presenting complimentary actions',async()=>{
  const h=adminHarness(true,{
    builder_user_id:'missing-builder', email:'missing@example.invalid', email_confirmed:true,
    access_state:'unknown', access_source:'unknown', entitlement_missing:true, can_manage_complimentary:false
  });
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  const row=h.document.getElementById('adminBuilderList').children[0].children[0];
  assert.match(row.children[2].textContent,/Unknown · Missing entitlement · Review/);
  await row.listeners.click();
  assert.equal(h.document.getElementById('adminBuilderStatus').textContent,'Unknown');
  assert.equal(h.document.getElementById('adminGrantComplimentaryBtn').hidden,true);
  assert.equal(h.document.getElementById('adminRevokeComplimentaryBtn').hidden,true);
});

test('paid, grandfathered and owner accounts hide complimentary changes while block controls remain separate',async()=>{
  for(const accessState of ['paid','grandfathered']){
    const h=adminHarness(true,{
      builder_user_id:`fictional-${accessState}`,
      email:`${accessState}@example.invalid`,
      account_created_at:'2026-10-10T00:00:00Z',
      access_state:accessState,
      can_write:true,
      blocked:false,
      trial_available:false,
      trial_started_at:null,
      trial_expires_at:null,
      access_expires_at:null
    });
    await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
    await h.window.KLABS_ADMIN_ACCESS.open();
    await h.document.getElementById('adminBuilderList').children[0].children[0].listeners.click();
    for(const id of ['adminGrantComplimentaryBtn','adminRevokeComplimentaryBtn']){
      assert.equal(h.document.getElementById(id).hidden,true,`${accessState} ${id} is hidden`);
    }
    assert.equal(h.document.getElementById('adminBlockBtn').hidden,false);
    assert.equal(h.document.getElementById('adminDeleteBtn').hidden,false);
    h.document.getElementById('adminActionReason').value='Approved access change';
    await h.document.getElementById('adminGrantComplimentaryBtn').listeners.click({
      currentTarget:h.document.getElementById('adminGrantComplimentaryBtn')
    });
    assert.ok(!h.calls.some((call)=>call.name==='owner-admin:set_complimentary'));
    h.document.getElementById('adminActionReason').value='Approved access revocation';
    await h.document.getElementById('adminRevokeComplimentaryBtn').listeners.click({
      currentTarget:h.document.getElementById('adminRevokeComplimentaryBtn')
    });
    assert.ok(!h.calls.some((call)=>call.name==='owner-admin:revoke_access'));
  }

  const blockedPaid=adminHarness(true,{
    builder_user_id:'fictional-blocked-paid',
    email:'blocked-paid@example.invalid',
    account_created_at:'2026-10-10T00:00:00Z',
    access_state:'paid',
    can_write:false,
    blocked:true,
    trial_available:false,
    trial_started_at:null,
    trial_expires_at:null,
    access_expires_at:null
  });
  await blockedPaid.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await blockedPaid.window.KLABS_ADMIN_ACCESS.open();
  await blockedPaid.document.getElementById('adminBuilderList').children[0].children[0].listeners.click();
  assert.equal(blockedPaid.document.getElementById('adminBlockBtn').hidden,true);
  assert.equal(blockedPaid.document.getElementById('adminUnblockBtn').hidden,false);
  assert.equal(blockedPaid.document.getElementById('adminDeleteBtn').hidden,false);
  assert.equal(blockedPaid.document.getElementById('adminGrantComplimentaryBtn').hidden,true);

  const owner=adminHarness(true,{
    builder_user_id:'owner-user',
    email:'owner@example.invalid',
    account_created_at:'2026-10-10T00:00:00Z',
    access_state:'grandfathered',
    can_write:true,
    blocked:false,
    trial_available:false,
    trial_started_at:null,
    trial_expires_at:null,
    access_expires_at:null
  });
  await owner.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await owner.window.KLABS_ADMIN_ACCESS.open();
  await owner.document.getElementById('adminBuilderList').children[0].children[0].listeners.click();
  assert.equal(owner.document.getElementById('adminGrantComplimentaryBtn').hidden,true);
  assert.equal(owner.document.getElementById('adminRevokeComplimentaryBtn').hidden,true);
  assert.equal(owner.document.getElementById('adminBlockBtn').hidden,true);
  assert.equal(owner.document.getElementById('adminUnblockBtn').hidden,true);
  assert.equal(owner.document.getElementById('adminDeleteBtn').hidden,true);
  assert.equal(owner.document.getElementById('adminEditProfileBtn').hidden,true);
  assert.equal(owner.document.getElementById('adminResendVerificationBtn').hidden,true);
});

test('all-account migration authorizes owner RPCs and permits entitlement changes across paid and grandfathered states',()=>{
  const grant=allAccountsMigration.match(/create or replace function public\.admin_set_complimentary_access\([\s\S]*?\n\$\$;/i)?.[0]||'';
  const revoke=allAccountsMigration.match(/create or replace function public\.admin_revoke_builder_access\([\s\S]*?\n\$\$;/i)?.[0]||'';
  const extend=allAccountsMigration.match(/create or replace function public\.admin_extend_builder_trial\([\s\S]*?\n\$\$;/i)?.[0]||'';
  assert.ok(grant && revoke && extend);
  for(const fn of [grant,revoke,extend]){
    assert.match(fn,/perform public\.klabs_require_owner\(\)/i);
    assert.doesNotMatch(fn,/p_target_user_id\s*=\s*auth\.uid\(\)|klabs_access_admins/i);
  }
  assert.doesNotMatch(grant,/grandfathered.*paid|paid.*grandfathered/i);
  assert.match(revoke,/before_row\.access_state in \('grandfathered', 'complimentary', 'paid'\)/i);
  assert.match(revoke,/before_row\.access_state = 'trial'/i);
  assert.match(revoke,/set access_state = 'expired',\s*access_expires_at = now\(\)/i);
  assert.doesNotMatch(revoke,/set[\s\S]*trial_started_at\s*=|trial_expires_at\s*=/i);
  assert.match(allAccountsMigration,/grant execute on function public\.admin_revoke_builder_access\(uuid, text\) to authenticated/i);
  assert.match(allAccountsMigration,/'revoke_access'/i);
  assert.match(administrationMigration,/The owner account cannot be blocked/i);
  assert.match(administrationMigration,/The owner account cannot be unblocked through this action/i);
});

test('custom access-status picker updates the filter and closes after selection',async()=>{
  const h=adminHarness(true);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  const picker=h.document.getElementById('adminStatusPicker');
  const option=picker.children[0];
  await option.listeners.click();
  assert.equal(h.document.getElementById('adminBuilderStatusFilter').value,'expired');
  assert.equal(h.document.getElementById('adminBuilderStatusValue').textContent,'Expired');
  assert.equal(picker.open,false);
  assert.equal(option.attributes['aria-pressed'],'true');
});

test('active trial extension changes only the expiry and keeps existing trial history',async()=>{
  const originalStart='2026-11-03T08:30:00Z';
  const h=adminHarness(true,{
    builder_user_id:'fictional-trial-builder',
    email:'trial-builder@example.invalid',
    account_created_at:'2026-11-01T00:00:00Z',
    access_state:'trial',
    can_write:true,
    trial_available:false,
    trial_started_at:originalStart,
    trial_expires_at:'2026-11-17T08:30:00Z',
    access_expires_at:null
  });
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  await h.document.getElementById('adminBuilderList').children[0].children[0].listeners.click();
  assert.equal(h.document.getElementById('adminExtendTrialBtn').hidden,false);
  await submitAdminAction(h, 'adminExtendTrialBtn', { date:'2026-11-20' });
  const extension=h.calls.find((call)=>call.name==='owner-admin:extend_trial');
  assert.equal(extension.body.targetUserId,'fictional-trial-builder');
  assert.match(extension.body.expiresAt,/^2026-11-20T/);
  assert.equal(extension.body.reason,'');
  assert.equal(h.calls.some((call)=>call.name==='start_account_trial'),false);
  assert.match(h.document.getElementById('adminBuilderDates').children[6].children[1].textContent,/2026/); // Q58: Full name and Country now lead the detail list.
  assert.match(h.document.getElementById('adminAuditList').children[0].children[0].textContent,/extend trial/i);
});

test('v204 migration blocks blocked accounts from reads, writes, trial activation, and quote allocation',()=>{
  assert.match(administrationMigration,/create table if not exists public\.klabs_access_blocks/i);
  assert.match(administrationMigration,/create or replace function public\.klabs_account_is_blocked/i);
  const accountAccess=administrationMigration.match(/create or replace function public\.klabs_account_access\([\s\S]*?\n\$\$;/i)?.[0]||'';
  const canWrite=administrationMigration.match(/create or replace function public\.klabs_entitlement_can_write\([\s\S]*?\n\$\$;/i)?.[0]||'';
  const startTrial=administrationMigration.match(/create or replace function public\.start_account_trial\(\)[\s\S]*?\n\$\$;/i)?.[0]||'';
  const quoteAllocator=administrationMigration.match(/create or replace function public\.allocate_quote_number\([\s\S]*?\n\$\$;/i)?.[0]||'';

  assert.ok(accountAccess,'v204 replaces account access logic');
  assert.match(accountAccess,/not exists\s*\([\s\S]*?klabs_access_blocks b where b\.user_id = p_user_id/i);
  assert.ok(canWrite,'v204 replaces the entitlement write helper');
  assert.match(canWrite,/p_user_id\s*=\s*auth\.uid\(\)/i);
  assert.match(canWrite,/not public\.klabs_account_is_blocked\(p_user_id\)/i);
  assert.match(canWrite,/a\.can_write/i);

  const readGuardTables=administrationMigration.match(/target_tables text\[\] := array\[([\s\S]*?)\];/)?.[1]||'';
  const writeGuardTables=administrationMigration.match(/write_tables text\[\] := array\[([\s\S]*?)\];/)?.[1]||'';
  for(const table of ['account_entitlements','builds','components','component_taxonomy','studio_settings','quote_number_counters']){
    assert.ok(readGuardTables.includes(`'${table}'`),`${table} has a block read guard`);
  }
  for(const table of ['builds','components','component_taxonomy','studio_settings','quote_number_counters']){
    assert.ok(writeGuardTables.includes(`'${table}'`),`${table} has block write guards`);
  }
  assert.ok(administrationMigration.includes('create policy klabs_account_block_read_guard on public.%I as restrictive for select to authenticated using (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.ok(administrationMigration.includes('create policy klabs_account_block_%s_guard on public.%I as restrictive for insert'));
  assert.ok(administrationMigration.includes('create policy klabs_account_block_%s_guard on public.%I as restrictive for update'));
  assert.ok(administrationMigration.includes('create policy klabs_account_block_%s_guard on public.%I as restrictive for delete'));
  assert.ok(administrationMigration.includes('for insert to authenticated with check (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.ok(administrationMigration.includes('for update to authenticated using (not public.klabs_account_is_blocked(auth.uid())) with check (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.ok(administrationMigration.includes('for delete to authenticated using (not public.klabs_account_is_blocked(auth.uid()))'));
  for(const operation of ['insert','update','delete']){
    assert.match(entitlementMigrationForTests,new RegExp(`as restrictive for ${operation}`, 'i'));
  }
  assert.match(entitlementMigrationForTests,/public\.klabs_entitlement_can_write\(user_id\)/i);

  assert.ok(startTrial,'v204 replaces trial activation');
  assert.match(startTrial,/if exists \(select 1 from public\.klabs_access_blocks b where b\.user_id = caller_id\) then[\s\S]*?This account is blocked/i);
  assert.match(startTrial,/and not exists\s*\([\s\S]*?klabs_access_blocks b where b\.user_id = caller_id/i);
  assert.ok(quoteAllocator,'v204 replaces the quote allocator');
  assert.match(quoteAllocator,/if public\.klabs_account_is_blocked\(caller_id\) then[\s\S]*?quote numbers cannot be allocated/i);
  assert.match(quoteAllocator,/if not public\.klabs_entitlement_can_write\(caller_id\) then/i);
  assert.ok(quoteAllocator.indexOf('klabs_account_is_blocked')<quoteAllocator.indexOf('insert into public.quote_number_counters'));
  assert.match(quoteAllocator,/on conflict \(user_id\) do update/i);
  const quoteAllocatorSql=fs.readFileSync(path.join(root,'SUPABASE-QUOTE-NUMBER-ALLOCATOR.sql'),'utf8');
  assert.match(quoteAllocatorSql,/revoke all on public\.quote_number_counters from public, anon, authenticated/i);
  assert.match(administrationMigration,/revoke all on public\.klabs_access_blocks from public, anon, authenticated/i);
  assert.match(administrationMigration,/This account is blocked\. Contact K-Labs Studio\./);
  assert.match(administrationMigration,/grant execute on function public\.admin_set_builder_block\(uuid, text, timestamptz\) to authenticated/i);
  assert.match(administrationMigration,/perform public\.klabs_require_owner\(\)/i);
});

test('block guards apply to every statement from an already-issued authenticated session',()=>{
  const writeGuardTables=administrationMigration.match(/write_tables text\[\] := array\[([\s\S]*?)\];/)?.[1]||'';
  for(const table of ['builds','components','component_taxonomy','studio_settings','quote_number_counters']){
    assert.ok(writeGuardTables.includes(`'${table}'`),`${table} is covered by block write guards`);
  }
  assert.ok(administrationMigration.includes('create policy klabs_account_block_%s_guard on public.%I as restrictive for insert'));
  assert.ok(administrationMigration.includes('create policy klabs_account_block_%s_guard on public.%I as restrictive for update'));
  assert.ok(administrationMigration.includes('create policy klabs_account_block_%s_guard on public.%I as restrictive for delete'));
  assert.ok(administrationMigration.includes('for insert to authenticated with check (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.ok(administrationMigration.includes('for update to authenticated using (not public.klabs_account_is_blocked(auth.uid())) with check (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.ok(administrationMigration.includes('for delete to authenticated using (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.ok(administrationMigration.includes('create policy klabs_account_block_read_guard on public.%I as restrictive for select to authenticated using (not public.klabs_account_is_blocked(auth.uid()))'));
  assert.match(administrationMigration,/create or replace function public\.klabs_entitlement_can_write\(p_user_id uuid\)[\s\S]*?not public\.klabs_account_is_blocked\(p_user_id\)/i);
  assert.match(administrationMigration,/create or replace function public\.allocate_quote_number[\s\S]*?klabs_account_is_blocked\(caller_id\)[\s\S]*?insert into public\.quote_number_counters/i);
  assert.match(administrationMigration,/create or replace function public\.start_account_trial\(\)[\s\S]*?klabs_access_blocks b where b\.user_id = caller_id/i);
  assert.match(administrationMigration,/create or replace function public\.get_account_entitlement\(\)[\s\S]*?klabs_access_blocks b where b\.user_id = caller_id/i);
  assert.match(administrationMigration,/from public\.klabs_access_blocks b\s+where b\.user_id = auth\.uid\(\)/i);
});

test('the v204 block guards preserve existing entitlement rules for unblocked accounts',()=>{
  const canWrite=administrationMigration.match(/create or replace function public\.klabs_entitlement_can_write\([\s\S]*?\n\$\$;/i)?.[0]||'';
  const quoteAllocator=administrationMigration.match(/create or replace function public\.allocate_quote_number\([\s\S]*?\n\$\$;/i)?.[0]||'';
  assert.match(canWrite,/from public\.klabs_account_access\(p_user_id\) a\s+where a\.can_write/i);
  assert.match(quoteAllocator,/if not public\.klabs_entitlement_can_write\(caller_id\) then/i);
  assert.match(quoteAllocator,/safe_floor bigint := greatest\(coalesce\(p_minimum_next, 1\), 1\)/i);
  assert.match(quoteAllocator,/on conflict \(user_id\) do update[\s\S]*?greatest\(counter\.next_number, safe_floor\) \+ 1/i);
  assert.match(entitlementMigrationForTests,/access_state in \('grandfathered', 'complimentary'\)/i);
  assert.match(entitlementMigrationForTests,/when e\.access_state = 'paid' then/i);
  assert.match(entitlementMigrationForTests,/when e\.access_state = 'trial' then e\.trial_expires_at > now\(\)/i);
});

test('v204 administration preserves entitlement history and audits protected identity actions',()=>{
  assert.match(administrationMigration,/create or replace function public\.admin_clear_builder_block/i);
  assert.match(administrationMigration,/previous_auth_banned_until/);
  assert.match(administrationMigration,/admin_record_account_action/);
  assert.doesNotMatch(administrationMigration,/email_change_(requested|completed|failed)/);
  assert.match(administrationMigration,/invite_builder/);
  assert.match(administrationMigration,/delete_builder_started/);
  assert.match(administrationMigration,/The owner account cannot be blocked/);
  assert.match(administrationMigration,/drop function if exists public\.admin_list_builders/);
  assert.match(administrationMigration,/email_confirmed boolean/);
  assert.match(administrationMigration,/blocked_at timestamptz/);
});

test('owner administration keeps privileged Auth API and service-role use server-side',()=>{
  const edge=fs.readFileSync(path.join(root,'supabase/functions/owner-admin/index.ts'),'utf8');
  const core=fs.readFileSync(path.join(root,'supabase/functions/_shared/owner-admin-core.mjs'),'utf8');
  assert.match(edge,/Deno\.env\.get\("SUPABASE_SERVICE_ROLE_KEY"\)/);
  assert.match(edge,/Deno\.serve/);
  assert.match(core,/klabs_is_owner/);
  assert.match(core,/inviteUserByEmail/);
  assert.match(core,/updateUserById/);
  assert.match(core,/deleteUser/);
  assert.doesNotMatch(core,/email_confirm: false|case "email"/);
  assert.doesNotMatch(html,/adminEmailControls|adminBuilderEmailInput|adminEmailReason|adminUpdateEmailBtn|Edit registered email/);
  assert.doesNotMatch(panel,/SERVICE_ROLE_KEY|service_role/i);
  assert.match(html,/Type the current email to confirm/);
  assert.match(panel,/offline copies cannot be remotely revoked/i);
});

test('Q58: the register shows Full Name and Country in each row and in the account detail',async()=>{
  const h=adminHarness(true,{
    builder_user_id:'named-builder', email:'aroha@example.invalid', email_confirmed:true, account_created_at:'2026-11-30T00:00:00Z',
    access_state:'paid', access_source:'stripe', access_expires_at:'2027-01-01T00:00:00Z', can_write:true,
    full_name:'Aroha Te Rangi', country_code:'NZ'
  });
  h.window.KLABS_PROFILE={countryName:(code)=>({NZ:'New Zealand'})[code]||''};
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  const row=h.document.getElementById('adminBuilderList').children[0].children[0];
  assert.deepEqual(row.children.slice(0, 3).map((field) => field.textContent), [
    'Aroha Te Rangi', 'aroha@example.invalid', 'New Zealand'
  ]);
  assert.match(row.children[3].textContent, /^Paid access/);
  assert.match(row.children[4].textContent, /^Registered /);
  await row.listeners.click();
  const dates=h.document.getElementById('adminBuilderDates').children.map((item)=>item.children.map((c)=>c.textContent).join(': '));
  assert.ok(dates.includes('Full name: Aroha Te Rangi'),dates);
  assert.ok(dates.includes('Country: New Zealand'),dates);
  assert.ok(dates.includes('Access source: Stripe subscription'),dates);
});

test('Q58: accounts without details still list normally and say the details were not provided',async()=>{
  const h=adminHarness(true,{
    builder_user_id:'legacy-builder', email:'legacy@example.invalid', email_confirmed:true,
    access_state:'complimentary', access_source:'complimentary', can_write:true, full_name:null, country_code:null
  });
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  const row=h.document.getElementById('adminBuilderList').children[0].children[0];
  assert.equal(row.children[0].textContent,'legacy@example.invalid');
  assert.equal(row.children[1].textContent,'Country not provided');
  await row.listeners.click();
  const dates=h.document.getElementById('adminBuilderDates').children.map((item)=>item.children.map((c)=>c.textContent).join(': '));
  assert.ok(dates.includes('Full name: Not provided')&&dates.includes('Country: Not provided'),dates);
  assert.match(html,/id="adminBuilderSearch"[^>]*placeholder="Email or name"/);
});

test('block and delete confirm the Stripe warning and delete requires the matching email',async()=>{
  const h=adminHarness(true);
  const get=id=>h.document.getElementById(id);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  await get('adminBuilderList').children[0].children[0].listeners.click();
  for (const id of ['adminBlockBtn','adminDeleteBtn']) {
    get(id).listeners.click({currentTarget:get(id)});
    assert.match(get('adminActionWarning').textContent,/does not cancel their Stripe subscription/);
    get('adminActionCancel').listeners.click();
  }
  await submitAdminAction(h,'adminDeleteBtn',{ email:'wrong@example.invalid',reason:'Approved deletion' });
  assert.match(get('adminActionFeedback').textContent,/exact current email/);
  assert.ok(!h.calls.some(call=>call.name==='owner-admin:delete'));
  assert.equal(get('adminActionDialog').open,true);
});

test('Invite Builder requires only email in the browser and keeps its separate audit reason optional', () => {
  const form = html.match(/<form id="adminInviteForm"[\s\S]*?<\/form>/)?.[0];
  assert.ok(form);
  assert.deepEqual([...form.matchAll(/<(?:input|select) id="([^"]+)"[^>]*\brequired\b[^>]*>/g)]
    .map(match => match[1]), ['adminInviteEmail']);
  for (const id of ['adminInviteName', 'adminInviteCountry', 'adminInviteReason', 'adminInviteBtn']) {
    assert.ok(form.includes(`id="${id}"`));
  }
});


test('builder detail opens at the top and Back restores a small or paginated filtered register', async () => {
  for (const count of [1, 137]) {
    const builder={builder_user_id:'target',email:'target@example.invalid',access_state:'trial_eligible',can_manage_complimentary:true};
    const others=Array.from({length:count-1},(_,i)=>({...builder,builder_user_id:`builder-${i}`,email:`builder-${i}@example.invalid`}));
    const h=adminHarness(true,builder,others);
    const get=id=>h.document.getElementById(id);
    await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
    get('adminBuilderSearch').value='example.invalid';
    get('adminBuilderStatusFilter').value='trial_eligible';
    await h.window.KLABS_ADMIN_ACCESS.open();
    while (!get('adminLoadMoreBtn').hidden) await get('adminLoadMoreBtn').listeners.click();
    const list=get('adminBuilderList');
    assert.equal(list.children.length,count);
    const row=list.children.at(-1).children[0];
    const listCalls=h.calls.length;
    h.window.scrollY=count===1?155:5300;
    await row.listeners.click();
    assert.equal(h.document.querySelector('.screen.active').id,'adminBuilderScreen');
    assert.equal(h.window.scrollY,0);
    assert.equal(h.document.activeElement.id,'adminBuilderEmail');
    get('adminBackToBuildersBtn').listeners.click();
    assert.equal(h.document.querySelector('.screen.active').id,'adminAccessScreen');
    assert.equal(h.window.scrollY,count===1?155:5300);
    assert.equal(h.document.activeElement,row);
    assert.equal(list.children.length,count);
    assert.equal(get('adminBuilderSearch').value,'example.invalid');
    assert.equal(get('adminBuilderStatusFilter').value,'trial_eligible');
    assert.ok(h.calls.slice(listCalls).every(call=>call.name!=='admin_list_builders'));
    await row.listeners.click();
    assert.equal(h.window.scrollY,0);
  }
});

test('an access change refreshes detail when the builder leaves the register filter', async () => {
  const h=adminHarness(true);
  const get=id=>h.document.getElementById(id);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  get('adminBuilderStatusFilter').value='trial_eligible';
  await h.window.KLABS_ADMIN_ACCESS.open();
  await get('adminBuilderList').children[0].children[0].listeners.click();
  await submitAdminAction(h,'adminGrantComplimentaryBtn',{ duration:'none',reason:'Approved workshop grant' });
  assert.equal(h.document.querySelector('.screen.active').id,'adminBuilderScreen');
  assert.equal(get('adminBuilderStatus').textContent,'Complimentary');
  assert.equal(get('adminBuilderList').children.length,0);
  get('adminBackToBuildersBtn').listeners.click();
  assert.equal(get('adminBuilderStatusFilter').value,'trial_eligible');
  assert.equal(h.document.activeElement.id,'adminBuilderSearch');
});


test('confirmation displays validation, in-progress and failure feedback without duplicate calls', async()=>{
  const h=adminHarness(true);
  const get=id=>h.document.getElementById(id);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({user:{id:'owner-user'}});
  await h.window.KLABS_ADMIN_ACCESS.open();
  await get('adminBuilderList').children[0].children[0].listeners.click();
  assert.equal(get('adminAccessHistory').hidden,true);
  assert.equal(get('adminEmailHistory').hidden,true);
  await submitAdminAction(h,'adminDeleteBtn',{email:'builder@example.invalid'});
  assert.match(get('adminActionFeedback').textContent,/Enter a reason/);
  assert.ok(!h.calls.some(call=>call.name==='owner-admin:delete'));
  get('adminActionCancel').listeners.click();
  get('adminBlockBtn').listeners.click({currentTarget:get('adminBlockBtn')});
  assert.equal(get('adminActionReason').required,false);
  let finish;
  h.setNextAction(new Promise(resolve=>{finish=resolve;}));
  const submit=()=>get('adminActionForm').listeners.submit({preventDefault(){}});
  const saving=submit();
  await submit();
  assert.equal(get('adminActionDialog').open,true);
  assert.equal(get('adminActionSubmit').disabled,true);
  assert.match(get('adminActionFeedback').textContent,/Processing owner action/);
  assert.equal(h.calls.filter(call=>call.name==='owner-admin:block').length,1);
  assert.equal(h.calls.find(call=>call.name==='owner-admin:block').body.reason,'');
  finish({data:null,error:{message:'Could not block this builder. Try again.'}});
  await saving;
  assert.equal(get('adminActionDialog').open,true);
  assert.equal(get('adminActionSubmit').disabled,false);
  assert.match(get('adminActionFeedback').textContent,/Could not block this builder/);
});

test('Invite Builder is a closed inline disclosure with feedback outside the collapsed form', () => {
  const disclosure = html.match(/<details id="adminInviteDisclosure"([^>]*)>([\s\S]*?)<\/details>/);
  assert.ok(disclosure);
  assert.doesNotMatch(disclosure[1], /\bopen\b/);
  assert.match(disclosure[2], /<summary id="adminInviteToggle" class="ghost-action">Invite Builder<span class="admin-invite-chevron" aria-hidden="true">▾<\/span><\/summary>[\s\S]*<form id="adminInviteForm"/);
  assert.doesNotMatch(disclosure[2], /id="adminInviteStatus"/);
  assert.match(html, /<\/details>\s*<p id="adminInviteStatus"[^>]*role="status"/);
});

test('a confirmed invitation clears and collapses the inline form after refreshing the register', async () => {
  const h = adminHarness(true);
  const get = (id) => h.document.getElementById(id);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({ user: { id: 'owner-user' } });
  await h.window.KLABS_ADMIN_ACCESS.open();
  const disclosure = get('adminInviteDisclosure');
  const form = get('adminInviteForm');
  assert.equal(disclosure.open, false);
  disclosure.open = true;
  const inputs = ['adminInviteEmail', 'adminInviteName', 'adminInviteCountry', 'adminInviteReason'];
  form.reportValidity = () => true;
  form.reset = () => inputs.forEach((id) => { get(id).value = ''; });
  get('adminInviteEmail').value = 'new@example.invalid';
  get('adminInviteName').value = 'New Builder';
  get('adminInviteReason').value = 'Synthetic invitation';
  const sends = () => form.listeners.submit({ preventDefault() {}, currentTarget: form });
  h.setNextAction({ data: null, error: { message: 'Invitation could not be sent.' } });
  await sends();
  assert.equal(disclosure.open, true);
  assert.equal(get('adminInviteEmail').value, 'new@example.invalid');
  assert.match(get('adminInviteStatus').textContent, /could not be sent/);

  h.setNextAction({ data: { ok: true, message: 'Invitation sent. Trial access remains inactive.' }, error: null });
  const before = h.calls.filter((call) => call.name === 'admin_list_builders').length;
  await sends();
  assert.equal(h.calls.filter((call) => call.name === 'admin_list_builders').length, before + 1);
  assert.equal(disclosure.open, false);
  assert.ok(inputs.every((id) => get(id).value === ''));
  assert.equal(h.document.activeElement.id, 'adminInviteToggle');
  assert.match(get('adminInviteStatus').textContent, /Invitation sent successfully/);
});


test('history controls share the account action group and toggle their panels below it', async () => {
  const group = html.match(/<div class="admin-action-buttons">([\s\S]*?)<\/div>/)[1];
  const buttons = [...group.matchAll(/<button[^>]*class="([^"]+)"/g)];
  assert.equal(buttons.length, 10); // Edit Profile and Resend Verification joined the group.
  assert.ok(buttons.every(([, className]) => className === 'ghost-action'));
  const h = adminHarness(true);
  const get = id => h.document.getElementById(id);
  await h.window.KLABS_ADMIN_ACCESS.onAuthStateChanged({ user: { id: 'owner-user' } });
  await h.window.KLABS_ADMIN_ACCESS.open();
  await get('adminBuilderList').children[0].children[0].listeners.click();
  for (const id of ['adminAccessHistory', 'adminEmailHistory']) {
    assert.ok(group.includes(`id="${id}Btn" class="ghost-action"`));
    const panel = get(id);
    const toggle = get(`${id}Btn`);
    assert.equal(panel.hidden, true);
    assert.equal(toggle.attributes['aria-expanded'], 'false');
    toggle.listeners.click();
    assert.equal(panel.hidden, false);
    assert.equal(toggle.attributes['aria-expanded'], 'true');
    toggle.listeners.click();
    assert.equal(panel.hidden, true);
    assert.equal(toggle.attributes['aria-expanded'], 'false');
  }
});
