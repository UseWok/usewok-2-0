(function(){
// Search data › By country: a real world map, each country shaded by its clicks; hovering one shows its figures in the
// app's dark card. The shapes come from Natural Earth (world-atlas 110m), keyed by ISO 3166 alpha-3 like Search Console.
if(window.ttGscMap)return;
var d=document,world=null,loading=null,tip=null;
// Unwrap each ring at the date line, then clip its translated copy at the opposite edge.
function unwrap(path){return path.split('M').slice(1).map(ring=>{
 let prev,min=Infinity,max=-Infinity;
 const pts=ring.replace(/Z$/i,'').split('L').map(pair=>{let [x,y]=pair.trim().split(/[ ,]+/).map(Number);if(x-prev>500)x-=1000;else if(prev-x>500)x+=1000;prev=x;min=Math.min(min,x);max=Math.max(max,x);return [x,y];});
 const draw=dx=>'M'+pts.map(([x,y])=>`${+(x+dx).toFixed(1)} ${y}`).join('L')+'Z';return draw(0)+(min<0?draw(1000):max>1000?draw(-1000):'');
 }).join('');}
function load(){if(world)return Promise.resolve(world);if(!loading)loading=fetch('/tt-world.json?v=1').then(r=>r.json()).then(j=>{for(const c of Object.values(j))c.d=unwrap(c.d);world=j;return j;}).catch(()=>{loading=null;return null;});return loading;}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function name(k){return world&&world[k]?world[k].n:String(k).toUpperCase();}
function render(el,rows){if(!rows||!rows.length){el.innerHTML='<p class=tt-gsc-none>No country data for this period yet.</p>';return;}
  el.innerHTML='<div class=tt-gsc-map><span class=tt-gsc-sk></span></div>';
  load().then(function(W){if(!el.isConnected)return;if(!W){el.textContent='Map unavailable.';return;}
    const codes=new Map(Object.entries(W).map(([k,v])=>[String(v.a2).toLowerCase(),k])),by=Object.create(null);let mx=0,tot=0;
    rows=rows.map(r=>{const code=String(r.k).trim().toLowerCase(),k=codes.get(code)||code;return {...r,k,clicks:Number(r.clicks)||0};});
    rows.forEach(r=>{by[r.k]=r;mx=Math.max(mx,r.clicks);tot+=r.clicks;});
    const paths=Object.keys(W).map(k=>{const r=by[k],f=mx&&r?Math.round(100*r.clicks/mx):0;
      return '<path fill-rule="evenodd" d="'+W[k].d+'" data-c="'+k+'"'+(r?' data-on style="fill:color-mix(in oklab,var(--gsc-i) '+f+'%,var(--map-zero))"':'')+' />';}).join('');
    var top=rows.slice().sort(function(a,b){return b.clicks-a.clicks;}).slice(0,5);
    el.innerHTML='<div class=tt-gsc-map><svg viewBox="0 0 1000 500" role=img aria-label="Clicks by country">'+paths+'</svg>'+
      '<div class=tt-gsc-scale><span>No data</span><span>0</span>'+(mx?'<i></i><span>'+mx.toLocaleString('en-US')+'</span>':'')+' clicks</div></div><div class=uw-country-head><span>Country</span><span>Clicks</span><span>Share</span></div>'+
      '<ol class=tt-gsc-rank>'+top.map(function(r){var s=tot?r.clicks/tot:0;return '<li data-c="'+esc(r.k)+'"><span class=tt-gsc-rank-n>'+esc(name(r.k))+'</span><span class=tt-gsc-bar><i style="width:'+(s*100).toFixed(1)+'%"></i></span><b>'+ttGscChart.fmt(r.clicks)+'</b><small>'+(s*100).toFixed(1)+'%</small></li>';}).join('')+'</ol>';
    el._by=by;el._tot=tot;});}
function show(el,k,x,y){var r=el._by&&el._by[k];if(!tip){tip=d.createElement('div');tip.className='tt-gsc-mtip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  tip.innerHTML='<b>'+esc(name(k))+'</b>'+(r?'<span>Clicks<em>'+r.clicks.toLocaleString('en-US')+'</em></span><span>Impressions<em>'+r.impressions.toLocaleString('en-US')+'</em></span><span>CTR<em>'+(r.ctr*100).toFixed(1)+'%</em></span><span>Share of clicks<em>'+(el._tot?(r.clicks/el._tot*100).toFixed(1):'0')+'%</em></span>':'<span>No reported data</span>');
  tip.setAttribute('data-on','');var w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x+14))+'px';tip.style.top=Math.max(8,y-h-12)+'px';}
function hide(){if(tip)tip.removeAttribute('data-on');[].forEach.call(d.querySelectorAll('.tt-gsc-map path[data-hov],.tt-gsc-rank li[data-hov]'),function(p){p.removeAttribute('data-hov');});}
['pointermove','pointerdown'].forEach(event=>d.addEventListener(event,function(e){var t=e.target.closest&&e.target.closest('.tt-gsc-map path[data-c],.tt-gsc-rank li[data-c]');if(!t){if(tip&&tip.hasAttribute('data-on'))hide();return;}
  var host=t.closest('[data-gsc-map]'),k=t.getAttribute('data-c');if(!host||!/^([a-z]{2,3}|[0-9]{3})$/.test(k)){hide();return;}hide();
  [].forEach.call(host.querySelectorAll('[data-c="'+k+'"]'),function(p){p.setAttribute('data-hov','');});var pth=host.querySelector('path[data-c="'+k+'"]');if(pth&&pth.parentNode)pth.parentNode.appendChild(pth);
  show(host,k,e.clientX,e.clientY);}));
addEventListener('scroll',hide,true);
window.ttGscMap={render:render,preload:load};
})();
