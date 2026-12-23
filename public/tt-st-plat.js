(function(){
// Strategist › Calendar filter: "All" opens a dark window of platforms, each a square logo tile.
// Only platforms that hold at least one content are listed; the status of contents can be narrowed there too.
var ST=window.ttST;if(!ST)return;var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fav(h){return '/api/logo?domain='+h;}
var DOC='<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.25" y="2.75" width="11.5" height="12.5" rx="2"/><path d="M6 6.25h6M6 9h6M6 11.75h3.5"/></svg>';
var DOTS='<svg viewBox="0 0 18 18" width="18" height="18" fill="#18181b" aria-hidden="true"><circle cx="4.5" cy="9" r="1.4"/><circle cx="9" cy="9" r="1.4"/><circle cx="13.5" cy="9" r="1.4"/></svg>';
// [key, name, logo] in the order of the menu: long-form first, then social
var LONG=[['blog','Blog CMS',DOC],['medium','Medium','/models/medium.png'],['substack','Substack','/models/substack.png'],['linkedin_article','LinkedIn Article','/models/linkedin.svg'],['hashnode','Hashnode','/models/hashnode.png'],['other','Other',DOTS]];
var SOCIAL=[['reddit','Reddit','/brands/reddit.png'],['linkedin','LinkedIn','/models/linkedin.svg'],['quora','Quora','/models/quora.svg'],['facebook','Facebook',fav('facebook.com')],['x','X','/models/x.svg'],['mastodon','Mastodon','/models/mastodon.svg'],
  ['bluesky','Bluesky',fav('bsky.app')],['tiktok','TikTok',fav('tiktok.com')],['pinterest','Pinterest',fav('pinterest.com')],['instagram','Instagram',fav('instagram.com')]];
var KNOWN={};LONG.concat(SOCIAL).forEach(function(p){KNOWN[p[0]]=p;});
var STATUS=[['all','All'],['published','Published'],['scheduled','Scheduled'],['in_review','Awaiting approval'],['planned','Planned']];
// every platform a content lives on: its main platform plus each copy; unknown ones count as Other
function of(c){var pubs=ST.pubs?ST.pubs(c.id):[],set={};
  [c.primary_platform].concat(pubs.map(function(p){return p.platform;})).forEach(function(k){if(!k)return;set[KNOWN[k]?k:'other']=1;});return Object.keys(set);}
function label(F){var p=KNOWN[F.plat],s=STATUS.filter(function(x){return x[0]===F.status;})[0];
  if(p&&F.status!=='all')return p[1]+' · '+s[1];if(p)return p[1];if(F.status!=='all')return s[1];return 'All';}
function logo(p){return '<span class=tt-pf__lg>'+(p[2].charAt(0)==='<'?p[2]:'<img alt="" src="'+esc(p[2])+'">')+'</span>';}

var CHECK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
var GRID='<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="#18181b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.75" y="2.75" width="5" height="5" rx="1.25"/><rect x="10.25" y="2.75" width="5" height="5" rx="1.25"/><rect x="2.75" y="10.25" width="5" height="5" rx="1.25"/><rect x="10.25" y="10.25" width="5" height="5" rx="1.25"/></svg>';
// the same dark menu as Human review: one row per platform, its logo on the left, a check on the current one
var css=d.createElement('style');css.textContent=
'.tt-pfm{min-width:232px;max-height:min(420px,calc(100vh - 16px));overflow-y:auto;scrollbar-width:none}.tt-pfm::-webkit-scrollbar{display:none}'+
'.tt-pfm .tt-rvm__i>.tt-pf__lg{display:grid;place-items:center;width:20px;height:20px;flex:none;border-radius:6px;background:#fff;overflow:hidden}'+
'.tt-pfm .tt-rvm__i>.tt-pf__lg img{width:14px;height:14px;object-fit:contain}.tt-pfm .tt-rvm__i>.tt-pf__lg svg{width:14px;height:14px;opacity:1}'+
// compact rows: name, then the count right-aligned in its own column, then the check
'.tt-pfm{padding:6px;min-width:220px;max-height:min(336px,calc(100vh - 16px))}'+
'.tt-pfm .tt-rvm__i{gap:10px;padding:5px 8px;font-size:13px;line-height:18px}'+
'.tt-pfm .tt-rvm__i>em{flex:none;width:28px;margin-left:auto;text-align:right;font-size:12px;line-height:18px;color:#8b8b93}'+
'.tt-pfm .tt-rvm__i[aria-checked=true]>em{color:#fafafa}'+
'.tt-pfm .tt-rvm__i>i{width:14px;margin-left:-2px}'+
'.tt-pfm__sep{height:1px;margin:3px 6px;background:rgb(255 255 255/.08);flex:none}'+
// phones and iPads held upright: the menu rises from the bottom edge like the notifications
'@media (max-width:767px),(max-width:1100px) and (orientation:portrait) and (pointer:coarse){.tt-pfm{left:0!important;right:0!important;top:auto!important;bottom:0!important;width:100%!important;max-height:70dvh;border-radius:20px 20px 0 0;padding:6px 8px calc(10px + env(safe-area-inset-bottom));animation:ttPfUp .28s cubic-bezier(.22,1,.36,1) both}'+
'.tt-pfm::before{content:"";align-self:center;flex:none;width:36px;height:4px;margin:4px 0 8px;border-radius:2px;background:rgb(255 255 255/.25)}.tt-pfm .tt-rvm__i{padding:9px 10px;font-size:14px}}'+
'@keyframes ttPfUp{from{translate:0 100%}}';
d.head.appendChild(css);

var el=null,btnEl=null;
function close(){if(!el)return;el.remove();el=null;ST.plat.closedAt=Date.now();if(btnEl)btnEl.setAttribute('aria-expanded','false');d.removeEventListener('pointerdown',out,true);removeEventListener('resize',close);}
function out(e){if(el&&!el.contains(e.target)&&!btnEl.contains(e.target))close();}
function open(btn,contents,F,change){if(el){close();return;}btnEl=btn;
  var count={},n=0;contents.forEach(function(c){if(F.status!=='all'&&c.status!==F.status)return;n++;of(c).forEach(function(k){count[k]=(count[k]||0)+1;});});
  // only the platforms that hold at least one content
  var list=LONG.concat(SOCIAL).filter(function(p){return count[p[0]];});
  function row(k,name,lg,c){var on=F.plat===k;return '<button type=button role=menuitemradio aria-checked="'+on+'" class=tt-rvm__i data-pf="'+k+'">'+lg+'<span>'+esc(name)+'</span>'+(c?'<em>'+c+'</em>':'')+'<i>'+(on?CHECK:'')+'</i></button>';}
  el=d.createElement('div');el.className='tt-rvm tt-pfm surface-inverted surface-glass';el.setAttribute('role','menu');el.setAttribute('aria-label','Filter by platform');
  el.innerHTML=row('all','All platforms','<span class=tt-pf__lg>'+GRID+'</span>',n)+(list.length?'<div class=tt-pfm__sep role=separator></div>':'')+
    list.map(function(p){return row(p[0],p[1],logo(p),count[p[0]]);}).join('');
  d.body.appendChild(el);btn.setAttribute('aria-expanded','true');
  var r=btn.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,x=Math.max(8,Math.min(r.left,innerWidth-w-8)),y=r.bottom+6;if(y+h>innerHeight-8)y=Math.max(8,r.top-6-h);
  el.style.left=x+'px';el.style.top=y+'px';
  // a choice is applied after the menu is gone, on the next frame, so the panel underneath redraws once and calmly
  ['pointerdown','mousedown'].forEach(function(ev){el.addEventListener(ev,function(e){e.stopPropagation();});});
  el.addEventListener('click',function(e){e.stopPropagation();var p=e.target.closest('[data-pf]');if(!p)return;e.preventDefault();var v=p.getAttribute('data-pf');close();btn.focus({preventScroll:true});
    if(v!==F.plat)requestAnimationFrame(function(){change({plat:v,status:F.status});});});
  el.addEventListener('keydown',function(e){var its=[].slice.call(el.querySelectorAll('.tt-rvm__i')),i=its.indexOf(d.activeElement);
    if(e.key==='Escape'){e.preventDefault();close();btn.focus();}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();its[(i+(e.key==='ArrowDown'?1:its.length-1))%its.length].focus();}});
  setTimeout(function(){if(el)d.addEventListener('pointerdown',out,true);});addEventListener('resize',close);
  var first=el.querySelector('[aria-checked=true]')||el.querySelector('button');if(first)first.focus({preventScroll:true});}
// the calendar's filter button: shows "All" (or the current choice) and opens the window
function bind(btn,contents,F,change){if(!btn)return;var sv=btn.querySelector('[data-slot=select-value]');
  if(sv)sv.textContent=label(F);else{var w=d.createTreeWalker(btn,NodeFilter.SHOW_TEXT),t;while((t=w.nextNode()))if(t.nodeValue.trim()){t.nodeValue=label(F);break;}}
  var nx=btn.nextElementSibling;if(nx&&nx.tagName==='INPUT')nx.remove();
  btn.setAttribute('aria-label','Filter by platform');btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-hidden');btn.tabIndex=0;btn.setAttribute('data-st-plat','');
  btn.onclick=function(e){e.preventDefault();e.stopPropagation();open(btn,contents,F,change);};}
ST.plat={of:of,bind:bind,close:close};
})();
