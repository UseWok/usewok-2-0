if(window.self!==window.top){var uwPm=document.createElement('script');uwPm.src='/uw-preview-mount.js?v=1';document.head.appendChild(uwPm);}
(function(){
// Faster page changes: the other pages are fetched quietly in the background once this one is ready,
// and a page is fetched right away when the pointer rests on its link, so the click opens it from cache.
var d=document,done={},here=location.pathname;done[here]=1;
function pre(href){var u;try{u=new URL(href,location.href);}catch(e){return;}
  if(u.origin!==location.origin||!/^\/(workspace|pricing|blog|signup|contact|mission|affiliate)?$|^\/blog\//.test(u.pathname)||done[u.pathname])return;done[u.pathname]=1;
  var l=d.createElement('link');l.rel='prefetch';l.as='document';l.href=u.pathname;d.head.appendChild(l);}
function hover(e){var a=e.target.closest&&e.target.closest('a[href]');if(a)pre(a.getAttribute('href'));}
d.addEventListener('pointerover',hover,{passive:true});
d.addEventListener('touchstart',hover,{passive:true});
function idle(){if(d.querySelector('.app-main-content'))return;var main=['/','/pricing','/blog','/workspace','/signup'],i=0;
  (function next(){if(i>=main.length)return;var p=main[i++];if(d.querySelector('a[href^="'+p+'"]')||p==='/workspace')pre(p);setTimeout(next,600);})();}
function later(){(window.requestIdleCallback||function(f){setTimeout(f,1500);})(idle,{timeout:4000});}
if(d.readyState==='complete')setTimeout(later,800);else addEventListener('load',function(){setTimeout(later,800);});
})();
;(function(){function tok(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var v=localStorage.getItem(k)||'';if(v.indexOf('base64-')===0)v=atob(v.slice(7));var o=JSON.parse(v);if(o&&o.access_token&&(!o.expires_at||o.expires_at*1000>Date.now()))return o.access_token}}}catch(e){}return null}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[data-ph-action="start"][href="/signup"]');var t=a&&tok();if(!t)return;e.preventDefault();fetch('/api/account',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){location.href=r.ok?'/workspace':'/signup'},function(){location.href='/signup'})},true)})();
