(function(){
// Settings > Profile: the avatar can be changed and removed, and the username is created from the display name.
// it starts once the page is parsed, after the profile fields have read their saved values
var d=document;if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
function init(){var P=d.getElementById('tt-portal-settings-profile');if(!P)return;
var file=P.querySelector('input[type=file][aria-label="Avatar image"]'),change=P.querySelector('button[aria-label="Change photo"]'),rm=P.querySelector('button[aria-label=Remove]');
var dn=P.querySelector('#settings-profile-display-name input'),un=P.querySelector('#settings-profile-username input'),AK='tt-avatar';
function name(){var s='';try{s=localStorage.getItem('tt-display-name')||'';}catch(e){}return (dn&&dn.value.trim())||s.trim()||'U';}
// no picture: the same violet letter tile as the questionnaire
function initials(n){var w=String(n||'').trim().split(/\s+/),t=((w[0]||'').charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase()||'U';
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#31294c"/><text x="32" y="'+(t.length>1?40:41)+'" text-anchor="middle" font-family="Inter,system-ui,-apple-system,sans-serif" font-size="'+(t.length>1?23:26)+'" font-weight="700" fill="#cbbdff">'+t.replace(/[<&]/g,'')+'</text></svg>');}
function stored(){try{var a=localStorage.getItem(AK);if(a!==null)return a;var o=JSON.parse(localStorage.getItem('tt-onb')||'{}');return o.avatar||null;}catch(e){return null;}}
// every picture of the account (settings, sidebar, menus) shows the same photo
var imgs=[].slice.call(d.querySelectorAll('img[style*="--tti1"],img[data-slot=avatar-image]'));
function paint(anim){var a=stored(),src=a===null?null:(a||initials(name()));imgs=imgs.filter(function(i){return i.isConnected;});
  imgs.forEach(function(i){if(src===null)return;i.src=src;i.style.setProperty('background-image','none','important');
    if(anim&&i.animate&&P.contains(i))i.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});});
  var none=!a;if(rm){rm.style.display=none?'none':'';rm.style.visibility='';}
  if(add)add.style.display=none?'':'none';}
// no photo yet: the same "Add an image" button as the workspace logo
var add=null,ref=d.querySelector('[data-testid="workspace logo upload"]');
if(rm&&ref){add=ref.cloneNode(true);add.removeAttribute('data-testid');add.setAttribute('data-testid','profile avatar upload');add.type='button';add.disabled=false;
  rm.parentNode.insertBefore(add,rm);add.addEventListener('click',function(e){e.preventDefault();file&&file.click();});}
// the photo (or its removal) is saved to the account, so every device and every later visit shows the same state
function set(v){try{localStorage.setItem(AK,v);var c=JSON.parse(localStorage.getItem('tt-profile-cache')||'{}');c.avatar=v;localStorage.setItem('tt-profile-cache',JSON.stringify(c));
    var o=JSON.parse(localStorage.getItem('tt-onb')||'null');if(o&&o.avatar){o.avatar='';localStorage.setItem('tt-onb',JSON.stringify(o));}}catch(e){}
  paint(true);var t=window.ttToken&&ttToken();
  if(t)fetch('/api/account',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({avatar:v}),keepalive:v.length<60000}).catch(function(){});}
// the page allows data: images only, so the photo is cropped square and kept as a data URL
if(file)file.addEventListener('change',function(){var f=file.files&&file.files[0];file.value='';if(!f||!/^image\//.test(f.type))return;
  var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(im.naturalWidth,im.naturalHeight),c=d.createElement('canvas');c.width=c.height=256;
    c.getContext('2d').drawImage(im,(im.naturalWidth-k)/2,(im.naturalHeight-k)/2,k,k,0,0,256,256);set(c.toDataURL('image/jpeg',.88));};im.src=String(fr.result);};fr.readAsDataURL(f);});
if(change)change.addEventListener('click',function(e){e.preventDefault();file&&file.click();});
if(rm)rm.addEventListener('click',function(e){e.preventDefault();set('');});

// username: built from the display name while you have not chosen one yourself
function slug(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,'.').replace(/[^a-z0-9_.-]/g,'').replace(/\.{2,}/g,'.').replace(/^[.-]+|[.-]+$/g,'').slice(0,32);}
var auto=false;
if(dn&&un){auto=!un.value.trim()||un.value===slug(dn.value);
  var fillUn=function(){if(!auto)return;var v=slug(dn.value);if(v.length<3)return;un.value=v;un.dispatchEvent(new Event('input'));};
  dn.addEventListener('input',function(){fillUn();if(stored()==='')paint();});
  dn.addEventListener('blur',function(){if(auto&&un.value)un.dispatchEvent(new Event('blur'));});
  un.addEventListener('keydown',function(){auto=false;});un.addEventListener('paste',function(){auto=false;});
  if(!un.value.trim()){fillUn();if(un.value)un.dispatchEvent(new Event('blur'));}}
// the display name and the username are always shown, even when the account's saved values arrive after the
// page was parsed (first visit on a device): filled again each time the Profile window opens, never while typing
function ids(){if(!dn||!un)return;var a='',b='';try{a=(localStorage.getItem('tt-display-name')||'').trim();b=(localStorage.getItem('tt-username')||'').trim();}catch(e){}
  if(a&&!dn.value.trim()&&d.activeElement!==dn){dn.value=a;dn.dispatchEvent(new Event('input'));}
  if(d.activeElement!==un&&!un.value.trim()){if(b){un.value=b;un.dispatchEvent(new Event('input'));}else if(dn.value.trim()){auto=true;fillUn();if(un.value)un.dispatchEvent(new Event('blur'));}}
  auto=!un.value.trim()||un.value===slug(dn.value);}
ids();new MutationObserver(function(){if(P.style.display!=='none')ids();}).observe(P,{attributes:true,attributeFilter:['style']});
if(window.ttProfileReady&&window.ttProfileReady.then)window.ttProfileReady.then(ids,function(){});
paint();}
})();
