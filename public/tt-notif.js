(function(){
var d=document,de=d.documentElement;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ST(){return window.ttState||{};}
function go(p){if(window.ttGo)ttGo(p);}

// ---------- data ----------
var KEY='tt-notifs',DAY=864e5;
var TYPES=[['all','All types'],['account','Account'],['ai','AI visibility'],['product','Product updates']];
// Notifications are sent from the admin (ttConfig.notifications); only the read state stays on this device.
var RKEY='tt-notifs-read',CAT={account:'Account',ai:'AI visibility',product:'Product updates'},seen={};
try{(JSON.parse(localStorage.getItem(RKEY)||'[]')||[]).forEach(function(i){seen[i]=1;});}catch(e){}
var list=((window.ttConfig&&ttConfig.notifications)||[]).map(function(n){return {id:n.id,t:n.title,b:n.body||'',c:CAT[n.category]||'Product updates',k:n.category||'product',ts:Date.parse(n.date)||Date.now(),read:!!seen[n.id],go:n.target||null};});
function save(){try{localStorage.setItem(RKEY,JSON.stringify(list.filter(function(n){return n.read;}).map(function(n){return n.id;}).slice(0,500)));}catch(e){}}
function follow(n){var g=n.go;if(!g)return;
  if(/^https?:\/\//.test(g)){go({modal:null});window.open(g,'_blank','noopener');return;}
  if(/^\//.test(g)){location.href=g;return;}
  if(g==='changelog'){go({modal:null});if(window.ttChangelog)ttChangelog.open(null);return;}
  if(g==='ai'){go({modal:null});if(window.ttAI)ttAI.open();return;}
  go({view:g,modal:null});}
function ago(ts){var m=Math.max(1,Math.round((Date.now()-ts)/6e4));return m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago';}

var CSS=
'#tt-portal-notif:not([data-tt-out]) *,#tt-portal-notifhist:not([data-tt-out]) *{animation:none!important}'+
'html #tt-portal-notif[data-tt-out] [role=dialog][role]{animation:ttNOut .08s cubic-bezier(.4,0,1,1) forwards!important}'+
'html #tt-portal-notifhist[data-tt-out] [role=dialog][role]{animation:ttNSlide .1s cubic-bezier(.4,0,1,1) forwards!important}'+
'@keyframes ttNOut{to{opacity:0;scale:.97}}@keyframes ttNSlide{to{opacity:0;translate:14px 0}}'+
'#tt-portal-account [role=menu]{animation-duration:.11s!important}'+
'html #tt-portal-account[data-tt-out] [data-base-ui-portal]>*,html #tt-portal-account[data-tt-out] [role=menu][role]{animation-duration:.07s!important}'+
'[data-tt-nlist]>button+button{border-top:1px solid color-mix(in oklab,var(--border) 40%,transparent)}'+
'[data-tt-nlist]>button:hover,[data-tt-nlist]>button:focus-visible{background-color:color-mix(in oklab,var(--secondary) 40%,transparent)!important}'+
'[data-tt-nlist]>button:active{background-color:color-mix(in oklab,var(--secondary) 60%,transparent)!important}'+
'[data-tt-nlist] [data-unread]{background:#7b61ff!important;box-shadow:0 0 0 3px rgba(123,97,255,.18)}'+
'.tt-n-empty{padding:36px 16px;text-align:center;font-size:var(--ds-text-sm,13px);color:var(--muted-foreground)}'+
'.tt-n-empty b{display:block;margin-bottom:2px;font-weight:500;color:var(--foreground)}'+
'.tt-nsel [data-slot=select-item]{transition:background-color .1s}.tt-nsel [data-slot=select-item][data-highlighted]{background-color:color-mix(in oklab,currentColor 9%,transparent)}'+
'.tt-nsel{transition:opacity .08s ease-in}.tt-nsel[data-out]{opacity:0;pointer-events:none}'+
'.tt-n-dot{position:absolute;top:3px;right:3px;box-sizing:border-box;min-width:14px;height:14px;padding:0 3.5px;border-radius:999px;display:flex;align-items:center;justify-content:center;font:600 9px/1 Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--brand-solid-foreground,#fff);background:var(--brand-solid,var(--brand,#7c5cff));box-shadow:0 0 0 2px var(--sidebar,var(--background));pointer-events:none;transform-origin:center;animation:ttNdIn .18s cubic-bezier(.22,1,.36,1)}'+
'@keyframes ttNdIn{from{transform:scale(.4);opacity:0}}'+
'.tt-tip{position:fixed;z-index:2147483200;padding:6px 10px;border-radius:9px;font-size:13px;line-height:18px;white-space:nowrap;pointer-events:none;background:var(--popover);color:var(--popover-foreground);box-shadow:0 0 0 1px var(--border),0 8px 24px -8px rgba(0,0,0,.35)}'+
'.tt-tip::after{content:"";position:absolute;left:50%;top:100%;width:9px;height:9px;margin:-5px 0 0 -5px;background:inherit;transform:rotate(45deg);box-shadow:1px 1px 0 0 var(--border)}'+
'.tt-tip[data-out]{opacity:0;transition:opacity .07s}'+
// phones: the panel is a sheet that sits on the bottom edge, full width
'@media (max-width:767px){'+
'#tt-portal-notif [data-side][role=presentation]{top:auto!important;left:0!important;right:0!important;bottom:0!important;transform:none!important}'+
'#tt-portal-notif [role=dialog]{width:100%!important;max-height:min(82dvh,var(--available-height))!important;border-radius:20px 20px 0 0!important;padding-bottom:env(safe-area-inset-bottom)!important;transform-origin:bottom!important}'+
'#tt-portal-notif [role=dialog]::before{content:"";flex:none;align-self:center;width:36px;height:4px;margin:8px 0 0;border-radius:2px;background:color-mix(in oklab,currentColor 28%,transparent)}'+
'#tt-portal-notif header{min-height:52px;padding:6px 10px 8px 16px}#tt-portal-notif header strong{font-size:16px}'+
'#tt-portal-notif header button{width:36px!important;height:36px!important}#tt-portal-notif header button svg{width:18px!important;height:18px!important}'+
'#tt-portal-notif [data-slot=select-trigger]{flex:1 1 0;min-width:0}'+
'#tt-portal-notif [data-tt-nlist]>button{min-height:56px}#tt-portal-notif footer button{min-height:48px}'+
'html #tt-portal-notif[data-tt-out] [role=dialog][role]{animation:ttNDown .22s cubic-bezier(.4,0,1,1) forwards!important}'+
'html #tt-portal-notif:not([data-tt-out]) [role=dialog][role]{animation:ttNUp .3s cubic-bezier(.22,1,.36,1) both!important}'+
'.tt-tip{display:none}}'+
'@keyframes ttNDown{to{translate:0 100%}}@keyframes ttNUp{from{translate:0 100%}}';

fetch('/tt-parts/notif.html?v=2').then(function(r){return r.text();}).then(init);

function init(html){
  var box=d.createElement('div');box.innerHTML=html;d.head.appendChild(q('#tt-notif-css',box));
  var st=d.createElement('style');st.textContent=CSS;d.head.appendChild(st);
  var T={};qa('template[data-tt]',box).forEach(function(t){T[t.getAttribute('data-tt')]=t.innerHTML;});
  function portal(id,h){var p=d.createElement('div');p.id='tt-portal-'+id;p.style.display='none';p.innerHTML=h;d.body.appendChild(p);return p;}
  var P=portal('notif',T.notif),H=portal('notifhist',T.notifhist);
  var trig=q('[data-testid="sidebar notifications trigger"]');
  var closeB=q('[data-slot=popover-close]',P);if(closeB)closeB.classList.remove('sf-hidden');
  var pos=q('[data-side][role=presentation]',P);

  // ---------- surfaces (panel + history) ----------
  var S=[P,H].map(function(root){var g=q('[role=group]',root),b=qa('button',g);
    return {root:root,read:'all',type:'all',btns:b,on:b[0].className,off:b[1].className,trig:q('[data-slot=select-trigger]',root),list:q('[data-tt-nlist]',root),row:root===P?T.nrow:T.nhrow};});
  function rowEl(n,tpl){var w=d.createElement('div');w.innerHTML=tpl;var b=w.firstElementChild,sp=qa(':scope>span',b);
    b.setAttribute('data-nid',n.id);sp[0].textContent='U';var tx=qa('span',sp[1]);tx[0].textContent=n.t;tx[2].textContent=n.c;sp[2].textContent=ago(n.ts);
    if(!n.read)sp[3].setAttribute('data-unread','');b.setAttribute('aria-label',n.t+(n.read?'':' (unread)'));return b;}
  function render(){S.forEach(function(s){
    s.btns.forEach(function(b,i){var on=(i===0)===(s.read==='all');b.className=on?s.on:s.off;b.setAttribute('data-variant',on?'secondary':'ghost');b.setAttribute('aria-pressed',on?'true':'false');});
    q('[data-slot=select-value]',s.trig).textContent=TYPES.filter(function(t){return t[0]===s.type;})[0][1];
    var items=list.filter(function(n){return (s.read==='all'||!n.read)&&(s.type==='all'||n.k===s.type);}).sort(function(a,b){return b.ts-a.ts;});
    s.list.innerHTML='';
    if(!items.length)s.list.innerHTML='<div class=tt-n-empty><b>'+(s.read==='unread'?'You’re all caught up':'No notifications yet')+'</b>'+(s.read==='unread'?'New alerts will show up here.':'Try another type filter.')+'</div>';
    items.forEach(function(n){s.list.appendChild(rowEl(n,s.row));});});
    var un=list.filter(function(n){return !n.read;}).length,dot=trig&&q('.tt-n-dot',trig);
    if(trig){if(un&&!dot){dot=d.createElement('span');dot.className='tt-n-dot';dot.setAttribute('data-tt-notr','');trig.appendChild(dot);}else if(!un&&dot)dot.remove();
      if(un){var lab=un>9?'9+':String(un);if(dot.textContent!==lab)dot.textContent=lab;trig.setAttribute('aria-label','Notifications, '+un+' unread');}}}
  render();

  // ---------- placement ----------
  if(pos){pos.style.position='fixed';pos.style.zIndex='60';}
  function place(){if(!pos||ST().modal!=='notif')return;var panel=q('[role=dialog]',P),pr={left:0,top:0},r=trig?trig.getBoundingClientRect():{width:0};
    var vw=innerWidth,vh=innerHeight,pw=panel.offsetWidth,ph=Math.min(panel.offsetHeight,vh-16),x,y;
    pos.style.setProperty('--available-height',(vh-16)+'px');
    if(r.width&&vw>=768){x=r.right+12;y=Math.max(8,Math.min(r.bottom-ph,vh-8-ph));}else{x=Math.max(8,vw-pw-8);y=Math.min(60,Math.max(8,vh-8-ph));}
    pos.style.transform='translate('+Math.round(x-pr.left)+'px,'+Math.round(y-pr.top)+'px)';}
  function syncTrig(){if(!trig)return;var o=ST().modal==='notif';trig.setAttribute('aria-expanded',o?'true':'false');trig.toggleAttribute('data-popup-open',o);}
  new MutationObserver(function(){syncTrig();if(P.style.display!=='none'&&!P.hasAttribute('data-tt-out')){render();place();}else closeSel(true);}).observe(P,{attributes:true,attributeFilter:['style','data-tt-out']});
  new MutationObserver(function(){if(H.style.display==='none')closeSel(true);else render();}).observe(H,{attributes:true,attributeFilter:['style']});
  addEventListener('resize',function(){place();closeSel(true);});

  // ---------- type select ----------
  var sel=null,selS=null;
  function closeSel(now){if(!sel)return;var el=sel;sel=null;selS.trig.setAttribute('aria-expanded','false');selS=null;
    if(now)return el.remove();el.setAttribute('data-out','');setTimeout(function(){el.remove();},90);}
  function openSel(s){closeSel(true);selS=s;var w=d.createElement('div');w.innerHTML=T.notifsel;sel=w.firstElementChild;sel.classList.add('tt-nsel');
    var ps=q('[data-side][role=presentation]',sel),lb=q('[role=listbox]',sel),r=s.trig.getBoundingClientRect();
    TYPES.forEach(function(t){var x=d.createElement('div');x.innerHTML=t[0]===s.type?T.selon:T.seloff;var it=x.firstElementChild;q('div',it).textContent=t[1];it.setAttribute('data-v',t[0]);it.removeAttribute('data-highlighted');lb.appendChild(it);});
    ps.setAttribute('data-side','bottom');q('[data-slot=select-content]',ps).setAttribute('data-side','bottom');
    ps.style.cssText='position:fixed;top:0;left:0;z-index:2147483100;--anchor-width:'+r.width+'px;--available-height:'+(innerHeight-r.bottom-12)+'px;transform:translate('+Math.round(r.left)+'px,'+Math.round(r.bottom+4)+'px)';
    d.body.appendChild(sel);s.trig.setAttribute('aria-expanded','true');hl(q('[aria-selected=true]',lb));}
  function hl(it){if(!sel)return;qa('[data-slot=select-item]',sel).forEach(function(x){x.toggleAttribute('data-highlighted',x===it);});if(it)it.scrollIntoView({block:'nearest'});}
  function choose(it){var s=selS;s.type=it.getAttribute('data-v');closeSel();render();s.trig.focus();}

  // ---------- tooltip ----------
  var tip=null;
  function showTip(b){hideTip(true);tip=d.createElement('div');tip.className='tt-tip';tip.textContent=b.getAttribute('aria-label');d.body.appendChild(tip);
    var r=b.getBoundingClientRect();tip.style.left=Math.round(r.left+r.width/2-tip.offsetWidth/2)+'px';tip.style.top=Math.round(r.top-tip.offsetHeight-9)+'px';}
  function hideTip(now){if(!tip)return;var t=tip;tip=null;if(now)return t.remove();t.setAttribute('data-out','');setTimeout(function(){t.remove();},80);}
  var gear=q('[aria-label="Notification settings"]',P);
  if(gear){gear.addEventListener('mouseenter',function(){showTip(gear);});gear.addEventListener('mouseleave',function(){hideTip();});gear.addEventListener('focus',function(){showTip(gear);});gear.addEventListener('blur',function(){hideTip();});}

  // ---------- events ----------
  addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
    if(trig&&trig.contains(t)){e.preventDefault();e.stopPropagation();go({modal:ST().modal==='notif'?null:'notif'});return;}
    var it=sel&&t.closest('.tt-nsel [data-slot=select-item]');if(it){e.preventDefault();e.stopPropagation();choose(it);return;}
    var s=S.filter(function(x){return x.root.contains(t);})[0];if(!s)return;
    if(gear&&gear.contains(t)){e.stopPropagation();hideTip(true);go({modal:'settings-general'});return;}
    if(closeB&&closeB.contains(t)){e.stopPropagation();go({modal:null});return;}
    var rb=t.closest('[role=group] button');if(rb){e.stopPropagation();s.read=s.btns.indexOf(rb)===0?'all':'unread';render();return;}
    if(s.trig.contains(t)){e.stopPropagation();sel&&selS===s?closeSel():openSel(s);return;}
    if(t.closest('footer button')){e.stopPropagation();go({modal:'notifhist'});return;}
    var row=t.closest('[data-nid]');if(row){e.stopPropagation();var n=list.filter(function(x){return x.id===row.getAttribute('data-nid');})[0];if(!n)return;
      n.read=true;save();render();
      follow(n);}
  },true);
  addEventListener('mousedown',function(e){var t=e.target;
    if(sel&&!sel.contains(t)&&!selS.trig.contains(t))closeSel();
    if(ST().modal==='notif'&&!P.contains(t)&&!(trig&&trig.contains(t))&&!(sel&&sel.contains(t)))go({modal:null});},true);
  addEventListener('keydown',function(e){if(!sel)return;var its=qa('[data-slot=select-item]',sel),cur=q('[data-highlighted]',sel),i=its.indexOf(cur);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();var tr=selS.trig;closeSel();tr.focus();}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();hl(its[(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length]);}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(cur)choose(cur);}
    else if(e.key==='Tab')closeSel(true);},true);
  addEventListener('mouseover',function(e){var it=sel&&e.target.closest&&e.target.closest('.tt-nsel [data-slot=select-item]');if(it)hl(it);});
  syncTrig();if(/^notif/.test(ST().modal||''))go({});
  window.ttNotif={push:function(n){n.id=n.id||Date.now().toString(36);n.ts=n.ts||Date.now();list.unshift(n);save();render();}};
}
})();
