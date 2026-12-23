(function(){
// Automatic updates: the page asks the server, at most once a minute and only when the tab is in use,
// whether its own version is still the current one (a 304 of a few bytes while nothing changed).
// When a newer version is deployed, the page reloads itself at a safe moment: when the visitor comes back
// to the tab, or after a quiet minute with no field being typed in and no window open.
var d=document,B=window.ttBuild;if(!B||!window.fetch)return;
var last=0,stale=false,quietT=0;
function busy(){var a=d.activeElement;return (a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))||d.documentElement.hasAttribute('data-modal-open')||d.documentElement.hasAttribute('data-floating-surface-open');}
function reload(){if(!stale)return;stale=false;location.reload();}
function arm(){clearTimeout(quietT);quietT=setTimeout(function(){if(d.visibilityState==='visible'&&!busy())reload();else arm();},60000);}
function check(){var now=Date.now();if(stale||now-last<60000||d.visibilityState!=='visible')return;last=now;
  var ctl=window.AbortController?new AbortController():null;
  fetch(location.pathname,{method:'GET',cache:'no-store',credentials:'same-origin',headers:{'if-none-match':B},signal:ctl&&ctl.signal}).then(function(r){
    var tag=r.headers.get('etag');if(ctl)ctl.abort();
    if(r.status===200&&tag&&tag!==B){stale=true;arm();}}).catch(function(){});}
d.addEventListener('visibilitychange',function(){if(d.visibilityState==='visible'){if(stale&&!busy())reload();else check();}});
['pointerdown','keydown'].forEach(function(ev){addEventListener(ev,function(){if(stale)arm();},{passive:true,capture:true});});
addEventListener('focus',check);setInterval(check,5*60000);setTimeout(check,30000);
})();
