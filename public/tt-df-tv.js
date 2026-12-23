(function(){
// Defense: the team at work, laid out on the provided TV page (public/tt-parts/df-tv.html). Left, the eight agents
// (Daily AI Squad folds its four) on a pill that slides from agent to agent, and the Alerts button at the bottom.
// Centre, the agent's work written like the AI chat. Beside it, the TV's own rail: previous and next agent, the agent,
// its workflow, the content preview, the download and the link. Right, its panel. A mission opens its workflow in the
// TV modal. The address always says where the visitor is (?mode=<agent>&mission=<mission>).
if(window.ttDfTv)return;
var d=document,T=null,loading=null,root=null,page=null,view=null,model=null,raw=null,sel='research',fold=true,wsId=null,timer=null,busy=false,err='',shown=false,size='l',ro=null;
var ORDER=['research','strategy','writer','promoter','techseo','visibility','community','authority'];
var want=(function(){try{var p=new URLSearchParams(location.search),m=p.get('mode');return {mode:ORDER.indexOf(m)>=0?m:null,mission:null};}catch(e){return {};}})();
if(want.mode)sel=want.mode;
function mk(h){var w=d.createElement('div');w.innerHTML=h;return w.firstElementChild;}
function S(p){return '<svg viewBox="0 0 18 18" width=18 height=18 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var CHEV='<svg class=tt-dfn-cv viewBox="0 0 12 12" width=12 height=12 fill=currentColor aria-hidden=true><path d="M6 8.5a.75.75 0 0 1-.53-.22L2.47 5.28a.75.75 0 0 1 1.06-1.06L6 6.69l2.47-2.47a.75.75 0 1 1 1.06 1.06l-3 3A.75.75 0 0 1 6 8.5z"/></svg>';
function load(){if(T)return Promise.resolve(T);if(loading)return loading;
  var get=function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.text():'';});};
  loading=Promise.all([get('/tt-parts/df-tv.html?v=1'),get('/tt-df-tv.css?v=1'),get('/tt-df-tv3.css?v=12'),get('/tt-df-tv4.css?v=10'),get('/tt-df-tv5.css?v=1')]).then(function(r){if(!r[0])throw new Error('templates');
    var b=d.createElement('div');b.innerHTML=r[0];var t={};[].forEach.call(b.querySelectorAll('template[data-df]'),function(x){t[x.getAttribute('data-df')]=x.innerHTML;});
    var s=d.createElement('style');s.id='tt-df-tv-css';s.textContent=r[1]+'\n'+r[2]+'\n'+r[3]+'\n'+r[4];d.head.appendChild(s);T=t;return t;});
  loading.catch(function(){loading=null;});return loading;}
function agent(k){return model?model.agents.filter(function(a){return a.k===k;})[0]:Object.assign({missions:[],live:false,next:null,last:null},window.ttDfModel.agents.filter(function(a){return a.k===k;})[0]);}
function empty(){return {agents:ORDER.map(agent),all:[],contents:{},pubsOf:{},runs:[],sources:[]};}
function group(){return page.querySelector('[data-testid="scroll modes"]');}

// ---------- left: the team ----------
function row(a){var b=mk(T['mode-off']);b.setAttribute('data-dfa-host','');b.querySelector('svg').outerHTML='<span class=tt-dfn-ic>'+window.ttDfIcons.svg(a.k,'size-4.5')+'<i class=tt-dfn-dot></i></span>';
  var lb=b.querySelector('span:not(.tt-dfn-ic)');lb.textContent=a.n;lb.classList.add('tt-dfn-tx');
  // the plan each agent comes with, tagged like "Soon"
  var pl=PLAN[a.k];if(pl)lb.insertAdjacentHTML('afterend','<span class="tt-dfn-pl"'+(locked(a.k)?'':' hidden')+'>'+pl+'</span>');return b;}
var PLAN={techseo:'Pro',visibility:'Pro',community:'Business',authority:'Business'};
var PITCH={techseo:'Makes your site the one AI engines read first',visibility:'Wins you a place in every AI answer',community:'Gets you recommended where buyers talk',authority:'Earns the citations AI engines trust'};
// the account's plan (/api/credits): Pro includes the Pro agents, Business includes all of them
var PACK=null;
function locked(k){var p=PLAN[k];if(!p)return false;return !(PACK==='business'||(p==='Pro'&&PACK==='pro'));}
(function go(n){Promise.resolve(typeof window.ttToken==='function'?ttToken():null).then(function(t){if(!t){if(n<20)setTimeout(function(){go(n+1);},300);return;}
  return fetch('/api/credits',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(v){PACK=(v&&v.pack)||'free';
    if(page&&page.isConnected){mark();[].forEach.call(group().querySelectorAll('[data-df-ag]'),function(b){var pl=b.querySelector('.tt-dfn-pl');if(pl)pl.hidden=!locked(b.getAttribute('data-df-ag'));});}});}).catch(function(){});})(0);
function nav(){var g=group(),ind=g.firstElementChild;g.innerHTML='';ind.className='tt-dfn-ind';ind.removeAttribute('style');g.appendChild(ind);g.setAttribute('aria-label','The team');
  var head=row({k:'squad',n:'Daily AI Squad'});head.classList.add('tt-dfn-sq');head.setAttribute('data-df-fold','');head.removeAttribute('aria-pressed');head.insertAdjacentHTML('beforeend',CHEV);g.appendChild(head);
  var sub=d.createElement('div');sub.className='tt-dfn-sub';var inner=d.createElement('div');sub.appendChild(inner);g.appendChild(sub);
  ORDER.forEach(function(k){var a=agent(k),b=row(a);b.setAttribute('data-df-ag',k);(a.sq?inner:g).appendChild(b);});
  mark();}
function mark(){var g=group(),sqLive=0;
  ORDER.forEach(function(k){var a=agent(k),b=g.querySelector('[data-df-ag="'+k+'"]'),on=k===sel;b.setAttribute('aria-pressed',on?'true':'false');b.toggleAttribute('data-live',!!a.live);
    // the dark hover card only on an agent the account's plan does not include yet: one line that makes it worth it
    if(locked(k))b.title=PITCH[k];else b.removeAttribute('title');
    if(a.live){b.setAttribute('data-anim','loop');if(a.sq)sqLive++;}else if(b.getAttribute('data-anim')==='loop')b.removeAttribute('data-anim');});
  var head=g.querySelector('[data-df-fold]');head.setAttribute('aria-expanded',fold?'true':'false');head.toggleAttribute('data-live',sqLive>0);head.removeAttribute('title');
  g.querySelector('.tt-dfn-sub').toggleAttribute('data-open',fold);place();}
function place(){var g=page&&group();if(!g||!g.offsetParent)return;var ind=g.firstElementChild,b=g.querySelector('[data-df-ag="'+sel+'"]');
  if(size!=='s'&&!fold&&b.closest('.tt-dfn-sub'))b=g.querySelector('[data-df-fold]');
  var r=g.getBoundingClientRect(),br=b.getBoundingClientRect();if(!br.width)return;
  ind.style.width=br.width+'px';ind.style.height=br.height+'px';ind.style.transform='translate('+(br.left-r.left+g.scrollLeft)+'px,'+(br.top-r.top+g.scrollTop)+'px)';
  if(!ind.hasAttribute('data-on'))requestAnimationFrame(function(){ind.setAttribute('data-on','');});}
function follow(ms){var t0=performance.now();(function f(){place();if(performance.now()-t0<ms)requestAnimationFrame(f);})();}

// ---------- the rail beside the work ----------
var RI={flow:window.ttDfCard.icons.flow,report:S('<path d="M1.75 9S4.5 3.75 9 3.75 16.25 9 16.25 9 13.5 14.25 9 14.25 1.75 9 1.75 9z"/><circle cx="9" cy="9" r="2.25"/>'),down:S('<path d="M9 2.75v8.5M5.25 7.75L9 11.5l3.75-3.75M2.75 15.25h12.5"/>'),link:S('<path d="M7.5 10.5a3 3 0 0 0 4.25 0l2.5-2.5a3 3 0 0 0-4.25-4.25l-.75.75M10.5 7.5a3 3 0 0 0-4.25 0l-2.5 2.5a3 3 0 0 0 4.25 4.25l.75-.75"/>')};
function cur(a){return a.missions.filter(function(m){return m.status==='live';})[0]||a.last||null;}
function curContent(a){var m=a.missions.filter(function(x){return x.content&&x.status!=='scheduled';})[0];return m&&model&&model.contents[m.content]?m.content:null;}
function railSetup(r){var tr=r.querySelector('[data-testid="scroll action track"]');if(tr)tr.remove();
  var adv=r.querySelector('[data-testid="scroll action advertiser"]');adv.removeAttribute('data-testid');adv.setAttribute('data-df-act','agent');adv.setAttribute('data-dfa-host','');adv.querySelector('[data-slot=avatar]').classList.add('tt-dfr-av');
  [['like','flow','Open the workflow',RI.flow],['save','report','Daily report of the whole team',RI.report],['download','csv','Download the missions',RI.down],['share','link','Copy the link to this page',RI.link]].forEach(function(x){var b=r.querySelector('[data-testid="scroll action '+x[0]+'"]');if(!b)return;
    b.removeAttribute('data-testid');b.removeAttribute('aria-haspopup');b.removeAttribute('aria-pressed');b.setAttribute('data-df-act',x[1]);b.setAttribute('aria-label',x[2]);if(x[1]!=='flow')b.title=x[2];b.querySelector('span').innerHTML=x[3];
    b.insertAdjacentHTML('beforeend','<span class="tt-dfr-n text-caption tabular-nums"></span>');});
  // no previous/workspace arrows: the agent strip sits alone at the bottom of the rail
  var arrows=r.querySelector('[data-testid="scroll ad arrows"]');if(arrows)arrows.remove();
  // hovering the workflow button lists the agent's missions; a click on the button still opens the current one
  var fb=r.querySelector('[data-df-act=flow]');if(fb&&window.ttDfRailPop)ttDfRailPop.bind(fb,function(){return agent(sel);},openFlow);}
function rail(){var r=page.querySelector('[data-testid="scroll desktop rail"]'),a=agent(sel),i=ORDER.indexOf(sel),m=cur(a),cid=curContent(a);
  var adv=r.querySelector('[data-df-act=agent]');adv.setAttribute('aria-label',a.n+' · '+a.role);adv.title=a.n;adv.querySelector('[data-slot=avatar]').innerHTML=window.ttDfIcons.svg(a.k);adv.toggleAttribute('data-live',!!a.live);if(a.live)adv.setAttribute('data-anim','loop');else adv.removeAttribute('data-anim');
  var set=function(k,dis,n){var b=r.querySelector('[data-df-act='+k+']');if(!b)return;b.disabled=!!dis;b.querySelector('.tt-dfr-n').textContent=n==null?'':n;};
  set('flow',!m&&!a.next,a.missions.filter(function(x){return x.status!=='scheduled';}).length||'');set('report',false,'');set('csv',!a.missions.length,'');set('link',false,'');
}

// ---------- the address ----------
function url(mission){if(!shown)return;try{var u=new URL(location.href);u.searchParams.set('mode',sel);if(mission)u.searchParams.set('mission',mission);else u.searchParams.delete('mission');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}}
function clearUrl(){try{var u=new URL(location.href);u.searchParams.delete('mode');u.searchParams.delete('mission');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}}
function copyLink(){var done=function(){if(window.ttToast)ttToast('Link copied');};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(location.href).then(done,function(){});
  else{var i=d.createElement('textarea');i.value=location.href;d.body.appendChild(i);i.select();try{d.execCommand('copy');done();}catch(e){}i.remove();}}

// ---------- centre, panel, modal ----------
function paintAgent(){var a=agent(sel),M=model||empty();window.ttDfPanel.render(M,a);window.ttDfStream.show(a,M);rail();}
function select(k){if(window.ttDfFlow.isOpen())window.ttDfFlow.close(true);sel=k;var a=agent(k);if(a.sq&&!fold){fold=true;follow(320);}mark();url();
  var b=group().querySelector('[data-df-ag="'+k+'"]');if(size==='s'&&b&&b.scrollIntoView)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});paintAgent();}
function findM(id){return model&&model.all.filter(function(m){return m.id===id;})[0];}
if(window.ttDfTip)ttDfTip.resolve=function(id){var m=findM(id);return m?{m:m,a:agent(m.agent),model:model}:null;};
function openFlow(m){if(!m)return;if(m.agent!==sel){sel=m.agent;var a=agent(sel);if(a.sq)fold=true;mark();paintAgent();}
  window.ttDfFlow.open(null,agent(sel),m,{model:model||empty(),onClose:function(){url();}});url(m.id);}
// the Strategist's own drawer, fed with the same records when the Strategist has not been opened yet
function stIndex(v){v=JSON.parse(JSON.stringify(v));var by={},pr={},pub={},src={};
  v.contents.forEach(function(c){by[c.id]=c;pr[c.id]=[];pub[c.id]=[];src[c.id]=[];});
  (v.prompts||[]).forEach(function(p){if(pr[p.content_id])pr[p.content_id].push(p);});(v.publications||[]).forEach(function(p){if(pub[p.content_id])pub[p.content_id].push(p);});
  (v.sources||[]).forEach(function(s){if(s.content_id&&src[s.content_id]&&s.is_own)src[s.content_id].push(s);});
  v.byId=by;v.promptsOf=pr;v.pubsOf=pub;v.citesOf=src;v.demo=v.contents.some(function(c){return c.is_demo;});return v;}
function preview(id){var ST=window.ttST;if(!ST||!ST.openContent||!raw)return;var Sx=ST.S;if(!Sx.data||!Sx.data.byId||!Sx.data.byId[id]||Sx.ws!==wsId){Sx.ws=wsId;Sx.data=stIndex(raw);}
  if(window.ttDfFlow.isOpen())window.ttDfFlow.close(true);if(window.ttDfAlerts)ttDfAlerts.close();ST.openContent(id);}
function approve(id,b){var w=ws(),t=typeof window.ttToken==='function'?ttToken():null;if(!w)return;if(b)b.disabled=true;
  Promise.resolve(t).then(function(t){return fetch('/api/strategist',{method:'POST',cache:'no-store',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({ws:w.id,action:'approve',id:id})});})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(v){if(!r.ok)throw new Error(v.error||'Not approved. Try again.');return v;});})
    .then(function(v){apply(v);if(window.ttST&&ttST.S&&ttST.S.ws===wsId)ttST.S.data=stIndex(v);if(window.ttToast)ttToast('Approved · the Promoter schedules it');},function(e){if(b)b.disabled=false;if(window.ttToast)ttToast(e.message);});}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-df-flow],[data-df-preview],[data-df-approve]');if(!b||!b.closest('.tt-dftv,.tt-dfal,.tt-dfm'))return;e.preventDefault();
  if(b.hasAttribute('data-df-approve'))approve(b.getAttribute('data-df-approve'),b);
  else if(b.hasAttribute('data-df-preview'))preview(b.getAttribute('data-df-preview'));
  else openFlow(findM(b.getAttribute('data-df-flow')));});
d.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.tt-dfx-hit,[data-df-profile]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});

// ---------- data ----------
function ws(){return window.ttWS&&ttWS.cur&&ttWS.cur();}
function apply(v){if(trends&&trendsWs===wsId&&!v.trends)v.trends=trends;raw=v;model=window.ttDfModel.build(v);mark();if(!window.ttDfFlow.isOpen())paintAgent();else{rail();if(window.ttDfFlow.refresh)ttDfFlow.refresh(model);}if(window.ttDfAlerts)ttDfAlerts.update(model,wsId);}
// the trends of the workspace (Google Trends in its priority countries, what rises in its AI answers): read every 10 minutes at most
var trends=null,trendsWs=null,trendsAt=0;
function fetchTrends(){var w=ws();if(!w||(trendsWs===w.id&&Date.now()-trendsAt<6e5))return;var id=w.id;trendsAt=Date.now();if(trendsWs!==id)trends=null;trendsWs=id;
  Promise.resolve(typeof window.ttToken==='function'?ttToken():null).then(function(t){if(!t)throw new Error('auth');return fetch('/api/trends?ws='+encodeURIComponent(id),{headers:{authorization:'Bearer '+t}});})
    .then(function(r){return r.ok?r.json():null;}).then(function(v){if(!v||trendsWs!==id)return;trends=v;if(raw&&wsId===id){raw.trends=v;apply(raw);}},function(){trendsAt=0;});}
function fetchData(first){var w=ws(),t=typeof window.ttToken==='function'?ttToken():null;if(!w||busy)return;busy=true;fetchTrends();
  Promise.resolve(t).then(function(t){if(!t)throw new Error('auth');return fetch('/api/strategist?ws='+encodeURIComponent(w.id),{cache:'no-store',headers:{authorization:'Bearer '+t}});})
    .then(function(r){if(!r.ok)throw new Error('http');return r.json();}).then(function(v){busy=false;err='';var was=!model||wsId!==w.id;wsId=w.id;if(trends&&trendsWs===w.id)v.trends=trends;
      if(was||first){raw=v;model=window.ttDfModel.build(v);if(window.ttDfAlerts)ttDfAlerts.update(model,wsId);var k=want.mode;
        if(!k){var best=model.agents.filter(function(a){return a.live;})[0]||model.agents.slice().sort(function(x,y){return ((y.last&&y.last.start)||0)-((x.last&&x.last.start)||0);})[0];k=best&&best.last?best.k:sel;}
        select(k);want={};}
      else apply(v);},
      function(){busy=false;err='load';if(!model)select(sel);});}

function onClick(e){var b;
  if(e.target.closest('[data-df-profile]')){window.ttDfFlow.profile(agent(sel),model||empty());return;}
  if((b=e.target.closest('[data-df-fold]'))){fold=!fold;mark();follow(320);return;}
  if((b=e.target.closest('[data-df-ag]'))){var k=b.getAttribute('data-df-ag');if(k!==sel||window.ttDfFlow.isOpen())select(k);return;}
  if((b=e.target.closest('[data-df-act]'))){var act=b.getAttribute('data-df-act'),a=agent(sel),i=ORDER.indexOf(sel);
    if(act==='prev'&&i>0)select(ORDER[i-1]);else if(act==='next'&&i<ORDER.length-1)select(ORDER[i+1]);
    else if(act==='agent')window.ttDfFlow.profile(a,model||empty());else if(act==='flow')openFlow(cur(a)||a.next);
    else if(act==='report'){if(window.ttDfReport)ttDfReport.open(model||empty());}else if(act==='link')copyLink();else if(act==='csv')csv(a);}}
function csv(a){var cell=function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;},iso=function(t){return t?new Date(t).toISOString():'';};
  var rows=[['Agent','Mission','Planned','Start','End','Status','Deliverable','Why','Proofs']].concat(a.missions.map(function(m){return [a.n,m.title,iso(m.sched),m.status==='scheduled'?'':iso(m.start),m.status==='scheduled'?'':iso(m.end),m.status,m.deliverable,m.why,(m.proofs||[]).map(function(p){return p.url||p.label;}).join(' ')];}));
  var blob=new Blob([rows.map(function(r){return r.map(cell).join(',');}).join('\n')],{type:'text/csv'}),u=URL.createObjectURL(blob),x=d.createElement('a');x.href=u;x.download='usewok-'+a.k+'-missions.csv';d.body.appendChild(x);x.click();x.remove();setTimeout(function(){URL.revokeObjectURL(u);},1000);
  if(window.ttToast)ttToast(a.missions.length+' missions downloaded');}

// ---------- build ----------
function fit(){if(!root||!root.isConnected||!root.offsetParent)return;var w=root.clientWidth,s=w>=1180?'l':w>=760?'m':'s';
  // wide room: the team stays open beside the work; medium room: a rail of marks that opens on hover
  if(s!==size||root.getAttribute('data-w')!==s){size=s;root.setAttribute('data-w',s);root.toggleAttribute('data-rail',s==='m');if(s!=='m'&&navOpen)setNav(false);}
  // fills the screen down to its bottom edge, whatever interface size (page zoom) the account uses: the offset is
  // converted to the page's own units and the height follows the app's zoom-aware viewport height
  // exactly down to the bottom edge of the page panel: measured, never estimated (the theme's mobile tab bar
  // offset is set on every screen size, and used to leave an empty band under the page on computers)
  // The panel never scrolls under Defense (its scroll offset used to be subtracted from the height on every pass, which
  // shrank the page and left the empty band at the bottom); the height goes to the panel's inner bottom edge, then a
  // second measure corrects any difference left by zoom or rounding.
  // Tablet and computer: the page is pinned to the four edges of the page panel by CSS (data-fill), so it always
  // fills it exactly, whatever the zoom or the panel's padding: nothing is measured, nothing can leave a band.
  var mc=root.closest('.app-main-content');root.style.height='';
  if(s==='s'){root.removeAttribute('data-fill');if(mc){mc.style.overflow='';mc.style.position='';}}
  else{if(mc){mc.style.position='relative';mc.style.overflow='hidden';if(mc.scrollTop)mc.scrollTop=0;}root.setAttribute('data-fill','');}
  place();}
// medium room: the team is a rail of marks that opens over the work on hover, or on a click on the rail itself,
// and closes when the pointer leaves it or on a click anywhere else
var navOpen=false;
function setNav(on){if(!root||size!=='m')on=false;if(on===navOpen)return;navOpen=on;root.toggleAttribute('data-nav-open',on);follow(300);}
function navWire(){var nav=page.querySelector('nav[data-testid="scroll views"]');if(!nav)return;
  nav.addEventListener('mouseenter',function(){if(matchMedia('(hover:hover)').matches)setNav(true);});
  nav.addEventListener('mouseleave',function(){setNav(false);});
  nav.addEventListener('click',function(e){if(size==='s')return;if(!e.target.closest('button'))setNav(true);});
  d.addEventListener('pointerdown',function(e){if(navOpen&&!nav.contains(e.target))setNav(false);},true);}
function build(){root.innerHTML='';root.classList.remove('page-gutter');root.classList.add('tt-dftv');page=mk(T.shell);root.appendChild(page);
  var foot=page.querySelector('[data-testid="scroll shortcuts help"]');foot.parentNode.classList.remove('hidden');foot.parentNode.className='contents';window.ttDfAlerts.mount(foot);
  // the work sits in the reference TV frame itself (same 9:16 size, corners and shadow), without the video's dark surface
  var centre=page.querySelector('.flex-1.min-w-0'),tv=mk(T.tv);view=mk(T.view);view.removeAttribute('data-testid');view.classList.add('tt-dfv');tv.setAttribute('aria-label','Agent work');
  tv.classList.remove('surface-inverted','bg-surface-inverted-strong');tv.classList.add('tt-dfc');
  view.appendChild(tv);var r=mk(T.rail);railSetup(r);view.appendChild(r);var panel=mk(T.panel);panel.setAttribute('aria-label','Agent panel');view.appendChild(panel);centre.appendChild(view);
  window.ttDfStream.mount(tv);window.ttDfPanel.mount(panel,T,{onOpen:openFlow});if(window.ttDfFlow.preload)ttDfFlow.preload();
  page.addEventListener('click',onClick);nav();navWire();fit();select(sel);requestAnimationFrame(function(){fit();setTimeout(fit,300);});
  if(ro)ro.disconnect();if(window.ResizeObserver){ro=new ResizeObserver(function(){fit();});ro.observe(root);}}
// a countdown reaching zero reads the records again, so the next mission starts on screen by itself
d.addEventListener('tt-df-due',function(){if(shown)setTimeout(function(){fetchData();},1500);});
function show(r){if(r!==root){root=r;page=null;}shown=true;if(window.ttDfPromo){ttDfPromo.active(true);ttDfPromo.maybe();}load().then(function(){if(!page||!page.isConnected)build();else url();fit();var w=ws();if(!model||!w||w.id!==wsId)fetchData(true);
    clearInterval(timer);timer=setInterval(function(){var w2=ws();if(w2&&w2.id!==wsId)fetchData(true);},2000);clearTimeout(show.t);(function tick(){show.t=setTimeout(function(){fetchData();tick();},30000);})();},
  function(){r.innerHTML='<p style="padding:24px;color:var(--muted-foreground)">The Defense page could not be loaded. Reload the page to try again.</p>';});}
function hide(){clearInterval(timer);clearTimeout(show.t);if(window.ttDfAlerts)ttDfAlerts.close();if(window.ttDfPromo)ttDfPromo.active(false);if(window.ttDfRailPop)ttDfRailPop.hide();if(window.ttDfTip)ttDfTip.hide();var mc=root&&root.closest('.app-main-content');if(mc){mc.style.overflow='';mc.style.position='';}if(shown){shown=false;clearUrl();}}
// the content preview opened from Defense: its close button and the backdrop always close it (handled first, on the window)
addEventListener('click',function(e){if(!shown||!window.ttST||!ttST.closeContent)return;var r=d.querySelector('.tt-sd:not([data-out])'),t=e.target;if(!r||!t||!r.contains(t))return;
  var x=r.querySelector('[data-sd-act=close]'),xr=x&&x.getBoundingClientRect(),onX=(t.closest&&t.closest('[data-sd-act=close]'))||(xr&&xr.width&&e.clientX>=xr.left&&e.clientX<=xr.right&&e.clientY>=xr.top&&e.clientY<=xr.bottom);
  if(onX||t===r||t===r.firstElementChild){e.preventDefault();e.stopPropagation();ttST.closeContent();}},true);
addEventListener('resize',function(){clearTimeout(fit.t);fit.t=setTimeout(fit,80);});
// the demo mission moves on its own: its next step appears without waiting for the next data refresh
// (only the work in the centre and an open workflow redraw: the panel, and anything typed in it, is left alone)
setInterval(function(){if(!shown||!raw||!model||busy||d.hidden||!model.all.some(function(m){return m.demo;}))return;
  model=window.ttDfModel.build(raw);mark();window.ttDfStream.show(agent(sel),model);if(window.ttDfFlow.isOpen()&&ttDfFlow.refresh)ttDfFlow.refresh(model);},5000);
d.addEventListener('keydown',function(e){if(!page||!page.offsetParent||window.ttDfFlow.isOpen()||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable||d.querySelector('[role=dialog][aria-modal=true]'))return;
  var i=ORDER.indexOf(sel);if(e.key==='ArrowDown'&&i<ORDER.length-1){e.preventDefault();select(ORDER[i+1]);}else if(e.key==='ArrowUp'&&i>0){e.preventDefault();select(ORDER[i-1]);}});
// opens a given agent: at once when the page is built, otherwise on its first load
function pick(k){if(ORDER.indexOf(k)<0)return;if(page&&model)select(k);else{want.mode=k;sel=k;}}
window.ttDfTv={show:show,hide:hide,pick:pick};
})();
