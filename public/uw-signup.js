(function(){
// Sign-up on the saved page, with Base44 accounts and the page's own fields:
// email only, then the 6-digit code sent by email, then the onboarding. Google goes through Base44.
// Base44 needs a password to create an email account, so a random one is generated here and kept in this
// browser; the onboarding's first step asks for the real password and replaces it (tt-onb-pass.js).
var d=document,form=d.getElementById('access-signup-form');if(!form)return;
var main=form.closest('main')||d,submit=main.querySelector('button[form="access-signup-form"]'),email=form.querySelector('#email');
var hint=[].filter.call(form.querySelectorAll('p'),function(p){return /6-digit code/.test(p.textContent);})[0];
var group=email&&email.closest('.flex.flex-col.gap-1\\.5'),google=[].filter.call(main.querySelectorAll('button'),function(b){return /Connect with Google/.test(b.textContent);})[0];
if(!email||!submit||!group)return;
var appId=null;function app(){return appId?Promise.resolve(appId):fetch('/api/auth-config').then(function(r){return r.json();}).then(function(j){appId=j.appId;return appId;});}
function api(path,body){return app().then(function(id){return fetch('/api/apps/'+id+'/auth/'+path,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify(body)});})
  .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error((j.error&&j.error.message)||j.detail||j.message||'Something went wrong. Please try again.');return j;});});}
function field(id,label,type,ac){var g=group.cloneNode(true),l=g.querySelector('label'),i=g.querySelector('input');l.setAttribute('for',id);l.textContent=label;
  i.id=id;i.name=id;i.type=type;i.value='';i.setAttribute('autocomplete',ac);group.parentNode.insertBefore(g,hint||null);return {g:g,i:i};}
var code=field('code','Verification code','text','one-time-code');
code.i.setAttribute('inputmode','numeric');code.i.maxLength=6;
// the field's own "flex" class beats the hidden attribute, so it is hidden with an inline style until the code is sent
function show(el,on){el.hidden=!on;el.style.setProperty('display',on?'':'none','important');}
show(code.g,false);
var HINT=hint?hint.textContent:'';
var msg=d.createElement('p');msg.className='text-detail';msg.setAttribute('role','alert');msg.style.color='#ff8a80';msg.hidden=true;form.appendChild(msg);
var label=submit.textContent,step='form',busy=false,sentTo='',temp='';
function say(t){msg.textContent=t||'';msg.hidden=!t;}
function prevTemp(em){try{var r=JSON.parse(localStorage.getItem('tt-reg-tmp')||'null');return r&&r.e===em.toLowerCase()?r.p:'';}catch(x){return '';}}
function existing(em){msg.hidden=false;msg.textContent='This email already has a UseWok account. ';var a=d.createElement('a');a.href='/login?email='+encodeURIComponent(em);a.textContent='Sign in';a.style.textDecoration='underline';msg.appendChild(a);}
function wait(on,t){busy=on;submit.disabled=on;submit.style.opacity=on?'.6':'';submit.textContent=on?t:(step==='code'?'Verify':label);}
// a strong random password (uppercase, lowercase, number, special character), never shown
function randomPass(){var a=new Uint8Array(24);crypto.getRandomValues(a);
  return 'Tw'+[].map.call(a,function(x){return 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%56];}).join('')+'9!';}
var resend=d.createElement('button');resend.type='button';resend.className='text-detail underline underline-offset-4 text-muted-foreground';resend.textContent='Send a new code';form.appendChild(resend);show(resend,false);
resend.addEventListener('click',function(){if(busy||!sentTo)return;api('resend-otp',{email:sentTo}).then(function(){say('');if(hint)hint.textContent='A new code is on its way to '+sentTo+'.';},function(e){say(e.message);});});
function toCode(){step='code';show(group,false);show(code.g,true);show(resend,true);
  if(hint)hint.textContent='Enter the 6-digit code we sent to '+sentTo+'.';wait(false);code.i.focus();}
form.addEventListener('submit',function(e){e.preventDefault();e.stopImmediatePropagation();if(busy)return;say('');
  if(step==='form'){var em=email.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){say('Enter a valid email address.');return;}
    temp=randomPass();
    wait(true,'Sending your code…');
    api('register',{email:em,password:temp}).then(function(){sentTo=em;try{localStorage.setItem('tt-reg-tmp',JSON.stringify({e:em.toLowerCase(),p:temp}));}catch(x){}toCode();},function(err){
      if(!/exist|already|registered/i.test(err.message)){wait(false);say(err.message);return;}
      // an account started earlier but never confirmed gets a fresh code; a confirmed one is sent to sign in
      api('resend-otp',{email:em}).then(function(){sentTo=em;temp=prevTemp(em);toCode();},function(){wait(false);existing(em);});});
    return;}
  var c=code.i.value.replace(/\D/g,'');if(c.length!==6){say('Enter the 6-digit code from your email.');return;}
  wait(true,'Verifying…');
  api('verify-otp',{email:sentTo,otp_code:c}).then(function(j){
    if(j.access_token){try{localStorage.setItem('base44_access_token',j.access_token);localStorage.setItem('token',j.access_token);localStorage.setItem('tt-onb-pending','1');
        if(temp)localStorage.setItem('tt-onb-tmp',temp);localStorage.removeItem('tt-pass-set');localStorage.removeItem('tt-reg-tmp');}catch(x){}
      // an account started in another browser: its generated password is unknown here, so the onboarding cannot
      // replace it; a "choose your password" email is sent instead, so the account can sign in with a password later
      if(!temp){api('reset-password-request',{email:sentTo}).catch(function(){}).then(function(){location.href='/onboarding';});return;}
      location.href='/onboarding';return;}
    location.href='/login?returnTo=%2Fonboarding';},
    function(err){wait(false);say(/invalid|expired|code/i.test(err.message)?'This code is not valid or has expired.':err.message);});
},true);
code.i.addEventListener('input',function(){if(hint&&step==='code'&&!msg.hidden)say('');});
submit.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{cancelable:true}));},true);
if(google)google.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();
  // a Google account never gets the password step, even if an earlier email sign-up left its data in this browser
  try{localStorage.removeItem('tt-onb-tmp');localStorage.removeItem('tt-reg-tmp');}catch(x){}location.href='/continue-google?returnTo=%2Fonboarding';},true);
void HINT;
})();
