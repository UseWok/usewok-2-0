(function(){
// AI Strategist: the month the agents planned, as a calendar. Play lets the agents rebuild it in front of you.
var d=document,ex=d.getElementById('tt-view-explorer');if(!ex||!window.ttStData||!window.ttStAnim||!window.ttStCal||!window.ttState)return;
var V=ex.cloneNode(false),mc=ex.querySelector('.app-main-content').cloneNode(false),root=d.createElement('div');
V.id='tt-view-strategist';V.style.display=ttState.view==='strategist'?'':'none';mc.removeAttribute('data-scroll-restoration-id');
root.className='tt-st page-gutter';mc.appendChild(root);V.appendChild(mc);ex.parentNode.insertBefore(V,ex.nextSibling);

var M=ttStData.meta,WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],D,last=null,ready=false,review=true,popT;
// Human Review policy: saved in the cloud per account; manual approval until the customer consents to automatic publishing
var POL={mode:'manual',review_hours:48},PL={manual:'Manual approval',window:'Review window',autopilot:'Full autopilot'};
function tok(){return Promise.resolve(typeof window.ttToken==='function'?window.ttToken():null);}
function polLabel(){return PL[POL.mode]+(POL.mode==='window'?' · '+POL.review_hours+'h':'');}
tok().then(function(t){if(!t)return;return fetch('/api/strategist/policy',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(v){if(v&&v.mode){POL=v;if(D)setReview(v.mode!=='autopilot',true);}});}).catch(function(){});
var PLAY='<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true" data-icon=inline-start><path d="M5.5 3.6v10.8a.8.8 0 0 0 1.2.7l8.6-5.4a.8.8 0 0 0 0-1.4L6.7 2.9a.8.8 0 0 0-1.2.7z"/></svg>';
var BTN='group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] outline-none select-none focus-visible:!shadow-none motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 bg-background hover:bg-secondary hover:text-secondary-foreground dark:bg-secondary shadow-control hover:shadow-affordance-raised-hover active:shadow-affordance-press h-control-sm gap-1 rounded-md px-2.5 text-caption has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=\'size-\'])]:size-3.5';
var SHIELD='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.8l5 2v4c0 3.2-2.2 5.4-5 6.4-2.8-1-5-3.2-5-6.4v-4z"/><path d="M5.8 8.2l1.6 1.6 2.9-3.2"/></svg>';
// the settings switch look, drawn by its own styles so the thumb always slides
function sw(on){return '<button type=button role=switch aria-checked='+on+' data-st=review class=tt-st-rv2><span class=tt-st-rv2__ic aria-hidden=true>'+SHIELD+'</span><span>Human review</span><span class=tt-st-rv2__t aria-hidden=true></span></button>';}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ws(){return (window.ttWS&&ttWS.cur&&ttWS.cur())||{};}
function brand(){return window.ttBrand?ttBrand():'Antoine Valton';}
function dlogo(dest){return dest==='blog'?D.logo:'/models/'+dest+'.png';}
// articles you approved while human review is on: kept per month, so they stay approved
var OK={},OKK='tt-st-ok';try{OK=JSON.parse(localStorage.getItem(OKK)||'{}')||{};}catch(e){}
function okKey(it){return D.y+'-'+D.m+'-'+it.i;}
function st(it){return it.pub?'pub':review&&!OK[okKey(it)]?'rev':'sch';}
function approve(it){OK[okKey(it)]=1;try{localStorage.setItem(OKK,JSON.stringify(OK));}catch(e){}
  var b=root.querySelector('[data-i="'+it.i+'"]');if(b){b.setAttribute('data-s',st(it));b.querySelector('.tt-st-dot').title=STL[st(it)];}
  var sm=root.querySelector('.tt-st-kp');if(sm)sm.innerHTML=strip();
  window.ttSP&&ttSP.toast('Approved, it goes live '+ttSP.slot(it,D));}
function ctx(){var w=ws();return {D:D,brand:brand(),logo:D.logo,slug:w.slug||(window.ttWS&&ttWS.slugify?ttWS.slugify(brand()):'brand'),st:st,STL:STL,dlogo:dlogo,approve:approve};}
function openDay(n){if(!paidAcc()&&window.ttSquad){ttSquad.open('strategist');return;}if(!window.ttSPDay||root.hasAttribute('data-busy'))return;var c=root.querySelector('[data-day="'+n+'"]');if(c&&c.hasAttribute('data-off'))return;var it=D.byDay[n];if(it)ttSPDay.open(it,ctx());}
var STL={pub:'Published',sch:'Scheduled',rev:'Awaiting your approval'};

// the calendar can move a few months back and ahead; past months are published, the next ones still to come
var mo=0,filter='all',kind='all',lg=0,FL={all:'All platforms',blog:'Blog',medium:'Medium',substack:'Substack'},KL={all:'Articles & posts',articles:'Articles',posts:'Posts'};
function monthNow(){var t=new Date(),y=t.getFullYear(),m=t.getMonth()+mo;return mo===0?t:mo<0?new Date(y,m+1,0,23,59):new Date(y,m,1,0,0);}
function shown(){return D.items.filter(function(it){return filter==='all'||it.dest===filter;});}
function count(){var L=shown(),a=L.length,p=L.reduce(function(s,x){return s+x.nets.length;},0);
  return kind==='articles'?a+' article'+(a===1?'':'s'):kind==='posts'?p+' post'+(p===1?'':'s'):a+' articles, '+p+' posts';}
function paidAcc(){try{if(localStorage.getItem('tt-paid')==='1')return true;return !!(JSON.parse(localStorage.getItem('tt-onb')||'{}')||{}).plan;}catch(e){return false;}}
function opts(){return {locked:!paidAcc(),M:M,st:st,STL:STL,dlogo:dlogo,filter:filter,filterLabel:KL[kind],reviewLabel:polLabel(),today:mo===0?D.today:0,
  month:new Date(D.y,D.m,1).toLocaleDateString('en-US',{month:'long',year:'numeric'}),min:mo<=-3,max:mo>=2,off:mo!==0,count:count()};}
// platform tab and content filter: the calendar stays drawn, the rows fold away or come back
function applyFilter(){var box=root.querySelector('[data-st=cal]');if(!box)return;box.setAttribute('data-kind',kind);
  [].forEach.call(box.querySelectorAll('.tt-cal-day[data-day]'),function(c){var it=D.byDay[+c.getAttribute('data-day')],off=filter!=='all'&&it.dest!==filter;
    c.toggleAttribute('data-off',off);if(off){c.removeAttribute('role');c.removeAttribute('tabindex');}else{c.setAttribute('role','button');c.setAttribute('tabindex','0');}});
  var n=box.querySelector('[data-cal-count]');if(n)n.textContent=count();var f=box.querySelector('[data-cal=filter]>span');if(f)f.textContent=KL[kind];}

// the month at a glance: four figures, as on Defense
function strip(){var it=D.items,pub=0,rev=0,ech=0;it.forEach(function(x){var s=st(x);if(s==='pub')pub++;else if(s==='rev')rev++;ech+=x.nets.length;});
  return [['Articles',it.length,'this month','var(--foreground)'],['Published',pub,'live now','var(--success)'],review?['Awaiting you',rev,'to approve','#e5a23a']:['Scheduled',it.length-pub,'to come','var(--muted-foreground)'],['Social posts',ech,'on 3 networks','#7d68f2']].map(function(c){
    return '<div class=tt-st-kp__c><span class=tt-st-kp__l><i style="--c:'+c[3]+'"></i>'+c[0]+'</span><span class=tt-st-kp__v><b>'+c[1]+'</b><small>'+c[2]+'</small></span></div>';}).join('');}
// the plan's source: questions from this workspace's own scans (no AI call, no cost)
var REAL=null;tok().then(function(t){if(!t)return;return fetch('/api/strategist/plan',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(v){if(v&&v.opportunities&&v.opportunities.length){REAL=v.opportunities;if(D&&!root.hasAttribute('data-busy'))build();}});}).catch(function(){});
// real deliveries entered by the UseWok team (admin manual mode): only these count as published
var DELIV=null;tok().then(function(t){if(!t)return;return fetch('/api/deliverables',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(v){if(v&&v.items){DELIV=v.items;if(D&&!root.hasAttribute('data-busy'))build();}});}).catch(function(){});
function real(D){var L=DELIV||[];D.items.forEach(function(it){it.pub=false;it.dirs=[];});
  L.forEach(function(x){var at=new Date(x.published_at||x.scheduled_for);if(at.getFullYear()!==D.y||at.getMonth()!==D.m)return;var it=D.byDay[at.getDate()];if(!it)return;
    if(x.kind==='article'){it.title=x.title||it.title;if(x.url)it.url=x.url;var pl=String(x.platform||'').toLowerCase();it.dest=/medium/.test(pl)?'medium':/substack/.test(pl)?'substack':'blog';it.pub=x.status==='published';it.real=true;}
    else if(x.kind==='directory')it.dirs.push(x);});}
function build(){var w=ws();D=ttStData(brand(),w.slug,monthNow(),REAL);D.logo=w.logo||'/logo.png';real(D);
  var pub=D.items.filter(function(x){return x.pub;}).length,nx=D.items.filter(function(x){return !x.pub;})[0];
  root.innerHTML='<header class=tt-st-hd2><h1 class=sr-only data-tt-notr>AI Strategist</h1><div class=tt-st-bar><div class=tt-st-review hidden>'+
    '<div class=tt-st-pop role=dialog aria-label="Human review"><div class=tt-st-pop__h><span class=tt-st-pop__ic>'+SHIELD+'</span><b>'+PL[POL.mode]+(POL.mode==='window'?' · '+POL.review_hours+'h':'')+'</b></div>'+
      '<p>'+(POL.mode==='manual'?'Every article and social echo is still generated, but nothing goes live on your blog, Medium or Substack until you approve it.':POL.mode==='window'?'Content goes live '+POL.review_hours+' hours after it is ready for review, unless you request changes, reject it or pause publishing. Failed quality checks always block publication.':'Scheduled content goes live automatically once it passes the mandatory quality checks.')+'</p>'+
      '<div class=tt-st-pop__s><span><strong>'+(D.items.length-pub)+'</strong> waiting for you</span>'+(nx?'<span>Next · '+WD[nx.wd]+' '+nx.day+', '+nx.time+'</span>':'')+'</div>'+
      '<div class=tt-st-pop__a><button type=button data-st=popx>Got it</button></div></div></div></div></header>'+
    '<div class=tt-st-wrap><div data-st=cal></div><div class=tt-st-layer aria-hidden=true></div></div>';
  chrome();paint(true);}
// on a new month the skeleton holds the place until every logo of the real calendar is loaded
function paint(load){var box=root.querySelector('[data-st=cal]'),o=opts(),g=++lg;
  if(!load){box.innerHTML=ttStCal.section(D,o);applyFilter();return;}
  box.innerHTML=ttStCal.skeleton(o);root.setAttribute('data-busy','');
  var html=ttStCal.section(D,o),srcs=(html.match(/src="[^"]+"/g)||[]).map(function(s){return s.slice(5,-1).replace(/&amp;/g,'&');}).filter(function(s,i,a){return a.indexOf(s)===i;});
  var wait=Promise.all(srcs.map(function(s){return new Promise(function(r){var im=new Image();im.onload=im.onerror=r;im.src=s;});}));
  Promise.race([wait,new Promise(function(r){setTimeout(r,4000);})]).then(function(){if(g!==lg)return;box.innerHTML=html;applyFilter();root.removeAttribute('data-busy');box.setAttribute('data-reveal','');setTimeout(function(){if(g===lg)box.removeAttribute('data-reveal');},900);});}
function go(n){ttStAnim.stop();closeList();mo=n;build();}

// the top menu: Explorer's own header, as on Defense. One tab per platform the agents publish on,
// the same choice as the calendar's filter; the agents at work sit on the right.
var hd=null,TI='<svg viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><rect x="2" y="2" width="5" height="5" rx="1.2"/><rect x="9" y="2" width="5" height="5" rx="1.2"/><rect x="2" y="9" width="5" height="5" rx="1.2"/><rect x="9" y="9" width="5" height="5" rx="1.2"/></svg>';
function chrome(){if(hd)hd.remove();hd=null;var src=ex.querySelector('header.explorer-chrome');if(!src)return;
  hd=src.cloneNode(true);hd.classList.add('tt-df-chrome','tt-st-chrome');hd.removeAttribute('data-testid');
  var h1=hd.querySelector('h1');if(h1){h1.removeAttribute('id');h1.textContent='AI Strategist';}
  var sr=hd.querySelector('[data-testid="explorer search row"]');if(sr)sr.remove();
  [].forEach.call(hd.querySelectorAll('[id]'),function(x){x.removeAttribute('id');});
  var T=[['all',FL.all,TI],['blog','Blog','<img src="'+esc(D.logo)+'" alt="">'],['medium','Medium','<img src="/models/medium.png" alt="">'],['substack','Substack','<img src="/models/substack.png" alt="">']];
  var tl=hd.querySelector('[role=tablist]');if(tl){tl.setAttribute('aria-label','Platforms');[].slice.call(tl.querySelectorAll('[role=tab]')).forEach(function(b,i){var t=T[i];if(!t){b.remove();return;}
    ['data-tt-extab','aria-label','aria-current','data-testid'].forEach(function(a){b.removeAttribute(a);});b.setAttribute('data-st-tab',t[0]);
    var ind=b.querySelector('[data-slot=tabs-indicator]');b.innerHTML='';if(ind)b.appendChild(ind);
    b.insertAdjacentHTML('beforeend','<span class=tt-ex-tic aria-hidden=true>'+t[2]+'</span><span data-slot=entity-tab-label>'+t[1]+'</span>');});}
  var rt=hd.querySelector('[data-testid="explorer hidden button"]');rt=rt&&rt.parentNode;
  if(rt)rt.innerHTML='';
  hd.addEventListener('click',function(e){var b=e.target.closest('[data-st-tab]');if(!b)return;e.preventDefault();if(root.hasAttribute('data-busy'))return;
    filter=b.getAttribute('data-st-tab');closeList();ttStAnim.stop();applyFilter();setTab();});
  mc.insertBefore(hd,root);setTab();}
function setTab(){if(!hd)return;[].forEach.call(hd.querySelectorAll('[data-st-tab]'),function(b){var on=b.getAttribute('data-st-tab')===filter;
  b.toggleAttribute('data-active',on);b.toggleAttribute('data-composite-item-active',on);b.setAttribute('aria-selected',on?'true':'false');b.setAttribute('tabindex',on?'0':'-1');});}

// the platform filter: the component's dark glass list, under its trigger
var list=null;
var sub=null;function closeSub(){if(!sub)return;var l=sub;sub=null;l.removeAttribute('data-open');setTimeout(function(){l.remove();},160);}
function closeList(){closeSub();if(!list)return;var l=list;list=null;l.removeAttribute('data-open');[].forEach.call(root.querySelectorAll('[data-cal=filter],[data-cal=review]'),function(t){t.setAttribute('aria-expanded','false');});setTimeout(function(){l.remove();},160);}
function mkPop(opt,cur,isSub){var w=d.createElement('div');w.innerHTML=ttStCal.popup(opt,cur);var l=w.firstChild;if(isSub)l.setAttribute('data-sub','');d.body.appendChild(l);
  l.addEventListener('pointermove',function(e){var o=e.target.closest('[data-cal-opt]');[].forEach.call(l.querySelectorAll('[data-cal-opt]'),function(x){x.toggleAttribute('data-highlighted',x===o);});});
  l.addEventListener('pointerleave',function(){[].forEach.call(l.querySelectorAll('[data-highlighted]'),function(x){x.removeAttribute('data-highlighted');});});
  requestAnimationFrame(function(){l.setAttribute('data-open','');});return l;}
function openReview(t){closeList();list=mkPop([{k:'manual',n:PL.manual},{k:'window',n:PL.window+(POL.mode==='window'?' · '+POL.review_hours+'h':''),sub:1},{k:'autopilot',n:PL.autopilot}],POL.mode);
  var r=t.getBoundingClientRect(),pw=Math.max(r.width,list.offsetWidth);list.style.minWidth=r.width+'px';
  list.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.left))+'px';list.style.top=(r.bottom+4)+'px';t.setAttribute('aria-expanded','true');
  list.addEventListener('pointerover',function(e){var o=e.target.closest('[data-cal-opt]');if(!o)return;if(o.getAttribute('data-cal-opt')==='window')openHours(o);else closeSub();});
  list.addEventListener('click',function(e){var o=e.target.closest('[data-cal-opt]');if(!o)return;var k=o.getAttribute('data-cal-opt');
    if(k==='window'){openHours(o);return;}savePolicy(k,POL.review_hours);});}
// the review window's durations open beside it, like the profile menu's submenus
function openHours(o){if(sub)return;closeSub();var l=list;sub=mkPop([{k:'24',n:'24 hours'},{k:'48',n:'48 hours'},{k:'72',n:'72 hours'}],POL.mode==='window'?String(POL.review_hours):'',true);
  var r=o.getBoundingClientRect(),w=sub.offsetWidth,x=r.right+6;if(x+w>innerWidth-8)x=Math.max(8,r.left-w-6);sub.style.left=x+'px';sub.style.top=Math.min(innerHeight-sub.offsetHeight-8,r.top-4)+'px';
  sub.addEventListener('click',function(e){var p=e.target.closest('[data-cal-opt]');if(p)savePolicy('window',+p.getAttribute('data-cal-opt'));});}
function savePolicy(mode,hours){closeList();if(mode===POL.mode&&(mode!=='window'||hours===POL.review_hours))return;
  // The explicit menu selection is the customer's consent; no extra confirmation dialog.
  tok().then(function(t){if(!t)throw new Error('Please sign in again.');return fetch('/api/strategist/policy',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({mode:mode,review_hours:hours,consent:mode!=='manual'})});})
    .then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to save');return v;});})
    .then(function(v){POL=v;setReview(v.mode!=='autopilot');var b=root.querySelector('[data-cal=review]>span');if(b)b.textContent=polLabel();window.ttSP&&ttSP.toast(PL[v.mode]+(v.mode==='window'?' · '+v.review_hours+'h':'')+' saved');})
    .catch(function(e){alert(e.message);});}
function openList(t){var opt=[{k:'all',n:KL.all},{k:'articles',n:KL.articles},{k:'posts',n:KL.posts}];list=mkPop(opt,kind);
  var r=t.getBoundingClientRect(),pw=Math.max(r.width,list.offsetWidth);list.style.minWidth=r.width+'px';
  list.style.left=Math.max(8,Math.min(innerWidth-pw-8,r.left))+'px';list.style.top=(r.bottom+4)+'px';t.setAttribute('aria-expanded','true');
  list.addEventListener('click',function(e){var o=e.target.closest('[data-cal-opt]');if(!o)return;kind=o.getAttribute('data-cal-opt');closeList();ttStAnim.stop();applyFilter();});}
addEventListener('keydown',function(e){if(!list)return;var L=sub||list,o=[].slice.call(L.querySelectorAll('[data-cal-opt]')),h=L.querySelector('[data-highlighted]'),i=o.indexOf(h);
  if(e.key==='Escape'){closeList();return;}
  if(e.key==='ArrowRight'&&h&&h.getAttribute('data-cal-opt')==='window'){e.preventDefault();openHours(h);return;}
  if(e.key==='ArrowLeft'&&sub){e.preventDefault();closeSub();return;}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=(i+(e.key==='ArrowDown'?1:o.length-1)+(i<0&&e.key==='ArrowUp'?1:0))%o.length;o.forEach(function(x,k){x.toggleAttribute('data-highlighted',k===i);});}
  if(e.key==='Enter'&&h){e.preventDefault();h.click();}});
addEventListener('pointerdown',function(e){if(list&&!list.contains(e.target)&&!(sub&&sub.contains(e.target))&&!e.target.closest('[data-cal=filter],[data-cal=review]'))closeList();});
addEventListener('scroll',closeList,true);addEventListener('resize',closeList);

function setReview(on,quiet){review=on;var trigger=root.querySelector('[data-cal=review]>span');if(trigger)trigger.textContent=polLabel();var hd2=root.querySelector('.tt-st-pop__h b');if(hd2)hd2.textContent=polLabel();
  // the status dots change one after the other, like a wave across the month
  var k=0;D.items.forEach(function(it){var b=root.querySelector('[data-i="'+it.i+'"]');if(!b)return;var v=st(it);if(!it.pub)b.style.setProperty('--d',(k++)*14+'ms');b.setAttribute('data-s',v);b.querySelector('.tt-st-dot').title=STL[v];});
  var sm=root.querySelector('.tt-st-kp');if(sm)sm.innerHTML=strip();
  if(!quiet)pop(true);}
// the window opens under the switch, its arrow pointing at it
function pop(on){var p=root.querySelector('.tt-st-pop');clearTimeout(popT);
  if(on){var s=root.querySelector('[data-st=review]').getBoundingClientRect(),r=p.getBoundingClientRect();
    p.style.setProperty('--ax',Math.round(Math.min(r.width-18,Math.max(18,s.left+s.width/2-r.left)))+'px');popT=setTimeout(function(){p.removeAttribute('data-on');},9000);}
  p.toggleAttribute('data-on',on);}
function play(list){var W=root.querySelector('.tt-st-wrap'),top=W.getBoundingClientRect().top-mc.getBoundingClientRect().top+mc.scrollTop-16;
  if(Math.abs(mc.scrollTop-top)>40&&mc.scrollTop>top)mc.scrollTo({top:Math.max(0,top),behavior:'smooth'});
  root.setAttribute('data-busy','');ttStAnim.run(W,list.map(function(it){return {it:it,el:root.querySelector('[data-i="'+it.i+'"]')};}),D.agents,function(){root.removeAttribute('data-busy');});}

// cursors only run from Play: the articles themselves stay still
root.addEventListener('click',function(e){if(!D)return;var c=e.target.closest('[data-cal]');
  if(c){var k=c.getAttribute('data-cal');if(k==='filter'||k==='review'){var was=list&&c.getAttribute('aria-expanded')==='true';closeList();if(!was&&!root.hasAttribute('data-busy')){if(k==='review')openReview(c);else openList(c);}}else if(k==='prev')go(mo-1);else if(k==='next')go(mo+1);else if(k==='today')go(0);return;}
  var dy=e.target.closest('[data-day]');if(dy){openDay(+dy.getAttribute('data-day'));return;}
  var b=e.target.closest('[data-st=play],[data-st=popx]');if(!b)return;
  if(b.getAttribute('data-st')==='popx'){pop(false);return;}play(shown());});
// the review control is a real button: click, Enter and Space all toggle it
root.addEventListener('click',function(e){var l=e.target.closest('[data-st=review]');if(!l||!D)return;e.preventDefault();setReview(!review);});
root.addEventListener('keydown',function(e){var dy=e.target.closest&&e.target.closest('[data-day]');if(dy&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openDay(+dy.getAttribute('data-day'));}});
addEventListener('pointerdown',function(e){var p=root.querySelector('.tt-st-pop[data-on]');if(p&&!p.contains(e.target)&&!e.target.closest('[data-st=review]'))pop(false);});

function check(){if(!ready)return;
  if(V.style.display==='none'){ttStAnim.stop();return;}
  var b=brand();if(b!==last){last=b;build();}
  // the agents' animation plays once only: the first time AI Strategist is opened
  var k='uw-st-intro';try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1');}catch(_){return;}
  requestAnimationFrame(function(){if(V.style.display!=='none')play(shown());});}
new MutationObserver(check).observe(V,{attributes:true,attributeFilter:['style']});
// adaptive hint: only on a content logo, after a deliberate hover, never repeated on the same logo right away
(function(){var tip=null,tm=0,last=0,lastEl=null;
function hide(){clearTimeout(tm);if(tip){tip.remove();tip=null;last=Date.now();}}
root.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('.tt-st-it[data-ad] .tt-cal-tile');if(!t||(tip&&t===lastEl))return;clearTimeout(tm);if(t===lastEl&&Date.now()-last<6000)return;
  tm=setTimeout(function(){hide();lastEl=t;var r=t.getBoundingClientRect();tip=d.createElement('div');tip.className='tt-st-tip';tip.setAttribute('role','tooltip');
    tip.textContent='Adaptive content: your AI may adjust its topic or date as new visibility insights appear.';d.body.appendChild(tip);
    var w=tip.offsetWidth,h=tip.offsetHeight,top=r.top-h-8;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(top<8?r.bottom+8:top)+'px';},500);});
root.addEventListener('mouseout',function(e){var t=e.target.closest&&e.target.closest('.tt-cal-tile');if(t&&!(e.relatedTarget&&t.contains(e.relatedTarget)))hide();});
addEventListener('scroll',hide,true);})();
// the page's security policy allows inline styles only, so the stylesheet is injected as a <style>
Promise.all(['/tt-cal.css?v=1','/tt-strategist.css?v=16','/tt-sp.css?v=4','/tt-strategist2.css?v=4'].map(function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.text():'';});})).then(function(t){
  var s=d.createElement('style');s.id='tt-st-css';s.textContent=t.join('\n');d.head.appendChild(s);ready=true;check();});
})();
