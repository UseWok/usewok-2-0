/* Touch devices: replay the desktop sidebar icon hover animations on tap.
   Copies the page's own (hover:hover) rules for .sidebar-nav-link, swapping
   ":hover" for a temporary [data-tt-tap] attribute. Nothing else changes. */
(function(){
  if(!window.matchMedia||!matchMedia('(hover: none)').matches)return;
  var KEY='.sidebar-nav-link:hover',out=[];
  function walk(rules,conds){
    for(var i=0;i<rules.length;i++){var r=rules[i];
      if(r.media&&r.cssRules){var c=r.conditionText||r.media.mediaText;
        walk(r.cssRules,/hover\s*:\s*hover/.test(c)?conds.concat(['HOVER']):conds.concat([c]));}
      else if(r.selectorText&&conds.indexOf('HOVER')>=0&&r.selectorText.indexOf(KEY)>=0){
        var t=r.cssText.split(KEY).join('.sidebar-nav-link[data-tt-tap]');
        conds.forEach(function(c){if(c!=='HOVER')t='@media '+c+'{'+t+'}';});
        out.push(t);}
    }}
  for(var s=0;s<document.styleSheets.length;s++){try{walk(document.styleSheets[s].cssRules,[]);}catch(e){}}
  if(!out.length)return;
  var st=document.createElement('style');st.textContent=out.join('\n');document.head.appendChild(st);
  var timer;
  function mark(sec){
    document.querySelectorAll('.sidebar-nav-link[data-tt-tap]').forEach(function(e){e.removeAttribute('data-tt-tap');});
    if(!sec)return;
    document.querySelectorAll('.sidebar-nav-link[data-section="'+sec+'"]').forEach(function(e){e.setAttribute('data-tt-tap','');});
    clearTimeout(timer);timer=setTimeout(function(){mark(null);},700);
  }
  document.addEventListener('pointerdown',function(e){
    var a=e.target.closest&&e.target.closest('.sidebar-nav-link');if(!a)return;
    var sec=a.getAttribute('data-section');mark(sec);
    // the nav re-renders on click: re-apply to the fresh link
    setTimeout(function(){requestAnimationFrame(function(){if(document.querySelector('.sidebar-nav-link[data-section="'+sec+'"]:not([data-tt-tap])'))mark(sec);});},0);
  },true);
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('.sidebar-nav-link');if(!a)return;
    var sec=a.getAttribute('data-section');
    requestAnimationFrame(function(){if(document.querySelector('.sidebar-nav-link[data-section="'+sec+'"]:not([data-tt-tap])'))mark(sec);});
  },true);
})();
