(function(){
// Strategist: a content opens in the provided detail drawer (public/tt-parts/st-drawer.html, st-drawer2.html):
// the article page or the post card on the stage (tt-st-doc.js), the floating actions, the header with the
// published page, and the tabs of the source. Every value comes from the workspace's own records.
var ST=window.ttST;if(!ST)return;var h=ST.h,S=ST.S,d=document,q=h.q,qa=h.qa;
var T=null,loading=null,root=null,dlg=null,P={},cur=null,tab='details',back=null,pick=null;
// The evidence panels use the same workspace data as Performance.
var TABS=[['details','Content details'],['performance','Performance'],['why','Why this content'],['more','More contents'],['text','Content copy'],['folders','Folders']];
var I={status:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',kind:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  platform:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  date:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',slice:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  hash:'<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  quote:'<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',spark:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',folder:'<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'};
function svg(k,cls){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="'+(cls||'size-3.5')+'">'+I[k]+'</svg>';}
var CSS='.tt-sd{position:fixed;inset:0;z-index:2147483000}.tt-sd>[data-slot=dialog-backdrop]{animation:ttSdFade .2s ease both}'+
  '.tt-sd [data-testid="tiktok drawer"]{animation:ttSdIn .26s cubic-bezier(.22,1,.36,1) both}.tt-sd[data-out]{opacity:0;transition:opacity .16s ease}'+
  '@keyframes ttSdFade{from{opacity:0}}@keyframes ttSdIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'+
  '.tt-sd [data-sd-logo]{box-sizing:border-box;object-fit:contain!important;padding:4px;background:#fff}'+
  '.tt-sd [data-sd-logos]{display:inline-flex;gap:4px;justify-content:flex-end}.tt-sd [data-sd-logos] img{width:16px;height:16px;padding:2px;box-sizing:border-box;border-radius:4px;background:#fff;object-fit:contain;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 10%,transparent)}'+
  '.tt-sd [data-sd-row-ic] img{width:14px;height:14px;border-radius:3px;background:#fff;object-fit:contain}.tt-sd [data-sd-row-ic] .tt-pl-ic{width:14px;height:14px}'+
  '.tt-sd [data-sd-thumb]{cursor:pointer}.tt-sd [data-sd-thumb] .tt-st2-pending{width:100%;height:100%}'+
  '.tt-sd-pick{position:fixed;z-index:2147483010}.tt-sd-pick [data-sd-on] [data-sd-count]{color:var(--brand,#7c5cff)}'+
  '.tt-sd-enter{animation:ttSdTab .26s cubic-bezier(.22,1,.36,1) both}@keyframes ttSdTab{from{opacity:0;transform:translateY(6px)}}'+
  // a window resize or a browser zoom never plays the layout transitions (they made the blocks jump)
  'html[data-tt-rz] .tt-sd,html[data-tt-rz] .tt-sd *{transition:none!important}'+
  '@media (prefers-reduced-motion:reduce){.tt-sd>*,.tt-sd [data-testid="tiktok drawer"],.tt-sd-enter{animation:none!important}}';
var rzT=0;addEventListener('resize',function(){var de=d.documentElement;de.setAttribute('data-tt-rz','');clearTimeout(rzT);rzT=setTimeout(function(){de.removeAttribute('data-tt-rz');},240);});

function load(){if(T)return Promise.resolve(T);if(loading)return loading;
  var get=function(u,need){return fetch(u).then(function(r){if(!r.ok){if(need)throw new Error('');return '';}return r.text();});};
  // the charts and the "Why this content" view, and the engine logos warmed up so they show at once
  var sc=function(ok,src){return ok?Promise.resolve():new Promise(function(res){var s=d.createElement('script');s.src=src;s.onload=s.onerror=res;d.head.appendChild(s);});};
  var ins=Promise.all([sc(ST.mailLayout,'/tt-st-mail-layout.js?v=6'),sc(ST.evidence,'/tt-st-evidence.js?v=3'),sc(ST.perf,'/tt-st-perf.js?v=2'),sc(ST.viz,'/tt-st-viz.js?v=2')]);
  ['google','chatgpt','gemini','copilot','grok','perplexity','claude'].forEach(function(e){var u=h.engineLogo(e);if(u)(new Image()).src=u;});
  loading=Promise.all([ins,get('/tt-parts/st-drawer.html?v=2',1),get('/tt-parts/st-drawer2.html?v=1',1),get('/tt-st-drawer.css?v=3',1),get('/tt-st-drawer2.css?v=2',1),get('/tt-st-doc.css?v=11',1),get('/tt-st-drawer3.css?v=5',1),get('/tt-st-focus.css?v=4',1),get('/tt-st-mail-layout.css?v=8',1)]).then(function(all){var res=all.slice(1);
    var box=d.createElement('div');box.innerHTML=res[0]+res[1];var t={};qa('template[data-sd]',box).forEach(function(x){t[x.getAttribute('data-sd')]=x.innerHTML;});
    if(!ST.mailLayout||!ST.evidence||!t.drawer||!t.backdrop)throw Error('Content preview assets could not be loaded.');
    var s=d.createElement('style');s.id='tt-sd-css';s.textContent=res[2]+'\n'+res[3]+'\n'+res[4]+'\n'+CSS+'\n'+res[5]+'\n'+res[6]+'\n'+res[7];d.head.appendChild(s);T=t;return t;});
  loading.catch(function(){loading=null;});return loading;}
function make(k){var w=d.createElement('div');w.innerHTML=T[k];return w.firstElementChild;}

// ---------- the shell, built once ----------
function build(){root=d.createElement('div');root.className='tt-sd';root.appendChild(make('backdrop'));dlg=make('drawer');root.appendChild(dlg);
  dlg.setAttribute('aria-label','Content details');
  // the provided nesting: the body holds the stage block and the details block, the stage block holds the floating actions
  var body=q('[data-slot=detail-panel-body]',dlg),prev=q('[data-slot=detail-panel-preview]',dlg),aside=q('[data-slot=detail-panel-details]',dlg),fla=q('[data-testid="drawer floating actions"]',dlg);
  if(prev&&fla&&fla.parentNode!==prev)prev.appendChild(fla);
  if(body&&aside&&aside.parentNode!==body)body.appendChild(aside);
  var tabsBox=q('[data-testid="tiktok drawer details tab"]',dlg),secs=qa('section[data-drawer-section]',tabsBox);
  P.section=secs[0].cloneNode(true);P.profile=secs[1].cloneNode(true);
  var facts=q('[data-drawer-fact-columns]',P.section).parentNode;P.row=q('[data-drawer-fact-row]',facts).cloneNode(true);P.missing=q('[data-slot=missing-value]',P.profile).cloneNode(true);
  P.facts=facts.cloneNode(true);var more=q('button',P.facts);if(more)more.remove();qa('[data-drawer-fact-columns]>div',P.facts).forEach(function(c){c.innerHTML='';});
  P.scroller=q('[data-slot=scroll-fade]',dlg);
  // tabs: the views of a content
  var tl=q('[role=tablist]',dlg),tb=qa('[role=tab]',tl);P.tabOn=tb[0].cloneNode(true);P.tabOff=tb[1].cloneNode(true);tl.innerHTML='';
  TABS.forEach(function(t){var b=(t[0]===tab?P.tabOn:P.tabOff).cloneNode(true);b.lastChild.textContent=t[1];b.setAttribute('data-sd-tab',t[0]);tl.appendChild(b);});
  // stage: the article page or the post card in place of the vertical video
  P.left=ST.mailLayout.mount(dlg,'Content details');
  var fa=q('[data-testid="drawer floating actions"]',dlg);qa('button',fa).forEach(function(b){b.removeAttribute('aria-haspopup');b.removeAttribute('aria-expanded');b.setAttribute('data-sd-act',({Copy:'copy',Download:'download',Save:'save','Copy link':'link',Previous:'prev',Next:'next'})[b.getAttribute('aria-label')]||'');});
  // header: "Copy link" keeps its link icon; the primary button opens the published article or post (greyed while unpublished)
  var sb=q('[data-testid="drawer share button"]',dlg);if(sb)sb.setAttribute('data-sd-act','link');
  var open=q('[data-slot=entity-header-actions] [aria-label="Open page"]',dlg);if(open){var os=q('svg',open);if(os){var ns=d.createElement('span');ns.innerHTML=svg('ext','shrink-0 size-3.5');ns.firstChild.setAttribute('data-icon','inline-start');os.replaceWith(ns.firstChild);}open.setAttribute('data-sd-act','open');}
  var cb=q('[data-slot=dialog-close-button]',dlg);if(cb)cb.setAttribute('data-sd-act','close');
  // the sheet handle: a grab bar on touch screens, a chevron button with a mouse (it is empty in the provided page)
  var hd=q('[data-testid="drawer mobile sheet handle"]',dlg);if(hd){hd.setAttribute('data-sd-act','sheet');hd.setAttribute('aria-label','Details');
    hd.innerHTML='<span class="tt-sd-grip" aria-hidden="true"></span><svg class="tt-sd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';}

  root.addEventListener('click',onClick);root.addEventListener('keydown',onKey);sheetDrag();}

// ---------- phones: the sheet slides up and down ----------
var UP='0px',DOWN='calc(100% - 156px + 0px)',dragMoved=false;
function setStage(as,open){as.setAttribute('data-mobile-stage',open?'expanded':'collapsed');as.style.setProperty('--drawer-mobile-sheet-y',open?UP:DOWN);
  var hd=q('[data-sd-act=sheet]',as);if(hd){hd.setAttribute('aria-expanded',open?'true':'false');hd.setAttribute('aria-label',open?'Show full preview':'Show content details');hd.title=hd.getAttribute('aria-label');}}
function sheetDrag(){var as=q('.drawer-mobile-sheet',dlg);if(!as)return;var g=null;
  function start(y,target){if(innerWidth>900||target.closest('button:not([data-sd-act=sheet]),a,input,textarea,[role=tablist]'))return;
    var open=as.getAttribute('data-mobile-stage')==='expanded',sc=target.closest('.drawer-details-scroller');
    g={y0:y,open:open,max:Math.max(0,as.offsetHeight-156),sc:open&&sc?sc:null,on:false,t:Date.now(),y:y};}
  function move(y,e){if(!g)return;var dy=y-g.y0;
    if(!g.on){if(!g.sc&&e.cancelable)e.preventDefault();if(Math.abs(dy)<6)return;
      // inside the open sheet's list: the list scrolls, except a pull down from its very top
      if(g.sc&&(g.sc.scrollTop>0||dy<0)){g=null;return;}
      g.on=true;as.setAttribute('data-dragging','true');}
    if(e.cancelable)e.preventDefault();g.y=y;var pos=Math.min(g.max,Math.max(0,(g.open?0:g.max)+dy));as.style.setProperty('--drawer-mobile-sheet-y',pos+'px');}
  function end(){if(!g)return;var x=g;g=null;if(!x.on)return;dragMoved=true;setTimeout(function(){dragMoved=false;},60);as.removeAttribute('data-dragging');
    var dy=x.y-x.y0,v=dy/Math.max(1,Date.now()-x.t),pos=(x.open?0:x.max)+dy,open=Math.abs(v)>.45?v<0:pos<x.max/2;setStage(as,open);}
  as.addEventListener('touchstart',function(e){if(e.touches.length===1)start(e.touches[0].clientY,e.target);},{passive:true});
  as.addEventListener('touchmove',function(e){if(g&&e.touches.length===1)move(e.touches[0].clientY,e);},{passive:false});
  as.addEventListener('touchend',end);as.addEventListener('touchcancel',end);
  as.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;start(e.clientY,e.target);
    var mv=function(ev){move(ev.clientY,ev);},up=function(){d.removeEventListener('pointermove',mv);d.removeEventListener('pointerup',up);end();};
    d.addEventListener('pointermove',mv);d.addEventListener('pointerup',up);});}

// ---------- shared pieces ----------
function list(){if(!S.data)return [];var all=ST.order(S.data.contents.filter(ST.match));return all.some(function(c){return c.id===cur;})?all:[S.data.byId[cur]].filter(Boolean);}
function folderOf(id){return ((S.data&&S.data.folders)||[]).filter(function(f){return f.name&&(f.content_ids||[]).indexOf(id)>=0;})[0]||null;}
function missing(){return P.missing.cloneNode(true);}
function txt(t){var s=d.createElement('span');s.className='min-w-0 truncate';s.textContent=t;s.title=t;return s;}
function link(url,label){var a=d.createElement('a');a.setAttribute('data-slot','link');a.className='min-w-0 truncate';a.href=url;a.target='_blank';a.rel='noreferrer';a.title=url;a.innerHTML='<span class="text-info underline"></span>';a.firstChild.textContent=label;return a;}
function row(icon,label,value){var r=P.row.cloneNode(true),sp=qa(':scope>span',r);sp[0].innerHTML=icon;sp[0].setAttribute('data-sd-row-ic','');sp[1].textContent=label;sp[1].title=label;
  sp[2].innerHTML='';sp[2].appendChild(value==null||value===''?missing():typeof value==='string'?txt(value):value);return r;}
function facts(rows,one){var f=P.facts.cloneNode(true),cols=qa('[data-drawer-fact-columns]>div',f),half=one?rows.length:Math.ceil(rows.length/2);
  rows.forEach(function(r,i){cols[i<half?0:1].appendChild(r);});if(one){cols[1].remove();q('[data-drawer-fact-columns]',f).className='grid gap-y-1';}return f;}
function section(title,status){var s=P.section.cloneNode(true);q('h3',s).textContent=title;var st=q('[data-testid="drawer status line"]',s);
  if(status)status(st);else st.remove();var l=q('[data-slot=list]',s);l.innerHTML='';return {el:s,list:l};}
function state(title,btn,fn){var b=make('boards');q('h3',b).textContent=title;var a=q('[data-slot=state-screen-actions] button',b);
  if(btn){a.lastChild.textContent=btn;a.addEventListener('click',fn);}else a.parentNode.remove();return b;}
function logos(engines){var w=d.createElement('span');w.setAttribute('data-sd-logos','');engines.slice(0,5).forEach(function(e){var src=h.engineLogo(e);if(!src)return;var i=d.createElement('img');i.src=src;i.alt=h.engineName(e);i.title=h.engineName(e);w.appendChild(i);});return w.children.length?w:null;}
var DOT={published:'#16a34a',scheduled:'#2563eb',in_review:'#d97706',planned:'var(--muted-foreground)'};
function statusLine(c){return function(st){var sp=qa(':scope>span',st);sp[0].style.background=DOT[c.status]||DOT.planned;if(c.status!=='published')sp[0].classList.remove('live-dot');
  sp[1].textContent=ST.STATUS[c.status]||c.status;var w=c.published_at||c.scheduled_at;sp[2].textContent=w?'· '+(c.published_at?'published ':'scheduled for ')+h.day(w):'';
  var a=c.published_at&&h.ago(c.published_at);sp[3].textContent=a?'· '+a+' ago':'';if(!a)sp[3].remove();};}

// ---------- tabs ----------
var VIEW={

 details:function(c,D){var pr=D.promptsOf[c.id]||[],pub=ST.canonical(c),plat=c.primary_platform||(pub&&pub.platform),cites=D.citesOf[c.id]||[];
  var a=section('Content details',statusLine(c));
  var df=facts([row(svg('kind'),'Format',c.kind==='post'?'Post':'Article'),row(svg('platform'),'Platform',plat?h.platformName(plat):''),
    row(svg('date'),c.published_at?'Published':'Scheduled',h.day(c.published_at||c.scheduled_at)),row(svg('slice'),'Audience slice',c.slice||''),
    row(svg('hash'),'Keywords',(c.keywords||[]).join(', ')),row(svg('chat'),'Prompts',pr.length?String(pr.length):'')]);
  // the capture's "Subject line" block: the headline spans both columns above the facts
  var sj=d.createElement('div');sj.className='uw-subject';sj.innerHTML='<span>Headline</span><b></b>';q('b',sj).textContent=c.title;q('b',sj).title=c.title;
  q('[data-drawer-fact-columns]',df).prepend(sj);a.list.appendChild(df);
  var b=P.profile.cloneNode(true);q('h3',b).textContent='AI presence';var head=q('[data-slot=list]>div',b),img=q('img',head),an=q('a',head),host=pub&&pub.url?h.domain(pub.url):'';
  h.setImg(img,host?h.favicon(host):h.platformLogo(plat),'');img.setAttribute('data-sd-logo','');
  if(pub&&pub.url){an.href=pub.url;}else{an.removeAttribute('href');an.removeAttribute('target');}q('span[title]',an).textContent=host||h.platformName(plat)||'Not published yet';q('span[title]',an).title=host||'';
  q('[data-value=true] .truncate',head).textContent=c.first_cited_at?'First cited '+h.day(c.first_cited_at):(c.slice||'');
  var mv=q('.items-end [data-value=true]',head);if(mv){mv.innerHTML='';mv.textContent=String(cites.length);mv.parentNode.title='Citations';var ms=q('svg',mv.parentNode);if(ms)ms.outerHTML=svg('quote','size-3.5 shrink-0');}
  // the link shows the page's address only: no source network logo, and the arrow only when it opens a page
  var tk=q('a>svg',head);if(tk)tk.remove();if(!(pub&&pub.url)){var ar=q('a>span[aria-hidden]',head);if(ar)ar.remove();}
  var pct=function(v){return typeof v==='number'?Math.round(v)+'%':'';};
  var fb=q('[data-drawer-fact-columns]',b).parentNode;fb.replaceWith(facts([row(svg('trend'),'Presence before',pct(c.presence_before)),row(svg('trend'),'Presence now',pct(c.presence_after)),
    row(svg('quote'),'Citations',cites.length?String(cites.length):''),row(svg('spark'),'Engines citing',logos(cites.map(function(s){return s.engine;}).filter(function(e,i,x){return x.indexOf(e)===i;})))]));
  // other contents of the same audience slice, as in "Latest" of the source
  var lat=q('[data-slot=hover-preview-trigger]',b).closest('.border-t'),same=D.contents.filter(function(x){return x.id!==c.id&&c.slice&&x.slice===c.slice;}).slice(0,6);
  if(!same.length)lat.remove();else{q('span[data-slot=text]',lat).textContent='Same audience slice';var wrap=q('[data-slot=hover-preview-trigger]',lat).parentNode,tp=q('[data-slot=hover-preview-trigger]',wrap).cloneNode(true);wrap.innerHTML='';
    same.forEach(function(x){var t=tp.cloneNode(true),im=q('img',t);t.setAttribute('data-sd-thumb',x.id);t.title=x.title;t.setAttribute('role','button');t.tabIndex=0;t.setAttribute('aria-label',x.title);
      if(x.image_url)h.setImg(im,x.image_url,x.title);else h.pending(im,x.title);wrap.appendChild(t);});}
  var p=pubSection(c,D);return p?[a.el,p,b]:[a.el,b];},
performance:function(c,D){return ST.perf?ST.perf.view(c,D,KIT):[state('The charts could not be loaded. Close and open the content again.')];},
why: function(c,D){return ST.evidence.why(c,D);},
more:function(c,D){var all=ST.order(D.contents.filter(function(x){return x.id!==c.id;})).slice(0,30);if(!all.length)return [state('No other content in this workspace yet.')];
  var m=make('more'),g=q('.grid',m),tp=g.firstElementChild;g.setAttribute('data-sd-more-grid','');g.innerHTML='';
  all.forEach(function(x){var b=tp.cloneNode(true),im=q('img',b),cap=q('[data-slot=video-caption]',b),n=(D.citesOf[x.id]||[]).length;
    b.setAttribute('data-sd-thumb',x.id);b.setAttribute('aria-label','Open '+x.title);b.title=x.title;g.appendChild(b);
    if(x.image_url)h.setImg(im,x.image_url,x.title);else h.pending(im,x.title);
    cap.innerHTML='<b></b><i>'+svg('quote','size-3')+'</i>';q('b',cap).textContent=x.title;q('i',cap).appendChild(d.createTextNode((x.kind==='post'?'Post':'Article')+' · '+n+(n===1?' citation':' citations')));});
  return [m];},
text:function(c){var v=ST.doc.cached(c.id);if(v==='')return [state('The text of this content is not written yet.')];
  var t=make('text'),p=q('p',t),b=q('button',t);b.setAttribute('data-sd-act','copytext');
  if(v==null){p.textContent='Loading the text…';p.classList.add('text-muted-foreground');b.disabled=true;ST.doc.body(c.id).then(function(v){if(cur!==c.id||tab!=='text')return;if(v===false)p.textContent='The text could not be loaded right now. Close and open the content again.';else paintView();});}
  else p.replaceWith(ST.doc.render(v,c.kind==='post'));
  return [t];},
folders:null};
// the drawer's own pieces, lent to the Performance and Why views so they look like the rest of the drawer
var KIT={section:function(t,s){return section(t,s);},facts:function(r,o){return facts(r,o);},row:function(a,b,c){return row(a,b,c);},svg:function(k,c){return svg(k,c);},logos:function(e){return logos(e);},state:function(t){return state(t);},repaint:function(id,t){if(cur===id&&tab===t)paintView();}};
function pubSection(c,D){var pub=D.pubsOf[c.id]||[];if(!pub.length)return null;
  var a=section('Publications',function(st){var sp=qa(':scope>span',st),live=pub.filter(function(p){return p.status==='live';}).length;sp[0].style.background=live?DOT.published:DOT.planned;if(!live)sp[0].classList.remove('live-dot');
    sp[1].textContent=live+' live';sp[2].textContent='· '+pub.length+' in total';sp[3].remove();});
  a.list.appendChild(facts(pub.map(function(p){var v=p.url&&p.status==='live'?link(p.url,h.domain(p.url)||'Open'):(p.status==='scheduled'?'Scheduled '+h.day(p.published_at):p.status==='failed'?'Failed':'');
    return row(h.platformMark(p.platform),h.platformName(p.platform)+(p.canonical?' · Canonical':''),v);}),true));return a.el;}
VIEW.folders=function(c){var f=folderOf(c.id),out=[];
  if(f){var a=section('Folder');var r=row(ST.folderSvg?ST.folderSvg(f.icon||'folder'):svg('folder'),f.name,null),btn=d.createElement('button');btn.type='button';btn.className='text-caption font-medium text-info underline';btn.textContent='Open folder';btn.setAttribute('data-sd-act','openfolder');
    var v=qa(':scope>span',r)[2];v.innerHTML='';v.appendChild(btn);a.list.appendChild(facts([r],true));out.push(a.el);}
  out.push(state(f?'Move this content to another folder to group it differently.':'Save this content to a folder to group it with related contents and find it in one click.',f?'Change folder':'Save to folder',function(e){picker(e.currentTarget);}));return out;};

// ---------- filling ----------
function paintTabs(){qa('[data-sd-tab]',dlg).forEach(function(b){var k=b.getAttribute('data-sd-tab'),n=(k===tab?P.tabOn:P.tabOff).cloneNode(true);n.lastChild.textContent=b.lastChild.textContent;n.setAttribute('data-sd-tab',k);n.id='uw-tab-'+k;n.setAttribute('aria-controls','uw-content-panel');b.replaceWith(n);});}
function paintView(){var c=S.data&&S.data.byId[cur];if(!c)return;var box=d.createElement('div');box.className='flex w-full flex-col gap-3';box.setAttribute('role','tabpanel');box.setAttribute('aria-label',TABS.filter(function(t){return t[0]===tab;})[0][1]);
  // repainted for the same content and tab (a data refresh): the list keeps its scroll position
  // a newly opened tab plays its entrance (its charts included); a refresh of the same tab stays still
  var k=cur+'|'+tab,same=P.scroller._k===k,keep=same?P.scroller.scrollTop:0;if(!same)box.classList.add('tt-sd-enter');
  // a view that fails never blocks the drawer: it shows a short note in its place and the rest keeps working
  var nodes;if(!VIEW[tab])tab='details';try{nodes=VIEW[tab](c,S.data);var extra=ST.evidence.extra(tab,c,S.data);nodes.splice(['details','performance','folders'].includes(tab)?1:0,0,...extra);}catch(err){if(window.console)console.error('[Drawer view]',tab,err);nodes=[state('This view could not be drawn for this content.')];}
  box.dataset.contentTab=tab;box.id='uw-content-panel';box.setAttribute('aria-labelledby','uw-tab-'+tab);
  nodes.forEach(function(n){box.appendChild(n);});P.scroller.replaceChildren(box);P.scroller.scrollTop=keep;P.scroller._k=k;}
function fill(){var D=S.data,c=D&&D.byId[cur];if(!c){close();return;}var pub=ST.canonical(c),plat=c.primary_platform||(pub&&pub.platform),live=pub&&pub.url&&pub.status==='live';
  var dt=q('[data-slot=dialog-title]',dlg);if(dt)dt.textContent=c.title;
  var dd=q('[data-slot=dialog-description]',dlg);if(dd)dd.textContent='Content details';
  // stage: painted again only for another content or a changed one, so its scroll position is kept
  var fr=q('[data-sd-frame]',dlg),key=S.ws+'|'+c.id+'|'+(c.updated_date||'')+'|'+c.kind;
  P.left.dataset.kind=c.kind==='post'?'post':'article';
  var ch=q('[data-sd-card-head] h3',dlg),cl=q('[data-sd-card-logo]',dlg);if(ch)ch.textContent=c.kind==='post'?'Post preview':'Article preview';
  if(cl){var lh=pub&&pub.url?h.domain(pub.url):'';h.setImg(cl,lh?h.favicon(lh):h.platformLogo(plat),'');}
  if(fr&&fr._k!==key){fr._k=key;fr.dataset.kind=c.kind==='post'?'post':'article';fr.replaceChildren(ST.doc.stage(c,D));fr.scrollTop=0;}
  // floating actions and header
  var L=list(),i=L.map(function(x){return x.id;}).indexOf(cur);
  var prv=act('prev'),nxt=act('next'),dwn=act('download'),sav=act('save');
  if(prv){prv.disabled=i<=0;prv.setAttribute('aria-label',i<=0?'Previous, first of the list':'Previous');}
  if(nxt){nxt.disabled=i<0||i>=L.length-1;nxt.setAttribute('aria-label',i>=L.length-1?'Next, last of the list':'Next');}
  dwn=dwn||act('cover');if(dwn){dwn._download=null;dwn.setAttribute('aria-label','Download cover');dwn.setAttribute('data-sd-act','download');dwn.disabled=!c.image_url;dwn.title=c.image_url?'Download cover':'No cover to download';}
  qa('[data-sd-act]',dlg).forEach(function(button){if(button!==dwn&&button.getAttribute('aria-label'))button.title=button.getAttribute('aria-label');});
  // the texts of the neighbours are fetched ahead, so moving through the list is instant
  [L[i-1],L[i+1]].forEach(function(x){if(x)ST.doc.body(x.id);});
  if(sav)sav.setAttribute('aria-pressed',folderOf(c.id)?'true':'false');
  qa('[data-sd-act=link]',dlg).forEach(function(b){b.disabled=!live;});
  var hi=q('[data-testid="website avatar"]',dlg),host=pub&&pub.url?h.domain(pub.url):'';
  if(hi){h.setImg(hi,host?h.favicon(host):h.platformLogo(plat),'');hi.setAttribute('data-sd-logo','');}
  var t=q('[data-slot=entity-header-title]',dlg);if(t){t.textContent=c.title;t.title=c.title;}
  var hl=q('[data-slot=entity-header-text] a',dlg);
  if(hl){
    if(live){hl.href=pub.url;hl.target='_blank';}else{hl.removeAttribute('href');hl.removeAttribute('target');}
    var hlt=q('.truncate',hl);if(hlt)hlt.textContent=host||h.platformName(plat)||'Not published';
    qa('svg',hl).forEach(function(s){s.style.display=live?'':'none';});
  }
  var meta=q('[data-slot=flag]',dlg);if(meta&&meta.parentNode){meta.parentNode.lastChild.textContent=ST.STATUS[c.status]||c.status;meta.parentNode.lastChild.title='';meta.innerHTML='<span class="tt-st2-sdot" data-s="'+({published:'live',scheduled:'scheduled',in_review:'review'})[c.status]+'" style="margin:0"></span>';}
  var op=q('[data-sd-act=open]',dlg);if(op){var lab=c.kind==='post'?'Open post':'Open article';op.lastChild.textContent=lab;op.disabled=!live;
    op.setAttribute('aria-label',live?lab:lab+', not published yet');op.title=live?'':'Not published yet';}
  paintView();}
function act(k){return q('[data-testid="drawer floating actions"] [data-sd-act='+k+']',dlg);}
function confirm(b){var l=qa('.icon-morph-layer',b);if(l.length<2)return;l[0].removeAttribute('data-shown');l[1].setAttribute('data-shown','true');clearTimeout(b._t);b._t=setTimeout(function(){l[1].removeAttribute('data-shown');l[0].setAttribute('data-shown','true');},1400);}
function copy(t){return navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject();}

// ---------- actions ----------
// The close button, the backdrop and (wider screens) any click beside the two blocks close the drawer. Handled first, on
// the window, so no other script of the page (which also reacts to close buttons and backdrops) can swallow the click.
function cap(e){if(!root||!root.isConnected||pick||dragMoved)return;var t=e.target;if(!t||!t.closest||!root.contains(t))return;

  var onX=t.closest('[data-sd-act=close]');
  var beside=t===root||t===root.firstElementChild;
  if(onX||beside){e.preventDefault();e.stopPropagation();close();}}
function onClick(e){if(dragMoved){e.preventDefault();e.stopPropagation();return;}
  // phones: a tap on the article behind the raised sheet lowers the sheet, so the article shows in full
  if(innerWidth<=900&&e.target.closest('[data-sd-left]')&&!e.target.closest('button,a,input,textarea,[role=tablist],[data-sd-thumb]')){var ms=q('.drawer-mobile-sheet',dlg);if(ms&&ms.getAttribute('data-mobile-stage')==='expanded'){setStage(ms,false);return;}}
  var th=e.target.closest('[data-sd-thumb]');if(th){e.preventDefault();go(th.getAttribute('data-sd-thumb'));return;}
  var tb=e.target.closest('[data-sd-tab]');if(tb){tab=tb.getAttribute('data-sd-tab');var ms=tb.closest('.drawer-mobile-sheet');if(ms&&innerWidth<=900)setStage(ms,true);paintTabs();paintView();var active=q('[data-sd-tab='+tab+']',dlg);active?.focus({preventScroll:true});active?.scrollIntoView({block:'nearest',inline:'nearest'});return;}
  var b=e.target.closest('[data-sd-act]');if(!b||b.disabled)return;var k=b.getAttribute('data-sd-act'),c=S.data&&S.data.byId[cur];if(!c)return;var pub=ST.canonical(c);
  if(k==='close')close();
  else if(k==='prev'||k==='next'){var L=list(),i=L.map(function(x){return x.id;}).indexOf(cur)+(k==='next'?1:-1);if(L[i])go(L[i].id);}
  else if(k==='link'){copy(pub.url).then(function(){confirm(b);h.toast('Link copied');},function(){h.toast('The link could not be copied.','error');});}
  else if(k==='copy'){copy(c.title+(pub&&pub.url&&pub.status==='live'?'\n'+pub.url:'')).then(function(){confirm(b);h.toast('Copied');},function(){h.toast('This could not be copied.','error');});}
  else if(k==='copytext'){copy(ST.doc.plain(ST.doc.cached(cur)||'')).then(function(){h.toast('Text copied');},function(){h.toast('This could not be copied.','error');});}
  else if(k==='download'&&c.image_url){
    var url=new URL(c.image_url,location.href);if(!/^https?:$/.test(url.protocol))return;
    var requestKey=b._download=Symbol();b.disabled=true;fetch(url,{credentials:'omit'}).then(function(r){if(!r.ok)throw Error();return r.blob();}).then(function(blob){
      if(b._download!==requestKey||cur!==c.id)return;if(!/^image\/(png|jpeg|webp|avif|gif)$/i.test(blob.type))throw Error();
      var a=d.createElement('a');a.href=URL.createObjectURL(blob);a.download=(c.title.replace(/[^a-z0-9_-]+/gi,'-').slice(0,90)||'cover')+'.'+blob.type.split('/')[1];d.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},30000);confirm(b);
    }).catch(function(){if(b._download!==requestKey||cur!==c.id)return;h.toast('Download unavailable. Click again to open the cover and save it manually.','error');b.title='Open cover';b.setAttribute('aria-label',b.title);b.setAttribute('data-sd-act','cover');}).finally(function(){if(b._download===requestKey)b.disabled=false;});}
  else if(k==='cover'&&c.image_url){var cover=new URL(c.image_url,location.href);if(/^https?:$/.test(cover.protocol))window.open(cover.href,'_blank','noopener');}
  else if(k==='save')picker(b);
  else if(k==='open'){if(pub&&pub.url)window.open(pub.url,'_blank','noopener');}
  else if(k==='read'){var reading=dlg.toggleAttribute('data-reading');b.setAttribute('aria-pressed',String(reading));b.setAttribute('aria-label',reading?'Restore preview':'Expand preview');b.focus({preventScroll:true});}
  else if(k==='openfolder'){var f=folderOf(cur);if(f){S.folder='f:'+f.id;close();if(ST.refreshHead)ST.refreshHead();ST.repaint();}}
  else if(k==='sheet'){var as=b.closest('.drawer-mobile-sheet');setStage(as,as.getAttribute('data-mobile-stage')!=='expanded');}}
function onKey(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(pick)closePick();else if(dlg.hasAttribute('data-reading'))q('[data-sd-act=read]',dlg).click();else close();return;}
  if(/^Arrow(Left|Right)$/.test(e.key)&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!e.target.closest('[role=tablist]')&&!pick){var b=act(e.key==='ArrowRight'?'next':'prev');if(b&&!b.disabled){e.preventDefault();b.click();}}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-sd-thumb]:not(button)')){e.preventDefault();go(e.target.getAttribute('data-sd-thumb'));}
  if(/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)&&e.target.closest('[role=tablist]')){e.preventDefault();var i=TABS.findIndex(t=>t[0]===tab)+(e.key==='ArrowRight'?1:TABS.length-1);var next=e.key==='Home'?0:e.key==='End'?TABS.length-1:i%TABS.length;q('[data-sd-tab='+TABS[next][0]+']',dlg).click();}}
function go(id){closePick();cur=id;fill();}

// ---------- folder picker of the source ----------
function picker(anchor){closePick();var c=S.data.byId[cur],wrap=d.createElement('div');wrap.className='tt-st2-pop tt-sd-pick';var p=make('picker');wrap.appendChild(p);
  var sr=q('.sr-only p',p);if(sr)sr.textContent=c.title;var inp=q('input[type=search]',p),sec=q('section',p),rowT=q('[class*="group/row"]',sec).cloneNode(true),box=q('[class*="group/row"]',sec).parentNode,cf=folderOf(cur);
  inp.placeholder='Search folders…';inp.setAttribute('aria-label','Search folders');
  function rows(){var s=inp.value.trim().toLowerCase(),fs=(S.data.folders||[]).filter(function(f){return f.name&&(!s||f.name.toLowerCase().indexOf(s)>=0);});box.innerHTML='';
    if(!fs.length){var e=d.createElement('p');e.className='px-2 py-3 text-micro text-muted-foreground';e.textContent=s?'No folder named like this. Press New to create it.':'No folder yet. Type a name and press New.';box.appendChild(e);return fs;}
    fs.forEach(function(f){var r=rowT.cloneNode(true),b=q('button',r),ic=q('.rounded-md',r),nm=q('[data-slot=text]',r),ct=qa(':scope>span[data-slot=text]',r)[0],on=cf&&cf.id===f.id;
      b.setAttribute('aria-label','Select '+f.name);b.setAttribute('data-sd-f',f.id);if(ic)ic.innerHTML=ST.folderSvg?ST.folderSvg(f.icon||'folder'):svg('folder');nm.textContent=f.name;
      if(ct){ct.setAttribute('data-sd-count','');if(on){ct.innerHTML=svg('check','size-3.5');ct.setAttribute('aria-label','Current folder');}else ct.textContent=String((f.content_ids||[]).length);}
      if(on){r.setAttribute('data-sd-on','');b.setAttribute('aria-current','true');}box.appendChild(r);});return fs;}
  function create(){var n=inp.value.trim().slice(0,40);if(!n){inp.focus();inp.placeholder='Name the new folder';return;}closePick();ST.folderNew(n,{content:cur});setTimeout(fill,0);confirm(act('save'));}
  function move(id){if(cf&&cf.id===id){closePick();h.toast('Already in '+cf.name);return;}closePick();ST.folderMove(cur,id);setTimeout(fill,0);confirm(act('save'));}
  rows();inp.addEventListener('input',rows);
  inp.addEventListener('keydown',function(e){if(e.key!=='Enter')return;e.preventDefault();var fs=rows();if(fs.length===1&&inp.value.trim())move(fs[0].id);else create();});
  q('[data-testid="bookmark board picker create"]',p).addEventListener('click',create);q('[aria-label="Close folder picker"]',p).addEventListener('click',closePick);
  p.addEventListener('click',function(e){var b=e.target.closest('[data-sd-f]');if(b)move(b.getAttribute('data-sd-f'));});
  p.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePick();anchor.focus();}});
  d.body.appendChild(wrap);pick={el:wrap,anchor:anchor};
  var r=anchor.getBoundingClientRect(),W=Math.min(360,innerWidth-24),H=Math.min(p.offsetHeight||360,innerHeight-24),x,y,side='right';
  if(innerWidth<=900){x=(innerWidth-W)/2;y=innerHeight-H-12;side='top';}
  else if(r.right+8+W<=innerWidth-12){x=r.right+8;y=r.top+r.height/2-H/2;}
  else if(r.left-8-W>=12){x=r.left-8-W;y=r.top+r.height/2-H/2;side='left';}
  else{x=r.left+r.width/2-W/2;y=r.bottom+8;side='bottom';if(y+H>innerHeight-12)y=r.top-8-H;}
  x=Math.max(12,Math.min(x,innerWidth-W-12));y=Math.max(12,Math.min(y,innerHeight-H-12));
  wrap.style.left=x+'px';wrap.style.top=y+'px';p.setAttribute('data-side',side);
  function fitPicker(){var v=window.visualViewport,top=v?.offsetTop||0,height=v?.height||innerHeight,w=v?.width||innerWidth;
    p.style.setProperty('--picker-available-height',Math.max(0,height-24)+'px');var rect=anchor.getBoundingClientRect();
    wrap.style.left=Math.max(12,Math.min(w-p.offsetWidth-12,innerWidth<=900?(w-p.offsetWidth)/2:x))+'px';
    wrap.style.top=(top+Math.max(12,Math.min(height-p.offsetHeight-12,innerWidth<=900?height:rect.top-top+(rect.height-p.offsetHeight)/2)))+'px';}
  fitPicker();var ro=new ResizeObserver(fitPicker);ro.observe(p);window.visualViewport?.addEventListener('resize',fitPicker);pick.cleanup=function(){ro.disconnect();window.visualViewport?.removeEventListener('resize',fitPicker);};
  setTimeout(function(){if(pick?.el!==wrap)return;inp.focus({preventScroll:true});d.addEventListener('pointerdown',outside,true);});}
function outside(e){if(pick&&!pick.el.contains(e.target)&&!pick.anchor.contains(e.target))closePick();}
function closePick(){if(!pick)return;pick.cleanup?.();pick.el.remove();pick.anchor.focus({preventScroll:true});pick=null;d.removeEventListener('pointerdown',outside,true);}

// ---------- open / close ----------
var outT=0,openSeq=0;
function close(){openSeq++;if(!root||!root.isConnected||root.hasAttribute('data-out')){cur=null;return;}closePick();if(P.scroller)P.scroller._k=null;window.removeEventListener('click',cap,true);var r=root;r.setAttribute('data-out','');
  if(!d.querySelector('.tt-day:not([data-out])'))d.documentElement.style.overflow='';
  clearTimeout(outT);outT=setTimeout(function(){r.remove();r.removeAttribute('data-out');},170);if(back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}cur=null;}
ST.closeContent=close;
ST.openContent=function(id){if(!id)return;var seq=++openSeq,origin=d.activeElement,ws=window.ttWS?.cur()?.id;
  Promise.all([load(),ST.ensureContent(id)]).then(function(result){if(seq!==openSeq||ws!==window.ttWS?.cur()?.id)return;
    if(!result[1])throw Error('Content not available');
    if(!root?.isConnected)back=origin;cur=id;if(!root)build();
    // reopened while it was fading out: it is put back for good
    if(root.hasAttribute('data-out')){clearTimeout(outT);root.removeAttribute('data-out');root.remove();}
    var shown=root.isConnected;if(!shown){tab='details';paintTabs();dlg.removeAttribute('data-reading');var read=q('[data-sd-act=read]',dlg);read.setAttribute('aria-pressed','false');read.setAttribute('aria-label','Expand preview');}
    // Keep the article visible on the first frame. Details expand on demand.
    var as=q('.drawer-mobile-sheet',dlg);if(as&&!shown)setStage(as,false);
    // the drawer is put on screen first, then filled: a problem in one part never leaves the click without a drawer
    if(!shown){d.body.appendChild(root);d.documentElement.style.overflow='hidden';window.addEventListener('click',cap,true);}
    fill();
    if(!shown)try{dlg.focus({preventScroll:true});}catch(e){};
  }).catch(function(){if(seq!==openSeq||ws!==window.ttWS?.cur()?.id)return;if(root?.isConnected&&cur===id)close();else if(!root?.isConnected){root=null;dlg=null;cur=null;}h.toast('Could not open this content. Click it again to retry.','error');});};
// The drawer is prepared as soon as the Strategist has its data (not when the page happens to be idle, which on a
// busy page could be much later), and the texts of the first contents of the list are fetched in one request.
// Pointing at or touching a row fetches its text too, so a content opens with everything already there.
function warm(){load().then(function(){if(!root)build();}).catch(function(){if(!root?.isConnected){root=null;dlg=null;}});}
var warmed=null;
function ahead(){if(!S.data||warmed===S.data)return;warmed=S.data;warm();
  ST.doc.prefetch(ST.order(S.data.contents.filter(ST.match)).slice(0,16).map(function(c){return c.id;}));}
function near(e){var t=e.target&&e.target.closest&&e.target.closest('[data-st-id],[data-st-open],[data-st-chip],[data-card-id]');if(!t)return;
  var id=t.getAttribute('data-st-id')||t.getAttribute('data-st-open')||t.getAttribute('data-st-chip')||t.getAttribute('data-card-id');
  if(id&&S.data&&S.data.byId[id]){warm();ST.doc.body(id);}}
d.addEventListener('pointerover',near,{passive:true});d.addEventListener('pointerdown',near,{passive:true,capture:true});
// the drawer follows the data: a folder change or a reload repaints it; a content opened elsewhere is not disturbed
var rep=ST.repaint;ST.repaint=function(){rep.apply(this,arguments);ahead();if(root&&root.isConnected&&cur)fill();};
setTimeout(ahead,0);
})();
