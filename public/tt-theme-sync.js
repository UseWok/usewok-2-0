(function(){
// The interface theme is part of the account: chosen once, the same on every device.
// The page keeps its own local choice (tt-appearance) for an instant first paint; the account's theme then wins,
// and every change made on this device is saved to the account.
if(window.__ttThemeSync)return;window.__ttThemeSync=1;
var d=document,H=d.documentElement,KEY='tt-appearance',last=null,ready=false,tm=0;
function local(){try{return (JSON.parse(localStorage.getItem(KEY)||'null')||{}).theme||null;}catch(e){return null;}}
function setLocal(t){try{var a=JSON.parse(localStorage.getItem(KEY)||'null')||{};a.theme=t;localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}}
function resolved(t){return t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;}
function paint(t){var r=resolved(t);H.classList.toggle('dark',r==='dark');H.classList.toggle('light',r==='light');H.style.colorScheme=r;}
function token(){return Promise.resolve(window.ttAuthReady).then(function(){return typeof window.ttToken==='function'?window.ttToken():null;});}
function call(method,body){return token().then(function(t){if(!t)throw new Error('signed out');
  return fetch('/api/account',{method:method,cache:'no-store',headers:Object.assign({authorization:'Bearer '+t},body?{'content-type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});})
  .then(function(r){if(!r.ok)throw new Error('account '+r.status);return r.json();});}
// the page's own choice lives in tt-state (light/dark) and tt-appearance (system): both are kept in step
function setState(t){var r=resolved(t);try{var s=JSON.parse(localStorage.getItem('tt-state')||'null')||{};s.theme=r;localStorage.setItem('tt-state',JSON.stringify(s));}catch(e){}
  try{if(window.ttState)window.ttState.theme=r;}catch(e){}}
// what is painted wins: "system" is kept only while it still matches the painted theme
function current(){var c=H.classList.contains('dark')?'dark':'light',l=local();return l==='system'&&resolved('system')===c?'system':c;}
function save(){if(!ready)return;var t=current();setLocal(t);setState(t);if(t===last)return;last=t;call('POST',{theme:t}).catch(function(){last=null;});}
// any change of the page theme (toggle, menu, system) is saved shortly after
new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(save,400);}).observe(H,{attributes:true,attributeFilter:['class']});
call('GET').then(function(a){var t=a&&a.theme;
  if(t){last=t;if(t!==local())setLocal(t);setState(t);if(resolved(t)!==(H.classList.contains('dark')?'dark':'light'))paint(t);}
  else{last=null;}
  ready=true;if(!t)save();}).catch(function(){ready=true;});
})();
