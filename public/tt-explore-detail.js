(function(){
// Explorer detail page: clicking a prompt opens its full analytics over the screen, laid out like Shop analytics.
// A collapsible side rail (Overview, AI answer, Sources, Competitors, then one entry per assistant), the prompt's identity
// header, and cards with charts. On phones the rail becomes a row of icon tabs under a compact header.
var d=document,de=d.documentElement,V=null,box=null,st=null,ro=null,tE,tT,SK='tt-ex-saved',CK='tt-pd-rail';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function q(s,r){return (r||box).querySelector(s);}
function qa(s,r){return [].slice.call((r||box).querySelectorAll(s));}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var I={back:S('<path d="M2.75 9h12.5M7 13.25L2.75 9 7 4.75"/>'),rail:S('<rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2"/><path d="M6.25 2.75v12.5"/>'),x:S('<path d="M13.25 4.75l-8.5 8.5M4.75 4.75l8.5 8.5"/>'),
  over:S('<path d="M1.75 14.75h10.5M1.75 10.75h3.5M1.75 6.75h3.5"/><rect x="8.25" y="3.25" width="8" height="8" rx="2"/>'),chat:S('<path d="M15.75 9a6.25 6.25 0 0 1-9.1 5.56L2.75 15.5l.94-3.66A6.25 6.25 0 1 1 15.75 9z"/>'),
  copy:S('<rect x="6.25" y="6.25" width="9" height="9" rx="2"/><path d="M11.75 6.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V10a1.75 1.75 0 0 0 1.75 1.75h1.75"/>'),
  mark:S('<path d="M4.75 2.75h8.5v12.5L9 12.25l-4.25 3z"/>'),markOn:'<svg viewBox="0 0 18 18" width=16 height=16 aria-hidden=true><path fill=currentColor stroke=currentColor stroke-width=1.5 stroke-linejoin=round d="M4.75 2.75h8.5v12.5L9 12.25l-4.25 3z"/></svg>',
  spark:S('<path d="M9 2.25l1.4 4.1 4.1 1.4-4.1 1.4L9 13.25l-1.4-4.1-4.1-1.4 4.1-1.4z"/><path d="M14.25 12.25l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"/>')};
function W(){return window.ttPdViews;}
function logo(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (w&&w.logo)||'/logo.png';}
function saved(){try{return JSON.parse(localStorage.getItem(SK)||'{}')||{};}catch(e){return {};}}
function mName(k){return st.D.models.filter(function(m){return m.k===k;})[0].n;}
function toast(t,ic){if(window.ttToast)return ttToast(t,{icon:ic});if(!tE){tE=d.createElement('div');tE.className='tt-ex-toast';tE.setAttribute('role','status');tE.style.paddingRight='14px';d.body.appendChild(tE);}
  tE.innerHTML=(ic||'')+'<span>'+esc(t)+'</span>';tE.removeAttribute('data-on');void tE.offsetWidth;tE.setAttribute('data-on','');clearTimeout(tT);tT=setTimeout(function(){tE.removeAttribute('data-on');},2400);}
function copy(t){var ok=function(){toast('Prompt copied',I.copy);};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,ok);else ok();}

// ---------- rail ----------
function nav(v,lab,ic,cnt,extra){return '<button type=button class=tt-pd-ni data-v='+v+(extra||'')+' data-tip="'+esc(lab)+'"><span class=tt-pd-ni__i>'+ic+'</span><span class=tt-pd-ni__l><span>'+esc(lab)+'</span>'+(cnt!=null?'<span class=tt-pd-ni__c>'+cnt+'</span>':'')+'</span></button>';}
function rail(D,p){var X=W().derive(D,p);
  return '<div class=tt-pd__rh><button type=button class=tt-pd__col data-pd=col aria-label=Collapse aria-expanded=true>'+I.rail+'</button><button type=button class=tt-pd__back data-pd=close>'+I.back+'<span>Explorer</span></button></div>'+
    '<nav class=tt-pd__nav aria-label="Prompt analytics navigation"><div class=tt-pd-ng>'+nav('overview','Overview',I.over)+nav('answer','AI answer',I.chat)+'</div>'+
    '<div class=tt-pd-ng><p class=tt-pd-gl>Explorer</p>'+SECT().map(function(s){var c=s[0]==='sources'?p.srcs.length:s[0]==='rivals'?p.rivals.length:s[0]==='markets'?p.mk.length:null;return nav(s[0],s[1],s[2],c);}).join('')+'</div>'+
    (SEARCH().length?'<div class=tt-pd-ng><p class=tt-pd-gl>Search data</p>'+SEARCH().map(function(s){return nav(s[0],s[1],s[2]);}).join('')+'</div>':'')+
    // the assistants fold away under one chevron, closed by default, so the rail stays short
    '<div class="tt-pd-ng tt-pd-ag"><button type=button class="tt-pd-gl tt-pd-gt" data-pd=grp aria-expanded=false><span>Assistants</span><em>'+X.N+'</em>'+CHEV+'</button><div class=tt-pd-gc><div>'+D.models.map(function(m){var r=p.res[m.k];
      return nav('answer',m.n,'<img src="/models/'+m.k+'.png" data-m="'+m.k+'" alt="">',W().vlab(r),' data-k="'+m.k+'"');}).join('')+'</div></div></div>'+
    '<div class=tt-pd-ng><span class=tt-pd-hr></span>'+nav('ai','Ask UseWok AI',I.spark)+'</div></nav>';}
// the Explorer tabs, each one seen from this prompt
function SECT(){var M=window.ttPdMore.icons;return [['verbatim','Verbatim',M.quote],['sentiment','Sentiment',M.smile],['traits','Strengths',M.scale],['sources','Sources',W().icons.link],['rivals','Competitors',W().icons.users],['markets','Markets',M.globe]].concat(window.ttRd?[['techseo','Technical AEO',ttRd.I.pulse]]:[]);}
// the search engines' own data, in its own group like the ad networks on the reference (Google Search logo)
var GSC_IC='<img src="/assets/usewok/integrations/v2/search-console.svg" alt="" style="width:16px;height:16px;object-fit:contain">';
function SEARCH(){return window.ttPdGsc?[['search','Google Search',GSC_IC]]:[];}
var CHEV='<svg class=tt-pd-gt__c viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M4.5 3l3 3-3 3"/></svg>';
// phones: one row of sections; each assistant is picked inside AI answer, so they are not repeated here
function tabs(D){return '<div class=tt-pd__tabs><div class=tt-pd__tl role=tablist aria-label="Prompt analytics navigation">'+[['overview','Overview',I.over],['answer','AI answer',I.chat]].concat(SECT(),SEARCH(),[['ai','Ask UseWok AI',I.spark]]).map(function(t){
  return '<button type=button role=tab class=tt-pd-tab data-v='+t[0]+(t[3]?' data-k="'+t[3]+'"':'')+' aria-label="'+esc(t[1])+'"><span class=tt-pd-ni__i>'+t[2]+'</span><span class=tt-pd-tab__l>'+esc(t[1])+'</span></button>';}).join('')+'</div></div>';}

// ---------- header ----------
// the title shows the prompt as last saved; a click opens the one-field "Change prompt" dialog
function shown(p){return window.ttPromptEdit?ttPromptEdit.wording(p.t):p.t;}
function editPrompt(){if(!st||!window.ttPromptEdit)return;ttPromptEdit.open(st.p.t,{onSaved:function(t){if(!box)return;var h=q('.tt-pd-ed__t');if(h)h.textContent=t;}});}
function header(D,p){var X=W().derive(D,p),on=saved()[p.id],b=p.best;
  return '<div class=tt-pd__id>'+
    '<div class=tt-pd-idt><div class=tt-pd-idt__r><h1 class=tt-pd-ed data-pd=edit role=button tabindex=0 aria-label="Change prompt: '+esc(shown(p))+'"><span class=tt-pd-ed__t>'+esc(shown(p))+'</span><span class=tt-pd-ed__ic aria-hidden=true><svg viewBox="0 0 18 18"><path d="M3.25 14.75h2.5l7.75-7.75-2.5-2.5-7.75 7.75v2.5ZM9.75 5.75l2.5 2.5" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round /></svg></span></h1><span class=tt-pd-bd>'+esc(D.intent[p.intent])+'</span></div>'+
    // only the facts we have, joined by dots: no empty market, no "—" volume
    '<div class=tt-pd-facts>'+[p.mk.length?'<span class=tt-pd-fl>'+p.mk.map(function(f){return '<img src="/flags/'+f+'.png" alt="">';}).join('')+'</span><span>'+p.mk.map(function(f){return f.toUpperCase();}).join(', ')+'</span>':'',
      p.vol==null?'':'<span><b>~'+W().k1(p.vol)+'</b> asks / mo</span>','<span><b>'+p.cited+'</b>/'+X.N+' assistants cite you</span>'].filter(Boolean).join('<i>·</i>')+(p.rank?'<i class=tt-pd-wd>·</i><span class=tt-pd-wd>Avg. rank <b>#'+p.rank+'</b></span>':'')+'</div></div>'+
    '<div class=tt-pd-act><button type=button class=tt-pd-btn data-pd=copy aria-label="Copy prompt" title="Copy prompt">'+I.copy+'</button>'+
      '<button type=button class=tt-pd-btn data-pd=save aria-pressed='+(on?'true':'false')+'>'+(on?I.markOn:I.mark)+'<span>'+(on?'Saved':'Save')+'</span></button>'+
      '<span class=tt-pd-ctl><button type=button class=tt-pd-ic data-pd=close aria-label=Close>'+I.x+'</button></span></div></div>';}

// ---------- views ----------
// Strengths and Sources are Pro: free and Starter accounts see them tagged "Pro" (same tag as "Soon") with an upgrade note
var PRO_V={traits:1,sources:1},PACK=null;
(function go(n){var t=typeof window.ttToken==='function'?window.ttToken():null;Promise.resolve(t).then(function(t){if(!t){if(n<20)setTimeout(function(){go(n+1);},300);else PACK='free';return;}
  return fetch('/api/credits',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(v){PACK=v&&v.pack||'free';proTags();});}).catch(function(){PACK='free';});})(0);
function proLocked(v){return PRO_V[v]&&PACK!=='pro'&&PACK!=='business';}
function proTags(){if(!box)return;qa('.tt-pd-ni[data-v],.tt-pd-tab[data-v]').forEach(function(b){var v=b.getAttribute('data-v');if(!PRO_V[v]||b.querySelector('.tt-pro-b'))return;if(!proLocked(v))return;
  var t=d.createElement('span');t.className='tt-soon-b tt-pro-b';t.textContent='Pro';t.style.marginLeft='6px';b.appendChild(t);});}
function proView(){return '<main class=tt-pd-main><div style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;min-height:260px;padding:32px"><span class="tt-soon-b" style="margin:0">Pro</span><p style="font-size:15px;font-weight:500;margin:0">Available with the Pro pack</p><p style="font-size:13px;opacity:.65;max-width:340px;margin:0">Upgrade to Pro to unlock this view for every prompt.</p><a href="?modal=upgrade" style="margin-top:6px;font-size:13px;font-weight:500;padding:8px 16px;border-radius:999px;background:var(--foreground);color:var(--background);text-decoration:none">Choose a plan</a></div></main>';}
function setView(v,k){if(!box)return;st.v=v;if(k)st.mk=k;if(window.ttPdAnswer)ttPdAnswer.stop();if(window.ttExComp)ttExComp.close();
  // in the AI answer, the assistant being read is the one selected
  if(v==='answer')group(true);
  qa('.tt-pd-ni[data-v],.tt-pd-tab[data-v]').forEach(function(b){var a=b.getAttribute('data-v')===v&&(v!=='answer'||!b.hasAttribute('data-k')||b.getAttribute('data-k')===st.mk);
    if(b.classList.contains('tt-pd-ni')&&v==='answer'&&!b.hasAttribute('data-k'))a=false;
    b.toggleAttribute('data-active',a);b.setAttribute('aria-selected',a?'true':'false');if(a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  var B=q('.tt-pd__body'),D=st.D,p=st.p;B.scrollTop=0;
  if(proLocked(v))B.innerHTML=proView();
  else if(v==='overview')B.innerHTML='<main class=tt-pd-main>'+W().overview(D,p,{mk:st.mk,logo:logo()})+'</main>';
  else if(v==='sources')B.innerHTML='<main class=tt-pd-main>'+W().sources(D,p)+'</main>';
  // Competitors: the brand ranking and trends of this prompt (tt-ex-comp.js), the plain list when no ranking exists
  else if(v==='rivals'){if(window.ttExComp&&D.ranking&&D.ranking.series){B.innerHTML='<main class=tt-pd-main><div data-pd-comp></div></main>';ttExComp.render(B.querySelector('[data-pd-comp]'),D,{prompt:p.t});}
    else B.innerHTML='<main class=tt-pd-main>'+W().rivals(D,p,logo())+'</main>';}
  // Technical SEO: the state of the site itself, read by a real crawl (tt-pd-seo.js)
  else if(v==='techseo'&&window.ttPdSeo){B.innerHTML='<main class=tt-pd-main><div data-pd-seo></div></main>';ttPdSeo.render(B.querySelector('[data-pd-seo]'),D,p);}
  else if(v==='search'&&window.ttPdGsc){B.innerHTML='<main class=tt-pd-main><div data-pd-gsc></div></main>';ttPdGsc.render(B.querySelector('[data-pd-gsc]'));}
  else if(window.ttPdMore[v])B.innerHTML='<main class=tt-pd-main>'+ttPdMore[v](D,p)+'</main>';
  else answer(B);
  B.classList.remove('tt-pd-in');void B.offsetWidth;B.classList.add('tt-pd-in');draw();
  var at=q('.tt-pd-tab[data-active]');if(at&&at.scrollIntoView)at.scrollIntoView({block:'nearest',inline:'nearest'});}
function group(on){var g=q('.tt-pd-ag');if(!g)return;g.toggleAttribute('data-open',on);q('[data-pd=grp]').setAttribute('aria-expanded',on?'true':'false');}
function answer(B){var D=st.D,p=st.p,mk=st.mk,r=p.res[mk];
  B.innerHTML='<main class="tt-pd-main tt-pd-ans"><div class=tt-pd-ans__bar><div class=tt-pd-seg role=radiogroup aria-label=Assistant>'+D.models.map(function(m){var x=p.res[m.k];
    return '<button type=button role=radio data-ans="'+m.k+'" aria-checked='+(m.k===mk)+'>'+W().mlogo(m.k,x.v==='n')+'<span>'+esc(m.n)+'</span></button>';}).join('')+'</div>'+
    '<span class=tt-pd-v data-v='+r.v+'>'+W().vlab(r)+'</span></div><div class=tt-pd-chat></div><div class=tt-pd-ans__meta></div></main>';
  ttPdAnswer.play(q('.tt-pd-chat',B),D,p,mk,function(){var m=q('.tt-pd-ans__meta',B);if(!m)return;
    var all=(D.real?r.sources.map(function(s){return [s.domain,s.domain,s.url];}):p.srcs),more=all.length-3;
    m.innerHTML='<span>Sources in this answer</span>'+all.slice(0,3).map(function(s){return '<a class=tt-pd-pill target=_blank rel=noopener href="'+esc(s[2]||'https://'+s[1])+'"><span class=tt-pd-lg><img src="'+(D.real?'/api/logo?domain='+encodeURIComponent(s[0]):s[0]==='medium'?'/models/medium.png':'/brands/'+s[0]+'.png')+'" alt=""></span><span>'+esc(s[1])+'</span></a>';}).join('')+(more>0?'<span class=tt-pd-pill title="'+esc(all.slice(3).map(function(s){return s[1];}).join(', '))+'">+'+more+'</span>':'');m.setAttribute('data-on','');});}

// charts, at the container's real size
var CH={vis:[['mention',function(v){return Math.round(v)+'%';},'var(--pd-c1)'],['asks',function(v){return W().k1(v);},'var(--pd-c2)'],['pages',function(v){return String(Math.round(v));},'var(--pd-c3)']],
  runs:[['cite'],['sov',function(v){return Math.round(v)+'%';},'var(--pd-c4)'],['read',function(v){return String(Math.round(v));},'var(--pd-c3)']]};
function draw(){if(!box||st.v!=='overview')return;var X=W().derive(st.D,st.p),C=window.ttPdChart;
  qa('[data-chart]').forEach(function(el){var c=el.getAttribute('data-chart'),i=+(el.getAttribute('data-i')||0),s=CH[c][i];
    // only the period picked for the card: its last n months or days
    var n=window.ttPdRange?ttPdRange.get(c):(c==='vis'?6:14),L=c==='vis'?X.mon.length:X.days.length,o=Math.max(0,L-n);
    // daily visibility points: the period keeps the days of its last n months
    if(c==='vis'&&X.visKeys){var cutoff=new Date(Date.now()-n*30.5*864e5).toISOString().slice(0,10);o=0;while(o<X.visKeys.length&&X.visKeys[o]<cutoff)o++;}
    function cut(a){return a.slice(o);}
    if(!cut(X[s[0]]).some(Number.isFinite)){el.innerHTML='<div class="grid h-full place-items-center text-caption text-muted-foreground">No recorded data for this period</div>';return;}
    if(c==='vis')C.line(el,{vals:cut(X[s[0]]),labels:cut(X.mon),fmt:s[1],color:s[2],tipLab:function(j){return X.monL[j+o];},aria:'AI visibility'});
    else if(s[0]==='cite')C.bars(el,{vals:cut(X.cite),kinds:cut(st.p.hist),labels:cut(X.days),max:Math.ceil(X.N/4)*4,fmt:function(v){return String(Math.round(v));},aria:'Daily runs',
      tipLab:function(j){return X.daysL[j+o];},kindLab:function(j){var h=st.p.hist[j+o];return X.cite[j+o]==null?'No data yet':st.D.real?X.cite[j+o]+' runs citing you':h==='n'?'Not cited':X.cite[j+o]+' of '+X.N+' assistants'+(h==='r'?' · caveat':'');}});
    else C.line(el,{vals:cut(X[s[0]]),labels:cut(X.days),fmt:s[1],color:s[2],tipLab:function(j){return X.daysL[j+o];},aria:'Daily runs'});});}
// a new period for a card: its pill, its figures and its chart follow
function period(c,n){var ch=q('[data-chart='+c+']');if(!ch)return;var cd=ch.closest('.tt-pd-card'),lb=cd&&cd.querySelector('.tt-pd-rng>span');if(lb)lb.textContent=ttPdRange.label(c);
  if(c==='runs'){var K=W().runsK(W().derive(st.D,st.p),st.p,n);qa('.tt-pd-kt[data-card=runs]').forEach(function(t,i){var v=t.querySelector('.tt-pd-kt__v');if(v)v.innerHTML='<b>'+K[i].v+'</b>'+K[i].s;});}
  ch.classList.remove('tt-pd-in');void ch.offsetWidth;ch.classList.add('tt-pd-in');draw();}

// ---------- open / close ----------
// the page sits right against the workspace sidebar, with no gap between the two
function place(){if(!box)return;var sb=d.querySelector('[data-slot=sidebar]'),r=sb&&sb.getBoundingClientRect(),l=r&&r.width&&r.right<innerWidth/2?Math.round(r.right):8;box.style.setProperty('--pd-l',l+'px');}
function open(D,p,mk,view){if(box)close(true);st={D:D,p:p,mk:mk||(p.best&&p.best.k)||D.models[0].k,v:'overview'};
  box=d.createElement('div');box.className='tt-pd';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',p.t);box.tabIndex=-1;
  var col=false;try{col=localStorage.getItem(CK)==='1';}catch(e){}box.toggleAttribute('data-col',col);
  box.innerHTML='<aside class=tt-pd__rail>'+rail(D,p)+'</aside><div class=tt-pd__mainc>'+header(D,p)+tabs(D)+'<div class=tt-pd__body></div></div>';
  d.body.appendChild(box);place();q('[data-pd=col]').setAttribute('aria-expanded',col?'false':'true');
  setView(view||'overview');proTags();requestAnimationFrame(function(){if(box)box.setAttribute('data-on','');box&&box.focus({preventScroll:true});});
  if(window.ResizeObserver){ro=new ResizeObserver(function(){clearTimeout(ro.t);ro.t=setTimeout(draw,60);});ro.observe(q('.tt-pd__body'));}
  box.addEventListener('click',onClick);box.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-pd=edit]')){e.preventDefault();editPrompt();return;}if(e.key==='Enter'&&e.target.matches('tr[data-k],.tt-mx-q[data-k],.tt-vb__i[data-k]'))e.target.click();});}
function close(now){if(!box)return;if(window.ttPdRange)ttPdRange.close();if(window.ttPdAnswer)ttPdAnswer.stop();if(window.ttPdAsk)ttPdAsk.close(true);tipOff();if(ro){ro.disconnect();ro=null;}var b=box;box=null;
  if(now){b.remove();return;}b.removeAttribute('data-on');b.setAttribute('data-out','');setTimeout(function(){b.remove();},200);}

function onClick(e){var t=e.target,b;
  if((b=t.closest('[data-rng]'))){if(window.ttPdRange)ttPdRange.open(b,period);return;}
  if((b=t.closest('[data-pd]'))){var k=b.getAttribute('data-pd');
    if(k==='close')close();else if(k==='edit')editPrompt();else if(k==='copy')copy(st.p.t);else if(k==='grp')group(!q('.tt-pd-ag').hasAttribute('data-open'));
    else if(k==='col'){var c=!box.hasAttribute('data-col');box.toggleAttribute('data-col',c);b.setAttribute('aria-expanded',c?'false':'true');b.setAttribute('aria-label',c?'Expand':'Collapse');try{localStorage.setItem(CK,c?'1':'');}catch(x){}setTimeout(draw,220);}
    else if(k==='save'){var s=saved(),on=!s[st.p.id];if(on)s[st.p.id]=1;else delete s[st.p.id];try{localStorage.setItem(SK,JSON.stringify(s));}catch(x){}
      b.setAttribute('aria-pressed',on?'true':'false');b.innerHTML=(on?I.markOn:I.mark)+'<span>'+(on?'Saved':'Save')+'</span>';toast(on?'Saved to your prompts':'Removed from saved',on?I.markOn:I.mark);}
    return;}
  if((b=t.closest('[data-v]'))){var v=b.getAttribute('data-v');if(v==='ai'){if(window.ttPdAsk)ttPdAsk.open(q('.tt-pd__mainc'),{D:st.D,p:st.p});return;}
    setView(v,b.getAttribute('data-k'));return;}
  if((b=t.closest('[data-ans]'))){if(b.getAttribute('data-ans')!==st.mk)setView('answer',b.getAttribute('data-ans'));return;}
  if((b=t.closest('[data-go]'))){setView(b.getAttribute('data-go'));return;}
  if((b=t.closest('tr[data-k],.tt-pd-pill[data-k],.tt-mx-q[data-k],.tt-vb__i[data-k],.tt-eng-i[data-k]'))){setView('answer',b.getAttribute('data-k'));return;}
  if((b=t.closest('[data-stand]'))){st.mk=b.getAttribute('data-stand');qa('[data-stand]').forEach(function(x){x.setAttribute('aria-checked',x===b?'true':'false');});
    q('[data-stand-body]').innerHTML=W().standBody(st.D,st.p,st.mk,logo());return;}
  if((b=t.closest('.tt-pd-kt'))){var cd=b.getAttribute('data-card'),i=b.getAttribute('data-i');qa('.tt-pd-kt[data-card='+cd+']').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false');});
    var ch=q('[data-chart='+cd+']');ch.setAttribute('data-i',i);ch.classList.remove('tt-pd-in');void ch.offsetWidth;ch.classList.add('tt-pd-in');draw();}}

addEventListener('keydown',function(e){if(e.key!=='Escape'||!box||d.querySelector('.tt-d3'))return;e.stopPropagation();if(window.ttPdRange&&ttPdRange.isOpen())ttPdRange.close();else if(window.ttPdAsk&&ttPdAsk.isOpen())ttPdAsk.close();else close();},true);
addEventListener('resize',place);
// another page picked in the workspace sidebar: the detail page steps aside, and Explorer opens fresh next time
// only a real page change closes it: the profile menu, notifications and other windows opened from the sidebar keep it in place
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-testid^="workspace nav "],[data-slot=sidebar] a,[data-slot=sidebar] button');if(!box||!t)return;
  var S=window.ttState,v=S&&S.view,again=t.matches('[data-testid="workspace nav explorer"]');
  setTimeout(function(){if(box&&(again||!S||S.view!==v))close(true);},0);},true);
// collapsed rail: a dark tooltip with the section name, like the rest of the workspace
var tip=null;
function tipOff(){if(tip){tip.remove();tip=null;}}
addEventListener('pointerover',function(e){var b=e.target.closest&&e.target.closest('.tt-pd[data-col] .tt-pd-ni[data-tip]');if(!b){tipOff();return;}
  if(!tip){tip=d.createElement('div');tip.className='tt-pd-tip2';d.body.appendChild(tip);}var r=b.getBoundingClientRect();tip.textContent=b.getAttribute('data-tip');
  tip.style.left=(r.right+10)+'px';tip.style.top=(r.top+r.height/2)+'px';requestAnimationFrame(function(){if(tip)tip.setAttribute('data-on','');});});
// the stylesheet is injected as a <style>: the page's security policy allows inline styles only
fetch('/tt-explore-detail.css?v=13',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){if(!t)return;var s=d.createElement('style');s.id='tt-pd-css';s.textContent=t;d.head.appendChild(s);});
window.ttExReplay={open:open,close:close};
})();
