(function(){
// Onboarding, first step: an account created with an email code has no password yet, so a Password field
// appears under the phone with four live rules (8 characters, an uppercase letter, a number, a special character).
// Continue stays off until all four are met; the password is saved on the account before the next step.
// Google accounts and accounts that already have a password never see it.
var d=document;
// The email sign-up leaves its generated password in this browser (tt-onb-tmp); only that account is asked.
function temp(){try{return localStorage.getItem('tt-onb-tmp')||'';}catch(e){return '';}}
function needed(){try{if(localStorage.getItem('tt-pass-set'))return false;}catch(e){}return !!temp();}
var appId=null;function app(){return appId?Promise.resolve(appId):fetch('/api/auth-config').then(function(r){return r.json();}).then(function(j){appId=j.appId;return appId;});}
function me(t){var s=window.ttSession&&ttSession();if(s&&s.user&&s.user.id)return Promise.resolve(s.user.id);
  return app().then(function(id){return fetch('/api/apps/'+id+'/entities/User/me',{headers:{authorization:'Bearer '+t}});}).then(function(r){return r.json();}).then(function(u){return u.id;});}
var RULES=[['8 characters (required)',function(v){return v.length>=8;}],['One uppercase letter',function(v){return /[A-Z]/.test(v);}],
  ['One number',function(v){return /\d/.test(v);}],['One special character',function(v){return /[^A-Za-z0-9]/.test(v);}]];
var CSS='.tt-pw{position:relative}.tt-pw input{padding-right:40px!important}'+
'.tt-pw__eye{position:absolute;right:4px;bottom:4px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--muted-foreground);cursor:pointer}'+
'.tt-pw__eye:hover{background:color-mix(in oklab,currentColor 10%,transparent);color:var(--foreground)}'+
'.tt-pw__rules{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0 0;padding:0;list-style:none}'+
'.tt-pw__rules li{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:500;color:var(--muted-foreground);transition:color .15s}'+
'.tt-pw__rules li[data-done]{color:var(--foreground)}'+
'.tt-pw__dot{position:relative;width:12px;height:12px;flex:none}.tt-pw__dot>*{position:absolute;inset:0;transition:opacity .15s}'+
'.tt-pw__dot span{border-radius:50%;border:1px solid currentColor;opacity:.4}.tt-pw__dot svg{opacity:0}'+
'li[data-done] .tt-pw__dot span{opacity:0}li[data-done] .tt-pw__dot svg{opacity:1}'+
'.tt-pw__err{margin-top:6px;font-size:12px;color:var(--destructive,#e5484d)}';
var EYE='<svg width=16 height=16 viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"/><circle cx=8 cy=8 r=2 /></svg>';
var CHECK='<svg viewBox="0 0 12 12" fill=none aria-hidden=true><circle cx=6 cy=6 r=6 fill=currentColor /><path d="M3.6 6.1l1.6 1.6 3.2-3.4" stroke="var(--background,#fff)" stroke-width=1.4 stroke-linecap=round stroke-linejoin=round /></svg>';
window.ttOnbPass={mount:function(tpl,after,onChange){
  if(!needed()||!tpl)return null;
  var st=d.createElement('style');st.textContent=CSS;d.head.appendChild(st);
  var f=tpl.cloneNode(true),l=f.querySelector('label'),i=f.querySelector('input');if(!l||!i)return null;
  f.classList.add('tt-pw');l.setAttribute('for','tt-onb-pass');l.textContent='Password';
  i.id='tt-onb-pass';i.type='password';i.value='';i.placeholder='';i.removeAttribute('maxlength');i.maxLength=72;i.autocomplete='new-password';i.setAttribute('aria-describedby','tt-onb-pass-rules');
  var eye=d.createElement('button');eye.type='button';eye.className='tt-pw__eye';eye.setAttribute('aria-label','Show password');eye.innerHTML=EYE;i.parentNode.appendChild(eye);
  var ul=d.createElement('ul');ul.className='tt-pw__rules';ul.id='tt-onb-pass-rules';
  ul.innerHTML=RULES.map(function(r){return '<li><span class=tt-pw__dot><span></span>'+CHECK+'</span>'+r[0]+'</li>';}).join('');
  var err=d.createElement('div');err.className='tt-pw__err';err.setAttribute('role','alert');err.hidden=true;f.appendChild(ul);f.appendChild(err);
  // placed right after the phone field (or after the name field when there is no phone)
  var at=after;while(at&&at.parentNode!==tpl.parentNode)at=at.parentNode;at=at||tpl;at.parentNode.insertBefore(f,at.nextSibling);
  function paint(){var v=i.value;[].forEach.call(ul.children,function(li,k){li.toggleAttribute('data-done',RULES[k][1](v));});}
  i.addEventListener('input',function(){err.hidden=true;paint();onChange();});
  i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var n=[].filter.call(d.querySelectorAll('button'),function(b){return b.textContent.trim()==='Continue';})[0];if(n)n.click();}});
  eye.addEventListener('click',function(){var show=i.type==='password';i.type=show?'text':'password';eye.setAttribute('aria-label',show?'Hide password':'Show password');i.focus();});
  var api={need:true,
    ok:function(){return !api.need||RULES.every(function(r){return r[1](i.value);});},
    commit:function(){if(!api.need)return Promise.resolve();var t=window.ttToken?ttToken():'';
      return Promise.all([app(),me(t)]).then(function(v){
        return fetch('/api/apps/'+v[0]+'/auth/change-password',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},
          body:JSON.stringify({user_id:v[1],current_password:temp(),new_password:i.value})});})
        .then(function(r){if(!r.ok)throw new Error('failed');api.need=false;try{localStorage.setItem('tt-pass-set','1');localStorage.removeItem('tt-onb-tmp');}catch(e){}})
        .catch(function(e){err.textContent='Your password could not be saved. Please try again.';err.hidden=false;throw e;});}};
  paint();return api;}};
})();
