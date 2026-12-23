(function(){
// Settings on phones: a full-height sheet. It opens on the list of sections, a tap opens that section with a back arrow,
// and every section shows the same short skeleton while it opens.
var d=document,de=d.documentElement,mq=matchMedia('(max-width:767px)');
var KEYS=['profile','general','billing','appearance','security','usage','integrations','mcp','api'];
var DLG='[data-testid="workspace settings dialog"]',COL=DLG+'>div:not(.tt-ms-h)';
function S(p){return '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var IC={back:S('<path d="M16 10H4M9 4.75L3.75 10 9 15.25"/>'),x:S('<path d="M5 5l10 10M15 5L5 15"/>'),chev:S('<path d="M7.5 4.5L13 10l-5.5 5.5"/>'),
  out:S('<path d="M11.5 3.25H6.25a1.5 1.5 0 0 0-1.5 1.5v10.5a1.5 1.5 0 0 0 1.5 1.5h5.25"/><path d="M10.5 10h6.25M14.25 7.25L17 10l-2.75 2.75"/>')};

// computer: nothing added here shows, the dialog stays exactly as before
// computer: the same loading skeleton as on phones, under the window's close button
var css='@media (min-width:768px){.tt-ms-h,.tt-ms-chev,.tt-ms-out{display:none!important}'+COL+'{position:relative}'+
// computer: the phone's skeleton, framed for the window (under its close button, same bars, same pulse)
'.tt-ms-sk{display:none;position:absolute;left:0;right:0;bottom:0;top:48px;z-index:3;flex-direction:column;gap:18px;padding:12px 40px 40px;background:inherit;border-radius:0 0 var(--radius-xl,12px) var(--radius-xl,12px)}'+
'[data-tt-ms-load]>.tt-ms-sk,[data-tt-ms-blank]>.tt-ms-sk{display:flex;z-index:2147483000}'+
'[data-tt-ms-load]>:nth-child(2):not(.tt-ms-sk),[data-tt-ms-blank]>:nth-child(2):not(.tt-ms-sk){visibility:hidden}'+
'.tt-ms-sk i{display:block;border-radius:10px;background:color-mix(in oklch,var(--foreground) 9%,transparent);animation:ttMsSk 1.5s ease-in-out infinite}'+
'.tt-ms-sk i:first-child{width:46%;height:34px}.tt-ms-sk i+i{height:105px}}'+
// Submit an idea on phones: a roomier window
'@media (max-width:767px){[data-testid="feature request dialog"]{width:calc(100vw - 16px)!important;max-width:none!important}'+
'[data-testid="feature request dialog"] [data-slot=dialog-surface]{padding:22px 18px 24px!important}'+
'[data-testid="feature request description input"]{min-height:180px!important}}'+
'@media (max-width:767px){'+
DLG+'{top:8px!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;height:auto!important;max-height:none!important;transform:none!important;translate:none!important;flex-direction:column!important;padding:0!important;gap:0!important;border-radius:14px 14px 0 0!important;background:var(--popover)!important;animation:none!important}'+
'html[data-tt-ms-anim] '+DLG+'{animation:ttMsUp .3s cubic-bezier(.22,1,.36,1) both!important}'+
'html [data-tt-out] '+DLG+'{animation:ttMsDown .1s cubic-bezier(.4,0,1,1) forwards!important}'+
// header: grabber, back, title, close
'.tt-ms-h{display:grid;grid-template-columns:52px 1fr 52px;align-items:center;flex:none;position:relative;height:60px;padding-top:6px;border-bottom:1px solid var(--border)}'+
'.tt-ms-grab{position:absolute;top:7px;left:50%;width:36px;height:4px;margin-left:-18px;border-radius:2px;background:color-mix(in oklch,var(--foreground) 22%,transparent)}'+
'.tt-ms-t{grid-column:2;text-align:center;font-size:15px;font-weight:600;color:var(--foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tt-ms-b{display:grid;place-items:center;width:40px;height:40px;margin:0 6px;border-radius:10px;color:var(--muted-foreground);transition:background-color .15s ease,color .15s ease}'+
'.tt-ms-b:hover,.tt-ms-b:active{background:color-mix(in oklch,var(--foreground) 7%,transparent);color:var(--foreground)}'+
'.tt-ms-x{grid-column:3;justify-self:end}html[data-tt-ms=list] .tt-ms-back{visibility:hidden}'+
// list
'html[data-tt-ms=list] '+COL+'{display:none!important}html[data-tt-ms=page] '+DLG+'>aside{display:none!important}'+
DLG+'>aside{width:auto!important;flex:1 1 auto;min-height:0}'+DLG+'>aside>.p-2{display:none}'+
DLG+' nav{padding:4px 20px 28px!important}'+DLG+' nav>.mb-2{margin:0!important}'+
DLG+' nav>.mb-2>p{padding:18px 4px 8px!important;font-size:13px;line-height:18px;color:var(--muted-foreground)}'+
DLG+' nav .grid{gap:0!important;border:1px solid var(--border);border-radius:14px;overflow:hidden;background:color-mix(in oklch,var(--popover),var(--foreground) .8%)}'+
DLG+' nav .grid>button{min-height:56px!important;padding:0 14px 0 12px!important;gap:12px!important;border-radius:0!important;font-size:15px!important;font-weight:500;color:var(--foreground)!important;background:transparent!important;transition:background-color .15s ease!important}'+
DLG+' nav .grid>button+button{border-top:1px solid var(--border)}'+
DLG+' nav .grid>button:hover,'+DLG+' nav .grid>button:active{background:color-mix(in oklch,var(--foreground) 1.6%,transparent)!important}'+
DLG+' nav .grid>button>.truncate{flex:1;text-align:left}'+
'.tt-ms-ico{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:10px;border:1px solid var(--border);background:var(--background);color:color-mix(in oklch,var(--foreground) 72%,transparent)}'+
'.tt-ms-ico>svg{width:18px!important;height:18px!important}'+
'.tt-ms-chev{display:block;flex:none;width:18px;height:18px;color:var(--muted-foreground)}.tt-ms-chev>svg{width:18px;height:18px}'+
'.tt-ms-out{display:block}'+DLG+' nav>.tt-ms-out{margin-top:24px!important}'+
// both the list and a section scroll by touch inside the sheet
DLG+'>aside,'+DLG+' nav{overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}'+
COL+'{display:flex!important;flex-direction:column!important;min-height:0!important;overflow:hidden}'+
COL+'>div:nth-child(2){flex:1 1 auto!important;min-height:0!important;height:auto!important;overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}'+DLG+' nav .tt-ms-out button{color:#f05252!important}.tt-ms-out .tt-ms-ico{color:#f05252}'+
// section page
COL+'{position:relative;flex:1 1 auto;border:0!important;border-radius:0!important;background:transparent!important}'+
COL+'>div:first-child{display:none!important}'+COL+' [data-slot=settings-pane] input[data-slot=input]{height:40px!important;border-radius:10px!important;font-size:16px!important;padding-inline:14px!important}'+COL+'>div:nth-child(2){padding:20px 16px 48px!important}'+
'.tt-ms-sk{display:none;position:absolute;inset:0;z-index:3;flex-direction:column;gap:18px;padding:46px 37px;background:var(--popover)}'+
'[data-tt-ms-load]>.tt-ms-sk,[data-tt-ms-blank]>.tt-ms-sk{display:flex;z-index:2147483000}'+
'[data-tt-ms-load]>:nth-child(2):not(.tt-ms-sk),[data-tt-ms-blank]>:nth-child(2):not(.tt-ms-sk){visibility:hidden}'+
'.tt-ms-sk i{display:block;border-radius:10px;background:color-mix(in oklch,var(--foreground) 9%,transparent);animation:ttMsSk 1.5s ease-in-out infinite}'+
'.tt-ms-sk i:first-child{width:66%;height:34px}.tt-ms-sk i+i{height:105px}'+
'}'+
'.tt-ms-ico{display:contents}'+
'@media (max-width:767px){.tt-ms-ico{display:grid}}'+
'@keyframes ttMsUp{from{transform:translateY(100%)}}@keyframes ttMsDown{to{transform:translateY(40%);opacity:0}}@keyframes ttMsSk{50%{opacity:.55}}'+
'@media (prefers-reduced-motion:reduce){'+DLG+',.tt-ms-sk i{animation:none!important}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);

// sign out: straight to the public site, no workspace transition, and a refresh stays there
function signOut(){return window.ttSignOutClean&&window.ttSignOutClean();}
window.ttSignOut=signOut;
function q(s,r){return (r||d).querySelector(s);}
function en(el){return window.ttEn?ttEn(el).trim():el.textContent.trim();}
var P=KEYS.map(function(k){return d.getElementById('tt-portal-settings-'+k);}).filter(Boolean);
function col(p){var g=q(DLG,p);return g&&[].filter.call(g.children,function(c){return c.tagName==='DIV'&&!c.classList.contains('tt-ms-h');})[0];}

function setup(p){var g=q(DLG,p);if(!g||g._ms)return;g._ms=1;
  var h=d.createElement('div');h.className='tt-ms-h';
  h.innerHTML='<span class=tt-ms-grab></span><button type=button class="tt-ms-b tt-ms-back" aria-label="Back">'+IC.back+'</button><b class=tt-ms-t>Settings</b><button type=button class="tt-ms-b tt-ms-x" aria-label="Close">'+IC.x+'</button>';
  g.insertBefore(h,g.firstChild);
  [].forEach.call(g.querySelectorAll('nav button[data-testid^="settings dialog nav "]'),function(b){var s=b.querySelector('svg');
    if(s){var t=d.createElement('span');t.className='tt-ms-ico';b.insertBefore(t,s);t.appendChild(s);}
    var c=d.createElement('span');c.className='tt-ms-chev';c.innerHTML=IC.chev;b.appendChild(c);});
  var o=d.createElement('div');o.className='mb-2 tt-ms-out';
  o.innerHTML='<div class="grid gap-0.5"><button type=button class="flex items-center" data-tt-ms-logout><span class=tt-ms-ico>'+IC.out+'</span><span class=truncate>Sign out</span></button></div>';
  q('nav',g).appendChild(o);
  var sk=d.createElement('div');sk.className='tt-ms-sk';sk.setAttribute('aria-hidden','true');sk.innerHTML='<i></i><i></i><i></i>';
  var c=col(p);if(c)c.appendChild(sk);
  h.querySelector('.tt-ms-back').addEventListener('click',function(){list(p);});
  h.querySelector('.tt-ms-x').addEventListener('click',function(){var x=q('[data-slot=dialog-close-button]',g);if(x)x.click();});
  o.querySelector('button').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();signOut();});
}
P.forEach(setup);

function title(p,txt){var t=q('.tt-ms-t',p);if(t&&en(t)!==txt)t.textContent=txt;}
function clear(p){var c=col(p);if(!c)return;clearTimeout(c._t);if(c._mo){c._mo.disconnect();c._mo=null;}c.removeAttribute('data-tt-ms-load');c.removeAttribute('data-tt-ms-blank');}
function list(p){P.forEach(clear);de.setAttribute('data-tt-ms','list');title(p,'Settings');
  var a=q(DLG+'>aside',p);if(a&&a.animate)a.animate([{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});}
function page(p,key,blank){P.forEach(clear);de.setAttribute('data-tt-ms','page');
  var b=q('[data-testid="settings dialog nav '+key+'"]',p);title(p,b?en(b):'Settings');
  var c=col(p);if(!c)return;var sc=c.children[1];if(sc)sc.scrollTop=0;
  if(blank)c.setAttribute('data-tt-ms-blank','');else settle(c);
  if(c.animate)c.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});}

// the skeleton stays until the section has finished filling in: no change in its content for a short moment
// (sessions, usage, invoices, saved values), with a floor so it never flashes and a ceiling so it never sticks
// A section whose figures are still on their way (a pane marked data-tt-busy, or an account request in flight)
// keeps the skeleton longer, so it never shows a half-filled window that then jumps.
var inflight=0,F=window.fetch;
window.fetch=function(u){var s=typeof u==='string'?u:(u&&u.url)||'',track=/^\/api\/(account|credits|workspaces|referral|integrations)(\/|\?|$)/.test(s.replace(location.origin,''));
  // a request counts until its answer is fully read (not just its headers), so the window is filled before it shows
  var p=F.apply(this,arguments);if(!track)return p;inflight++;var end=function(){setTimeout(function(){inflight=Math.max(0,inflight-1);},0);};
  p.then(function(r){return r.clone().text();}).then(end,end);return p;};
function settle(c){var sc=c.children[1]||c;clearTimeout(c._t);if(c._mo)c._mo.disconnect();c.setAttribute('data-tt-ms-load','');
  var t0=Date.now(),last=t0,MIN=320,QUIET=200,MAXB=7000;
  function pending(){return inflight>0||!!sc.querySelector('[data-tt-busy]');}
  // shown only once nothing is on its way and the content has stayed still for a moment (no row popping in after)
  function done(){var now=Date.now();if(now-t0<MAXB){if(pending()){last=now;c._t=setTimeout(done,60);return;}
      if(now-last<QUIET||now-t0<MIN){c._t=setTimeout(done,Math.max(QUIET-(now-last),MIN-(now-t0),16));return;}}
    if(c._mo){c._mo.disconnect();c._mo=null;}clearTimeout(c._t);c.removeAttribute('data-tt-ms-load');}
  function wait(){last=Date.now();clearTimeout(c._t);c._t=setTimeout(done,QUIET);}
  c._mo=new MutationObserver(wait);c._mo.observe(sc,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['value','src','hidden','disabled','data-state','data-tt-busy']});wait();}
function shown(){for(var i=0;i<P.length;i++){var p=P[i];if(p.style.display!=='none'&&!p.hasAttribute('data-tt-out'))return p;}return null;}
function key(p){return p.id.slice(19);}
var cur=null,first=true,at;
function check(){var p=shown();
  if(p&&mq.matches){
    if(!cur){var direct=key(p)!=='profile'||(first&&/[?&]settings=profile/.test(location.search));
      de.setAttribute('data-tt-ms-anim','');clearTimeout(at);at=setTimeout(function(){de.removeAttribute('data-tt-ms-anim');},320);
      if(direct)page(p,key(p));else list(p);}
    else if(p!==cur)page(p,key(p));}
  else if(p&&p!==cur){P.forEach(clear);var c=col(p);if(c)settle(c);}
  if(p||cur)first=false;cur=p;}
var mo=new MutationObserver(check);P.forEach(function(p){mo.observe(p,{attributes:true,attributeFilter:['style','data-tt-out']});});
check();

// a tap on a section that is already loaded, or on one without its own page yet, stays in this sheet
d.addEventListener('click',function(e){if(!mq.matches||!cur)return;var b=e.target.closest&&e.target.closest(DLG+' nav [data-testid^="settings dialog nav "]');if(!b)return;
  var k=b.getAttribute('data-testid').slice(20);
  if(k===key(cur)){e.preventDefault();e.stopPropagation();page(cur,k);}
  else if(KEYS.indexOf(k)<0){e.preventDefault();e.stopPropagation();page(cur,k,true);}},true);
})();
