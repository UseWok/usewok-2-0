(function PAGE(){
  function q(s,r){return (r||document).querySelector(s);}
  function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function tpl(id){return document.getElementById(id).content.firstElementChild.cloneNode(true);}
  function en(el){return (window.ttEn?window.ttEn(el):el.textContent).trim();}
  function go(p){if(window.ttGo)window.ttGo(p);}
  function onShow(portal,fn){new MutationObserver(function(){if(portal.style.display!=='none')fn();}).observe(portal,{attributes:true,attributeFilter:['style']});if(portal.style.display!=='none')setTimeout(fn,30);}

  // ---------- tooltip ----------
  var tip=document.createElement('div');tip.id='tt-tip2';document.body.appendChild(tip);var tT;
  function showTip(el,text,side){clearTimeout(tT);tT=setTimeout(function(){var r=el.getBoundingClientRect();tip.textContent=text;tip.setAttribute('data-side',side);
    tip.style.left=(r.left+r.width/2)+'px';tip.style.top=(side==='bottom'?r.bottom+10:r.top-10)+'px';tip.setAttribute('data-on','');ttClampTip(tip,r.left+r.width/2);},200);}
  function hideTip(){clearTimeout(tT);tip.removeAttribute('data-on');}
  var TIPS='[data-testid="page idea button"],[data-tt-tipwrap]';
  document.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest(TIPS);if(!t)return;
    if(t.hasAttribute('data-tt-tipwrap'))showTip(t,'Reviewed within 48 hours','top');else showTip(t,'Submit an idea','bottom');});
  document.addEventListener('mouseout',function(e){var t=e.target.closest&&e.target.closest(TIPS);if(t&&!t.contains(e.relatedTarget))hideTip();});
  document.addEventListener('mousedown',hideTip,true);
  window.addEventListener('resize',hideTip);

  // ---------- popups (menus / listbox) ----------
  var pops=[];var popOwner=null;
  function closePops(){pops.forEach(function(p){p.setAttribute('data-out','');p.style.pointerEvents='none';setTimeout(function(){p.remove();},130);});pops=[];if(popOwner)popOwner.setAttribute('aria-expanded','false');popOwner=null;}
  function closeSubs(){while(pops.length>1){pops.pop().remove();}qa('[data-tt-keep]').forEach(function(x){if(x.closest('.tt-pop')){x.removeAttribute('data-tt-keep');x.removeAttribute('data-highlighted');x.removeAttribute('data-popup-open');}});}
  function popAbove(el,anchor){var w=document.createElement('div');w.className='tt-pop';w.setAttribute('data-tt-ref','');w.appendChild(el);document.body.appendChild(w);
    var r=anchor.getBoundingClientRect(),hh=w.offsetHeight,ww=w.offsetWidth;
    w.style.top=Math.max(8,r.top-hh-6)+'px';w.style.left=Math.max(8,Math.min(r.left,window.innerWidth-ww-8))+'px';pops.push(w);return w;}
  function popSide(el,item,parent){var w=document.createElement('div');w.className='tt-pop';w.setAttribute('data-tt-ref','');w.appendChild(el);document.body.appendChild(w);
    var pr=parent.getBoundingClientRect(),ir=item.getBoundingClientRect(),hh=w.offsetHeight,ww=w.offsetWidth;
    var left=pr.right+4;if(left+ww>window.innerWidth-8)left=pr.left-ww-4;
    w.style.left=left+'px';w.style.top=Math.max(8,Math.min(ir.top-6,window.innerHeight-hh-8))+'px';pops.push(w);return w;}
  document.addEventListener('mousedown',function(e){if(!pops.length)return;if(pops.some(function(p){return p.contains(e.target);}))return;if(popOwner&&popOwner.contains(e.target))return;closePops();},true);
  window.addEventListener('keydown',function(e){if(e.key==='Escape'&&pops.length){e.stopPropagation();e.preventDefault();closePops();}},true);
  window.addEventListener('resize',closePops);

  // ---------- Submit an idea ----------
  var ideaP=document.getElementById('tt-portal-idea');
  if(ideaP){
    var dlg=q('[data-testid="feature request dialog"]',ideaP);
    var title=q('[data-testid="feature request title input"]',dlg),desc=q('[data-testid="feature request description input"]',dlg);
    var list=q('[data-testid="feature request attachments"]',dlg),bigAdd=list.firstElementChild;
    var fileIn=q('[data-testid="feature request attachment input"]',dlg);
    var submit=q('[data-testid="feature request dialog submit"]',dlg);submit.parentNode.setAttribute('data-tt-tipwrap','');
    var hint=q('[data-testid="feature request dialog blocking hint"]',dlg);
    var chk=q('[data-testid="feature request email opt in"]',dlg),chkInd=q('[data-slot="checkbox-indicator"]',chk),chkIn=q('input[type=checkbox]',chk.parentNode);
    var pageBtn=q('[data-testid="feature request page select"]',dlg),impBtn=q('[data-testid="feature request impact select"]',dlg);
    var impHidden=impBtn.nextElementSibling;
    var shots=[],pageTouched=false,imp='Important',MAXS=3;
    // the window's three impact levels, as the server stores them
    function impKey(l){return l==='Blocking me daily'?'critical':l==='Nice to have'?'nice_to_have':'important';}
    function validate(){var a=title.value.trim(),b=desc.value.trim();submit.disabled=!(a&&b);hint.textContent=!a?'Give your idea a title.':(!b?'Describe the problem you run into.':'');}
    title.addEventListener('input',validate);desc.addEventListener('input',validate);
    function renderShots(){qa('li',list).forEach(function(li){if(li!==bigAdd)li.remove();});
      bigAdd.style.display=shots.length?'none':'';
      shots.forEach(function(s){var li=tpl('tt-tpl-shot');var img=q('img',li);img.src=s.url;
        q('button',li).addEventListener('click',function(e){e.preventDefault();e.stopPropagation();shots=shots.filter(function(x){return x!==s;});URL.revokeObjectURL(s.url);renderShots();});
        list.appendChild(li);});
      if(shots.length&&shots.length<MAXS){var add=tpl('tt-tpl-shotadd');q('button',add).addEventListener('click',function(e){e.preventDefault();fileIn.click();});list.appendChild(add);}}
    function readImg(f){return new Promise(function(res){var fr=new FileReader();fr.onerror=function(){res('');};fr.onload=function(){var u=String(fr.result),im=new Image();
      im.onload=function(){var k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);try{res(c.toDataURL('image/jpeg',.86));}catch(e){res('');}};
      im.onerror=function(){res('');};im.src=u;};fr.readAsDataURL(f);});}
    function addFiles(fl){var fs=Array.prototype.filter.call(fl||[],function(f){return /^image\/(png|jpe?g|webp)$/.test(f.type)&&f.size<=5*1024*1024;}).slice(0,Math.max(0,MAXS-shots.length));
      if(!fs.length)return;
      Promise.all(fs.map(readImg)).then(function(urls){urls.forEach(function(u){if(u&&shots.length<MAXS)shots.push({url:u});});renderShots();});}
    q('button',bigAdd).addEventListener('click',function(e){e.preventDefault();fileIn.click();});
    fileIn.addEventListener('change',function(){addFiles(fileIn.files);fileIn.value='';});
    dlg.addEventListener('paste',function(e){var f=e.clipboardData&&e.clipboardData.files;if(f&&f.length){e.preventDefault();addFiles(f);}});
    var dc=0;
    dlg.addEventListener('dragenter',function(e){e.preventDefault();dc++;dlg.setAttribute('data-file-over','');});
    dlg.addEventListener('dragleave',function(){if(--dc<=0){dc=0;dlg.removeAttribute('data-file-over');}});
    dlg.addEventListener('dragover',function(e){e.preventDefault();});
    dlg.addEventListener('drop',function(e){e.preventDefault();dc=0;dlg.removeAttribute('data-file-over');if(e.dataTransfer)addFiles(e.dataTransfer.files);});
    function setChk(on){chk.setAttribute('aria-checked',on?'true':'false');if(on){chk.setAttribute('data-checked','');chkInd.style.display='';}else{chk.removeAttribute('data-checked');chkInd.style.display='none';}if(chkIn)chkIn.checked=on;}
    chk.parentNode.addEventListener('click',function(e){e.preventDefault();setChk(chk.getAttribute('aria-checked')!=='true');});
    // remove "See the roadmap"
    var roadmap=q('[data-testid="feature request roadmap"]',dlg);if(roadmap)roadmap.remove();
    // the app's real structure: pages with their own sections, then the features shared by every page
    var PAGES=[['Home',['Insight cards','Visibility metrics','Mentions curve','Today\u2019s activity','Competitors table','Ask UseWok']],
      ['Explorer',['Prompts','Verbatim','Sentiment','Strengths','Competitors','Markets','Prompt details']],
      ['Strategy',['Contents table','Prompts','Prompt presence','Search','Human review','Columns and display']],
      ['Activity',['Timeline','Activity type filter','Contents filter','Date range']],
      ['Library',['Platform filters','Content cards','Statistics','Sorting']],
      ['Compare',['Ranking','Head to head','Chart','Source categories']],
      ['Calendar',['Month view','Scheduled contents']],
      ['Defense',['Erosion','Market','Positions','Threats','Agents']],
      ['Folders',['Folder list','Folder contents','Create and rename','Delete']],
      ['Academy',null]];
    var GENERAL=[['Settings',['Profile','Appearance','Notifications','Security','General','Members','Usage','Billing','Integrations','MCP','API']],
      ['Referral',null],['Notifications',null],['Workspaces',null],['Browser extension',null],['Something else',null]];
    var sel={page:'Home',section:''};
    function setPage(p,s){sel={page:p,section:s||''};q('span.truncate',pageBtn).textContent=s?p+' \u203a '+s:p;}
    function current(){var v=(window.ttState||{}).view,lab=function(sl){var el=q(sl);return el?el.textContent.trim():'';};
      if(v==='explorer')return ['Explorer',lab('#tt-view-explorer [role=tablist][data-variant=entity] [role=tab][data-active] [data-slot=entity-tab-label]')];
      if(v==='strategist'){var t=(window.ttST&&ttST.S&&ttST.S.tab)||'strategy';return [t.charAt(0).toUpperCase()+t.slice(1),''];}
      if(v==='defense')return ['Defense',''];if(v==='boards')return ['Folders',''];if(v==='academy')return ['Academy',''];return ['Home',''];}
    pageBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(popOwner===pageBtn){closePops();return;}closePops();
      var m=tpl('tt-tpl-pagemenu'),plain=q('[data-slot="menu-item"]',m).cloneNode(true),subT=q('[data-slot="menu-sub-trigger"]',m).cloneNode(true);
      var sepT=null;m.innerHTML='';m.style.overflowY='auto';m.style.overscrollBehavior='contain';
      var narrow=window.innerWidth<768;
      function mk(t,base){var n=(base||plain).cloneNode(true);n.removeAttribute('id');n.removeAttribute('data-testid');q('.flex-1',n).textContent=t;
        n.addEventListener('mouseenter',function(){n.setAttribute('data-highlighted','');});n.addEventListener('mouseleave',function(){if(!n.hasAttribute('data-tt-keep'))n.removeAttribute('data-highlighted');});return n;}
      function head(t){var h=document.createElement('div');h.className='text-micro font-medium text-muted-foreground';h.style.cssText='padding:6px 8px 4px';h.setAttribute('role','presentation');h.textContent=t;return h;}
      function pick(p,s){return function(e){e.stopPropagation();pageTouched=true;setPage(p,s);closePops();};}
      function list(){m.innerHTML='';m.appendChild(head('Pages'));PAGES.forEach(row);if(sepT){var sp=sepT.cloneNode(true);sp.className+=' tt-idea-sep';m.appendChild(sp);}m.appendChild(head('General'));GENERAL.forEach(row);}
      function row(r){var lab=r[0],subs=r[1];if(!subs){var n=mk(lab);n.addEventListener('mouseenter',closeSubs);n.addEventListener('click',pick(lab,''));m.appendChild(n);return;}
        var it=mk(lab,subT);it.setAttribute('aria-haspopup','menu');
        var openSub=function(){if(narrow){drill(lab,subs);return;}if(it.hasAttribute('data-tt-keep'))return;closeSubs();var sm=m.cloneNode(false);sm.removeAttribute('id');sm.style.maxHeight='';
          subs.forEach(function(sl){var n=mk(sl);n.addEventListener('click',pick(lab,sl));sm.appendChild(n);});
          popSide(sm,it,m);it.setAttribute('data-tt-keep','');it.setAttribute('data-highlighted','');it.setAttribute('data-popup-open','');it.setAttribute('aria-expanded','true');};
        if(!narrow)it.addEventListener('mouseenter',openSub);it.addEventListener('click',function(e){e.stopPropagation();openSub();});m.appendChild(it);}
      // phones: the sections replace the list in the same menu, with a way back
      function drill(lab,subs){m.innerHTML='';var back=mk('\u2039 '+lab);back.addEventListener('click',function(e){e.stopPropagation();list();});m.appendChild(back);
        if(sepT)m.appendChild(sepT.cloneNode(true));subs.forEach(function(sl){var n=mk(sl);n.addEventListener('click',pick(lab,sl));m.appendChild(n);});}
      list();var w=popAbove(m,pageBtn);var room=pageBtn.getBoundingClientRect().top-14;m.style.maxHeight=Math.max(200,room)+'px';w.style.top=Math.max(8,pageBtn.getBoundingClientRect().top-w.offsetHeight-6)+'px';
      popOwner=pageBtn;pageBtn.setAttribute('aria-expanded','true');});
    impBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(popOwner===impBtn){closePops();return;}closePops();
      var m=tpl('tt-tpl-impact');m.style.setProperty('--anchor-width',impBtn.offsetWidth+'px');m.style.minWidth=impBtn.offsetWidth+'px';
      var mark=q('span[data-selected]',m);
      qa('[role="option"]',m).forEach(function(o){var lab=en(o);
        if(lab===imp){o.setAttribute('data-selected','');o.setAttribute('aria-selected','true');o.appendChild(mark);}else{o.removeAttribute('data-selected');o.setAttribute('aria-selected','false');}
        o.addEventListener('mouseenter',function(){o.setAttribute('data-highlighted','');});o.addEventListener('mouseleave',function(){o.removeAttribute('data-highlighted');});
        o.addEventListener('click',function(e){e.stopPropagation();imp=lab;q('[data-slot="select-value"]',impBtn).textContent=lab;if(impHidden)impHidden.value=impKey(lab);closePops();});});
      popAbove(m,impBtn);popOwner=impBtn;impBtn.setAttribute('aria-expanded','true');});
    onShow(ideaP,function(){if(!pageTouched){var c=current();setPage(c[0],c[1]);}validate();if(window.innerWidth>=768)title.focus();});
    new MutationObserver(function(){if(ideaP.style.display==='none')closePops();}).observe(ideaP,{attributes:true,attributeFilter:['style']});
    // toast
    var tv=document.createElement('div');tv.id='tt-toasts';document.body.appendChild(tv);
    function toast(){if(window.ttToast)return ttToast('Idea sent for review');var t=tpl('tt-tpl-toast');t.style.opacity='0';t.style.transform='translateY(10px) scale(.98)';tv.appendChild(t);
      requestAnimationFrame(function(){requestAnimationFrame(function(){t.style.opacity='';t.style.transform='';});});
      var kill=function(){t.style.opacity='0';t.style.transform='translateY(6px) scale(.98)';setTimeout(function(){t.remove();},220);};
      q('[data-slot="toast-close"]',t).addEventListener('click',function(e){e.preventDefault();e.stopPropagation();kill();});setTimeout(kill,6000);}
    var sending=false;
    submit.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(submit.disabled||sending)return;
      var body={title:title.value.trim(),description:desc.value.trim(),page:sel.page,section:sel.section,impact:impKey(imp),
        notify:chk.getAttribute('aria-checked')==='true',screenshots:shots.length,ws:(window.ttWS&&ttWS.cur()||{}).id||''};
      sending=true;submit.disabled=true;
      Promise.resolve(typeof window.ttToken==='function'?ttToken():null).then(function(t){if(!t)throw new Error('Sign in again to send your idea.');
        return fetch('/api/ideas',{method:'POST',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify(body)});})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(v){if(!r.ok)throw new Error(v.error||'Your idea could not be sent. Try again.');});})
      .then(function(){go({modal:null});title.value='';desc.value='';shots.forEach(function(s){URL.revokeObjectURL(s.url);});shots=[];renderShots();pageTouched=false;toast();},
        function(err){hint.textContent=err.message;hint.classList.remove('sr-only');setTimeout(function(){hint.classList.add('sr-only');},5000);})
      .then(function(){sending=false;validate();});});
    validate();
  }

  // ---------- workspaces ----------
  var accP=document.getElementById('tt-portal-account'),menu=q('[data-testid="account menu"]',accP);
  var sw=q('[data-testid="account menu workspace switcher"]',accP),base=q('[data-testid="account menu settings"]',accP);
  var DEF="Antoine Valton's Workspace";
  var WS=null;try{WS=JSON.parse(localStorage.getItem('tt-ws')||'null');}catch(e){}
  if(!WS||!WS.list||!WS.list.length)WS={list:[{id:'antoine-valton',name:DEF,slug:'antoine-valtons-workspace'}],cur:'antoine-valton',def:null};
  WS.list.forEach(function(w){if(w.id==='antoine-valton'&&w.slug==='antoine-valton')w.slug='antoine-valtons-workspace';});
  function slugify(n){return String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48);}
  // no image: the initials (first letter of the first two words), centred on a clean violet tile
  function avHtml(el,w){el.toggleAttribute('data-tt-ini',!w.logo);if(w.logo){el.innerHTML='<img src="'+w.logo+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block">';}else el.textContent=ini(w.name);}
  function save(){try{localStorage.setItem('tt-ws',JSON.stringify(WS));}catch(e){}}
  function cur(){return WS.list.filter(function(w){return w.id===WS.cur;})[0]||WS.list[WS.list.length-1];}
  function ini(n){var w=String(n||'').trim().split(/\s+/);return (w[0].charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase()||'W';}
  var nameNodes=[];(function(){var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while((n=tw.nextNode())){if(n.nodeValue.trim()===DEF&&!(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('template'))){nameNodes.push(n);if(n.parentNode.setAttribute&&n.parentNode.childNodes.length===1)n.parentNode.setAttribute('data-tt-notr','');}}})();
  function applyCur(){var c=cur();nameNodes.forEach(function(n){n.nodeValue=c.name;});
    if(sw){sw.setAttribute('aria-label','Workspace: '+c.name+', Current plan: Free');var av=q('span.bg-brand-tint',sw);if(av){av.style.overflow='hidden';avHtml(av,c);}}if(window.ttLangUrl)ttLangUrl();}
  var ICO={check:'<svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5l2.2 2.2L9.5 3.5"/></svg>',
    star:'<svg viewBox="0 0 18 18" width="16" height="16" fill="currentColor"><path d="M9 1.6l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L1.8 6.9l5-.7z"/></svg>',
    starO:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M9 1.9l2.1 4.3 4.7.7-3.4 3.3.8 4.7L9 12.7l-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z"/></svg>',
    grid:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.25" y="2.25" width="5" height="5" rx="1.25"/><rect x="10.75" y="2.25" width="5" height="5" rx="1.25"/><rect x="2.25" y="10.75" width="5" height="5" rx="1.25"/><path d="M13.25 10.75v5M10.75 13.25h5"/></svg>'};
  if(menu&&sw&&base){
    var sub=document.createElement('div');sub.id='tt-ws-sub';sub.className='tt-sub';
    var m2=menu.cloneNode(false);m2.removeAttribute('id');m2.removeAttribute('data-testid');m2.style.width='300px';m2.style.maxHeight='none';sub.appendChild(m2);accP.appendChild(sub);
    var sep=q('[role="separator"]',menu);
    var mkItem=function(icon,label,fn){var n=base.cloneNode(true);n.removeAttribute('id');n.removeAttribute('data-testid');
      var sv=q('svg',n);if(sv){var w=document.createElement('span');w.innerHTML=icon;sv.parentNode.replaceChild(w.firstChild,sv);}
      var lab=q('.flex-1.truncate',n);if(lab)lab.textContent=label;n.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();fn();});return n;};
    var render=function(){m2.innerHTML='';
      WS.list.forEach(function(w){var n=base.cloneNode(false);n.removeAttribute('id');n.removeAttribute('data-testid');n.setAttribute('data-tt-ws',w.id);
        var av=document.createElement('span');av.className='tt-ws-av bg-brand-tint text-brand-ink';avHtml(av,w);
        if(w.id===WS.cur){var ck=document.createElement('span');ck.className='tt-ws-ck';ck.innerHTML=ICO.check;av.appendChild(ck);}
        var tx=document.createElement('span');tx.className='tt-ws-tx';var nm=document.createElement('span');nm.className='tt-ws-nm';nm.textContent=w.name;
        var u=document.createElement('span');u.className='tt-ws-url';u.textContent='app.usewok.io/'+(w.slug||w.id);tx.appendChild(nm);tx.appendChild(u);
        n.appendChild(av);n.appendChild(tx);
        if(WS.def===w.id){var st=document.createElement('span');st.className='tt-ws-star';st.innerHTML=ICO.star;n.appendChild(st);}
        n.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(WS.cur!==w.id){WS.cur=w.id;save();applyCur();render();hide(true);go({modal:null});if(window.ttWsLoad)ttWsLoad();}});
        m2.appendChild(n);});
      if(sep)m2.appendChild(sep.cloneNode(true));
      var cw=mkItem(ICO.grid,'Create a workspace',function(){if(cw.hasAttribute('data-disabled'))return;hide(true);go({modal:'newws'});});
      cw.setAttribute('data-tt-wscreate','');m2.appendChild(cw);
      if(WS.def!==WS.cur)m2.appendChild(mkItem(ICO.starO,'Open this one on sign-in',function(){WS.def=WS.cur;save();render();}));};
    var st2;
    var show=function(){clearTimeout(st2);if(sub.hasAttribute('data-on'))return;document.dispatchEvent(new CustomEvent('tt-account-submenu',{detail:sub}));render();
      var mr=menu.getBoundingClientRect(),hr=sw.getBoundingClientRect();sub.setAttribute('data-on','');
      var sh=m2.offsetHeight,vh=window.innerHeight,top=hr.top-6,limit=Math.min(mr.bottom,vh-8);
      // grows down from the switcher, then flips upward once it would pass the sign out row
      if(top+sh>limit)top=limit-sh;
      top=Math.max(8,Math.min(top,vh-8-sh));
      sub.style.left=(mr.right-6)+'px';sub.style.top=top+'px';
      // greyed as soon as one more workspace row (plus the "open on sign-in" row it brings) would not fit above sign out
      var cw=q('[data-tt-wscreate]',sub),row=q('[data-tt-ws]',m2),rh=row?row.offsetHeight:44,extra=WS.def===WS.cur&&cw?cw.offsetHeight:0,full=8+sh+rh+extra>limit;
      window.ttWsFull=full;m2.style.maxHeight=(limit-8)+'px';m2.style.overflowY='auto';
      if(cw){cw.toggleAttribute('data-disabled',full);cw.setAttribute('aria-disabled',full?'true':'false');}};
    var hide=function(now){clearTimeout(st2);if(now===true){sub.removeAttribute('data-on');return;}st2=setTimeout(function(){sub.removeAttribute('data-on');},160);};
    new MutationObserver(function(){if(sub.hasAttribute('data-on')){sw.setAttribute('data-tt-keep','');sw.setAttribute('data-highlighted','');sw.setAttribute('data-popup-open','');sw.setAttribute('aria-expanded','true');}
      else{sw.removeAttribute('data-tt-keep');sw.removeAttribute('data-popup-open');sw.setAttribute('aria-expanded','false');if(!sw.hasAttribute('data-tt-hov'))sw.removeAttribute('data-highlighted');}}).observe(sub,{attributes:true,attributeFilter:['data-on']});
    document.addEventListener('tt-account-submenu',function(e){if(e.detail!==sub)hide(true);});
    sw.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')show();});sw.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hide();});
    sub.addEventListener('mouseenter',function(){clearTimeout(st2);});sub.addEventListener('mouseleave',hide);
    sw.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();sub.hasAttribute('data-on')?hide(true):show();});
    qa('[role="menuitem"]',menu).forEach(function(m){if(m!==sw)m.addEventListener('mouseenter',function(){hide(true);});});
    new MutationObserver(function(){if(accP.style.display==='none')hide(true);}).observe(accP,{attributes:true,attributeFilter:['style']});
  }
  applyCur();
  window.ttWS={cur:cur,ini:ini,slugify:slugify,taken:function(s,id){return WS.list.some(function(w){return w.id!==id&&w.slug===s;});},save:function(){save();applyCur();},list:function(){return WS.list;},replace:function(rows,id){WS.list=rows;WS.cur=id;save();applyCur();},remove:function(id){if(WS.list.length<2)return false;WS.list=WS.list.filter(function(w){return w.id!==id;});if(WS.cur===id)WS.cur=WS.list[0].id;save();applyCur();return true;}};
  var nwP=document.getElementById('tt-portal-newws');
  if(nwP){var form=q('#create-workspace-form',nwP),nameIn=q('[data-testid="create workspace name"]',nwP),cb=q('[data-testid="create workspace submit"]',nwP);
    nameIn.addEventListener('input',function(){cb.disabled=!nameIn.value.trim();});
    var create=function(e){e.preventDefault();e.stopPropagation();var v=nameIn.value.trim();if(!v)return;
      var id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('ws-'+Date.now().toString(16)+Math.random().toString(16).slice(2,10));
      var sl=slugify(v)||'workspace',bs=sl,k=2;while(WS.list.some(function(w){return w.slug===sl;}))sl=bs+'-'+(k++);WS.list.unshift({id:id,name:v,slug:/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(id)?id:sl});WS.cur=id;save();applyCur();nameIn.value='';cb.disabled=true;go({modal:null});if(window.ttWsLoad)ttWsLoad();};
    form.addEventListener('submit',create);cb.addEventListener('click',create);
    onShow(nwP,function(){cb.disabled=!nameIn.value.trim();nameIn.focus();});}
})();