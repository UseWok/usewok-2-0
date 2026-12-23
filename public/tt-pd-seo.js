(function(){
// Explorer › prompt › Technical SEO: agent readiness of the workspace's site. The level track against competitors, the
// scores, the checks left to unlock the next level, then every check, the 54 AI crawlers and the pages read.
// The Technical SEO agent audits the site every day (/api/site-audit, a real crawl); competitors are audited after.
if(window.ttPdSeo)return;
var d=document,cache={},U=window.ttRd;
function ws(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return w&&w.id;}
function api(q){return Promise.resolve(typeof window.ttToken==='function'?ttToken():null).then(function(t){if(!t)throw new Error('auth');
  return fetch('/api/site-audit?'+q,{cache:'no-store',headers:{authorization:'Bearer '+t}});})
  .then(function(r){return r.json().catch(function(){return {};}).then(function(v){if(!r.ok)throw new Error(v.error||'The audit could not run.');return v;});});}
function me(D,dm){var b=((D&&D.ranking&&D.ranking.brands)||[]).filter(function(z){return z.own;})[0];return {n:(b&&b.n)||dm,logo:(b&&b.logo)||U.domLogo(dm),domain:dm};}
function pathGroups(a){var g={},o=[];(a.pages||[]).forEach(function(p){var u;try{u=new URL(p.url);}catch(e){return;}var seg=u.pathname.split('/').filter(Boolean);
  var k=seg.length>1?'/'+seg[0]+'/{slug}':u.pathname.replace(/\/+$/,'')||'/';(g[k]=g[k]||[]).push(p);});
  Object.keys(g).forEach(function(k){var L=g[k];o.push({k:L.length>1?k:(function(){try{return new URL(L[0].url).pathname;}catch(e){return k;}})(),n:L.length,p:L[0]});});
  return o.sort(function(a,b){return (a.k==='/'?-1:0)-(b.k==='/'?-1:0)||b.n-a.n;});}
function pagesPanel(a){var G=pathGroups(a);
  return '<div class=tt-rd-bh><h2 class=tt-rd-h3>Pages audited \u00b7 '+a.pages_crawled+'</h2><p class=tt-rd-sub>The home page, the pages it links to and the sitemap, read as an agent reads them.</p></div>'+
    '<div class="tt-rd-card tt-rd-info"><ul class=tt-rd-pl>'+G.map(function(g){var s=g.p.status;return '<li><span class=tt-rd-pk>'+U.esc(g.k==='/'?'/':g.k)+'</span>'+
    (g.k==='/'?'<span class=tt-rd-t3>Homepage</span>':g.n>1?'<span class=tt-rd-t3>'+g.n+' URLs</span>':'<span class="tt-rd-t3 tt-rd-pt2">'+U.esc(g.p.title||'')+'</span>')+
    (s>=400||!s?U.badge(String(s||'No answer'),'red','tt-rd-cap'):'')+'</li>';}).join('')+'</ul></div>';}

function view(x){var a=x.a,L=window.ttRdLevel;
  var top='<div class=tt-rd-top>'+U.logo(x.me.logo,a.domain,16)+'<b>'+U.esc(a.domain)+'</b><span class=tt-rd-t3>Audited '+U.ago(a.checked_at)+'</span>'+
    '<span class=tt-rd-auto><span class=tt-rd-ag__i data-dfa-host>'+U.agentIcon('techseo')+'</span>Re-audited every day by your Technical SEO agent</span></div>';
  return top+work(x)+'<div data-rd-s=hero>'+L.hero(x)+'</div><div data-rd-s=kpis>'+window.ttRdCharts.render(x)+'</div><div data-rd-s=unlock>'+L.unlock(x)+'</div><div data-rd-s=tabs>'+tabs(x)+'</div>';}
// what the agents are doing about the site right now: the reason this page exists
function work(x){var n={run:0,queue:0,ok:0};(x.R.checks||[]).forEach(function(c){var t=U.action(c).tone;if(n[t]!=null)n[t]++;});
  var nx=x.v.next_at?new Date(x.v.next_at):null,when=nx?nx.toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'}):'Tomorrow';
  return '<section class="tt-rd-card tt-rd-work" aria-label="Agent work"><span class=tt-rd-work__i data-dfa-host>'+U.agentIcon('techseo')+'</span>'+
    '<div class=tt-rd-work__t><b>Your agents fix this site for you</b><span>Every failing check is assigned, fixed and verified at the next audit.</span></div>'+
    '<ul class=tt-rd-work__k><li><b data-tone=run>'+n.run+'</b>fixes in progress</li><li><b>'+n.queue+'</b>queued</li><li><b data-tone=ok>'+n.ok+'</b>kept in place</li><li><b>'+U.esc(when)+'</b>next audit</li></ul></section>';}
function tabs(x){var T=[['checks','All checks'],['bots','Crawlability',(x.a.crawl||[]).length],['pages','Pages audited',x.a.pages_crawled]];
  var head='<div class=tt-rd-mt role=tablist>'+T.map(function(t){return '<button type=button role=tab class=tt-rd-mtb data-rd=tab data-t='+t[0]+' aria-selected='+(x.tab===t[0])+'>'+t[1]+(t[2]!=null?'<span class=tt-rd-cnt>'+t[2]+'</span>':'')+'</button>';}).join('')+'</div>';
  var body=x.tab==='bots'?window.ttRdBots.render(x):x.tab==='pages'?pagesPanel(x.a):'<div class=tt-rd-bh><h2 class=tt-rd-h3>All checks</h2><p class=tt-rd-sub>Every check, grouped by the level it unlocks</p></div>'+window.ttRdLevel.checks(x);
  return '<section class=tt-rd-sec>'+head+'<div class=tt-rd-panel>'+body+'</div></section>';}
function loading(dm){return '<div class=tt-rd-load role=status><span class=tt-rd-spin></span><b>Your Technical SEO agent is auditing '+U.esc(dm||'your site')+'</b><span>Reading robots.txt, the sitemap, up to 24 pages and the agent files. About 20 seconds.</span>'+
  '<div class=tt-rd-skc><i></i><i></i><i></i></div></div>';}
function state(t,s){return '<div class=tt-rd-load role=status><b>'+U.esc(t)+'</b><span>'+U.esc(s)+'</span></div>';}

// ---------- the dark menu, the rules window and the tooltips ----------
var menu=null,pop=null,tip=null;
function closeAll(){if(menu){menu.remove();menu=null;}if(pop){pop.remove();pop=null;}}
function place(el,btn){d.body.appendChild(el);var r=btn.getBoundingClientRect();el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left))+'px';
  el.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-el.offsetHeight-8))+'px';requestAnimationFrame(function(){el.setAttribute('data-on','');});}
function openMenu(x,btn,done){var k=btn.getAttribute('data-m'),M=window.ttRdBots.menus(x)[k];closeAll();menu=d.createElement('div');menu.className='tt-xm tt-rd-xm';menu.setAttribute('role','menu');
  menu.innerHTML='<div class=tt-rd-xms>'+M.map(function(m){var on=x.bf[k]===m[0];return '<button type=button role=menuitemradio data-mi data-v="'+U.esc(m[0])+'" aria-checked='+on+'><span class=tt-xm__i>'+(on?U.I.check:'')+'</span><span>'+U.esc(m[1])+'</span></button>';}).join('')+'</div>';
  menu.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b)return;x.bf[k]=b.getAttribute('data-v');closeAll();done();});place(menu,btn);}
function openRules(x,btn){closeAll();pop=d.createElement('div');pop.className='tt-xm tt-rd-pop';pop.setAttribute('role','dialog');pop.innerHTML=window.ttRdBots.rules(x,btn.getAttribute('data-ua'));place(pop,btn);}
function showTip(el){if(!tip){tip=d.createElement('div');tip.className='tt-rd-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  tip.textContent=el.getAttribute('data-tip');tip.setAttribute('data-on','');var r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-h-8<8?r.bottom+8:r.top-h-8)+'px';}
function hideTip(){if(tip)tip.removeAttribute('data-on');}
d.addEventListener('pointerdown',function(e){if((menu&&!menu.contains(e.target))||(pop&&!pop.contains(e.target))){if(!(e.target.closest&&e.target.closest('[data-rd=menu],[data-rd=rules]')))closeAll();}},true);
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&(menu||pop)){e.stopPropagation();closeAll();}},true);
addEventListener('scroll',function(e){hideTip();if((menu&&!menu.contains(e.target))||(pop&&!pop.contains(e.target)))closeAll();},true);

function openAgent(){if(window.ttExReplay&&ttExReplay.close)ttExReplay.close();if(window.ttDfTv&&ttDfTv.pick)ttDfTv.pick('techseo');if(typeof window.ttGo==='function')ttGo({view:'defense',modal:null});}

function render(host,D,p){U=window.ttRd;var id=ws(),x={tab:'checks',f:'all',open:{},det:{},cmp:null,bf:{type:'',status:'',plat:'',sort:null},rivals:null};host.className='tt-rd';
  function part(k,html){var el=host.querySelector('[data-rd-s='+k+']');if(el)el.innerHTML=html;}
  function repaint(which){var L=window.ttRdLevel;(which||['hero','kpis','unlock','tabs']).forEach(function(k){part(k,k==='hero'?L.hero(x):k==='kpis'?window.ttRdCharts.render(x):k==='unlock'?L.unlock(x):tabs(x));});}
  function paint(v){if(!host.isConnected)return;x.v=v;x.a=v.audit;x.R=v.audit.readiness;x.me=me(D,v.audit.domain);x.B=U.brands(D);
    if(x.a.status!=='ok'||!x.R){host.innerHTML=state('Your site did not answer','The audit reached neither https://'+x.a.domain+' nor its www address. Your Technical SEO agent tries again tomorrow.');return;}
    host.innerHTML=view(x);rivals();}
  function rivals(){var c=cache[id];if(c&&c.rivals){x.rivals=c.rivals;repaint(['hero','kpis','unlock','tabs']);return;}
    api('ws='+encodeURIComponent(id)+'&part=rivals').then(function(r){if(cache[id])cache[id].rivals=r.rivals||[];x.rivals=r.rivals||[];if(host.isConnected)repaint();},function(){x.rivals=[];if(host.isConnected)repaint();});}
  var c=cache[id];if(c&&Date.now()-c.t<3e5)paint(c.v);
  else{host.innerHTML=loading();api('ws='+encodeURIComponent(id)).then(function(v){cache[id]={v:v,t:Date.now()};paint(v);},function(e){if(host.isConnected)host.innerHTML=state('The audit could not run',e.message==='auth'?'Sign in again to see your site.':e.message);});}
  host.onclick=function(e){var b=e.target.closest('[data-rd]');if(!b||!host.contains(b))return;var k=b.getAttribute('data-rd');
    if(k==='cmp'){var dm=b.getAttribute('data-d');x.cmp=x.cmp===dm?null:dm;repaint(['hero','unlock','tabs']);}
    else if(k==='row'){var key=b.getAttribute('data-k');x.det[key]=!x.det[key];repaint(b.closest('[data-rd-s=unlock]')?['unlock']:['tabs']);}
    else if(k==='grp'){var n=+b.getAttribute('data-n'),g=b.parentNode;x.open[n]=!g.hasAttribute('data-open');repaint(['tabs']);}
    else if(k==='f'){x.f=b.getAttribute('data-f');repaint(['tabs']);}
    else if(k==='tab'){x.tab=b.getAttribute('data-t');repaint(['tabs']);}
    else if(k==='menu'){openMenu(x,b,function(){repaint(['tabs']);});}
    else if(k==='bsort'){var s=x.bf.sort,kk=b.getAttribute('data-k');x.bf.sort=!s||s.k!==kk?{k:kk,dir:1}:s.dir>0?{k:kk,dir:-1}:null;repaint(['tabs']);}
    else if(k==='rules'){openRules(x,b);}
    else if(k==='agents'){openAgent();}};
  host.onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role=row][data-rd],[role=button][data-rd]')){e.preventDefault();e.target.click();}};
  host.onpointerover=function(e){var t=e.target.closest&&e.target.closest('[data-tip]');if(t&&host.contains(t))showTip(t);else hideTip();};
  host.onpointerleave=hideTip;}
window.ttPdSeo={render:render};
fetch('/tt-pd-seo.css?v=6',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){if(!t)return;var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);});
})();
