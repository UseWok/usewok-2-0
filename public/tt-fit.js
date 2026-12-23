(function(){
// Every floating window of the workspace (menus, popovers, filters, date pickers, row menus) stays fully on screen:
// once it is placed, it is nudged back inside the visible area, and long labels are cut with an ellipsis instead of spilling out.
if(window.ttFit)return;
var d=document,M=8,SEL='.tt-st2-pop,.tt-rvm,.tt-pfm,.tt-st2-sugg,.tt-xp-pop,[role=menu],[role=listbox],[role=dialog][style*="fixed"]';
function fit(el){if(!el.isConnected||el.closest('.tt-st2-sheet'))return;var cs=getComputedStyle(el);if(cs.position!=='fixed'&&cs.position!=='absolute')return;
  // sheets glued to the bottom edge on phones are already full width
  if(cs.bottom==='0px'&&cs.left==='0px')return;
  var r=el.getBoundingClientRect(),vw=d.documentElement.clientWidth,vh=innerHeight;if(!r.width)return;
  var dx=0,dy=0;if(r.right>vw-M)dx=vw-M-r.right;if(r.left+dx<M)dx=M-r.left;if(r.bottom>vh-M)dy=vh-M-r.bottom;if(r.top+dy<M)dy=M-r.top;
  if(dx){var l=parseFloat(cs.left);if(isFinite(l)){el.style.left=(l+dx)+'px';el.style.right='auto';}}
  if(dy){var t=parseFloat(cs.top);if(isFinite(t)){el.style.top=(t+dy)+'px';el.style.bottom='auto';}}}
function later(el){requestAnimationFrame(function(){fit(el);requestAnimationFrame(function(){fit(el);});});setTimeout(function(){fit(el);},120);}
new MutationObserver(function(list){list.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;
  if(n.matches&&n.matches(SEL))later(n);else if(n.querySelector){var c=n.querySelector(SEL);if(c&&c.parentNode===n)later(c);}});});}).observe(d.body||d.documentElement,{childList:true});
addEventListener('resize',function(){[].forEach.call(d.querySelectorAll(SEL),fit);});
var st=d.createElement('style');st.textContent=
  '.tt-st2-pop,.tt-rvm,.tt-pfm,.tt-xp-pop{max-width:calc(100vw - 16px)!important;box-sizing:border-box}'+
  '.tt-rvm__i>span,.tt-st2-pop [role=menuitem]>span,.tt-st2-pop [role=menuitemradio]>span,.tt-st2-pop [role=option]>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  // two months side by side never push the date picker off a narrow screen
  '@media (max-width:640px){.tt-st2-pop [data-slot=calendar]{width:auto!important}.tt-st2-pop .flex.gap-4:has(>[data-slot=calendar]){flex-wrap:wrap}}'+
  // calendar header, chips and day titles: one line, cut cleanly
  '#tt-view-strategist header{min-width:0;flex-wrap:wrap;row-gap:8px}#tt-view-strategist header [aria-live=polite]{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'+
  '#tt-view-strategist [data-st-chip]>span:first-of-type{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
  '#tt-view-strategist .tt-st2-calctl{flex-wrap:wrap;min-width:0;row-gap:8px}#tt-view-strategist .tt-st2-calctl>*{min-width:0;max-width:100%}'+
  '#tt-view-strategist .tt-st2-calctl button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
d.head.appendChild(st);
window.ttFit=fit;
})();
