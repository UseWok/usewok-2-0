(function(){
// A live session opens the workspace directly: the login screen is never requested first.
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var u;try{u=new URL(a.getAttribute('href'),location.href);}catch(_){return;}
  var pend=false;try{pend=!!localStorage.getItem('tt-onb-pending');}catch(_){}
  if(u.origin!==location.origin||!(u.pathname==='/login'||(pend&&u.pathname==='/signup')))return;
  if(!window.ttAuthReady)return;
  e.preventDefault();e.stopImmediatePropagation();
  window.ttAuthReady.then(function(a){location.replace(a?(a.redirect||'/workspace'):u.pathname);});
},true);
})();
