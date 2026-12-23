(function(){
// Session for the saved UseWok pages, on Base44 accounts (the previous client is kept in usewok-session.supabase.js).
// Same browser API as before: ttSession(), ttToken(), ttAuthReady, ttAccess, ttSignOut, ttAccountDeleted.
if(window.ttAuthReady&&window.ttSession)return;
var d=document,TOKEN='base44_access_token',MIRROR='sb-b44-auth-token';
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function set(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}
// a Google sign-in comes back with ?access_token=… : keep it, then take it out of the address bar
try{var u=new URL(location.href),qt=u.searchParams.get('access_token');
  if(qt){set(TOKEN,qt);set('token',qt);u.searchParams.delete('access_token');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}}catch(e){}
var tok=get(TOKEN),mir=null;try{mir=JSON.parse(get(MIRROR)||'null');}catch(e){}
if(!tok)set(MIRROR,null);
// The older scripts read the signed-in user from a "sb-…-auth-token" entry; the mirror keeps them working.
var M=tok?{access_token:tok,user:(mir&&mir.access_token===tok&&mir.user)||{id:'',email:'',user_metadata:{},app_metadata:{providers:['base44']}}}:null;
window.ttSession=function(){return M;};
window.ttToken=function(){return M?M.access_token:'';};
var KEEP={'tt-lang':1,'tt-appearance':1,'tt-visitor':1},SIDK='uw-sid';
// one random id per browser sign-in: it lists this device in Settings → Security and lets another device revoke it
function sid(){var s=get(SIDK);if(!s){s=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));set(SIDK,s);}return s;}
window.ttSid=sid;
// one random id per browser, kept across sign-outs: it only lets the server refuse self-referrals from the same browser
function dev(){var s=get('uw-device');if(!s||!/^[\w-]{16,80}$/.test(s)){s=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));set('uw-device',s);}return s;}
window.ttDevice=dev;
function hdr(t){var h={'content-type':'application/json','x-uw-sid':sid(),'x-uw-device':dev()};if(t)h.authorization='Bearer '+t;return h;}
function clean(){try{Object.keys(localStorage).forEach(function(k){
    if((/^tt[-_]/.test(k)&&!KEEP[k])||k===SIDK||/^sb-.+-auth-token/.test(k)||/^usewok\./.test(k)||k==='uw.after-auth'||k===TOKEN||k==='token')localStorage.removeItem(k);});
  sessionStorage.clear();}catch(e){}
  window.dispatchEvent(new Event('uw:signed-out'));}
function dropCaches(){if(!('caches' in window))return Promise.resolve();
  return caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('uw-sw-')===0;}).map(function(k){return caches.delete(k);}));}).catch(function(){});}
var out=null,events=null;
function clearSession(t){if(events)events.terminate();M=null;
  if(get(TOKEN)&&get(TOKEN)!==t){location.reload();return Promise.resolve();}
  clean();document.documentElement.setAttribute('data-tt-unverified','');
  return dropCaches().then(function(){location.replace('/login');});}
function signOut(){if(out)return out;var t=M&&M.access_token;
  out=fetch('/api/account',{method:'DELETE',headers:hdr(t),cache:'no-store',keepalive:true,signal:AbortSignal.timeout(5000)}).catch(function(){}).then(function(){return clearSession(t);});
  return out;}
window.ttSignOut=window.ttSignOutClean=signOut;
window.ttAccountDeleted=function(){return clearSession(M&&M.access_token);};
d.addEventListener('click',function(e){var b=e.target instanceof Element?e.target.closest('[data-testid="logout-button"],[data-tt-ms-logout]'):null;
  if(!b)return;e.preventDefault();e.stopImmediatePropagation();signOut();},true);
addEventListener('storage',function(e){if(e.key!==TOKEN||!M||e.newValue===M.access_token)return;if(events)events.terminate();M=null;if(window.ttAccess||window.ttBootstrapTarget)location.reload();});
window.ttAuthReady=(function(){
  if(!M){if(window.ttBootstrapTarget)location.replace('/login');return Promise.resolve(null);}
  return fetch('/api/access',{method:'POST',headers:hdr(M.access_token),body:JSON.stringify({path:location.pathname}),cache:'no-store'})
    .then(function(r){
      if(r.status===401){M=null;clean();if(window.ttBootstrapTarget)location.replace('/login');return null;}
      if(!r.ok)throw new Error('Account access is temporarily unavailable');
      return r.json().then(function(s){
        // data left in this browser by another account is wiped before anything of it can show
        var owner=get('tt-owner');
        if(owner&&s.user&&owner!==s.user.id){try{Object.keys(localStorage).forEach(function(k){if(/^tt[-_]/.test(k)&&!KEEP[k])localStorage.removeItem(k);});sessionStorage.clear();}catch(e){}
          set('tt-owner',s.user.id);location.reload();return new Promise(function(){});}
        if(s.user)set('tt-owner',s.user.id);
        M.user=s.user;set(MIRROR,JSON.stringify({access_token:M.access_token,user:s.user}));
        window.ttAccess=s;if(s.language)set('tt-lang',s.language);
        if(s.session&&s.session.worker&&s.session.appId&&s.session.rowId){try{
          var credential=M.access_token;events=new Worker(s.session.worker,{type:'module'});
          events.onmessage=function(e){if(e.data==='revoked'&&M&&M.access_token===credential)clearSession(credential);};
          events.postMessage({token:credential,appId:s.session.appId,rowId:s.session.rowId});
        }catch(e){}}
        // back from Stripe: the server reads the payment from Stripe and settles the referral discount once
        try{var cu=new URL(location.href),cs=cu.searchParams.get('session_id');
          if(cu.searchParams.get('checkout')==='success'&&/^cs_\w+$/.test(cs)){fetch('/api/checkout?session_id='+encodeURIComponent(cs),{headers:hdr(M.access_token),cache:'no-store'}).catch(function(){});
            cu.searchParams.delete('session_id');history.replaceState(history.state,'',cu.pathname+cu.search+cu.hash);}}catch(e){}
        if(window.ttBootstrapTarget){var n=window.ttBootstrapTarget,i=n.indexOf('/onboarding')===0&&s.completed?'/workspace':n;location.replace(s.redirect||i);}
        return s;});});
})();
// a session revoked from another device is signed out as soon as this tab is used again
var lastCheck=0;
function recheck(){if(d.visibilityState!=='visible'||!M||Date.now()-lastCheck<2000)return;lastCheck=Date.now();
  var t=M.access_token;fetch('/api/account/sessions?check=1',{headers:hdr(t),cache:'no-store'}).then(function(r){
    if(r.status===401&&M&&M.access_token===t)clearSession(t);}).catch(function(){});}
d.addEventListener('visibilitychange',recheck);addEventListener('focus',recheck);addEventListener('online',recheck);
// the interface language follows the account on every device
d.addEventListener('click',function(e){var el=e.target instanceof Element?e.target.closest('[data-tt-lang]'):null,t=el&&el.getAttribute('data-tt-lang');if(!t||!M)return;
  fetch('/api/account',{method:'POST',headers:{authorization:'Bearer '+M.access_token,'content-type':'application/json'},body:JSON.stringify({language:t})}).catch(function(){});},true);
})();
