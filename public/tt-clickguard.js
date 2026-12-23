(function(){
// Safety net for the whole workspace: a floating layer (preview, toast, sheet, backdrop) that has faded out but was
// left on the page must never sit invisible over the interface and swallow the pointer. Under the pointer, any
// such invisible layer is made click-through at once, and gets its clicks back as soon as it is visible again.
var d=document,marked=[],raf=0,lx=-1,ly=-1;
function invisible(n){var cs=getComputedStyle(n);return cs.visibility==='hidden'||parseFloat(cs.opacity)<0.04;}
// the invisible ancestor of a hit element, only when it belongs to a floating (fixed) layer; form fields excluded
function ghostOf(el){if(!el||/^(INPUT|SELECT|TEXTAREA|LABEL|OPTION)$/.test(el.tagName))return null;var g=null,fixed=false;
  for(var n=el;n&&n!==d.body&&n!==d.documentElement;n=n.parentElement){if(!g&&invisible(n))g=n;if(getComputedStyle(n).position==='fixed'){fixed=true;break;}}
  if(!g||!fixed)return null;var r=g.getBoundingClientRect();
  // small hover-revealed controls (icons that fade in with their row) are left alone: only real layers count
  return r.width*r.height>=6000?g:null;}
function clear(x,y){for(var i=0;i<6;i++){var el=d.elementFromPoint(x,y),g=ghostOf(el);if(!g)return el;
  g.style.setProperty('pointer-events','none','important');g.setAttribute('data-tt-ghost','');marked.push(g);}
  return d.elementFromPoint(x,y);}
function onMove(e){lx=e.clientX;ly=e.clientY;if(!raf)raf=requestAnimationFrame(function(){raf=0;clear(lx,ly);});}
addEventListener('pointermove',onMove,{passive:true,capture:true});
// a click that still landed on an invisible layer is handed to what is really under the pointer
addEventListener('click',function(e){if(!e.isTrusted)return;var g=ghostOf(e.target);if(!g)return;
  e.preventDefault();e.stopImmediatePropagation();var real=clear(e.clientX,e.clientY);
  if(real&&real.click)real.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:e.clientX,clientY:e.clientY,button:0}));},true);
// layers that become visible again (reopened) get their pointer back; removed ones are forgotten
setInterval(function(){marked=marked.filter(function(n){if(!n.isConnected)return false;
  if(!invisible(n)){n.style.removeProperty('pointer-events');n.removeAttribute('data-tt-ghost');return false;}return true;});
  // the page itself is never left unclickable by a dialog that closed without cleaning up
  if(d.body&&d.body.style.pointerEvents==='none'&&!d.querySelector('[role=dialog]:not([hidden]),[role=alertdialog]:not([hidden])'))d.body.style.pointerEvents='';},300);
})();
