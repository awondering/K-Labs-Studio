const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=fs.readFileSync(path.join(__dirname,'..','js','supabase-client.js'),'utf8');

function harness({signIn,signUp,search="",verifyOtp=async()=>({}),resend=async()=>({})}){
  const els={};
  const make=(id,extra={})=>(els[id]={id,value:'',textContent:'',style:{},attrs:{},listeners:{},
    setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
    addEventListener(n,f){this.listeners[n]=f;},focus(){this.focused=true;},...extra});
  ['authEmail','authPassword','authMessage','authSignIn','authForgotPassword','authTogglePassword','authScreen','app','authForm','authSignUpForm','authShowSignUp','authShowSignIn','signUpEmail','signUpPassword','signUpConfirm','authSignUp','signUpFullName','signUpCountry','signUpCountryList','authConfirmationForm','authConfirmationTitle','authConfirmationEmail','authConfirmationCode','authConfirmEmail','authResendConfirmation','authShowConfirmation','authConfirmationSignIn'].forEach((id)=>make(id));
  const calls=[];
  const sandbox={
    calls,els,
    console,URLSearchParams,
    window:{
      KLABS_PROFILE:{cleanName:(name)=>name.trim(),validate:()=>"",attachPicker:()=>({value:"NZ"}),renderSettings(){}},
      supabase:{createClient:()=>({auth:{
        signInWithPassword:(creds)=>{calls.push(creds);return signIn(creds);},
        signUp:(args)=>{calls.push({signUp:args});return signUp(args);},
        verifyOtp:(args)=>{calls.push({verifyOtp:args});return verifyOtp(args);},
        resend:(args)=>{calls.push({resend:args});return resend(args);},
        getSession:async()=>({data:{session:null}}),
        signOut:async()=>({}),
      }})},
      KLABS_SUPABASE:{url:'u',publishableKey:'k'},
      scrollTo(){},
      location:{protocol:'https:',origin:'https://awondering.github.io',pathname:'/K-Labs-Studio/index.html',search},
    },
    document:{
      body:{classList:{add(){},remove(){}}},
      getElementById:(id)=>els[id]||null,
      addEventListener:(n,f)=>{if(n==='DOMContentLoaded')sandbox.ready=f;},
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(source,sandbox);
  sandbox.ready();
  // Native behaviour: both the submit button and Enter in a field dispatch the form's submit event.
  const submit=()=>els.authForm.listeners.submit({preventDefault(){submit.prevented=true;}});
  return {sandbox,els,calls,submit};
}
const flush=()=>new Promise((r)=>setImmediate(r));

test('markup: one native form with both fields, submit button; other actions stay type=button',()=>{
  const form=html.match(/<form id="authForm"[\s\S]*?<\/form>/)[0];
  assert.match(form,/id="authEmail"/);
  assert.match(form,/id="authPassword"/);
  assert.match(form,/<button id="authSignIn" type="submit">/);
  assert.match(form,/<button id="authForgotPassword" type="button">/);
  assert.match(form,/<button id="authTogglePassword" type="button"/);
  assert.equal((form.match(/type="submit"/g)||[]).length,1);
});

test('submit (button or Enter) signs in once with trimmed email and shows loading',async()=>{
  let release;
  const h=harness({signIn:()=>new Promise((r)=>{release=r;})});
  h.els.authEmail.value='  a@b.co ';
  h.els.authPassword.value='secret';
  h.submit();
  assert.equal(h.submit.prevented,true);
  assert.equal(h.els.authMessage.textContent,'Signing in...');
  assert.equal(h.els.authSignIn.attrs['aria-busy'],'true');
  h.submit();h.submit();
  assert.equal(h.calls.length,1,'duplicates are ignored while pending');
  assert.deepEqual(JSON.parse(JSON.stringify(h.calls[0])),{email:'a@b.co',password:'secret'});
  release({error:null});
  await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'');
  assert.equal(h.els.authSignIn.attrs['aria-busy'],undefined);
  h.submit();
  assert.equal(h.calls.length,2,'a new attempt is allowed after completion');
});

test('failure shows the error, clears loading and allows retry; thrown errors are handled',async()=>{
  let n=0;
  const h=harness({signIn:async()=>{n+=1;if(n===1)return {error:{message:'Invalid login credentials'}};if(n===2)throw new Error('Network down');return {error:null};}});
  h.els.authEmail.value='a@b.co';h.els.authPassword.value='bad';
  h.submit();await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'Could not sign in. Check your email and password, or choose Forgot password.');
  assert.equal(h.els.authSignIn.attrs['aria-busy'],undefined);
  h.submit();await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'Could not sign in. Check your connection and try again.');
  h.submit();await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'');
  assert.equal(h.calls.length,3);
});

test('invalid input reaches Auth without displaying the provider message',async()=>{
  const h=harness({signIn:async(c)=>({error:{message:c.email?'Invalid login credentials':'Missing email'}})});
  h.els.authEmail.value='   ';h.els.authPassword.value='';
  h.submit();await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'Could not sign in. Check your email and password, or choose Forgot password.');
  assert.deepEqual(JSON.parse(JSON.stringify(h.calls[0])),{email:'',password:''});
});

function fillSignUp(h,email,pw,confirm){h.els.signUpEmail.value=email;h.els.signUpPassword.value=pw;h.els.signUpConfirm.value=confirm;}
const submitSignUp=(h)=>h.els.authSignUpForm.listeners.submit({preventDefault(){}});

test('signup markup: separate form, no sign-in submit inside it',()=>{
  const form=html.match(/<form id="authSignUpForm"[\s\S]*?<\/form>/)[0];
  assert.match(form,/<button id="authSignUp" type="submit">/);
  assert.match(form,/<button id="authShowSignIn"[^>]*type="button"/);
  assert.doesNotMatch(form,/authSignIn/);
  assert.match(html,/<button id="authShowSignUp"[^>]*type="button"/);
});

test('signup validates locally without calling Supabase',async()=>{
  const h=harness({signIn:async()=>({}),signUp:async()=>({data:{},error:null})});
  fillSignUp(h,'bad','abcdef','abcdef');submitSignUp(h);await flush();
  assert.match(h.els.authMessage.textContent,/valid email/);
  fillSignUp(h,'a@b.co','abc','abc');submitSignUp(h);await flush();
  assert.match(h.els.authMessage.textContent,/at least 6/);
  fillSignUp(h,'a@b.co','abcdef','abcdeg');submitSignUp(h);await flush();
  assert.match(h.els.authMessage.textContent,/do not match/);
  assert.equal(h.calls.length,0);
});

test('signup: single in-flight call, verification notice, no claim of existing account',async()=>{
  let release;
  const h=harness({signIn:async()=>({}),signUp:()=>new Promise((r)=>{release=r;})});
  fillSignUp(h,'a@b.co','abcdef','abcdef');
  submitSignUp(h);submitSignUp(h);await flush();
  assert.equal(h.calls.length,1);
  assert.equal(h.calls[0].signUp.options.emailRedirectTo,'https://awondering.github.io/K-Labs-Studio/');
  release({data:{user:{identities:[]},session:null},error:null});await flush();await flush();
  assert.equal(h.els.authSignUpForm.hidden,true);
  assert.equal(h.els.authConfirmationForm.hidden,false);
  assert.equal(h.els.authConfirmationEmail.value,'a@b.co');
  assert.equal(h.els.authConfirmationTitle.focused,true);
  assert.doesNotMatch(h.els.authMessage.textContent,/already exists/);
  assert.equal(h.els.signUpPassword.value,'');
  assert.equal(h.els.authSignUp.attrs['aria-busy'],undefined);
});

test('signup gives safe guidance for provider and network errors',async()=>{
  let n=0;
  const h=harness({signIn:async()=>({}),signUp:async()=>{n+=1;if(n===1)return {data:{},error:{message:'Password too weak'}};throw new Error('Network down');}});
  fillSignUp(h,'a@b.co','abcdef','abcdef');
  submitSignUp(h);await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'Could not create the account. Check your details, or sign in if you already have an account.');
  submitSignUp(h);await flush();await flush();
  assert.equal(h.els.authMessage.textContent,'Could not create the account. Check your connection and try again.');
});

test('toggle buttons switch forms',()=>{
  const h=harness({signIn:async()=>({}),signUp:async()=>({})});
  h.els.authShowSignUp.listeners.click();
  assert.equal(h.els.authForm.hidden,true);assert.equal(h.els.authSignUpForm.hidden,false);
  h.els.authShowSignIn.listeners.click();
  assert.equal(h.els.authForm.hidden,false);assert.equal(h.els.authSignUpForm.hidden,true);
});


test('opening the email landing URL cannot consume a code; submission uses Supabase verification',async()=>{
  const h=harness({search:'?confirm-signup=1',verifyOtp:async()=>({data:{session:{user:{id:'test'}}}})});
  let opened=0;
  h.sandbox.klabsCheckLogin=async()=>{opened++;};
  await flush();
  assert.equal(h.els.authConfirmationForm.hidden,false);
  assert.deepEqual(h.calls,[]);
  h.els.authConfirmationEmail.value='a@b.co';
  h.els.authConfirmationCode.value='012345';
  h.els.authConfirmationForm.listeners.submit({preventDefault(){}});
  await flush();
  assert.equal(h.calls.length,1);
  assert.deepEqual(JSON.parse(JSON.stringify(h.calls[0])),{verifyOtp:{email:'a@b.co',token:'012345',type:'email'}});
  assert.equal(opened,1);
  assert.equal(h.els.authConfirmationCode.value,'');
});

test('invalid or used signup code stays on recovery; resend is neutral and rate limited',async()=>{
  const h=harness({verifyOtp:async()=>({error:{code:'otp_expired'}}),resend:async()=>({error:{status:400,message:'User not found'}})});
  h.els.authShowConfirmation.listeners.click();
  h.els.authConfirmationEmail.value='a@b.co';
  h.els.authConfirmationCode.value='123456';
  h.els.authConfirmationForm.listeners.submit({preventDefault(){}});
  await flush();
  assert.match(h.els.authMessage.textContent,/invalid, expired or already used/);
  h.els.authResendConfirmation.listeners.click();
  await flush();
  assert.equal(h.calls[1].resend.type,'signup');
  assert.match(h.els.authMessage.textContent,/Check your inbox and spam/);
  assert.equal(h.els.authConfirmationCode.value,'');
  h.els.authResendConfirmation.listeners.click();
  assert.equal(h.calls.length,2);
  assert.match(h.els.authMessage.textContent,/wait a minute/);
});

test('resend gives the same unconfirmed-delivery guidance for acceptance and provider errors',async()=>{
  const responses=[{}, {error:{status:400,message:'Unknown account'}}, {error:{status:422,message:'Already confirmed'}}, {error:{status:503,message:'Email unavailable'}}];
  const messages=[];
  for(const response of responses){
    const h=harness({resend:async()=>response});
    h.els.authShowConfirmation.listeners.click();
    h.els.authConfirmationEmail.value='a@b.co';
    h.els.authResendConfirmation.listeners.click();
    await flush();
    messages.push(h.els.authMessage.textContent);
  }
  assert.equal(new Set(messages).size,1);
  assert.match(messages[0],/^Check your inbox and spam\./);
  assert.match(messages[0],/check the address and try again in a minute/);
});

test('resend retains provider throttling and handles a rejected request without claiming delivery',async()=>{
  for(const [resend,expected] of [
    [async()=>({error:{status:429}}),/Too many requests\. Wait a minute/],
    [async()=>{throw new Error('Network unavailable');},/Check your connection and try again/],
  ]){
    const h=harness({resend});
    h.els.authShowConfirmation.listeners.click();
    h.els.authConfirmationEmail.value='a@b.co';
    h.els.authResendConfirmation.listeners.click();
    await flush();
    assert.match(h.els.authMessage.textContent,expected);
    assert.equal(h.els.authResendConfirmation.disabled,false);
    h.els.authResendConfirmation.listeners.click();
    assert.equal(h.calls.length,1);
  }
});
