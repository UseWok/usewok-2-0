(function(){
// Real account in the saved workspace: the snapshot's demo identity (name, email, photo, workspace, referral code)
// is replaced by the signed-in account's own data before the page scripts read it. The cloud profile is the
// source of truth; the browser only caches it. Runs synchronously in <head>.
var d=document,DEMO_NAME='Antoine Valton',DEMO_FIRST='Antoine',DEMO_MAIL='antoinevalton954@gmail.com',DEMO_WS='antoine-valton';
var KEEP={'tt-lang':1,'tt-appearance':1,'tt-visitor':1,'tt-invite':1,'tt-acct':1,'tt-onb':1,'tt-period':1,'tt-owner':1};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
function session(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var v=localStorage.getItem(k)||'';
  if(v.indexOf('base64-')===0)v=atob(v.slice(7));var s=JSON.parse(v);if(s&&s.user&&s.user.id)return s;}}}catch(e){}return null;}
function init(){
var S=window.ttSession?window.ttSession():session();
if(!S)return;
var U=S.user,M=U.user_metadata||{},uid=U.id,email=U.email||'';
// another account (or the old demo, which had no owner) used this browser: its workspace data and photo never leak into this one
var owner=ls('tt-owner');if(owner!==uid){try{var rm=[];for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^tt[-_]/.test(k)&&!KEEP[k])rm.push(k);}rm.forEach(function(k){localStorage.removeItem(k);});}catch(e){}ls('tt-avatar',null);}
ls('tt-owner',uid);
var cache={};try{cache=JSON.parse(ls('tt-profile-cache')||'{}')||{};}catch(e){}if(cache.id!==uid)cache={};
function clean(n){return String(n||'').replace(/\s+/g,' ').trim().slice(0,64);}
// the name typed in the questionnaire wins the first time; afterwards the cloud profile does
var onb='';try{onb=clean((JSON.parse(ls('tt-onb')||'{}')||{}).name);}catch(e){}var firstLoad=!cache.id&&!!onb;
var name=clean(cache.name)||onb||clean(window.ttAccess&&ttAccess.name)||pretty(email)||'UseWok user';
if(cache.username&&!ls('tt-username'))ls('tt-username',cache.username);
function pretty(e){var w=String(e||'').split('@')[0].replace(/\+.*$/,'').split(/[._\-\s]+/).filter(Boolean);return w.map(function(x){return x.charAt(0).toUpperCase()+x.slice(1).toLowerCase();}).join(' ').slice(0,32);}
function first(n){return n.split(' ')[0]||n;}
ls('tt-display-name',name);
if(ls('tt-avatar')===null)ls('tt-avatar',M.avatar_url||cache.avatar||'');
// the workspace (and so the referral code) is this account's own
// the default workspace's slug and address use its cloud identifier (a UUID, unique per account)
var UU=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var cloudId=window.ttInitialAccess&&window.ttInitialAccess.workspaceId||ls('tt-wsid')||'';
var wsId=UU.test(cloudId)?cloudId:'u-'+uid.replace(/-/g,'').slice(0,20),WS=null;try{WS=JSON.parse(ls('tt-ws')||'null');}catch(e){}
if(!WS||!WS.list||!WS.list.length||WS.list.some(function(w){return w.id===DEMO_WS;})){
  var wn=(pretty(email)||name)+' workspace',own=ls('tt-wsid')||'';WS={list:[{id:wsId,name:wn,slug:UU.test(own)?own:wn.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48)}],cur:wsId,def:null};
  ls('tt-ws',JSON.stringify(WS));}
function initials(n){var w=String(n||'').trim().split(/\s+/),t=((w[0]||'').charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase()||'U';
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#31294c"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="Inter,system-ui,-apple-system,sans-serif" font-size="'+(t.length>1?23:26)+'" font-weight="700" fill="#cbbdff">'+t.replace(/[<&]/g,'')+'</text></svg>');}
function ini2(n){var w=n.split(' ');return ((w[0]||'').charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase()||'U';}
// swap every demo string in text, form values and labels (templates included, they are cloned later)
var cur={name:DEMO_NAME,first:DEMO_FIRST,mail:DEMO_MAIL,ini:'AV'};
// An empty name or address is never swapped: splitting a text on '' would insert the new value between every letter.
function swap(to){var from=cur;
  to={name:to.name||from.name,first:to.first||from.first,mail:to.mail||from.mail,ini:to.ini||from.ini};cur=to;
  if(from.name===to.name&&from.mail===to.mail)return;
  function txt(s){if(from.mail&&s.indexOf(from.mail)>=0)s=s.split(from.mail).join(to.mail);if(from.name&&s.indexOf(from.name)>=0)s=s.split(from.name).join(to.name);
    if(from.first&&s.indexOf(', '+from.first+'.')>=0)s=s.split(', '+from.first+'.').join(', '+to.first+'.');return s;}
  function walk(root){var tw=d.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())){var v=n.nodeValue,t=v.trim();if(!t)continue;
      if(t===from.first+'.')n.nodeValue=v.replace(from.first+'.',to.first+'.');else if(t===from.ini&&n.parentNode&&/brand-tint|avatar/.test(n.parentNode.className||''))n.nodeValue=to.ini;else{var r=txt(v);if(r!==v)n.nodeValue=r;}}
    var els=root.querySelectorAll?root.querySelectorAll('[value],[aria-label],[title],[placeholder]'):[];for(var i=0;i<els.length;i++){var e=els[i];
      ['value','aria-label','title','placeholder'].forEach(function(a){var v=e.getAttribute(a);if(v&&txt(v)!==v){var r=txt(v);e.setAttribute(a,r);if(a==='value'&&'value'in e)e.value=r;}});}
    var tp=root.querySelectorAll?root.querySelectorAll('template'):[];for(var j=0;j<tp.length;j++)walk(tp[j].content);}
  walk(d.documentElement);}
function photo(src){if(!src)return;d.documentElement.style.setProperty('--tti1','url("'+src.replace(/"/g,'%22')+'")');
  [].forEach.call(d.querySelectorAll('img[data-slot=avatar-image],img[style*="--tti1"],[data-testid="sidebar account trigger"] img,[data-testid="mobile account trigger"] img'),function(i){var fallback=initials(cur.name===DEMO_NAME?name:cur.name);i.onerror=function(){i.onerror=null;i.src=fallback;};i.src=src;i.style.setProperty('background-image','none','important');});}
function paintPhoto(){var a=ls('tt-avatar');photo(a===null||a===''?initials(cur.name):a);}
function apply(){swap({name:name,first:first(name),mail:email,ini:ini2(name)});paintPhoto();}
// the demo photo must never paint, not even for a frame: the account's own photo (or its initials) is set before the body is parsed
(function(){var a=ls('tt-avatar');photo(a===null||a===''?initials(name):a);})();
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',apply);else apply();
// refresh from the cloud profile (name and photo), then keep it in sync when the name is edited in Settings
var profileReady=fetch('/api/account',{headers:{authorization:'Bearer '+S.access_token},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(p){if(!p)return;
  var n=firstLoad?name:(clean(p.name)||name);var old=ls('tt-avatar');
  if(firstLoad&&n!==clean(p.name))fetch('/api/account',{method:'POST',headers:{authorization:'Bearer '+S.access_token,'content-type':'application/json'},body:JSON.stringify({name:n})}).catch(function(){});
  ls('tt-profile-cache',JSON.stringify({id:uid,name:n,avatar:p.avatar||'',username:p.username||''}));
  if(p.username&&!ls('tt-username')){ls('tt-username',p.username);var ui=d.querySelector('#settings-profile-username input');if(ui&&!ui.value){ui.value=p.username;ui.dispatchEvent(new Event('input',{bubbles:true}));}}
  if(old===null||old===(cache.avatar||''))ls('tt-avatar',p.avatar||'');
  if(UU.test(p.workspaceId||'')){ls('tt-wsid',p.workspaceId);var nextSlug=p.workspaceSlug||p.workspaceId,nextName=String(p.workspace||'').trim();var fix=function(L){var c=false;(L||[]).forEach(function(w){if(w.id===wsId){if(w.slug!==nextSlug){w.slug=nextSlug;c=true;}if(nextName&&w.name!==nextName){w.name=nextName;c=true;}}});return c;};
    if(window.ttWS&&ttWS.list){if(fix(ttWS.list()))try{ttWS.save();}catch(e){}}else{var W=null;try{W=JSON.parse(ls('tt-ws')||'null');}catch(e){}if(W&&fix(W.list))ls('tt-ws',JSON.stringify(W));}
    if(window.ttLangUrl)ttLangUrl();}
  if(n!==name){name=n;ls('tt-display-name',n);}
  var go=function(){apply();};if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();}).catch(function(){});
var sentUser=null;function syncUser(){var u=(ls('tt-username')||'').trim();var c={};try{c=JSON.parse(ls('tt-profile-cache')||'{}');}catch(e){}
  if(!/^[a-zA-Z0-9_.-]{3,32}$/.test(u)||u===c.username||u===sentUser)return;sentUser=u;
  fetch('/api/account',{method:'POST',headers:{authorization:'Bearer '+S.access_token,'content-type':'application/json'},body:JSON.stringify({username:u}),keepalive:true}).then(function(r){
    if(r.ok){c.username=u;ls('tt-profile-cache',JSON.stringify(c));}else if(r.status===409){ls('tt-username',c.username||'');}}).catch(function(){});}
function sync(){syncUser();var n=clean(ls('tt-display-name'));if(!n||n===name)return;name=n;
  try{var c=JSON.parse(ls('tt-profile-cache')||'{}');c.name=n;ls('tt-profile-cache',JSON.stringify(c));}catch(e){}
  fetch('/api/account',{method:'POST',headers:{authorization:'Bearer '+S.access_token,'content-type':'application/json'},body:JSON.stringify({name:n}),keepalive:true}).catch(function(){});}
addEventListener('pagehide',sync);d.addEventListener('visibilitychange',function(){if(d.visibilityState==='hidden')sync();});
return profileReady;
}
if(window.ttAuthReady)window.ttProfileReady=window.ttAuthReady.then(function(access){if(access&&!access.redirect)return init();},function(){});
})();
