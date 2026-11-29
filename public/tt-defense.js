(function(){
// Defense: the page that shows the agents holding your positions on every AI assistant, so you never have to.
// UseWok is not a thermometer: it diagnoses each drop and answers it. This page is the proof, point by point.
var d=document,ex=d.getElementById('tt-view-explorer');if(!ex||!window.ttDfData||!window.ttDfParts||!window.ttDfErosion||!window.ttState)return;
var V=ex.cloneNode(false),mc=ex.querySelector('.app-main-content').cloneNode(false),root=d.createElement('div');
V.id='tt-view-defense';V.style.display=ttState.view==='defense'?'':'none';mc.removeAttribute('data-scroll-restoration-id');
root.className='tt-df page-gutter';mc.appendChild(root);V.appendChild(mc);ex.parentNode.insertBefore(V,ex.nextSibling);
if(window.ttI18n)ttI18n({fr:{Defense:'Défense'},es:{Defense:'Defensa'},pt:{Defense:'Defesa'},de:{Defense:'Verteidigung'},nl:{Defense:'Verdediging'},it:{Defense:'Difesa'},zh:{Defense:'防御'}});

var P=ttDfParts,D=null,C=null,last=null,ready=false,live=[],filter='all',logI=7;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function brand(){return window.ttBrand?ttBrand():'Antoine Valton';}
// the Historic card: each KPI tab draws or hides its series, the toolbar sets the period and the bars' step
function kv(r){var s=D.N-r,rip=D.rip.filter(function(x){return x.d>=s;}).length,att=D.ev.filter(function(x){return x.d>=s;}).length,last=D.N-1;
  return {with:[String(Math.round(D.withP[last])),'<span class=tt-dh-up>+'+D.omniChg+' this pack</span>'],wo:[String(Math.round(D.without[last])),'<span class=tt-dh-dn>−'+Math.round(D.withP[last]-D.without[last])+' pts</span>'],
    rip:[String(rip),'paid by your pack'],att:[String(att),'all answered']};}
function tabs(){var v=kv(90);
  return '<div class=tt-dh-tabs role=group aria-label="Series on the chart">'+[['with','With your pack','var(--dh-v)',1],['wo','Without it','var(--dh-wo-c)',0],['rip','AI actions','var(--dh-rip)',1],['att','Attacks','var(--dh-att)',0]].map(function(t){
    return '<button type=button class=tt-dh-tab data-dh-s='+t[0]+' aria-pressed='+(t[3]?'true':'false')+' style="--c:'+t[2]+'"><span class=tt-dh-tab__l><i></i>'+t[1]+'</span><span class=tt-dh-tab__v><b>'+v[t[0]][0]+'</b><small>'+v[t[0]][1]+'</small></span></button>';}).join('')+'</div>';}
var CAL='<svg viewBox="0 0 18 18" width=14 height=14 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M5.75 3.25v-2M12.25 3.25v-2"/><rect x="2.25" y="3.25" width="13.5" height="12.5" rx="2"/><path d="M2.25 6.75h13.5"/></svg>',
  CHV='<svg viewBox="0 0 12 12" width=14 height=14 fill=currentColor aria-hidden=true class=tt-dh-chv><path d="M6 9.25a.75.75 0 0 1-.53-.22L1.22 4.78a.75.75 0 0 1 1.06-1.06L6 7.44l3.72-3.72a.75.75 0 1 1 1.06 1.06L6.53 9.03a.75.75 0 0 1-.53.22z"/></svg>';
function hero(){return '<section class="tt-df-card tt-df-hero tt-dh">'+P.head(P.icons.shield,'Erosion & ripostes')+'<div class=tt-dh-body>'+tabs()+
  '<div class=tt-dh-tb>'+
    '<button type=button class="tt-dh-pill tt-dh-pill--cal" data-dh-m=range aria-haspopup=menu aria-expanded=false>'+CAL+'<span data-dh-l=range>Last 90 days</span>'+CHV+'</button>'+
    '<button type=button class=tt-dh-pill data-dh-m=gran aria-haspopup=menu aria-expanded=false><span data-dh-l=gran>Weekly</span>'+CHV+'</button>'+
    '<button type=button class="tt-dh-pill tt-df-play-b" data-df=play aria-label="Replay the last days with the agents"><svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M5.5 3.6v10.8a.8.8 0 0 0 1.2.7l8.6-5.4a.8.8 0 0 0 0-1.4L6.7 2.9a.8.8 0 0 0-1.2.7z"/></svg><span>Play</span></button></div>'+
  '<div class="tt-df-chart tt-dh-c" data-df-chart></div></div><div data-dh-src>'+window.ttDfSources(D)+'</div></section>';}
function labels(){var r=root.querySelector('[data-dh-l=range]'),g=root.querySelector('[data-dh-l=gran]'),v=kv(C.range);if(r)r.textContent='Last '+C.range+' days';if(g)g.textContent=C.granOf()==='week'?'Weekly':'Daily';
  ['rip','att'].forEach(function(k){var b=root.querySelector('[data-dh-s='+k+'] b');if(b)b.textContent=v[k][0];});}
function build(){stopLive();window.ttDfPlay&&ttDfPlay.stop();D=ttDfData(brand());filter='all';logI=7;
  chrome();
  root.innerHTML=hero()+'<div class=tt-df-row data-k=a>'+P.market(D)+(window.ttDfMore?ttDfMore.omni(D):P.gauge(D))+'</div>'+P.positions(D,filter)+
    ''+
    '<div class=tt-df-row data-k=b>'+P.log(D)+P.agents(D)+'</div>';
  // set aside for later, kept in the parts file: P.matrix(D) ("They measure. UseWok defends.") and P.pack(D) (the pack summary)
  C=ttDfErosion(root.querySelector('[data-df-chart]'),D,{onPick:function(v){ttGo({view:v,modal:null});}});C.render();startLive();}
// the top menu: Explorer's own header, with one tab per part of the page. A tab scrolls to its part,
// and the tab of the part you are reading lights up as you scroll. The shield and the pack sit on the right.
var TI=function(p){return '<svg viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';};
var SECS=[['erosion','Erosion','.tt-df-hero',TI('<path d="M2 12.5l3.5-4 3 2.5L14 4.5"/><path d="M10.5 4.5H14V8"/>')],['market','Market','.tt-df-row[data-k=a]',TI('<path d="M3 13.5V9M6.5 13.5V5M10 13.5V7.5M13.5 13.5V3"/>')],
  ['positions','Positions','.tt-df-pc',TI('<path d="M5.5 4h8M5.5 8h8M5.5 12h8"/><circle cx="2.5" cy="4" r=".6" fill=currentColor /><circle cx="2.5" cy="8" r=".6" fill=currentColor /><circle cx="2.5" cy="12" r=".6" fill=currentColor />')],
  ['threats','Threats','.tt-df-row[data-k=c]',TI('<path d="M8 1.8l5.5 2v4.1c0 3.2-2.3 5.4-5.5 6.3-3.2-.9-5.5-3.1-5.5-6.3V3.8z"/><path d="M8 5.5v3M8 10.8v.1"/>')],
  ['agents','Agents','.tt-df-row[data-k=b]',TI('<circle cx="6" cy="5.5" r="2.5"/><path d="M1.8 13.5c.5-2.3 2.2-3.5 4.2-3.5s3.7 1.2 4.2 3.5M10.5 3.3a2.4 2.4 0 0 1 0 4.4M12 10.3c1.2.4 2 1.5 2.3 3.2"/>')]];
var hd=null,spyLock=0;
function chrome(){if(hd)hd.remove();hd=null;var src=ex.querySelector('header.explorer-chrome');if(!src)return;
  hd=src.cloneNode(true);hd.classList.add('tt-df-chrome');hd.removeAttribute('data-testid');
  var h1=hd.querySelector('h1');if(h1){h1.removeAttribute('id');h1.textContent='Defense';}
  var sr=hd.querySelector('[data-testid="explorer search row"]');if(sr)sr.remove();
  [].forEach.call(hd.querySelectorAll('[id]'),function(x){x.removeAttribute('id');});
  var tl=hd.querySelector('[role=tablist]'),bs=[].slice.call(tl.querySelectorAll('[role=tab]'));tl.setAttribute('aria-label','Defense sections');
  bs.forEach(function(b,i){var t=SECS[i];if(!t){b.remove();return;}
    ['data-tt-extab','aria-label','aria-current','data-testid'].forEach(function(a){b.removeAttribute(a);});b.setAttribute('data-df-tab',t[0]);
    var ind=b.querySelector('[data-slot=tabs-indicator]');b.innerHTML='';if(ind)b.appendChild(ind);
    b.insertAdjacentHTML('beforeend','<span class=tt-ex-tic aria-hidden=true>'+t[3]+'</span><span data-slot=entity-tab-label>'+t[1]+'</span>');});
  var rt=hd.querySelector('[data-testid="explorer hidden button"]');rt=rt&&rt.parentNode;
  if(rt)rt.innerHTML='<span class=tt-df-on><i class=tt-df-live></i><span>Shield active</span><span class=tt-df-stk>'+D.agents.map(function(a){return P.av(a,'s');}).join('')+'</span></span>';
  hd.addEventListener('click',function(e){var b=e.target.closest('[data-df-tab]');if(b){e.preventDefault();go(b.getAttribute('data-df-tab'));return;}
    if(e.target.closest('[data-df=pack]'))ttGo({modal:'upgrade'});});
  mc.insertBefore(hd,root);setTab('erosion');}
function secEl(k){var t=SECS.filter(function(x){return x[0]===k;})[0];return t&&root.querySelector(t[2]);}
function setTab(k){if(!hd)return;[].forEach.call(hd.querySelectorAll('[data-df-tab]'),function(b){var on=b.getAttribute('data-df-tab')===k;
  b.toggleAttribute('data-active',on);b.toggleAttribute('data-composite-item-active',on);b.setAttribute('aria-selected',on?'true':'false');b.setAttribute('tabindex',on?'0':'-1');});}
function go(k){var el=secEl(k);if(!el)return;setTab(k);spyLock=Date.now()+900;
  var top=el.getBoundingClientRect().top-mc.getBoundingClientRect().top+mc.scrollTop-(hd?hd.offsetHeight:0)-16;mc.scrollTo({top:k==='erosion'?0:Math.max(0,top),behavior:'smooth'});}
mc.addEventListener('scroll',function(){if(!hd||Date.now()<spyLock)return;var y=mc.getBoundingClientRect().top+hd.offsetHeight+80,cur='erosion';
  if(mc.scrollTop+mc.clientHeight>=mc.scrollHeight-4)cur=SECS[SECS.length-1][0];
  else SECS.forEach(function(t){var el=root.querySelector(t[2]);if(el&&el.getBoundingClientRect().top<=y)cur=t[0];});setTab(cur);},{passive:true});
// the page breathes: the log fills in, the agents change task, but only while you look at it
function stopLive(){live.forEach(clearInterval);live=[];}
function startLive(){var pool=P.logPool(D);
  live.push(setInterval(function(){var ol=root.querySelector('.tt-df-lg');if(!ol)return;var t=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});
    ol.insertAdjacentHTML('afterbegin',P.logLine(D,pool[logI++%pool.length].concat(t)));var li=ol.firstElementChild;li.setAttribute('data-new','');while(ol.children.length>7)ol.lastElementChild.remove();},3600));
  var n=0;live.push(setInterval(function(){n++;root.querySelectorAll('[data-df-task]').forEach(function(e,i){if((n+i)%2)return;var L=P.TASK[e.getAttribute('data-df-task')];
    e.setAttribute('data-out','');setTimeout(function(){e.textContent=L[(n+i)%L.length];e.removeAttribute('data-out');},220);});},2600));}
root.addEventListener('click',function(e){var b;if(!D)return;
  if((b=e.target.closest('[data-df=play]'))){if(!window.ttDfPlay)return;var hr=root.querySelector('.tt-df-hero');
    var top=hr.getBoundingClientRect().top-mc.getBoundingClientRect().top+mc.scrollTop-16;if(mc.scrollTop>top+40)mc.scrollTo({top:Math.max(0,top),behavior:'smooth'});
    ttDfPlay.run(hr,C,D);return;}
  if((b=e.target.closest('[data-dh-s]'))){var sk=b.getAttribute('data-dh-s');if(C.toggle(sk))b.setAttribute('aria-pressed',C.show[sk]?'true':'false');return;}
  if((b=e.target.closest('[data-dh-m]'))){C.menu(b,b.getAttribute('data-dh-m'),labels);return;}
  if((b=e.target.closest('[data-dh=more]'))){var sx=root.querySelector('[data-dh-src]'),all=!sx.hasAttribute('data-all');sx.innerHTML=ttDfSources(D,all);sx.toggleAttribute('data-all',all);return;}
  if((b=e.target.closest('[data-dh=src]'))){openSource(D.ev[+b.getAttribute('data-dh-i')]);return;}
  if((b=e.target.closest('[data-df-m]'))){radio(b);var big=root.querySelector('[data-df-big]');big.innerHTML=P.marketBig(D,+b.getAttribute('data-df-m'));big.classList.remove('tt-df-in');void big.offsetWidth;big.classList.add('tt-df-in');return;}
  if((b=e.target.closest('[data-df-f]'))){filter=b.getAttribute('data-df-f');var pc=root.querySelector('.tt-df-pc');pc.outerHTML=P.positions(D,filter);return;}
  if((b=e.target.closest('[data-df=pack]'))){var pk=d.getElementById('tt-df-pack');if(pk)pk.scrollIntoView({behavior:'smooth',block:'center'});else ttGo({modal:'upgrade'});return;}
  if((b=e.target.closest('[data-df=renew]'))){ttGo({modal:'upgrade'});}});
// an attack source opens its own page in Explorer: the prompt it hit, on that assistant,
// on the Competitors view when a rival caused it, on the overview when the assistant itself moved
function openSource(e){ttGo({view:'explorer',modal:null});if(!e||!window.ttExData||!window.ttExReplay)return;
  var X=ttExData(brand()),p=X.prompts.filter(function(z){return z.t===e.p.t;})[0]||X.prompts[0];
  setTimeout(function(){ttExReplay.open(X,p,e.m&&e.m.k||'chatgpt',e.cause==='model'?undefined:'rivals');},80);}
function radio(b){[].forEach.call(b.parentNode.querySelectorAll('[role=radio]'),function(x){x.setAttribute('aria-checked',x===b?'true':'false');});}
// free packs: nothing is computed on Defense; a blurred frame and the explanation of the agents instead
var PACK=null;(function go(n){var t=typeof window.ttToken==='function'?window.ttToken():null;Promise.resolve(t).then(function(t){if(!t){if(n<20){setTimeout(function(){go(n+1);},300);return;}PACK='free';check();return;}
  return fetch('/api/credits',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(v){PACK=v&&v.pack||'free';check();});}).catch(function(){PACK='free';check();});})(0);
var LOCK='<svg viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M12 3l7 3v5c0 4.6-3 8.6-7 10-4-1.4-7-5.4-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>';
function locked(paid){if(!paid&&window.ttSquad){stopLive();window.ttDfPlay&&ttDfPlay.stop();root.innerHTML=ttSquad.inline('defense');return;}stopLive();window.ttDfPlay&&ttDfPlay.stop();var g='';for(var i=0;i<6;i++)g+='<div class=tt-dfl-b style="height:'+[180,180,240,240,140,140][i]+'px"></div>';
  root.innerHTML='<div class=tt-dfl><div class=tt-dfl-bg aria-hidden=true>'+g+'</div><div class=tt-dfl-m role=dialog aria-modal=false aria-labelledby=tt-dfl-t>'+
    '<div class=tt-dfl-ic>'+LOCK+'<i></i><i></i></div>'+(paid?'<h2 id=tt-dfl-t>Your Defense agents are on watch</h2><p>They compare every new scan of your brand with the previous ones. As soon as a real drop, a rival gain or a wrong answer is observed, it appears here with the response your agents took. Nothing is shown until it is real.</p><small>Each agent action uses your AI credits.</small></div></div>'+'<style>.tt-dfl{position:relative;min-height:640px;padding-top:24px}.tt-dfl-bg{display:grid;grid-template-columns:1fr 1fr;gap:16px;filter:blur(9px);opacity:.55;pointer-events:none;user-select:none}.tt-dfl-b{border-radius:14px;border:1px solid var(--border)}.tt-dfl-m{position:absolute;left:50%;top:72px;transform:translateX(-50%);width:min(480px,calc(100% - 32px));padding:28px;border-radius:18px;background:var(--background);border:1px solid var(--border);box-shadow:0 24px 70px -20px rgba(0,0,0,.45);text-align:center}.tt-dfl-ic{position:relative;width:64px;height:64px;margin:0 auto 18px;display:grid;place-items:center;border-radius:50%;color:#7d68f2;background:color-mix(in srgb,#7d68f2 14%,transparent)}.tt-dfl-ic svg{width:30px;height:30px}.tt-dfl-ic i{position:absolute;inset:0;border-radius:50%;border:1px solid color-mix(in srgb,#7d68f2 40%,transparent);animation:ttDfl 2.6s ease-out infinite}.tt-dfl-ic i+i{animation-delay:1.3s}@keyframes ttDfl{from{transform:scale(1);opacity:.9}to{transform:scale(1.8);opacity:0}}.tt-dfl-m h2{font-size:20px;line-height:1.25;font-weight:600;margin:0 0 10px}.tt-dfl-m p{font-size:14px;line-height:1.55;color:var(--muted-foreground);margin:0 0 10px}.tt-dfl-m small{display:block;font-size:12px;color:var(--muted-foreground)}</style>':'<h2 id=tt-dfl-t>AI agents that defend your brand, around the clock</h2>'+
    '<p>Your Defense agents watch every AI assistant and your market in real time. They spot erosion before it costs you, answer rivals and fix what assistants get wrong, while you work or while you sleep.</p>'+
    '<ul><li><b>Real-time market watch</b><span>Every answer about you and your rivals, re-checked continuously.</span></li><li><b>Erosion prevention</b><span>Drops are diagnosed and answered before they spread.</span></li><li><b>Automatic ripostes</b><span>Your agents publish the answer, you keep your positions.</span></li></ul>'+
    '<button type=button data-dfl=go>Activate your defense</button><small>Included in every pack. Each agent action uses your AI credits.</small></div></div>'+
    '<style>.tt-dfl{position:relative;min-height:640px;padding-top:24px}.tt-dfl-bg{display:grid;grid-template-columns:1fr 1fr;gap:16px;filter:blur(9px);opacity:.55;pointer-events:none;user-select:none}.tt-dfl-b{border-radius:14px;border:1px solid var(--border);background:linear-gradient(180deg,color-mix(in srgb,var(--foreground) 6%,transparent),transparent)}'+
    '.tt-dfl-m{position:absolute;left:50%;top:72px;transform:translateX(-50%);width:min(480px,calc(100% - 32px));padding:28px;border-radius:18px;background:var(--background);border:1px solid var(--border);box-shadow:0 24px 70px -20px rgba(0,0,0,.45);text-align:center}'+
    '.tt-dfl-ic{position:relative;width:64px;height:64px;margin:0 auto 18px;display:grid;place-items:center;border-radius:50%;color:#7d68f2;background:color-mix(in srgb,#7d68f2 14%,transparent)}.tt-dfl-ic svg{width:30px;height:30px}.tt-dfl-ic i{position:absolute;inset:0;border-radius:50%;border:1px solid color-mix(in srgb,#7d68f2 40%,transparent);animation:ttDfl 2.6s ease-out infinite}.tt-dfl-ic i+i{animation-delay:1.3s}@keyframes ttDfl{from{transform:scale(1);opacity:.9}to{transform:scale(1.8);opacity:0}}'+
    '.tt-dfl-m h2{font-size:20px;line-height:1.25;font-weight:600;margin:0 0 10px}.tt-dfl-m p{font-size:14px;line-height:1.55;color:var(--muted-foreground);margin:0 0 18px}.tt-dfl-m ul{list-style:none;margin:0 0 22px;padding:0;text-align:left;display:grid;gap:10px}.tt-dfl-m li{display:grid;gap:2px;padding:10px 12px;border-radius:10px;border:1px solid var(--border);font-size:13px}.tt-dfl-m li span{color:var(--muted-foreground)}'+
    '.tt-dfl-m button{width:100%;height:42px;border:0;border-radius:10px;background:#7d68f2;color:#fff;font-weight:600;font-size:14px;cursor:pointer}.tt-dfl-m button:hover{filter:brightness(1.08)}.tt-dfl-m small{display:block;margin-top:10px;font-size:12px;color:var(--muted-foreground)}@media(prefers-reduced-motion:reduce){.tt-dfl-ic i{animation:none}}</style>');
  var b=root.querySelector('[data-dfl=go]');if(b)b.addEventListener('click',function(){if(window.ttGo)ttGo({modal:'upgrade'});});}
function check(){if(!ready||PACK===null)return;if(PACK==='free'){if(V.style.display!=='none'&&last!=='__free'){last='__free';locked();}return;}if(V.style.display==='none'){stopLive();window.ttDfPlay&&ttDfPlay.stop();return;}if(last!=='__watch'){last='__watch';locked(true);}}
new MutationObserver(check).observe(V,{attributes:true,attributeFilter:['style']});
// the page's security policy allows inline styles only, so the stylesheet is injected as a <style>
Promise.all(['/tt-defense.css?v=2','/tt-defense2.css?v=2','/tt-defense3.css?v=3','/tt-defense4.css?v=2','/tt-defense5.css?v=7'].map(function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.text():'';});})).then(function(t){
  var s=d.createElement('style');s.id='tt-df-css';s.textContent=t.join('\n');d.head.appendChild(s);ready=true;check();});
})();
