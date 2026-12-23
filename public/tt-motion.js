(function(){
// One motion for every floating window: each opens and closes with the same reference animation, every time
// (Web Animations, so no stylesheet rule can freeze or skip it on a second opening).
// Tokens come from the page's own design system: ease-smooth, dur-fast, dur-quick, modal-scale.
var d=document;
function tok(n,f){var v=getComputedStyle(d.documentElement).getPropertyValue(n).trim();if(!v)return f;var s=parseFloat(v);return /ms$/.test(v)?s:/s$/.test(v)?s*1000:(isNaN(s)?v:s);}
function reduced(){return matchMedia('(prefers-reduced-motion:reduce)').matches;}
function q(s,r){return (r||d).querySelector(s);}

// what moves in each window: [element selector, keyframes from the closed state, duration]
function parts(id){var E=tok('--ease-smooth','cubic-bezier(.22,1,.36,1)'),F=tok('--dur-fast',200),Q=tok('--dur-quick',250),S=String(tok('--modal-scale',.96));
  var rm=reduced();
  if(id==='idea'||id==='referral')return {ease:E,list:[['.modal-motion',rm?{opacity:0}:{opacity:0,scale:S},F],['.scrim-motion',{opacity:0},F]]};
  if(id==='account')return {ease:E,list:[['[data-testid="account menu"]',{opacity:0},F],['[data-testid="account menu"]',rm?{}:{scale:'.95'},Q]]};
  if(id==='notif'&&innerWidth>=768)return {ease:E,list:[['[role=dialog]',rm?{opacity:0}:{opacity:0,scale:'.97'},F]]};
  if(id==='notifhist')return {ease:E,list:[['[role=dialog]',rm?{opacity:0}:{translate:'calc(100% + 8px) 0'},300],['[data-slot=dialog-backdrop]',{opacity:0},300]]};
  return null;}
var IDS=['idea','referral','account','notif','notifhist'];

function run(p,open){var c=parts(p.id.slice(10));(p._ttA||[]).forEach(function(a){a.cancel();});p._ttA=[];if(!c)return;
  c.list.forEach(function(x){var el=q(x[0],p);if(!el||!el.animate||!Object.keys(x[1]).length)return;
    var to={};Object.keys(x[1]).forEach(function(k){to[k]=k==='opacity'||k==='scale'?'1':'0 0';});
    p._ttA.push(el.animate(open?[x[1],to]:[to,x[1]],{duration:x[2],easing:c.ease,fill:open?'none':'forwards'}));});}

function watch(p){if(p._ttM)return;p._ttM=1;p._ttOpen=p.style.display!=='none'&&!p.hasAttribute('data-tt-out');
  new MutationObserver(function(){var shown=p.style.display!=='none',out=p.hasAttribute('data-tt-out');
    if(!shown){p._ttOpen=false;(p._ttA||[]).forEach(function(a){a.cancel();});p._ttA=[];return;}
    if(!out&&!p._ttOpen){p._ttOpen=true;run(p,true);}
    else if(out&&p._ttOpen){p._ttOpen=false;run(p,false);}}).observe(p,{attributes:true,attributeFilter:['style','data-tt-out']});}
function attach(){IDS.forEach(function(id){var p=d.getElementById('tt-portal-'+id);if(p)watch(p);});}
// portals added later (Referral, notifications) are picked up before the click that opens them is handled
attach();d.addEventListener('DOMContentLoaded',attach);d.addEventListener('tt-parts',attach);addEventListener('load',attach);
addEventListener('pointerdown',attach,true);addEventListener('keydown',attach,true);
})();
