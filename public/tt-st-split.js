(function(){
// Strategist drawer, wider than 900px: a grey grip between the article and the details lets the article grow
// to the right (never narrower than its default size). Past the point where the details would break, the
// article snaps at once to the full width, the grip staying on its right edge; dragging back snaps the details
// back. Double-click or Enter toggles, arrows nudge. Never saved: every opening starts from the default layout.
var ST=window.ttST;if(!ST||ST.split)return;var d=document,de=d.documentElement,SNAP=140,STEP=32,MIN=280,NOTCH=56;
var css=d.createElement('style');css.textContent=
  '.tt-sd-split{display:none;flex:none;align-self:stretch;width:16px;margin:0 -16px;position:relative;z-index:6;align-items:center;justify-content:center;cursor:grab;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent}'+
  // a violet pill with a ring of the page colour, so it reads on the article, on the details and in both themes
  // discreet: a thin grey pill that only darkens a little under the pointer or while dragging
  '.tt-sd-split::before{content:"";display:block;width:3px;height:32px;border-radius:999px;background:color-mix(in oklch,var(--foreground) 16%,transparent);transition:background-color .16s ease,height .2s cubic-bezier(.22,1,.36,1)}'+
  '.tt-sd-split:hover::before,.tt-sd-split:focus-visible::before{height:40px;background:color-mix(in oklch,var(--foreground) 32%,transparent)}'+
  '.tt-sd-split[data-on]::before{height:44px;background:color-mix(in oklch,var(--foreground) 45%,transparent)}'+
  '.tt-sd-split:focus-visible::before{box-shadow:0 0 0 2px var(--ring)}'+
  'html[data-tt-split],html[data-tt-split] *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}'+
  'html[data-tt-split] .tt-sd *{transition:none!important}'+
  // the article moves by notches, each one marked by a short, dry jolt of the grip: a mechanical feel, not a glide
  '.tt-sd-split[data-tick]::before{animation:ttSdTick .09s steps(2,jump-none) 1}@keyframes ttSdTick{0%{translate:-1.5px 0}50%{translate:1px 0}100%{translate:0 0}}'+
  '[data-slot=detail-panel-preview][data-tick]{animation:ttSdJolt .08s steps(2,jump-none) 1}@keyframes ttSdJolt{0%{translate:2px 0}100%{translate:0 0}}'+
  '@media (prefers-reduced-motion:reduce){.tt-sd-split[data-tick]::before,[data-slot=detail-panel-preview][data-tick]{animation:none}}'+
  '@media (width>=901px){.tt-sd-split{display:flex}.tt-sd [data-sd-full]>[data-slot=detail-panel-details]{display:none!important}}';
d.head.appendChild(css);

function S(dlg){var body=dlg.querySelector('[data-slot=detail-panel-body]');if(!body)return null;
  return {body:body,left:body.querySelector(':scope>[data-slot=detail-panel-preview]'),aside:body.querySelector(':scope>[data-slot=detail-panel-details]'),grip:body.querySelector(':scope>.tt-sd-split')};}
function inner(s){var cs=getComputedStyle(s.body);return s.body.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);}
function gap(s){return parseFloat(getComputedStyle(s.body).columnGap)||16;}
// widest article that still leaves the details their own minimum width
// (the details may shrink to MIN while the article is widened, so the snap comes late, not after a few pixels)
function maxW(s){return inner(s)-gap(s)-MIN;}
function width(s){return s.left.getBoundingClientRect().width;}

function reset(dlg){var s=dlg&&S(dlg);if(!s||!s.left)return;s.body.removeAttribute('data-sd-full');if(s.aside)s.aside.style.minWidth='';s.left.style.flex='';s.left.style.minWidth='';s.left.style.maxWidth='';s.body._w0=null;aria(s);}
function setW(s,w){s.body.removeAttribute('data-sd-full');s.aside.style.minWidth=MIN+'px';s.left.style.flex='0 0 '+Math.round(w)+'px';s.left.style.minWidth='0';s.left.style.maxWidth='none';aria(s);}
function setFull(s){s.body.setAttribute('data-sd-full','');s.left.style.flex='1 1 auto';s.left.style.minWidth='0';s.left.style.maxWidth='none';aria(s);}
function w0(s){if(s.body._w0==null){var f=s.body.hasAttribute('data-sd-full')||s.left.style.flex;s.body._w0=f?null:width(s);}return s.body._w0||width(s);}
function aria(s){if(!s.grip)return;var full=s.body.hasAttribute('data-sd-full');s.grip.setAttribute('aria-valuetext',full?'Article full width':'Article width '+Math.round(width(s))+' pixels');
  s.grip.setAttribute('aria-label',full?'Show the details again':'Resize the article');}
// the requested width, snapped: never under the default, the full width past the details' limit
// widths land on whole notches only: the short leftover before the details' limit is skipped,
// so the step after the last full notch goes straight to the full width
function lastNotch(s){var a=w0(s),m=maxW(s);return m>a?a+Math.floor((m-a)/NOTCH)*NOTCH:a;}
function apply(s,target,full){var a=w0(s),last=lastNotch(s);
  if(full){if(target<inner(s)-SNAP)setW(s,Math.max(a,Math.min(target,last)));return;}
  if(target>last+NOTCH/2)setFull(s);else setW(s,Math.max(a,Math.min(target,last)));}

function mount(dlg){var s=S(dlg);if(!s||!s.left||!s.aside||s.grip)return;
  var g=d.createElement('div');g.className='tt-sd-split';g.tabIndex=0;g.setAttribute('role','separator');g.setAttribute('aria-orientation','vertical');g.title='Drag to resize';
  s.body.insertBefore(g,s.aside);s.grip=g;aria(s);
  g.addEventListener('pointerdown',function(e){if(e.button!==0||innerWidth<=900)return;e.preventDefault();e.stopPropagation();
    w0(s);var x0=e.clientX,start=s.body.hasAttribute('data-sd-full')?inner(s):width(s),full=s.body.hasAttribute('data-sd-full'),raf=0,x=x0;
    try{g.setPointerCapture(e.pointerId);}catch(_){}g.setAttribute('data-on','');de.setAttribute('data-tt-split','');
    // after a snap, the next movement is measured from the new layout, so the article never jumps back
    // a release missed by the browser (outside the window, an alert, a lost capture) ends the drag on the next move
    // the pointer's travel is rounded to whole notches: nothing moves between two notches, then the article jumps one
    var notch=0;
    function tick(){[g,s.left].forEach(function(el){el.removeAttribute('data-tick');void el.offsetWidth;el.setAttribute('data-tick','');});clearTimeout(g._tk);g._tk=setTimeout(function(){g.removeAttribute('data-tick');s.left.removeAttribute('data-tick');},120);}
    function mv(ev){if(ev.buttons===0){up();return;}x=ev.clientX;if(raf)return;raf=requestAnimationFrame(function(){raf=0;var n=Math.round((x-x0)/NOTCH);if(n===notch)return;notch=n;
      var was=full,before=s.left.style.flex;apply(s,start+n*NOTCH,full);full=s.body.hasAttribute('data-sd-full');
      if(full!==was||s.left.style.flex!==before)tick();
      if(full!==was){start=full?inner(s):width(s);x0=x;notch=0;}});}
    var ends=['pointerup','pointercancel','lostpointercapture'],wends=['pointerup','pointercancel','blur'];
    function up(){cancelAnimationFrame(raf);g.removeAttribute('data-on');de.removeAttribute('data-tt-split');g.removeEventListener('pointermove',mv);window.removeEventListener('pointermove',mv,true);
      ends.forEach(function(t){g.removeEventListener(t,up);});wends.forEach(function(t){window.removeEventListener(t,up,true);});
      try{g.releasePointerCapture(e.pointerId);}catch(_){}
      // the click that ends a drag must never reach the drawer (a click beside the blocks closes it)
      g._drag=Date.now();}
    // the drag always ends when the button is released, wherever the pointer is: the hand never stays closed
    g.addEventListener('pointermove',mv);window.addEventListener('pointermove',mv,true);ends.forEach(function(t){g.addEventListener(t,up);});wends.forEach(function(t){window.addEventListener(t,up,true);});});
  g.addEventListener('click',function(e){e.stopPropagation();});
  g.addEventListener('dblclick',function(e){e.stopPropagation();if(s.body.hasAttribute('data-sd-full')||s.left.style.flex)reset(dlg);else setFull(s);});
  g.addEventListener('keydown',function(e){var k=e.key;if(k!=='ArrowLeft'&&k!=='ArrowRight'&&k!=='Enter'&&k!==' '&&k!=='Home'&&k!=='End')return;e.preventDefault();e.stopPropagation();w0(s);var full=s.body.hasAttribute('data-sd-full');
    if(k==='Enter'||k===' '){if(full)reset(dlg);else setFull(s);return;}
    if(k==='Home'){reset(dlg);return;}if(k==='End'){setFull(s);return;}
    if(full){if(k==='ArrowLeft')setW(s,lastNotch(s));return;}
    apply(s,width(s)+(k==='ArrowRight'?STEP:-STEP),false);});}

// a window resize or a zoom starts again from the default layout (kept full width when it was), so it never breaks
var rz=0;addEventListener('resize',function(){var dlg=d.querySelector('.tt-sd [data-testid="tiktok drawer"]');if(!dlg)return;var s=S(dlg);if(!s||!s.left)return;
  clearTimeout(rz);rz=setTimeout(function(){var full=s.body.hasAttribute('data-sd-full');reset(dlg);if(full&&innerWidth>900)setFull(s);},60);});
// true while a drag is under way or has just ended: the drawer ignores that click
function busy(){var g=d.querySelector('.tt-sd .tt-sd-split');return !!g&&(g.hasAttribute('data-on')||Date.now()-(g._drag||0)<300);}
ST.split={mount:mount,reset:reset,busy:busy};
})();
