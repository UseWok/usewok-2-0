
(function(){
  var NAV={"home":{"on":"<a href=/workspace?view=home data-section=home aria-current=page data-testid=\"workspace nav home\" data-slot=sidebar-menu-button data-sidebar=menu-button data-active=true data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-focus-proxy><span class=sidebar-nav-zone><span data-motion-icon=home aria-hidden=true class=\"motion-icon sidebar-nav-icon\"><svg class=\"motion-icon-outline size-full\" viewBox=\"0 0 18 18\" fill=none aria-hidden=true><path d=\"M13.75 2.75V5.269\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d=\"M5.75 15.75V11.25C5.75 10.4216 6.4216 9.75 7.25 9.75C8.0784 9.75 8.75 10.4216 8.75 11.25V15.75\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round data-color=color-2 fill=none></path><path d=\"M11.25 9.75H12.75\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round data-color=color-2 fill=none></path><path d=\"M2.655 6.45L9 1.75L15.345 6.45C15.6 6.639 15.75 6.937 15.75 7.254V13.75C15.75 14.855 14.855 15.75 13.75 15.75H4.25C3.145 15.75 2.25 14.855 2.25 13.75V7.254C2.25 6.937 2.4 6.639 2.655 6.45Z\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg><svg class=\"motion-icon-fill size-full\" viewBox=\"0 0 18 18\" aria-hidden=true><path d=\"M13.75 6.019C13.336 6.019 13 5.683 13 5.269V2.75C13 2.336 13.336 2 13.75 2C14.164 2 14.5 2.336 14.5 2.75V5.269C14.5 5.683 14.164 6.019 13.75 6.019Z\" fill=currentColor data-color=color-2></path><path fill-rule=evenodd clip-rule=evenodd d=\"M15.792 5.848L9.446 1.147C9.181 0.951 8.818 0.951 8.553 1.147L2.208 5.848C1.764 6.177 1.5 6.702 1.5 7.254V13.75C1.5 15.267 2.733 16.5 4.25 16.5H5.5V12.75C5.5 11.7835 6.2835 11 7.25 11C8.2165 11 9 11.7835 9 12.75V16.5H13.75C15.267 16.5 16.5 15.267 16.5 13.75V7.254C16.5 6.702 16.235 6.176 15.792 5.848ZM11.25 10.5H12.75C13.164 10.5 13.5 10.164 13.5 9.75C13.5 9.336 13.164 9 12.75 9H11.25C10.836 9 10.5 9.336 10.5 9.75C10.5 10.164 10.836 10.5 11.25 10.5Z\" fill=currentColor></path></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">Home</span></span></a>","off":"<a href=/workspace?view=home data-section=home data-testid=\"workspace nav home\" data-slot=sidebar-menu-button data-sidebar=menu-button data-active=false data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-focus-proxy><span class=sidebar-nav-zone><span data-motion-icon=home aria-hidden=true class=\"motion-icon sidebar-nav-icon\"><svg class=\"motion-icon-outline size-full\" viewBox=\"0 0 18 18\" fill=none aria-hidden=true><path d=\"M13.75 2.75V5.269\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d=\"M5.75 15.75V11.25C5.75 10.4216 6.4216 9.75 7.25 9.75C8.0784 9.75 8.75 10.4216 8.75 11.25V15.75\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round data-color=color-2 fill=none></path><path d=\"M11.25 9.75H12.75\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round data-color=color-2 fill=none></path><path d=\"M2.655 6.45L9 1.75L15.345 6.45C15.6 6.639 15.75 6.937 15.75 7.254V13.75C15.75 14.855 14.855 15.75 13.75 15.75H4.25C3.145 15.75 2.25 14.855 2.25 13.75V7.254C2.25 6.937 2.4 6.639 2.655 6.45Z\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg><svg class=\"motion-icon-fill size-full\" viewBox=\"0 0 18 18\" aria-hidden=true><path d=\"M13.75 6.019C13.336 6.019 13 5.683 13 5.269V2.75C13 2.336 13.336 2 13.75 2C14.164 2 14.5 2.336 14.5 2.75V5.269C14.5 5.683 14.164 6.019 13.75 6.019Z\" fill=currentColor data-color=color-2></path><path fill-rule=evenodd clip-rule=evenodd d=\"M15.792 5.848L9.446 1.147C9.181 0.951 8.818 0.951 8.553 1.147L2.208 5.848C1.764 6.177 1.5 6.702 1.5 7.254V13.75C1.5 15.267 2.733 16.5 4.25 16.5H5.5V12.75C5.5 11.7835 6.2835 11 7.25 11C8.2165 11 9 11.7835 9 12.75V16.5H13.75C15.267 16.5 16.5 15.267 16.5 13.75V7.254C16.5 6.702 16.235 6.176 15.792 5.848ZM11.25 10.5H12.75C13.164 10.5 13.5 10.164 13.5 9.75C13.5 9.336 13.164 9 12.75 9H11.25C10.836 9 10.5 9.336 10.5 9.75C10.5 10.164 10.836 10.5 11.25 10.5Z\" fill=currentColor></path></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">Home</span></span></a>"},"explorer":{"on":"<a href=/workspace?view=explorer data-section=explorer data-testid=\"workspace nav explorer\" data-slot=sidebar-menu-button data-sidebar=menu-button data-active=true data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-focus-proxy aria-current=page><span class=sidebar-nav-zone><span data-motion-icon=explorer aria-hidden=true class=\"motion-icon sidebar-nav-icon\"><svg class=\"motion-icon-outline size-full\" viewBox=\"0 0 18 18\" fill=none aria-hidden=true><path d=\"M12.286 5.714 10.415 10.413l-4.699 1.871 1.871-4.699 4.699-1.871Z\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></path><circle cx=9 cy=9 r=7.25 stroke=currentColor stroke-width=1.5></circle></svg><svg class=\"motion-icon-fill size-full\" viewBox=\"0 0 18 18\" aria-hidden=true><path fill-rule=evenodd clip-rule=evenodd d=\"M1 9.5C1 5.089 4.589 1.5 9 1.5C13.411 1.5 17 5.089 17 9.5C17 13.911 13.411 17.5 9 17.5C4.589 17.5 1 13.911 1 9.5ZM12.9828 6.49142C13.0936 6.21309 13.0282 5.89549 12.8163 5.68365C12.6045 5.47181 12.2869 5.40636 12.0086 5.51718L7.30955 7.38818C7.11809 7.46442 6.96643 7.61608 6.8902 7.80754L5.0192 12.5065C4.90837 12.7849 4.97382 13.1025 5.18566 13.3143C5.39751 13.5262 5.7151 13.5916 5.99344 13.4808L10.6924 11.6098C10.8839 11.5336 11.0356 11.3819 11.1118 11.1904L12.9828 6.49142Z\" fill=currentColor></path></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">Explorer</span></span></a>","off":"<a href=/workspace?view=explorer data-section=explorer data-testid=\"workspace nav explorer\" data-slot=sidebar-menu-button data-sidebar=menu-button data-active=false data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-focus-proxy><span class=sidebar-nav-zone><span data-motion-icon=explorer aria-hidden=true class=\"motion-icon sidebar-nav-icon\"><svg class=\"motion-icon-outline size-full\" viewBox=\"0 0 18 18\" fill=none aria-hidden=true><path d=\"M12.286 5.714 10.415 10.413l-4.699 1.871 1.871-4.699 4.699-1.871Z\" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></path><circle cx=9 cy=9 r=7.25 stroke=currentColor stroke-width=1.5></circle></svg><svg class=\"motion-icon-fill size-full\" viewBox=\"0 0 18 18\" aria-hidden=true><path fill-rule=evenodd clip-rule=evenodd d=\"M1 9.5C1 5.089 4.589 1.5 9 1.5C13.411 1.5 17 5.089 17 9.5C17 13.911 13.411 17.5 9 17.5C4.589 17.5 1 13.911 1 9.5ZM12.9828 6.49142C13.0936 6.21309 13.0282 5.89549 12.8163 5.68365C12.6045 5.47181 12.2869 5.40636 12.0086 5.51718L7.30955 7.38818C7.11809 7.46442 6.96643 7.61608 6.8902 7.80754L5.0192 12.5065C4.90837 12.7849 4.97382 13.1025 5.18566 13.3143C5.39751 13.5262 5.7151 13.5916 5.99344 13.4808L10.6924 11.6098C10.8839 11.5336 11.0356 11.3819 11.1118 11.1904L12.9828 6.49142Z\" fill=currentColor></path></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">Explorer</span></span></a>"},"boards":{"on":"<a href=/workspace?view=boards data-section=boards data-testid=\"workspace nav boards\" data-slot=sidebar-menu-button data-sidebar=menu-button data-active=true data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-focus-proxy aria-current=page><span class=sidebar-nav-zone><span data-motion-icon=boards aria-hidden=true class=\"motion-icon sidebar-nav-icon\"><svg class=\"motion-icon-outline size-full\" viewBox=\"0 0 18 18\" fill=none aria-hidden=true><path d=M2.25,8.75V4.75c0-1.105,.895-2,2-2h1.951c.607,0,1.18,.275,1.56,.748l.603,.752h5.386c1.105,0,2,.895,2,2v2.844 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 data-color=color-2></path><path d=M4.25,6.75H13.75c1.105,0,2,.895,2,2v4.5c0,1.105-.895,2-2,2H4.25c-1.105,0-2-.895-2-2v-4.5c0-1.105,.895-2,2-2Z fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path></svg><svg class=\"motion-icon-fill size-full\" viewBox=\"0 0 18 18\" aria-hidden=true><path d=M15.75,9.844c-.414,0-.75-.336-.75-.75v-2.844c0-.689-.561-1.25-1.25-1.25h-5.386c-.228,0-.443-.104-.585-.281l-.603-.752c-.238-.297-.594-.467-.975-.467h-1.951c-.689,0-1.25,.561-1.25,1.25v4c0,.414-.336,.75-.75,.75s-.75-.336-.75-.75V4.75c0-1.516,1.233-2.75,2.75-2.75h1.951c.838,0,1.62,.375,2.145,1.029l.378,.471h5.026c1.517,0,2.75,1.234,2.75,2.75v2.844c0,.414-.336,.75-.75,.75Z fill=currentColor data-color=color-2></path><rect x=1.5 y=6 width=15 height=10 rx=2.75 ry=2.75 fill=currentColor></rect></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">Folders</span></span></a>","off":"<a href=/workspace?view=boards data-section=boards data-testid=\"workspace nav boards\" data-slot=sidebar-menu-button data-sidebar=menu-button data-active=false data-size=lg class=\"peer/menu-button flex items-center justify-center overflow-hidden rounded-md outline-none ring-sidebar-ring transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] focus-visible:ring-2 focus-visible:ring-inset motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&amp;>svg]:size-4 [&amp;>svg]:shrink-0 text-sidebar-foreground/70 size-12 sidebar-nav-link\" data-focus-proxy><span class=sidebar-nav-zone><span data-motion-icon=boards aria-hidden=true class=\"motion-icon sidebar-nav-icon\"><svg class=\"motion-icon-outline size-full\" viewBox=\"0 0 18 18\" fill=none aria-hidden=true><path d=M2.25,8.75V4.75c0-1.105,.895-2,2-2h1.951c.607,0,1.18,.275,1.56,.748l.603,.752h5.386c1.105,0,2,.895,2,2v2.844 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 data-color=color-2></path><path d=M4.25,6.75H13.75c1.105,0,2,.895,2,2v4.5c0,1.105-.895,2-2,2H4.25c-1.105,0-2-.895-2-2v-4.5c0-1.105,.895-2,2-2Z fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path></svg><svg class=\"motion-icon-fill size-full\" viewBox=\"0 0 18 18\" aria-hidden=true><path d=M15.75,9.844c-.414,0-.75-.336-.75-.75v-2.844c0-.689-.561-1.25-1.25-1.25h-5.386c-.228,0-.443-.104-.585-.281l-.603-.752c-.238-.297-.594-.467-.975-.467h-1.951c-.689,0-1.25,.561-1.25,1.25v4c0,.414-.336,.75-.75,.75s-.75-.336-.75-.75V4.75c0-1.516,1.233-2.75,2.75-2.75h1.951c.838,0,1.62,.375,2.145,1.029l.378,.471h5.026c1.517,0,2.75,1.234,2.75,2.75v2.844c0,.414-.336,.75-.75,.75Z fill=currentColor data-color=color-2></path><rect x=1.5 y=6 width=15 height=10 rx=2.75 ry=2.75 fill=currentColor></rect></svg></span><span class=\"sidebar-nav-label text-micro font-medium\">Folders</span></span></a>"}};
  var VIEWS={home:'Home',explorer:'Explorer',boards:'Folders',strategist:'Strategist',defense:'Defense',affiliate:'Affiliate program',freetools:'Free Tools',changelog:"What's new"};
  var MODALS=['settings-profile','settings-general','settings-billing','settings-appearance','settings-security','settings-usage','settings-integrations','settings-mcp','settings-api','upgrade','history','account','idea','newws','notif','notifhist','referral','whatsnew','affverify'];
  var bootView=document.documentElement.getAttribute('data-tt-boot');
  var state={view:Object.hasOwn(VIEWS,bootView)?bootView:'home',theme:'dark',modal:null};
  ['strategist','defense'].forEach(function(k){var e=document.querySelector('[data-testid="workspace nav '+k+'"]');if(e){var o=e.outerHTML;NAV[k]={off:o,on:o.replace('data-active="false"','data-active="true" aria-current="page"')};}});
  function q(s){return document.querySelector(s);}
  function setNav(){
    Object.keys(NAV).forEach(function(k){
      var el=q('[data-testid="workspace nav '+k+'"]');if(!el)return;
      var want=state.view===k?NAV[k].on:NAV[k].off;
      if(el.outerHTML!==want)el.outerHTML=want;
    });
  }
  function themeLabels(){
    var label=state.theme==='dark'?'Light mode':'Dark mode';
    var t=q('[data-testid="sidebar theme toggle"]');if(t)t.setAttribute('aria-label',label);
    var acc=document.getElementById('tt-portal-account');if(!acc)return;
    var w=document.createTreeWalker(acc,NodeFilter.SHOW_TEXT);var n;
    while((n=w.nextNode())){var v=n.nodeValue.trim();if(v==='Dark mode'||v==='Light mode')n.nodeValue=n.nodeValue.replace(v,label);}
  }
  var paintedView=null;
  function sync(){
    var changed=paintedView!==null&&paintedView!==state.view;
    if(changed){if(state.view==='strategist'&&window.ttST&&ttST.resetEntry)ttST.resetEntry();
      if(state.view==='explorer'&&window.ttExResetEntry)ttExResetEntry();}
    var html=document.documentElement,body=document.body;
    html.classList.toggle('dark',state.theme==='dark');html.classList.toggle('light',state.theme!=='dark');
    html.style.colorScheme=state.theme;
    Object.keys(VIEWS).forEach(function(k){var m=document.getElementById('tt-view-'+k);if(m)m.style.display=state.view===k?'':'none';});
    if(changed&&window.ttResetViewTop)ttResetViewTop(state.view);
    paintedView=state.view;
    document.title=VIEWS[state.view]+' | UseWok';
    if(window.ttSkel)ttSkel(state);
    setNav();themeLabels();
    MODALS.forEach(function(k){var p=document.getElementById('tt-portal-'+k);if(!p)return;var m=state.modal;
      p.toggleAttribute('inert',m==='upgrade'&&state.back===k);
      if(k===m){clearTimeout(p._ttT);var was=p.style.display==='none'||p.hasAttribute('data-tt-out');p.removeAttribute('data-tt-out');p.style.display='contents';
        // a settings page always opens at its top, wherever it was left
        if(was)requestAnimationFrame(function(){[].forEach.call(p.querySelectorAll('[data-slot=settings-pane],main,[data-slot=dialog-body],.overflow-y-auto,.overflow-auto'),function(x){if(x.scrollTop)x.scrollTop=0;if(x.parentElement&&x.parentElement.scrollTop)x.parentElement.scrollTop=0;});});
        }
      else if(p.style.display!=='none'&&!p.hasAttribute('data-tt-out')){
        // plans opened from Billing stay above the settings, which remain open underneath
        if(m==='upgrade'&&state.back===k){}
        else if(m&&/^settings-/.test(m)&&/^settings-/.test(k)){p.removeAttribute('data-tt-in');p.style.display='none';}
        // every window leaves with its own short exit animation: the profile menu, Referral and Submit an idea a little longer
        else{p.removeAttribute('data-tt-in');p.setAttribute('data-tt-out','');clearTimeout(p._ttT);p._ttT=setTimeout(function(){p.removeAttribute('data-tt-out');if(state.modal!==k)p.style.display='none';},(k==='notif'||k==='idea')&&innerWidth<768?230:k==='account'?260:k==='notifhist'?310:(k==='referral'||k==='idea'||k==='notif')?210:100);}}});
    html.removeAttribute('data-modal-open');html.removeAttribute('data-floating-surface-open');body.style.overflow='';
    if(state.modal&&state.modal!=='account'&&state.modal!=='idea'&&state.modal!=='notif'){html.setAttribute('data-modal-open','');body.style.overflow='hidden';}
    else if(state.modal==='account'||state.modal==='notif')html.setAttribute('data-floating-surface-open','');
    var acc=ttAccT();
    if(acc){var o=state.modal==='account';acc.setAttribute('aria-expanded',o?'true':'false');
      if(o){acc.setAttribute('data-popup-open','');acc.setAttribute('data-pressed','');}else{acc.removeAttribute('data-popup-open');acc.removeAttribute('data-pressed');}
      if(o&&state.modal!==lastModal)placeAccount(acc);}
    lastModal=state.modal;
    try{localStorage.setItem('tt-state',JSON.stringify({theme:state.theme}));}catch(e){}
  }
  var lastModal=null;
  function ttAccT(){var m=innerWidth<768&&q('[data-testid="mobile account trigger"]');return m||q('[data-testid="sidebar account trigger"]');}
  function clamp(v,min,max){return Math.max(min,Math.min(v,max));}
  function placeAccount(acc){
    var pos=q('#tt-portal-account [data-side][role="presentation"]'),menu=q('#tt-portal-account [data-testid="account menu"]');if(!pos||!menu)return;
    var r=acc.getBoundingClientRect(),vh=innerHeight,mobile=acc.getAttribute('data-testid')==='mobile account trigger';
    var below=vh-r.bottom-12,above=r.top-12,up=mobile&&below<Math.min(menu.scrollHeight,above);
    pos.style.setProperty('--available-height',Math.max(0,mobile?(up?above:below):vh-16)+'px');
    pos.style.transform='none';var origin=pos.getBoundingClientRect(),mw=menu.offsetWidth,mh=menu.offsetHeight;
    var x=clamp(mobile?r.right-mw:r.right+12,8,innerWidth-8-mw),y=clamp(mobile?(up?r.top-4-mh:r.bottom+4):r.bottom-mh,8,vh-8-mh);
    pos.style.transform='translate('+(x-origin.left)+'px,'+(y-origin.top)+'px)';
  }
  window.ttPlaceAccountSub=function(sub,panel,trigger,menu){
    document.dispatchEvent(new CustomEvent('tt-account-submenu',{detail:sub}));
    var r=menu.getBoundingClientRect(),t=trigger.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
    var right=r.right-4,left=r.left+4-w,x=right+w<=innerWidth-8?right:left;
    if(x<8&&right+w>innerWidth-8){x=clamp(r.right-w,8,innerWidth-8-w);}
    sub.style.left=clamp(x,8,innerWidth-8-w)+'px';
    sub.style.top=clamp(t.bottom-h,8,innerHeight-8-h)+'px';
  };
  try{var sv=JSON.parse(localStorage.getItem('tt-state')||'null');if(sv&&sv.theme==='light')state.theme='light';}catch(e){}
  try{var p=new URLSearchParams(location.search);
    var v=p.get('view');if(v&&VIEWS[v])state.view=v;if(p.get('tab')==='shops')state.view='explorer';
    if(p.get('theme')==='dark')state.theme='dark';
    var st=p.get('settings');if(['profile','general','billing','appearance','security','usage','integrations','mcp','api'].indexOf(st)>-1)state.modal='settings-'+st;
    var vw=p.get('view');if(vw&&VIEWS[vw])state.view=vw;
    var md=p.get('modal');if(md==='settings')state.modal='settings-profile';else if(md&&MODALS.indexOf(md)>-1){if(md==='upgrade'&&st==='billing')state.back='settings-billing';state.modal=md;}
  }catch(e){}
  // plans opened from any settings page come back to that page when they close: the settings stay open underneath
  function keepBack(patch){if(patch.modal==='upgrade'&&!('back' in patch)&&/^settings-/.test(state.modal||''))patch.back=state.modal;
    else if(patch.modal!=='upgrade'&&'modal' in patch&&!('back' in patch))state.back=null;return patch;}
  function go(e,patch){e.preventDefault();e.stopPropagation();keepBack(patch);for(var k in patch)state[k]=patch[k];sync();}
  document.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    // a window opened on top of a page (billing details, confirmations) closes itself, never the page under it
    var own=t.closest('[id^="tt-portal-"]');if(t.closest('.tt-d3,.tt-cf,.tt-cf-bd,.tt-sd,.tt-day,.tt-dfm,[data-ttb-dialog],[data-ttb-backdrop]')||(own&&state.modal&&own.id!=='tt-portal-'+state.modal))return;
    if(t.closest('[data-slot="dialog-close-button"]')||t.getAttribute('data-slot')==='dialog-backdrop'){var back=state.modal==='upgrade'&&state.back;state.back=null;return go(e,{modal:back||null});}
    var sn=t.closest('[data-testid^="settings dialog nav "]');
    if(sn){var key=sn.getAttribute('data-testid').slice(20);if(['profile','general','billing','appearance','security','usage','integrations','mcp','api'].indexOf(key)>-1)return go(e,{modal:'settings-'+key});e.preventDefault();return;}
    if(t.closest('[data-testid="sidebar theme toggle"]'))return go(e,{theme:state.theme==='dark'?'light':'dark'});
    if(t.closest('[data-testid="page idea button"]'))return go(e,{modal:state.modal==='idea'?null:'idea'});
    var inAcc=t.closest('#tt-portal-account');
    if(t.closest('[data-testid="account menu usage"]'))return go(e,{modal:'settings-usage'});
    if(inAcc){
      var item=t.closest('[role="menuitem"],button,a')||t;var txt=(window.ttEn?window.ttEn(item):(item.textContent||'')).trim();
      if(/^(Dark|Light) mode/.test(txt))return go(e,{theme:state.theme==='dark'?'light':'dark'});
      if(/^Settings/.test(txt))return go(e,{modal:'settings-profile'});
      if(/^Upgrade (pack|plan)/.test(txt)||/Look up/.test(txt)||t.closest('[data-testid="account menu upgrade plan"]'))return go(e,{modal:'upgrade'});
      if(t.closest('a[href]'))e.preventDefault();
      return;
    }
    if(t.closest('[data-testid="sidebar account trigger"],[data-testid="mobile account trigger"]'))return go(e,{modal:state.modal==='account'?null:'account'});
    if(state.modal==='account'){state.modal=null;sync();}
    if(t.closest('[data-testid="black-friday-rail-offer"]')||t.closest('[data-testid="black-friday-home-card"]'))return go(e,{modal:'upgrade'});
    if(t.closest('[data-testid="workspace home history pill"]'))return go(e,{modal:'history'});
    if(t.closest('[data-testid="billing-start-checkout-state"] button'))return go(e,{modal:'upgrade',back:'settings-billing'});
    var a=t.closest('a[href]');
    if(a?.closest('.uw-grid'))return;
    if(a){var h=a.getAttribute('href')||'';
      /* UseWok local preview navigation v2 */
      if(h.indexOf('/workspace?view=')===0){
        var dest=new URL(h,location.href).searchParams.get('view');
        if(Object.prototype.hasOwnProperty.call(VIEWS,dest))return go(e,{view:dest,modal:null});
      }
      if(/\/brandtracker/.test(h))return go(e,{view:'strategist',modal:null});
      if(/\/defense/.test(h))return go(e,{view:'defense',modal:null});
      if(/\/boards/.test(h))return go(e,{view:'boards',modal:null});
      if(/\/explorer|\/shops\//.test(h))return go(e,{view:'explorer',modal:null});
      if(/\/en\/antoine-valton\/?$/.test(h))return go(e,{view:'home',modal:null});
      if(h.indexOf('trendtrack.io')>-1){e.preventDefault();return;}
    }
    
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&state.modal){var back=state.modal==='upgrade'&&state.back;state.back=null;state.modal=back||null;sync();}});
  window.addEventListener('resize',function(){if(state.modal==='account'){document.dispatchEvent(new CustomEvent('tt-account-submenu'));var a=ttAccT();if(a)placeAccount(a);}});
  window.ttGo=function(p){keepBack(p);for(var k in p)state[k]=p[k];sync();};window.ttState=state;
  sync();
})();
