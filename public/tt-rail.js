(function(){
// Home cards: the arrow scrolls the row, it hides at the right end and comes back when you leave it,
// and the row can be grabbed with the mouse and dragged left and right.
var d=document,rail=d.querySelector('#tt-view-home [data-testid="workspace home card rail"]'),nx=d.querySelector('#tt-view-home [data-testid="workspace home rail next"]');if(!rail)return;
var R='[data-testid="workspace home card rail"]',N='[data-testid="workspace home rail next"]';
var st=d.createElement('style');
st.textContent='@media (pointer:fine){'+R+'{cursor:grab}}'+R+'[data-drag]{cursor:grabbing;user-select:none;-webkit-user-select:none}'+R+'[data-drag] *{pointer-events:none}'+
N+'{transition:opacity .2s ease,scale .15s ease,background-color .15s ease}'+N+'[data-end]{opacity:0;pointer-events:none}';
d.head.appendChild(st);
function upd(){if(!nx)return;nx.toggleAttribute('data-end',rail.scrollWidth<=rail.clientWidth+4||rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4);}
rail.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
if(window.ResizeObserver)new ResizeObserver(upd).observe(rail);upd();
rail.addEventListener('keydown',function(e){if(e.target!==rail||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();rail.scrollBy({left:(e.key==='ArrowRight'?1:-1)*((rail.querySelector('[data-hc]')?.offsetWidth||240)+12),behavior:'smooth'});});
addEventListener('pointercancel',function(){down=false;rail.removeAttribute('data-drag');moved=false;});
addEventListener('click',function(e){var b=e.target.closest&&e.target.closest(N);if(!b)return;e.preventDefault();e.stopPropagation();
  rail.scrollBy({left:Math.max(240,rail.clientWidth*.8),behavior:'smooth'});},true);
var down=false,moved=false,sx=0,sl=0;
rail.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;sx=e.clientX;sl=rail.scrollLeft;});
addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;
  if(!moved&&Math.abs(dx)>5){moved=true;rail.setAttribute('data-drag','');}
  if(moved){e.preventDefault();rail.scrollLeft=sl-dx;}});
addEventListener('pointerup',function(){if(!down)return;down=false;rail.removeAttribute('data-drag');setTimeout(function(){moved=false;},0);});
rail.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();}},true);
rail.addEventListener('dragstart',function(e){e.preventDefault();});
})();
