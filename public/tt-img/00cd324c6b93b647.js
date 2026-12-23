(function PAGE2(){
  function q(s,r){return (r||document).querySelector(s);}
  function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function en(el){return (window.ttEn?window.ttEn(el):el.textContent).trim();}
  var html=document.documentElement;
  var P={theme:null,shell:'reversed',size:'md',bar:'top'};
  try{var s=JSON.parse(localStorage.getItem('tt-appearance')||'null');if(s)for(var k in s)P[k]=s[k];}catch(e){}
  function save(){try{localStorage.setItem('tt-appearance',JSON.stringify(P));}catch(e){}}
  var mq=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
  function sysTheme(){return mq&&mq.matches?'dark':'light';}
  function curTheme(){return html.classList.contains('dark')?'dark':'light';}
  var SIZES={sm:'0.92',md:'1',lg:'1.08'};
  function applyLocal(){html.setAttribute('data-shell-field',P.shell);var z=SIZES[P.size]||'1';html.style.fontSize='';if(z==='1'){html.style.removeProperty('zoom');html.style.setProperty('--app-zoom','1');}else{html.style.zoom=z;html.style.setProperty('--app-zoom',z);}}
  applyLocal();
  if(P.theme==='system'&&window.ttGo&&curTheme()!==sysTheme())window.ttGo({theme:sysTheme()});
  if(mq&&mq.addEventListener)mq.addEventListener('change',function(){if(P.theme==='system'&&window.ttGo)window.ttGo({theme:sysTheme()});});
  new MutationObserver(function(){if(P.theme==='system'&&curTheme()!==sysTheme()){P.theme=curTheme();save();syncApp();}else if(P.theme&&P.theme!=='system'&&P.theme!==curTheme()){P.theme=curTheme();save();syncApp();}})
    .observe(html,{attributes:true,attributeFilter:['class']});

  // ---------- Appearance ----------
  var appP=document.getElementById('tt-portal-settings-appearance');
  var GROUPS={theme:'settings-appearance-theme',shell:'settings-appearance-shell',size:'settings-appearance-text-size',bar:'settings-appearance-control-bar'};
  function setSeg(group,val){qa('[data-slot="segmented-control-item"]',group).forEach(function(it){var inp=it.nextElementSibling;var on=inp&&inp.value===val;
    it.setAttribute('aria-checked',on?'true':'false');it.tabIndex=on?0:-1;
    if(on){it.setAttribute('data-checked','');it.removeAttribute('data-unchecked');it.setAttribute('data-composite-item-active','');}
    else{it.removeAttribute('data-checked');it.setAttribute('data-unchecked','');it.removeAttribute('data-composite-item-active');}
    if(inp)inp.checked=on;});}
  function syncApp(){if(!appP)return;Object.keys(GROUPS).forEach(function(k){var g=document.getElementById(GROUPS[k]);if(!g)return;
    setSeg(g,k==='theme'?(P.theme||curTheme()):P[k]);});syncLang();}
  if(appP){
    Object.keys(GROUPS).forEach(function(k){var g=document.getElementById(GROUPS[k]);if(!g)return;
      qa('[data-slot="segmented-control-item"]',g).forEach(function(it){it.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
        var v=it.nextElementSibling&&it.nextElementSibling.value;if(!v)return;P[k]=v;save();
        if(k==='theme'&&window.ttGo)window.ttGo({theme:v==='system'?sysTheme():v});
        if(k==='shell'||k==='size')applyLocal();syncApp();});});});
    new MutationObserver(function(){if(appP.style.display!=='none')syncApp();else closeLang();}).observe(appP,{attributes:true,attributeFilter:['style']});
    if(appP.style.display!=='none')setTimeout(syncApp,30);
  }
  // language select
  var LN={en:'English',fr:'Français',es:'Español',pt:'Português',de:'Deutsch',nl:'Nederlands',it:'Italiano',zh:'简体中文'};
  function curLang(){var l='en';try{l=localStorage.getItem('tt-lang')||'en';}catch(e){}return LN[l]?l:'en';}
  function flag(code){var it=q('#tt-lang-sub [data-tt-lang="'+code+'"]');var f=it&&q('span[aria-hidden="true"]',it);return f?f.innerHTML:'';}
  var langBtn=appP&&q('[aria-label="Language"][data-slot="select-trigger"]',appP),langPop=null;
  function syncLang(){if(!langBtn)return;var c=curLang();var v=q('[data-slot="select-value"] > span',langBtn);if(!v)return;
    var fl=q('span[aria-hidden="true"]',v),fh=flag(c);if(fl&&fh)fl.innerHTML=fh;
    var tn=v.lastChild;if(tn&&tn.nodeType===3)tn.nodeValue=LN[c];else v.appendChild(document.createTextNode(LN[c]));
    var hid=langBtn.nextElementSibling;if(hid)hid.value=c;}
  function closeLang(){if(langPop){langPop.remove();langPop=null;}if(langBtn)langBtn.setAttribute('aria-expanded','false');}
  if(langBtn){
    langBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(langPop){closeLang();return;}
      var m=document.getElementById('tt-tpl-impact').content.firstElementChild.cloneNode(true);
      var lb=q('[role="listbox"]',m)||m;var opts=qa('[role="option"]',lb);var base=opts[0];var mark=q('span[data-selected]',m);
      opts.forEach(function(o){o.remove();});var c=curLang();
      Object.keys(LN).forEach(function(code){var o=base.cloneNode(true);o.removeAttribute('id');qa('span[data-selected]',o).forEach(function(x){x.remove();});
        var lab=document.createElement('span');lab.style.cssText='display:inline-flex;align-items:center;gap:8px';
        var fw=document.createElement('span');fw.setAttribute('aria-hidden','true');fw.style.cssText='position:relative;width:16px;height:16px;border-radius:999px;overflow:hidden;flex:none';fw.innerHTML=flag(code);
        lab.appendChild(fw);lab.appendChild(document.createTextNode(LN[code]));
        var txt=o.childNodes;for(var i=txt.length-1;i>=0;i--){if(txt[i].nodeType===3||!txt[i].matches('svg'))o.removeChild(txt[i]);}
        o.insertBefore(lab,o.firstChild);
        if(code===c){o.setAttribute('data-selected','');o.setAttribute('aria-selected','true');if(mark)o.appendChild(mark.cloneNode(true));}else{o.removeAttribute('data-selected');o.setAttribute('aria-selected','false');}
        o.addEventListener('mouseenter',function(){o.setAttribute('data-highlighted','');});o.addEventListener('mouseleave',function(){o.removeAttribute('data-highlighted');});
        o.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();var it=q('#tt-lang-sub [data-tt-lang="'+code+'"]');if(it)it.click();else{try{localStorage.setItem('tt-lang',code);}catch(x){}}closeLang();syncLang();});
        lb.appendChild(o);});
      m.style.minWidth=Math.max(langBtn.offsetWidth,200)+'px';
      var w=document.createElement('div');w.className='tt-pop';w.appendChild(m);document.body.appendChild(w);langPop=w;
      var r=langBtn.getBoundingClientRect(),hh=w.offsetHeight,ww=w.offsetWidth;
      var top=r.bottom+6;if(top+hh>window.innerHeight-8)top=Math.max(8,r.top-hh-6);
      w.style.top=top+'px';w.style.left=Math.max(8,Math.min(r.right-ww,window.innerWidth-ww-8))+'px';langBtn.setAttribute('aria-expanded','true');});
    document.addEventListener('mousedown',function(e){if(langPop&&!langPop.contains(e.target)&&!langBtn.contains(e.target))closeLang();},true);
    window.addEventListener('keydown',function(e){if(e.key==='Escape'&&langPop){e.stopPropagation();e.preventDefault();closeLang();}},true);
    window.addEventListener('resize',closeLang);
  }

  // ---------- Security ----------
  var secP=document.getElementById('tt-portal-settings-security'),emP=document.getElementById('tt-portal-settings-email');
  function toast(title,desc){if(window.ttToast)return ttToast(title);var tv=document.getElementById('tt-toasts');var tp=document.getElementById('tt-tpl-toast');if(!tv||!tp)return;
    var t=tp.content.firstElementChild.cloneNode(true);var a=q('[data-slot="toast-title"]',t),b=q('[data-slot="toast-description"]',t);if(a)a.textContent=title;if(b)b.textContent=desc;
    t.style.opacity='0';t.style.transform='translateY(10px) scale(.98)';tv.appendChild(t);
    requestAnimationFrame(function(){requestAnimationFrame(function(){t.style.opacity='';t.style.transform='';});});
    var kill=function(){t.style.opacity='0';t.style.transform='translateY(6px) scale(.98)';setTimeout(function(){t.remove();},220);};
    var c=q('[data-slot="toast-close"]',t);if(c)c.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();kill();});setTimeout(kill,6000);}
  if(secP&&emP){
    var emIn=q('#settings-security-email-input',emP),emSub=q('[data-testid="settings security email submit"]',emP);
    var curEmail=emIn?emIn.value:'';
    var valid=function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);};
    var emCheck=function(){var v=emIn.value.trim();emSub.disabled=!(valid(v)&&v!==curEmail);if(v&&!valid(v))emIn.setAttribute('aria-invalid','true');else emIn.removeAttribute('aria-invalid');};
    emIn.addEventListener('input',emCheck);
    var openEm=function(){emIn.value=curEmail;emCheck();emP.style.display='contents';setTimeout(function(){emIn.focus();emIn.select();},30);};
    var closeEm=function(){emP.style.display='none';};
    var submitEm=function(){if(emSub.disabled)return;closeEm();toast('Check your inbox','A confirmation link was sent to '+curEmail+'.');};
    secP.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;var t=en(b);
      if(t==='Update email'){e.preventDefault();e.stopPropagation();openEm();return;}
      if(t==='Revoke'){e.preventDefault();e.stopPropagation();var tr=b.closest('tr');if(tr){tr.style.transition='opacity .2s';tr.style.opacity='0';setTimeout(function(){tr.remove();},200);}return;}
      if(t==='Revoke others'){e.preventDefault();e.stopPropagation();qa('tbody tr',secP).forEach(function(tr){if(!/Current/.test(tr.textContent)){tr.style.transition='opacity .2s';tr.style.opacity='0';setTimeout(function(){tr.remove();},200);}});return;}
    });
    window.addEventListener('click',function(e){if(emP.style.display==='none'||!e.target.closest)return;var t=e.target;
      if(!t.closest('#tt-portal-settings-email'))return;
      if(t.closest('[data-slot="dialog-close"],[data-slot="dialog-close-button"]')||t.getAttribute('data-slot')==='dialog-backdrop'){e.preventDefault();e.stopPropagation();closeEm();return;}
      if(t.closest('[data-testid="settings security email submit"]')){e.preventDefault();e.stopPropagation();submitEm();return;}
      e.stopPropagation();},true);
    emIn.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();submitEm();}});
    window.addEventListener('keydown',function(e){if(e.key==='Escape'&&emP.style.display!=='none'){e.stopPropagation();e.preventDefault();closeEm();}},true);
    new MutationObserver(function(){if(secP.style.display==='none')closeEm();}).observe(secP,{attributes:true,attributeFilter:['style']});
  }
})();