(function(){
// Shared smoothed curve with the workspace's dark hover card (the same card as the Explorer and Strategist charts).
// ttSpark.html(values,{w,h,color,max,invert,labels,name,fmt}) returns the markup; one document-wide handler reads every curve on hover.
if(window.ttSpark)return;
var d=document,gid=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmtV(v,f){if(v==null||!isFinite(v))return '—';v=Math.round(v*10)/10;return f==='rank'?'#'+v:f==='pct'?v+'%':String(v);}
// y of a value, 0 = top of the box
function yOf(v,o){var pad=4,h=o.h-pad*2;if(o.invert){var lo=1,hi=Math.max(2,o.max);return pad+(Math.min(hi,Math.max(lo,v))-lo)/(hi-lo)*h;}
  var mx=Math.max(o.max||0,1);return pad+(1-Math.max(0,Math.min(1,v/mx)))*h;}
// Catmull-Rom through the points, written as cubic Béziers: smooth, and never overshooting far
function smooth(p){if(p.length===1)return 'M'+p[0][0]+' '+p[0][1];var s='M'+p[0][0].toFixed(2)+' '+p[0][1].toFixed(2);
  for(var i=0;i<p.length-1;i++){var a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
    s+=' C'+(b[0]+(c[0]-a[0])/6).toFixed(2)+' '+(b[1]+(c[1]-a[1])/6).toFixed(2)+' '+(c[0]-(e[0]-b[0])/6).toFixed(2)+' '+(c[1]-(e[1]-b[1])/6).toFixed(2)+' '+c[0].toFixed(2)+' '+c[1].toFixed(2);}
  return s;}
function html(vals,o){o=o||{};var w=o.w||150,h=o.h||48,color=o.color||'currentColor',labels=o.labels||[];
  var v=(vals||[]).map(Number).filter(function(x){return isFinite(x);});
  var box='<span class="tt-sp'+(o.cls?' '+o.cls:'')+'" style="width:'+w+'px;height:'+h+'px;color:'+color+'"';
  if(!v.length)return box+' data-empty><svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true"><path d="M0 '+(h/2)+' H'+w+'" stroke="var(--muted-foreground)" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="2 4" stroke-linecap="round" fill="none"/></svg></span>';
  var lab=labels.slice(0,v.length);if(v.length===1){v=[v[0],v[0]];lab=[lab[0]||'',lab[0]||''];}
  var oo={h:h,invert:!!o.invert,max:o.max!=null?o.max:o.invert?Math.max.apply(0,v):Math.max.apply(0,v)};
  var n=v.length,pts=v.map(function(x,i){return [i/(n-1)*w,yOf(x,oo)];}),line=smooth(pts),g='ttSpG'+(gid++),last=pts[n-1];
  return box+' data-v="'+v.join(',')+'" data-l="'+esc(lab.join('|'))+'" data-n="'+esc(o.name||'')+'" data-f="'+(o.fmt||'')+'" data-mx="'+oo.max+'"'+(oo.invert?' data-inv':'')+'>'+
    '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".16"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+line+' L'+w+' '+h+' L0 '+h+' Z" fill="url(#'+g+')"/><path d="'+line+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'+
    '<i class="tt-sp__end" style="left:'+last[0].toFixed(1)+'px;top:'+last[1].toFixed(1)+'px"></i><i class="tt-sp__dot"></i></span>';}

var tip=null,on=null;
function hide(){if(tip)tip.style.opacity='0';if(on){on.removeAttribute('data-on');on=null;}}
function move(e){var c=e.target&&e.target.closest&&e.target.closest('.tt-sp[data-v]');if(!c){if(on)hide();return;}
  var v=c.getAttribute('data-v').split(',').map(Number),l=c.getAttribute('data-l').split('|'),r=c.getBoundingClientRect(),n=v.length;
  var i=Math.round(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*(n-1)),o={h:r.height,invert:c.hasAttribute('data-inv'),max:+c.getAttribute('data-mx')};
  var x=n>1?i/(n-1)*r.width:0,y=yOf(v[i],o),dot=c.querySelector('.tt-sp__dot');
  if(on&&on!==c)on.removeAttribute('data-on');on=c;c.setAttribute('data-on','');dot.style.left=x+'px';dot.style.top=y+'px';
  if(!tip){tip=d.createElement('div');tip.className='tt-ex-tct tt-sp-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  var name=c.getAttribute('data-n'),day=l[i]||'';
  tip.innerHTML='<span>'+esc(name)+(name&&day?' · ':'')+esc(day)+'</span><b>'+esc(fmtV(v[i],c.getAttribute('data-f')))+'</b>';tip.style.opacity='1';
  var tw=tip.offsetWidth,px=r.left+x;tip.style.left=Math.max(8,Math.min(innerWidth-tw-8,px-tw/2))+'px';tip.style.top=Math.max(8,r.top+y-tip.offsetHeight-10)+'px';}
d.addEventListener('pointermove',move,{passive:true});d.addEventListener('pointerdown',move,{passive:true});d.addEventListener('scroll',hide,true);

var st=d.createElement('style');st.textContent=
  '.tt-sp{position:relative;display:block;flex:none;cursor:crosshair;touch-action:pan-y}.tt-sp svg{display:block;overflow:visible}'+
  '.tt-sp__end,.tt-sp__dot{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:999px;pointer-events:none}'+
  '.tt-sp__end{background:var(--card,var(--background,#fff));box-shadow:inset 0 0 0 1.75px currentColor}'+
  '.tt-sp__dot{background:currentColor;box-shadow:0 0 0 2px var(--card,var(--background,#fff));opacity:0}.tt-sp[data-on] .tt-sp__dot{opacity:1}.tt-sp[data-on] .tt-sp__end{opacity:0}'+
  // the dark value card of the workspace charts
  '.tt-sp-tip{position:fixed;z-index:2147483200;display:flex;align-items:center;gap:8px;padding:7px 11px;border-radius:5px;background:#1f1f22;color:#fafafa;border:1px solid #ffffff1f;box-shadow:none;font:500 13.5px/1.3 var(--default-font-family,Inter,system-ui,sans-serif);white-space:nowrap;pointer-events:none;opacity:0;transition:none}'+
  '.tt-sp-tip span{color:#a1a1aa}.tt-sp-tip b{font-weight:500;color:#fafafa;font-variant-numeric:tabular-nums}';
d.head.appendChild(st);
window.ttSpark={html:html,smooth:smooth};
})();
