(function(){
// Explorer charts: the browser's white "title" bubble is replaced by the app's dark rounded value card
// (same look as the chart cards in tt-chart.js). The text stays readable by screen readers through aria-label.
var d=document,SCOPE='#tt-view-explorer,.tt-pd,#tt-view-strategist,[class*="tt-sd"],[class*="tt-st2"],[class*="tt-sx"],.tt-pfm,.tt-dftv,.tt-dfm';
var st=d.createElement('style');
st.textContent='.tt-dk-tip{position:fixed;z-index:2147483200;pointer-events:none;max-width:min(300px,calc(100vw - 16px));padding:6px 9px;border-radius:6px;background:#1f1f22;color:#fafafa;'+
  'box-shadow:inset 0 0 0 1px #ffffff1f;font:500 12px/1.35 Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:pre-line;'+
  'opacity:0;transform:translate(-50%,calc(-100% - 8px));transition:opacity .1s linear}.tt-dk-tip[data-below]{transform:translate(-50%,8px)}.tt-dk-tip[data-on]{opacity:1}'+
  '@media (prefers-reduced-motion:reduce){.tt-dk-tip{transition:none}}';
d.head.appendChild(st);
var tip=null,cur=null;
function hide(){if(tip)tip.removeAttribute('data-on');cur=null;}
function own(t){var el=t&&t.closest&&t.closest('[title],[data-tt-title]');return el&&el.closest(SCOPE)?el:null;}
d.addEventListener('pointerover',function(e){var el=own(e.target);if(!el){if(cur)hide();return;}
  if(el.hasAttribute('title')){var v=el.getAttribute('title');el.removeAttribute('title');el.setAttribute('data-tt-title',v);if(!el.hasAttribute('aria-label')&&!el.textContent.trim())el.setAttribute('aria-label',v);}
  var txt=el.getAttribute('data-tt-title');if(!txt){hide();return;}
  if(!tip){tip=d.createElement('div');tip.className='tt-dk-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  cur=el;tip.textContent=txt;var r=el.getBoundingClientRect(),w=tip.offsetWidth,vw=d.documentElement.clientWidth;
  tip.style.left=Math.min(Math.max(r.left+r.width/2,8+w/2),vw-8-w/2)+'px';
  // flips under the element when there is no room above
  var below=r.top-tip.offsetHeight-12<0;tip.toggleAttribute('data-below',below);tip.style.top=(below?r.bottom:r.top)+'px';
  tip.setAttribute('data-on','');},true);
d.addEventListener('pointerout',function(e){if(cur&&!cur.contains(e.relatedTarget))hide();},true);
addEventListener('scroll',hide,true);addEventListener('pointerdown',hide,true);
})();
