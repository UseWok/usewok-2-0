/* Touch devices: replay the desktop hover animations on tap for the sidebar,
   home card actions, tabs and rail actions. Copies the page's own (hover:hover)
   rules, swapping ":hover" for a temporary [data-tt-tap] attribute. */
(function(){
  if(!window.matchMedia||!matchMedia('(hover: none)').matches)return;
  var TARGETS='.sidebar-nav-link,[data-slot="home-card-action"],[data-slot="tabs-trigger"],.rail-action';
  var RX=/(\.sidebar-nav-link|\[data-slot="?home-card-action"?\]|\[data-slot="?tabs-trigger"?\]|\.rail-action):hover/g,out=[];
  function walk(rules,conds){
    for(var i=0;i<rules.length;i++){var r=rules[i];
      if(r.media&&r.cssRules){var c=r.conditionText||r.media.mediaText;
        walk(r.cssRules,/hover\s*:\s*hover/.test(c)?conds.concat(['HOVER']):conds.concat([c]));}
      else if(r.selectorText&&conds.indexOf('HOVER')>=0){RX.lastIndex=0;if(!RX.test(r.selectorText))continue;
        var t=r.cssText.replace(RX,'$1[data-tt-tap]');
        conds.forEach(function(c){if(c!=='HOVER')t='@media '+c+'{'+t+'}';});
        out.push(t);}
    }}
  for(var s=0;s<document.styleSheets.length;s++){try{walk(document.styleSheets[s].cssRules,[]);}catch(e){}}
  if(!out.length)return;
  var st=document.createElement('style');st.id='tt-tap-css';st.textContent=out.join('\n');document.head.appendChild(st);
  var timer;
  function clear(){document.querySelectorAll('[data-tt-tap]').forEach(function(e){e.removeAttribute('data-tt-tap');});}
  function mark(el,sec){
    clear();
    if(sec)document.querySelectorAll('.sidebar-nav-link[data-section="'+sec+'"]').forEach(function(e){e.setAttribute('data-tt-tap','');});
    else if(el)el.setAttribute('data-tt-tap','');
    clearTimeout(timer);timer=setTimeout(clear,700);
  }
  function hit(e){var a=e.target.closest&&e.target.closest(TARGETS);if(!a)return null;
    return {a:a,sec:a.classList.contains('sidebar-nav-link')?a.getAttribute('data-section'):null};}
  function refresh(h){ // the sidebar re-renders on click: re-apply to the fresh link
    if(h.sec)requestAnimationFrame(function(){if(document.querySelector('.sidebar-nav-link[data-section="'+h.sec+'"]:not([data-tt-tap])'))mark(null,h.sec);});}
  document.addEventListener('pointerdown',function(e){var h=hit(e);if(!h)return;mark(h.a,h.sec);setTimeout(function(){refresh(h);},0);},true);
  document.addEventListener('click',function(e){var h=hit(e);if(h)refresh(h);},true);
})();
