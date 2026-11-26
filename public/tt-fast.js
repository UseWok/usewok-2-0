(function(){
// Faster page changes: the other pages are fetched quietly in the background once this one is ready,
// and a page is fetched right away when the pointer rests on its link, so the click opens it from cache.
var d=document,done={},here=location.pathname;done[here]=1;
function pre(href){var u;try{u=new URL(href,location.href);}catch(e){return;}
  if(u.origin!==location.origin||!(/\.html$/.test(u.pathname)||u.pathname==='/workspace')||done[u.pathname])return;done[u.pathname]=1;
  var l=d.createElement('link');l.rel='prefetch';l.as='document';l.href=u.pathname;d.head.appendChild(l);}
function hover(e){var a=e.target.closest&&e.target.closest('a[href]');if(a)pre(a.getAttribute('href'));}
d.addEventListener('pointerover',hover,{passive:true});
d.addEventListener('touchstart',hover,{passive:true});
function idle(){var main=['/landing.html','/pricing.html','/blog.html','/workspace','/blog-post.html','/signup.html'],i=0;
  (function next(){if(i>=main.length)return;var p=main[i++];if(d.querySelector('a[href^="'+p+'"]')||p==='/workspace')pre(p);setTimeout(next,600);})();}
function later(){(window.requestIdleCallback||function(f){setTimeout(f,1500);})(idle,{timeout:4000});}
if(d.readyState==='complete')setTimeout(later,800);else addEventListener('load',function(){setTimeout(later,800);});
})();
;(function(){function on(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)&&(localStorage.getItem(k)||'').indexOf('access_token')>-1)return true}}catch(e){}return false}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[data-ph-action="start"][href="/signup"]');if(a&&on()){e.preventDefault();location.href='/workspace'}},true)})();
