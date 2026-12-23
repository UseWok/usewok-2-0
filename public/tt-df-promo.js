(function(){
// Defense: the channels window. It opens when Defense is opened by a workspace with few social channels connected
// (then rests 3 days after Later), and on demand for the app admins with Alt+W while Defense is open. The more
// channels are connected, the more surfaces the agents can publish on and the more places buyers and AI assistants
// find the brand. "Connect my channels" opens Settings › Integrations. Light theme, always.
if(window.ttDfPromo)return;
var d=document,el=null,back=null,active=false,asked={},conn=null,SNOOZE=3*864e5,ENOUGH=4;
var CH=[['x','X','x'],['linkedin','LinkedIn','linkedin'],['instagram','Instagram','instagram'],['tiktok','TikTok','tiktok'],
  ['pinterest','Pinterest','pinterest'],['facebook','Facebook','facebook'],['bluesky','Bluesky','bluesky'],['mastodon','Mastodon','mastodon']];
function S(p,w){return '<svg viewBox="0 0 18 18" width='+(w||16)+' height='+(w||16)+' fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={x:S('<path d="M4.25 4.25l9.5 9.5M13.75 4.25l-9.5 9.5"/>'),ok:'<svg viewBox="0 0 12 12" width=10 height=10 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M2.75 6.25l2.25 2.25 4.25-4.75"/></svg>',
  go:S('<path d="M3.75 9h10.5M10 4.75L14.25 9 10 13.25"/>'),plan:S('<path d="M15.25 4.75L7 13 2.75 8.75"/>'),
  adapt:S('<path d="M2.75 5.25h12.5M2.75 9h8M2.75 12.75h5"/><circle cx="13.5" cy="12.5" r="2"/>'),lock:S('<rect x="3.25" y="7.75" width="11.5" height="7.5" rx="2"/><path d="M5.75 7.75V5.5a3.25 3.25 0 0 1 6.5 0v2.25"/>')};
function ws(){return window.ttWS&&ttWS.cur&&ttWS.cur();}
function isAdmin(){return !!(window.ttAccess&&ttAccess.user&&ttAccess.user.role==='admin');}
function key(w){return 'tt-df-promo:'+w;}
function snoozed(w){try{return +localStorage.getItem(key(w))>Date.now();}catch(e){return false;}}
function snooze(){var w=ws();if(w)try{localStorage.setItem(key(w.id),String(Date.now()+SNOOZE));}catch(e){}}
function load(){var w=ws(),t=typeof window.ttToken==='function'?ttToken():null;if(!w)return Promise.resolve([]);
  return Promise.resolve(t).then(function(t){return fetch('/api/integrations?ws='+encodeURIComponent(w.id),{cache:'no-store',headers:{authorization:'Bearer '+t}});})
    .then(function(r){return r.ok?r.json():{};}).then(function(v){conn={};(v.integrations||[]).forEach(function(i){conn[i.provider]=1;});return conn;},function(){conn=conn||{};return conn;});}
function count(){return CH.filter(function(c){return conn&&conn[c[0]];}).length;}
function html(){var n=count(),N=CH.length;
  return '<div class=tt-dfpm-bd data-pm=x></div><div class=tt-dfpm-d role=dialog aria-modal=true aria-labelledby=tt-dfpm-t aria-describedby=tt-dfpm-s>'+
    '<button type=button class=tt-dfpm-x data-pm=x aria-label="Close">'+IC.x+'</button>'+
    '<div class=tt-dfpm-tiles>'+CH.map(function(c){var on=conn&&conn[c[0]];return '<span class=tt-dfpm-tile'+(on?' data-on':'')+' title="'+c[1]+(on?' · connected':'')+'"><img src="/assets/usewok/integrations/v2/'+c[2]+'.svg" alt="'+c[1]+'">'+(on?'<i>'+IC.ok+'</i>':'')+'</span>';}).join('')+'</div>'+
    '<div class=tt-dfpm-tx><p class=tt-dfpm-ey>Channels</p><h2 id=tt-dfpm-t>The more channels you connect, the further your agents reach.</h2>'+
    '<p id=tt-dfpm-s>Your agents only publish where you are connected. Every channel you add is one more place where buyers see you and AI assistants find you.</p></div>'+
    '<div class=tt-dfpm-m><div class=tt-dfpm-mh><span>Your reach today</span><b class=tabular-nums>'+n+' of '+N+' channels</b></div><div class=tt-dfpm-seg aria-hidden=true>'+CH.map(function(c,i){return '<i'+(i<n?' data-on':'')+'></i>';}).join('')+'</div></div>'+
    '<ul class=tt-dfpm-pts><li>'+IC.plan+'<span><b>Every channel is in your plan</b><small>No add-on and no extra cost.</small></span></li>'+
    '<li>'+IC.adapt+'<span><b>More room for your strategy</b><small>The Promoter and Community Growth publish each content where it fits best.</small></span></li>'+
    '<li>'+IC.lock+'<span><b>Connected in a minute</b><small>Official sign-in with each platform. Disconnect anytime.</small></span></li></ul>'+
    '<footer class=tt-dfpm-f><button type=button class=tt-dfpm-later data-pm=later>Later</button><button type=button class=tt-dfpm-go data-pm=go>Connect my channels'+IC.go+'</button></footer></div>';}
function isOpen(){return !!(el&&el.isConnected);}
function open(){if(isOpen())return;back=d.activeElement;el=d.createElement('div');el.className='tt-dfpm';el.innerHTML=html();d.body.appendChild(el);d.documentElement.classList.add('tt-dfpm-lock');
  el.addEventListener('click',function(e){var b=e.target.closest('[data-pm]');if(!b)return;var k=b.getAttribute('data-pm');snooze();close();if(k==='go')settings();});
  requestAnimationFrame(function(){if(el)el.setAttribute('data-on','');var g=el&&el.querySelector('[data-pm=go]');if(g)g.focus({preventScroll:true});});}
function close(){if(!isOpen())return;var w=el;el=null;w.removeAttribute('data-on');w.setAttribute('data-out','');d.documentElement.classList.remove('tt-dfpm-lock');setTimeout(function(){w.remove();},180);
  if(back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}back=null;}
// Settings › Integrations, as the Integrations tiles open it
function settings(){var n=0;(function go(){var nav=[].filter.call(d.querySelectorAll('[data-testid="settings dialog nav integrations"]'),function(b){return b.offsetParent;})[0];
  if(nav){nav.click();return;}var s=d.querySelector('[data-testid="account menu settings"]');if(s&&n%5===0)s.click();if(n++<40)setTimeout(go,150);})();}
// opened with Defense, once per visit, when few channels are connected and Later has not been chosen lately
function maybe(){var w=ws();if(!w||asked[w.id]||snoozed(w.id))return;asked[w.id]=1;
  load().then(function(){setTimeout(function(){if(active&&!isOpen()&&count()<ENOUGH&&!d.querySelector('[role=dialog][aria-modal=true]'))open();},900);});}
d.addEventListener('keydown',function(e){
  if(isOpen()){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();snooze();close();return;}
    if(e.key==='Tab'){var f=[].slice.call(el.querySelectorAll('button')),i=f.indexOf(d.activeElement);e.preventDefault();f[(i+(e.shiftKey?f.length-1:1))%f.length].focus();}}
  // admins: Alt+W opens it again exactly as it opens on its own, and closes it
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.code==='KeyW'&&active&&isAdmin()){e.preventDefault();if(isOpen())close();else load().then(open);}},true);
window.ttDfPromo={maybe:maybe,open:function(){load().then(open);},close:close,active:function(on){active=!!on;if(!on)close();}};
})();
