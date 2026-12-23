(function(){
// A live session opens the workspace directly: "Login" and "Start now" never ask a signed-in visitor to sign in again.
// Plan buttons on the pricing cards keep their own checkout behaviour (tt-plans.js).
function live(){try{var t=localStorage.getItem('base44_access_token');if(!t)return false;var p=t.split('.')[1];if(!p)return true;
  var j=JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/')));return !j.exp||j.exp*1000>Date.now();}catch(_){return false;}}
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.closest('[data-pricing=card]'))return;
  var u;try{u=new URL(a.getAttribute('href'),location.href);}catch(_){return;}
  if(u.origin!==location.origin||(u.pathname!=='/login'&&u.pathname!=='/signup'))return;
  // "Start now" always opens in a new tab: the workspace when signed in, the sign-up form otherwise.
  // The tab is opened inside the click itself so no popup blocker stops it.
  if(a.getAttribute('data-ph-action')==='start'){e.preventDefault();e.stopImmediatePropagation();
    if(live()){window.open('/workspace','_blank','noopener');return;}
    var tab=window.open('','_blank');if(!tab){location.assign(u.href);return;}tab.opener=null;
    if(!window.ttAuthReady){tab.location.replace(u.href);return;}
    window.ttAuthReady.then(function(s){tab.location.replace(s?(s.redirect||'/workspace'):u.href);},function(){tab.location.replace(u.href);});return;}
  // a stored, unexpired session goes straight to the workspace: the sign-in page is never shown, not even for a moment
  if(live()){e.preventDefault();e.stopImmediatePropagation();location.assign('/workspace');return;}
  if(!window.ttAuthReady)return;
  e.preventDefault();e.stopImmediatePropagation();
  window.ttAuthReady.then(function(s){location.assign(s?(s.redirect||'/workspace'):u.href);},function(){location.assign(u.href);});
},true);
// "Start now" opens the sign-up page on its account form section.
if(/^\/signup\/?$/.test(location.pathname)&&location.hash==='#access-signup-form'){
  var focus=function(){var f=document.getElementById('access-signup-form');if(!f)return;
    f.scrollIntoView({block:'center',behavior:'auto'});var i=f.querySelector('#email');
    if(i&&matchMedia('(pointer:fine)').matches)i.focus({preventScroll:true});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',focus,{once:true});else focus();
}
})();
