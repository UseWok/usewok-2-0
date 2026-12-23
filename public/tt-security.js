(function(){if(document.getElementById('tt-sec-css'))return;var st=document.createElement('style');st.id='tt-sec-css';st.textContent='button[data-revoke],#settings-security-sessions-revoke-others button,[id^=tt-portal-settings-revoke] button.bg-destructive,[id^=tt-portal-settings-revoke] button[class*=destructive]{border:0!important;box-shadow:none!important;background:rgba(239,68,68,.12)!important;color:#dc2626!important;font-weight:600}button[data-revoke]:hover,#settings-security-sessions-revoke-others button:hover{background:rgba(239,68,68,.18)!important}'+
  // sessions: another device's row lights up as one even line on hover, its Revoke cell included; this device's row stays still
  'table[aria-label="UseWok sessions"] tbody tr{background:transparent!important}'+
  'table[aria-label="UseWok sessions"] tbody td{transition:background-color .14s ease}'+
  // the current session reads paler than the others: it is the one you cannot revoke
  'table[aria-label="UseWok sessions"] tbody tr[data-tt-cur]>td{opacity:.55}'+
  'table[aria-label="UseWok sessions"] tbody tr:not([data-tt-cur]):hover>td{background:color-mix(in oklch,var(--foreground) 4.5%,var(--table-surface,var(--background)))!important}'+
  'table[aria-label="UseWok sessions"] tbody tr:not([data-tt-cur]):hover>td:first-child{border-radius:10px 0 0 10px}table[aria-label="UseWok sessions"] tbody tr:not([data-tt-cur]):hover>td:last-child{border-radius:0 10px 10px 0}'+
  'table[aria-label="UseWok sessions"] tr[data-tt-cur] [data-slot=badge]{color:color-mix(in oklch,var(--foreground) 92%,transparent)!important}'+
  'html.dark table[aria-label="UseWok sessions"] tr[data-tt-cur] [data-slot=badge]{color:#fff!important}'+
  'table[aria-label="UseWok sessions"] tr[data-tt-cur] td:last-child button{opacity:.75!important;color:var(--foreground)!important}'+
  // the network column gets room for the full address
  'table[aria-label="UseWok sessions"] tbody td:nth-child(2),table[aria-label="UseWok sessions"] thead th:nth-child(2){min-width:190px;padding-left:20px!important;padding-right:20px!important;font-variant-numeric:tabular-nums}';document.head.appendChild(st);})();
// Settings → Security: original reference rows and dialogs, connected only to real account sessions.
(function(){var d=document;
function tok(){try{if(window.ttToken)return ttToken();for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var r=localStorage.getItem(k)||'';if(r.indexOf('base64-')===0)r=atob(r.slice(7));var o=JSON.parse(r);if(o&&o.access_token)return o.access_token;}}}catch(e){}return '';}
function api(body){var t=tok();if(!t)return Promise.reject(new Error('signed out'));
  var h={authorization:'Bearer '+t,'content-type':'application/json'};if(window.ttSid)h['x-uw-sid']=ttSid();
  return fetch('/api/account/sessions',{method:body?'POST':'GET',headers:h,body:body?JSON.stringify(body):undefined,cache:'no-store'}).then(function(r){return r.json().then(function(j){
    if(r.status===401&&j.error==='revoked'){if(window.ttAccountDeleted)ttAccountDeleted();else signedOut();throw new Error('revoked');}
    if(!r.ok)throw new Error(j.error||'failed');return j;});});}
// this device's session was revoked from another device: the stored sign-in is dropped and the visitor goes to login
function signedOut(){try{for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)||/^base44_/.test(k)||k==='base44_access_token'||k==='token')localStorage.removeItem(k);}}catch(e){}location.replace('/login');}
function ago(iso){var t=Date.parse(iso||'');if(!t)return '—';var m=Math.max(1,Math.round((Date.now()-t)/60000));function u(n,w){return n+' '+w+(n>1?'s':'')+' ago';}return m<60?u(m,'min'):m<1440?u(Math.round(m/60),'hour'):u(Math.round(m/1440),'day');}
function day(iso){var t=new Date(iso);return isNaN(t)?'':t.toLocaleDateString('en-US',{month:'short',day:'numeric',year:t.getFullYear()===new Date().getFullYear()?undefined:'numeric'});}
var table,body,tplCur,tplOther,others,inflight,hasRows=false,revision=0;
function status(text){var row=d.createElement('tr'),cell=d.createElement('td');cell.colSpan=4;cell.className='p-3 text-muted-foreground';cell.setAttribute('role','status');cell.textContent=text;row.appendChild(cell);body.replaceChildren(row);}
function setup(){table=d.querySelector('table[aria-label="UseWok sessions"]');if(!table||table.__tt)return !!table;table.__tt=1;
  body=table.querySelector('tbody');var rows=body?body.querySelectorAll('tr'):[],curTemplate=d.getElementById('uw-session-current'),otherTemplate=d.getElementById('uw-session-other');
  if(curTemplate){tplCur=curTemplate.content.firstElementChild.cloneNode(true);tplOther=(otherTemplate||curTemplate).content.firstElementChild.cloneNode(true);}else{if(!rows.length)return false;tplCur=rows[0].cloneNode(true);tplOther=(rows[1]||rows[0]).cloneNode(true);}
  status('Loading sessions…');
  var row=d.getElementById('settings-security-sessions-revoke-others');others=row&&row.querySelector('button');if(others)others.disabled=true;
  return true;}
function render(j){if(!body)return;var em=d.querySelector('#settings-security-email .text-caption.text-foreground.break-words span,#settings-security-email .break-words.text-caption.text-foreground span');if(em&&j.email)em.textContent=j.email;
  var rows=d.createDocumentFragment(),list=j.sessions||[],n=0;
  list.forEach(function(s){var tr=(s.current?tplCur:tplOther).cloneNode(true);tr.removeAttribute('data-state');var td=tr.querySelectorAll('td');
    // one row per sign-in: device and browser, approximate place and network
    var name=s.device;if(s.current)tr.setAttribute('data-tt-cur','');else tr.removeAttribute('data-tt-cur');
    var lab=td[0]&&td[0].querySelector('span');if(lab){var last=lab.lastChild;if(last&&last.nodeType===3)last.nodeValue=name;else lab.appendChild(d.createTextNode(name));}
    if(td[1])td[1].textContent=[s.city,s.ip].filter(Boolean).join(' · ')||'—';
    var badge=td[2]&&td[2].querySelector('[data-slot=badge]');if(badge)badge.textContent=s.current?'Current':ago(s.lastActivity);
    var b=td[3]&&td[3].querySelector('button');if(b){b.removeAttribute('data-revoke');b.removeAttribute('data-device');if(s.current){b.disabled=true;b.textContent='Current';}else{b.disabled=false;b.textContent='Revoke';b.setAttribute('data-revoke',s.id);b.setAttribute('data-device',s.device);n++;}}
    rows.appendChild(tr);});
  hasRows=true;if(list.length)body.replaceChildren(rows);else status('No active sessions.');if(others)others.disabled=!n;}
function load(){if(!setup()||inflight)return;var version=revision;inflight=api().then(function(j){if(version===revision)render(j);},function(){if(!hasRows)status('Sessions could not be loaded. Reopen Security to retry.');}).finally(function(){inflight=null;});}
// Email, password and revoke actions open the same window as "Close my account" (tt-confirm.js).
var appId=null;function app(){return appId?Promise.resolve(appId):fetch('/api/auth-config').then(function(r){return r.json();}).then(function(j){appId=j.appId;return appId;});}
function curEmail(){var s=window.ttSession&&ttSession();return (window.ttAccess&&ttAccess.user&&ttAccess.user.email)||(s&&s.user&&s.user.email)||'';}
function fail(m){return Promise.reject(new Error(m));}
function emailDialog(){ttConfirm({variant:'primary',title:'Update email',text:'Our team confirms the change with your current email address before it is applied.',fields:[{name:'email',label:'New email address',type:'email',autocomplete:'email'}],cta:'Update email',
  onConfirm:function(v){var e=String(v.email||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return fail('Enter a valid email address.');if(e===curEmail().toLowerCase())return fail('This is already your email address.');
    return fetch('/api/support',{method:'POST',headers:{authorization:'Bearer '+tok(),'content-type':'application/json'},body:JSON.stringify({body:'Email change request: please change my account email from '+curEmail()+' to '+e+'.'})})
      .then(function(r){if(!r.ok)throw new Error('Your request could not be sent. Please try again.');ttConfirm({title:'Request sent',text:'We will confirm the change with '+(curEmail()||'your current email')+' shortly.',cta:'Done',cancel:'Close'});});}});}
// Set password: the reference window (current, new and confirmation), with the emailed link kept for a forgotten password.
function setPasswordDialog(){if(!window.ttDialog3)return resetDialog();
  var dlg=ttDialog3({title:'Set password',text:'Minimum 8 characters. Use a password manager.',cta:'Set password',
    fields:[{name:'password',label:'New password',type:'password',autocomplete:'new-password'},{name:'confirm',label:'Confirm password',type:'password',autocomplete:'new-password'}],
    valid:function(v){return v.password.length>=8&&v.confirm===v.password;},
    onConfirm:function(v){if(v.password!==v.confirm){var e=new Error('The password confirmation does not match.');e.field='confirm';return Promise.reject(e);}
      return fetch('/api/account/password',{method:'POST',headers:{authorization:'Bearer '+tok(),'content-type':'application/json'},body:JSON.stringify({password:v.password})})
        .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error(j.error||'Your password could not be changed. Please try again.');
          if(window.ttToast)ttToast('Password updated');});});}});
  // live hint under the confirmation, as in the reference window
  var r=dlg.root,c=r.querySelector('[data-k=confirm]'),n=r.querySelector('[data-k=password]'),hint=d.createElement('p');hint.setAttribute('data-slot','text');hint.setAttribute('role','alert');hint.hidden=true;hint.textContent='The password confirmation does not match.';
  c.parentNode.appendChild(hint);function check(){var bad=!!c.value&&c.value!==n.value;hint.hidden=!bad;if(bad)c.setAttribute('aria-invalid','true');else c.removeAttribute('aria-invalid');}
  c.addEventListener('input',check);n.addEventListener('input',check);}
function resetDialog(){ttConfirm({variant:'primary',title:'Reset password',text:'Send a secure link to your account email. You can choose a new password without entering your current one.',cta:'Send reset link',
  onConfirm:function(){var email=curEmail();if(!email)return fail('Please reload the page and try again.');
    return app().then(function(a){if(!a)throw new Error('Password reset is unavailable.');return fetch('/api/apps/'+encodeURIComponent(a)+'/auth/reset-password-request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email})});})
      .then(function(r){if(!r.ok)throw new Error('The reset link could not be requested. Please try again.');ttConfirm({variant:'primary',title:'Check your email',text:'If a reset link is available for this account, it will arrive at '+email+'.',cta:'Done',cancel:'Close'});});}});}
function revokeDialog(id,device){ttConfirm({title:id==='others'?'Revoke other UseWok sessions?':'Revoke this UseWok session?',text:id==='others'?'Every other device will be signed out of this UseWok app.':'This will sign '+(device||'this device')+' out of this UseWok app.',note:'They will need to sign in again.',cta:id==='others'?'Revoke others':'Revoke',
  onConfirm:function(){return api({revoke:id}).then(function(j){revision++;render(j);},function(){throw new Error('The session could not be revoked. Please try again.');});}});}
window.addEventListener('click',function(e){if(!window.ttConfirm)return;var b=e.target.closest&&e.target.closest('button');if(!b||b.disabled)return;var run=null;
  if(b.hasAttribute('data-revoke'))run=function(){revokeDialog(b.getAttribute('data-revoke'),b.getAttribute('data-device'));};
  else if(b.closest('#settings-security-sessions-revoke-others'))run=function(){revokeDialog('others');};
  else if(b.closest('#settings-security-email'))run=emailDialog;
  else if(b.closest('#settings-security-password'))run=setPasswordDialog;
  if(!run)return;e.preventDefault();e.stopImmediatePropagation();run();},true);
function start(){var portal=d.getElementById('tt-portal-settings-security');if(!portal)return;
  var visible=false;function refresh(){var open=portal.style.display!=='none';if(open&&!visible)load();visible=open;}
  new MutationObserver(refresh).observe(portal,{attributes:true,attributeFilter:['style']});refresh();
  // live in the cloud: the list follows revocations made on other devices, and a device whose own
  // session was revoked elsewhere is signed out (api() handles the "revoked" answer)
  function poll(){if(d.visibilityState!=='visible'||!tok())return;var version=revision;
    if(visible)api().then(function(j){if(visible&&version===revision&&!inflight)render(j);},function(){});}
  setInterval(poll,15000);d.addEventListener('visibilitychange',poll);addEventListener('focus',poll);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();