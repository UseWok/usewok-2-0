(function(){
// Account menu, first row: how much the AI team may do on its own. "Autopilot" publishes without waiting; "Human
// review" keeps every content waiting for approval for 24, 48 or 72 hours, or with no time limit ("Never").
// Same side panels as the workspace switcher and the language row. The row keeps its icon and its violet.
var d=document,accP=d.getElementById('tt-portal-account');if(!accP)return;
var menu=accP.querySelector('[data-testid="account menu"]'),row=accP.querySelector('[data-testid="account menu lookup balance"]'),
  base=accP.querySelector('[data-testid="account menu settings"]'),lang=accP.querySelector('[data-testid="account menu language"]');
if(!menu||!row||!base)return;
var S={on:true,hours:48,can:false,id:null},mode=null,t1=0,t2=0;
function I(p){return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var CHECK=I('<path d="m3.5 8.5 3 3 6-7"/>'),BOLT=I('<path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z"/>'),SHIELD=I('<path d="M8 1.8l5 2v4c0 3.2-2.2 5.4-5 6.4-2.8-1-5-3.2-5-6.4v-4z"/><path d="M5.8 8.2l1.6 1.6 2.9-3.2"/>');
var chev=lang&&lang.querySelector('svg[data-grid]');
function arrow(){return chev?chev.cloneNode(true):d.createElement('span');}
var st=d.createElement('style');st.textContent=
  '.tt-ap-r{margin-left:auto;display:inline-flex;align-items:center;gap:6px;flex:none}.tt-ap-r>svg:not([data-grid]){width:14px;height:14px;color:var(--brand)}'+
  '.tt-ap-r em{font-style:normal;font-size:12px;line-height:16px;opacity:.5}'+
  '.tt-ap-n{margin:4px 8px 6px;font-size:12px;line-height:16px;white-space:normal;color:color-mix(in srgb,currentColor 50%,transparent)}';
d.head.appendChild(st);

// ---------- the row ----------
var lab=row.querySelector('.flex-1.truncate');if(!lab)return;
lab.innerHTML='<span class="flex min-w-0 flex-col" data-tt-notr><span class="truncate" data-ap-t></span><span class="truncate text-micro font-medium text-surface-dark-foreground/50" data-ap-s></span></span>';
row.appendChild(arrow());row.setAttribute('aria-haspopup','menu');
var rt=lab.querySelector('[data-ap-t]'),rs=lab.querySelector('[data-ap-s]');

// ---------- the two side panels ----------
function panel(id,w){var sub=d.createElement('div');sub.id=id;sub.className='tt-sub';var m=menu.cloneNode(false);m.removeAttribute('id');m.removeAttribute('data-testid');
  m.style.width=w+'px';m.style.maxHeight='none';sub.appendChild(m);accP.appendChild(sub);sub._m=m;return sub;}
function item(icon,text){var n=base.cloneNode(true);n.removeAttribute('id');n.removeAttribute('data-testid');
  var sv=n.querySelector('svg');if(sv){if(icon){var x=d.createElement('span');x.innerHTML=icon;sv.parentNode.replaceChild(x.firstChild,sv);}else sv.parentNode.remove();}
  var lb=n.querySelector('.flex-1.truncate');lb.textContent=text;lb.setAttribute('data-tt-notr','');
  var r=d.createElement('span');r.className='tt-ap-r';n.appendChild(r);n._r=r;
  n.addEventListener('mouseenter',function(){n.setAttribute('data-highlighted','');});n.addEventListener('mouseleave',function(){if(!n._keep)n.removeAttribute('data-highlighted');});
  return n;}
function note(t){var p=d.createElement('p');p.className='tt-ap-n';p.setAttribute('data-tt-notr','');p.textContent=t;return p;}
var p1=panel('tt-ap-sub',236),p2=panel('tt-ap-sub2',212);
var iAuto=item(BOLT,'Autopilot'),iRev=item(SHIELD,'Human review');iRev.setAttribute('aria-haspopup','menu');
var lock=note('Only owners and admins can change this.');
p1._m.appendChild(iAuto);p1._m.appendChild(iRev);p1._m.appendChild(lock);
var HOURS=[24,48,72,0],iH=HOURS.map(function(h){var n=item('',h?h+' hours':'Never');n._h=h;p2._m.appendChild(n);return n;});
p2._m.appendChild(note('Contents still waiting after this window are scheduled on their own. Never keeps them waiting for you.'));

function paint(){
  var m=S.on?'review':'auto';
  rt.textContent=S.on?'Human review':'Autopilot';
  rs.textContent=S.on?(S.hours?'Approve within '+S.hours+' hours':'Nothing goes out without you'):'Your team publishes on its own';
  row.setAttribute('aria-label',rt.textContent+': '+rs.textContent);
  if(mode&&mode!==m&&lab.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)lab.animate([{opacity:0},{opacity:1}],{duration:180,easing:'linear'});
  mode=m;
  iAuto._r.innerHTML=S.on?'':CHECK;
  iRev._r.innerHTML='<em>'+(S.on?(S.hours?S.hours+'h':'Never'):'')+'</em>';iRev._r.appendChild(arrow());
  iH.forEach(function(n){n._r.innerHTML=S.on&&S.hours===n._h?CHECK:'';});
  lock.style.display=S.can?'none':'';
  [iAuto].concat(iH).forEach(function(n){if(S.can)n.removeAttribute('data-disabled');else n.setAttribute('data-disabled','');});
}

// ---------- reading and saving ----------
function api(method,body){return Promise.resolve(typeof window.ttToken==='function'?ttToken():null).then(function(t){if(!t)throw new Error('session');
  return fetch('/api/workspaces',{method:method,headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'});})
  .then(function(r){return r.json().catch(function(){return null;}).then(function(j){if(!r.ok)throw new Error(j&&j.error||'failed');return j;});});}
function read(w){S={on:w.human_review!==false,hours:w.review_hours==null?48:w.review_hours,can:w.role==='owner'||w.role==='admin',id:w.id};paint();}
function load(){var c=window.ttWS&&ttWS.cur&&ttWS.cur();
  api('GET').then(function(j){var L=j.workspaces||[],w=c&&(L.filter(function(x){return x.id===c.id;})[0]||L.filter(function(x){return x.slug===c.slug;})[0])||L[0];if(w)read(w);}).catch(function(){});}
function save(on,hours){if(!S.can||!S.id)return;if(on===S.on&&(!on||hours===S.hours)){hide1(true);return;}
  var prev={on:S.on,hours:S.hours};S.on=on;if(on)S.hours=hours;paint();hide1(true);
  api('PATCH',{id:S.id,review:{on:on,hours:on?hours:undefined}}).then(function(j){if(j&&j.workspace)read(j.workspace);
    if(window.ttToast)ttToast(on?(hours?'Human review: contents wait up to '+hours+' hours for your approval':'Human review: contents wait for your approval'):'Autopilot: contents are scheduled without review');
    d.dispatchEvent(new Event('tt:review-changed'));})
  .catch(function(){S.on=prev.on;S.hours=prev.hours;paint();if(window.ttToast)ttToast('This could not be saved. Try again.',{kind:'error'});});}

// ---------- opening ----------
function place(sub,box,trig){var m=sub._m,sh=m.offsetHeight,sw=m.offsetWidth,left=box.right-6;if(left+sw>innerWidth-8)left=Math.max(8,box.left-sw+6);
  sub.style.left=left+'px';sub.style.top=Math.max(8,Math.min(trig.getBoundingClientRect().top-6,innerHeight-8-sh))+'px';}
function hide2(now){clearTimeout(t2);var f=function(){p2.removeAttribute('data-on');iRev._keep=false;iRev.removeAttribute('data-highlighted');};if(now===true)f();else t2=setTimeout(f,160);}
function hide1(now){clearTimeout(t1);var f=function(){p1.removeAttribute('data-on');row.removeAttribute('data-tt-keep');row.removeAttribute('data-highlighted');hide2(true);};if(now===true)f();else t1=setTimeout(f,160);}
function show1(){clearTimeout(t1);if(p1.hasAttribute('data-on'))return;d.dispatchEvent(new CustomEvent('tt-account-submenu',{detail:p1}));paint();
  p1.setAttribute('data-on','');row.setAttribute('data-tt-keep','');row.setAttribute('data-highlighted','');place(p1,menu.getBoundingClientRect(),row);}
function show2(){clearTimeout(t1);clearTimeout(t2);if(p2.hasAttribute('data-on'))return;p2.setAttribute('data-on','');iRev._keep=true;iRev.setAttribute('data-highlighted','');place(p2,p1._m.getBoundingClientRect(),iRev);}
function stop(e){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}
row.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')show1();});row.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hide1();});
row.addEventListener('click',function(e){stop(e);if(p1.hasAttribute('data-on'))hide1(true);else show1();},true);
p1.addEventListener('mouseenter',function(){clearTimeout(t1);});p1.addEventListener('mouseleave',function(){hide1();});
p2.addEventListener('mouseenter',function(){clearTimeout(t1);clearTimeout(t2);});p2.addEventListener('mouseleave',function(){hide2();hide1();});
iRev.addEventListener('mouseenter',show2);iAuto.addEventListener('mouseenter',function(){hide2(true);});
iRev.addEventListener('click',function(e){stop(e);if(p2.hasAttribute('data-on'))hide2(true);else show2();});
iAuto.addEventListener('click',function(e){stop(e);save(false);});
iH.forEach(function(n){n.addEventListener('click',function(e){stop(e);save(true,n._h);});});
[].slice.call(menu.querySelectorAll('[role=menuitem]')).forEach(function(m){if(m!==row)m.addEventListener('mouseenter',function(){hide1(true);});});
d.addEventListener('tt-account-submenu',function(e){if(e.detail!==p1)hide1(true);});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&p1.hasAttribute('data-on'))hide1(true);});
new MutationObserver(function(){if(accP.style.display==='none')hide1(true);else load();}).observe(accP,{attributes:true,attributeFilter:['style']});
paint();load();
})();
