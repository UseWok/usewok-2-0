(function(){
// BrandTracker feature blocks: they take turns on their own, left > centre > right > left, 5600ms each, and the
// visual above follows. Each block has its own vertical indicator: it starts 550ms after its block becomes active and
// fills linearly from the top (top end fixed) to almost full just before the next switch; on leaving it retracts
// upwards in ~350ms (fast, then slowing). Icon colour fades in ~180ms, title and text in ~330ms, nothing moves.
// The first block opens already 750ms into its turn, so the first switch starts at 4.85s (indicator at ~4px), as in the reference capture.
// A click selects a block and restarts its turn. The clock only runs while the section is on screen.
var d=document,g=d.querySelector('[data-tabs-id=brandtracker]');if(!g)return;
var sec=g.closest('section')||d,btns=[].slice.call(sec.querySelectorAll('[data-tabs=button]')),panes=[].slice.call(g.querySelectorAll('[data-tabs=pane]'));
var bars=btns.map(function(b){return b.querySelector('[data-tabs=progress]');});
var HOLD=5600,DELAY=550,FILL=HOLD-DELAY,OUT=350;

var st=d.createElement('style');st.textContent=
  '[data-tabs-id=brandtracker] [data-tabs=button],section [data-tabs=button].brand_btn{transition:opacity .22s cubic-bezier(.2,0,0,1),transform .2s ease}'+
  'section [data-tabs=button].brand_btn[data-tabs-status=active]{transition:opacity .33s cubic-bezier(.4,0,.2,1),transform .2s ease}'+
  'section [data-tabs=button].brand_btn .icon{transition:color .18s ease}'+
  'section [data-tabs=button].brand_btn .brand_btn__bar{background-color:color-mix(in srgb,currentColor 8%,transparent)}'+
  'section [data-tabs=button].brand_btn [data-tabs=progress]{transform-origin:50% 0;will-change:transform;transition:none}'+
  // the visuals: the old one fades out in place, the new one fades in while rising a little; both overlap briefly
  '[data-tabs-id=brandtracker] .brand_pane__list{overflow:hidden}'+
  '[data-tabs-id=brandtracker] [data-tabs=pane]{visibility:visible!important;overflow:hidden;opacity:0;transform:translate3d(0,0,0);pointer-events:none;z-index:0;transition:opacity .35s cubic-bezier(.4,0,.2,1),transform 0s linear .35s}'+
  '[data-tabs-id=brandtracker] [data-tabs=pane][data-tabs-status=active]{opacity:1;transform:translate3d(0,0,0);pointer-events:auto;z-index:1;transition:opacity .42s cubic-bezier(.4,0,.2,1),transform .45s cubic-bezier(.4,0,.2,1)}'+
  '[data-tabs-id=brandtracker] [data-tabs=pane][data-tabs-status=active].is-enter{opacity:0;transform:translate3d(0,1em,0);transition:none}'+
  '@media (prefers-reduced-motion:reduce){[data-tabs-id=brandtracker] [data-tabs=pane]{transition:opacity .2s linear!important;transform:none!important}}';
d.head.appendChild(st);

var cur=-1,el=0,val=bars.map(function(){return 0;}),out=bars.map(function(){return null;});
function set(i,v){val[i]=v;if(bars[i])bars[i].style.transform='scale(1,'+v.toFixed(4)+')';}
function show(i,start){
  if(cur>=0&&cur!==i)out[cur]={from:val[cur],t:0};
  cur=i;el=start||0;out[i]=null;
  btns.forEach(function(b,k){b.setAttribute('data-tabs-status',k===i?'active':'inactive');});
  panes.forEach(function(p,k){var on=k===i,was=p.getAttribute('data-tabs-status')==='active';
    if(on&&!was&&boot){p.classList.add('is-enter');p.setAttribute('data-tabs-status','active');void p.offsetWidth;p.classList.remove('is-enter');}
    else p.setAttribute('data-tabs-status',on?'active':'inactive');});
  set(i,Math.max(0,Math.min(1,(el-DELAY)/FILL)));
  dispatchEvent(new Event('resize'));}

bars.forEach(function(b,k){set(k,0);});
btns.forEach(function(b,i){b.addEventListener('click',function(){show(i,0);});});
var hash=/^#brand-tab-[1-3]$/.test(location.hash)?+location.hash.slice(-1)-1:0;
var boot=false;show(hash,hash?0:750);boot=true;

var vis=false,last=0,raf=0;
function frame(now){raf=0;var dt=last?Math.min(100,now-last):0;last=now;
  el+=dt;if(el>=HOLD){show((cur+1)%btns.length,el-HOLD);}
  set(cur,Math.max(0,Math.min(1,(el-DELAY)/FILL)));
  out.forEach(function(o,k){if(!o)return;o.t+=dt;var p=Math.min(1,o.t/OUT),e=1-Math.pow(1-p,3);set(k,o.from*(1-e));if(p>=1)out[k]=null;});
  if(vis)raf=requestAnimationFrame(frame);}
function go(){if(vis&&!raf){last=0;raf=requestAnimationFrame(frame);}}
if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting;go();},{threshold:.15}).observe(sec);else{vis=true;go();}
})();
