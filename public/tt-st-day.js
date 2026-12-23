(function(){
// Strategist › Calendar: a click on a day opens the provided day panel on the right (public/tt-parts/st-day.html):
// the date, a status filter, All / Articles / Posts, and the day's contents as the Library's cards, 12 at a time.
// A card opens the content drawer above the panel.
var ST=window.ttST;if(!ST)return;var h=ST.h,S=ST.S,d=document,q=h.q,qa=h.qa;
var T=null,loading=null,root=null,day=null,back=null,done=0,list=[],BATCH=12,F={plat:'all',status:'all'};
var FILTERS=[['all','All contents'],['published','Published'],['scheduled','Scheduled'],['in_review','Awaiting approval'],['planned','Planned']];
var KINDS=['all','article','post'];
var CSS='.tt-day{position:fixed;inset:0;z-index:2147482990}'+
  // the Hidden sheet's motion: the panel slides in from the right edge, the backdrop fades; closing plays it backwards
  '.tt-day>[data-slot=dialog-backdrop]{opacity:0;transition:opacity .16s ease}.tt-day[data-on]>[data-slot=dialog-backdrop]{opacity:1}'+
  '.tt-day [role=dialog]{transform:translateX(calc(100% + 16px));transition:transform .28s cubic-bezier(.22,1,.36,1)}.tt-day[data-on] [role=dialog]{transform:none}'+
  '.tt-day[data-out]{pointer-events:none}'+
  '.tt-day [data-card-id]{cursor:pointer;isolation:isolate}.tt-day [data-card-id]:hover,.tt-day [data-card-id]:active{transform:none!important;scale:none!important}'+
  '.tt-day [data-card-id] [data-slot=kpi-bar]{pointer-events:none}'+
  '.tt-day [data-card-id] [data-card-open]{pointer-events:auto!important;z-index:3;cursor:pointer}'+
  '.tt-day [data-card-id] [data-slot=entity-footer]{position:relative;z-index:1}'+
  '.tt-day [data-testid="unified card grid"]{padding-top:4px}'+
  '.tt-day [data-slot=tabs-trigger] [data-slot=tabs-indicator]{display:none}'+
  '.tt-day [data-slot=tabs-trigger][data-active] [data-slot=tabs-indicator]{display:block;opacity:1}'+
  '.tt-day [data-slot=tabs-trigger][data-active]{color:var(--tabs-pill-text)}'+
  '.tt-day [data-st-day-empty]{padding:32px 0}'+
  'html.dark{--tabs-bar-bg:oklch(24% 0 0);--tabs-pill-bg:oklch(34% 0 0);--tabs-pill-text:var(--foreground)}'+
  '@media (prefers-reduced-motion:reduce){.tt-day>*,.tt-day [role=dialog],.tt-day [data-card-id]{transition:none!important}}';

function load(){if(T)return Promise.resolve(T);if(loading)return loading;
  loading=Promise.all([fetch('/tt-parts/st-day.html?v=1').then(function(r){if(!r.ok)throw new Error('');return r.text();}),
    fetch('/tt-st-day.css?v=1').then(function(r){return r.ok?r.text():'';})]).then(function(res){
    var b=d.createElement('div');b.innerHTML=res[0];var t=q('template[data-sd=day]',b);if(!t)throw new Error('');T=t.innerHTML;
    var s=d.createElement('style');s.id='tt-day-css';s.textContent=res[1]+'\n'+CSS;d.head.appendChild(s);return T;});
  loading.catch(function(){loading=null;});return loading;}

function dateOf(c){return c.published_at||c.scheduled_at||null;}
function ofDay(){return S.data.contents.filter(function(c){var w=dateOf(c);return w&&ST.dayKey(w)===day;})
  .sort(function(a,b){return Date.parse(dateOf(a))-Date.parse(dateOf(b));});}
function pick(all){return all.filter(function(c){return (F.status==='all'||c.status===F.status)&&(F.plat==='all'||!ST.plat||ST.plat.of(c).indexOf(F.plat)>=0);});}

function build(){root=d.createElement('div');root.className='tt-day';root.innerHTML=T;
  var dlg=q('[role=dialog]',root);dlg.setAttribute('aria-label','Contents of the day');dlg.removeAttribute('data-open');
  // the Library card styles are scoped to the Strategist root: the card list gets the same scope
  var gal=q('[data-testid="unified card grid"]',dlg);if(gal)gal.parentNode.classList.add('tt-st2');
  root.addEventListener('click',onClick);root.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();close();}});}
// The close button and any click beside the panel close it. Handled first, on the window, so no other script of
// the page (which also reacts to close buttons and backdrops) can swallow the click. Not while the content drawer
// or the platform menu is open above it: those close first.
function cap(e){if(!root||!root.isConnected||root.hasAttribute('data-out'))return;
  if(d.querySelector('.tt-sd:not([data-out])')||d.querySelector('.tt-pfm')||(ST.plat&&Date.now()-(ST.plat.closedAt||0)<400))return;
  var t=e.target;if(!t||!t.closest||!root.contains(t))return;
  var dlg=q('[role=dialog]',root),x=q('[data-slot=dialog-close-button]',dlg),r=x&&x.getBoundingClientRect(),dr=dlg.getBoundingClientRect();
  var onX=r&&r.width&&e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4;
  var beside=e.clientX<dr.left||e.clientX>dr.right||e.clientY<dr.top||e.clientY>dr.bottom;
  if(onX||beside){e.preventDefault();e.stopPropagation();close();}}
addEventListener('click',cap,true);

function paint(){var dlg=q('[role=dialog]',root),all=ofDay(),dt=new Date(day+'T12:00:00');
  var tm=q('[data-slot=dialog-title] time',dlg);tm.setAttribute('datetime',day);tm.textContent=dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  // "All platforms": the reference's single shop filter, closed until clicked, listing only this day's platforms
  var tabs=q('[data-slot=tabs]',dlg);if(tabs)tabs.remove();
  var btn=q('[role=combobox]',dlg);
  if(ST.plat)ST.plat.bind(btn,all,F,function(v){F.plat=v.plat;F.status=v.status;paint();});
  list=pick(all);done=0;var grid=q('[data-testid="unified card grid"]>div',dlg);grid.innerHTML='';
  var em=q('[data-st-day-empty]',dlg);if(em)em.remove();
  if(!list.length){em=d.createElement('div');em.setAttribute('data-st-day-empty','');grid.parentNode.parentNode.appendChild(em);
    ST.note(em,all.length?'No content of this day matches these filters.':'No content on this day.',all.length?'Choose another platform.':'');}
  more();}
function more(){var dlg=q('[role=dialog]',root),grid=q('[data-testid="unified card grid"]>div',dlg),slot=ST.libSlot&&ST.libSlot();
  var end=Math.min(list.length,done+BATCH);for(;done<end;done++){if(!slot)break;var s=slot.cloneNode(true);ST.libCard(s,list[done],S.data);grid.appendChild(s);}
  var sen=q('[data-testid="tracker calendar day infinite scroll sentinel"]',dlg);if(sen)sen.hidden=done>=list.length;}

function onClick(e){var t=e.target;
  if(t.closest('[data-slot=dialog-close-button]')||t===root||t.matches('[data-slot=dialog-backdrop]')){close();return;}
  if(t.closest('[data-testid="tracker calendar day infinite scroll sentinel"] button')){more();return;}
  // anywhere on a card (picture, title, footer text) opens it; only its own small buttons keep their job
  var o=t.closest('[data-card-id]');
  if(o){e.preventDefault();e.stopPropagation();var id=o.getAttribute('data-st-open')||o.getAttribute('data-card-id');if(ST.openContent)ST.openContent(id);}}

var outT=0;
function close(){if(!root||!root.isConnected||root.hasAttribute('data-out'))return;if(ST.plat)ST.plat.close();var r=root;r.setAttribute('data-out','');r.removeAttribute('data-on');if(!d.querySelector('.tt-sd:not([data-out])'))d.documentElement.style.overflow='';day=null;
  clearTimeout(outT);outT=setTimeout(function(){r.remove();r.removeAttribute('data-out');},290);if(back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}}

ST.openDay=function(k,status){if(!S.data)return;var was=!!day;day=k;F.plat='all';F.status=FILTERS.some(function(f){return f[0]===status;})?status:'all';if(!was)back=d.activeElement;
  load().then(function(){if(day!==k)return;if(!root)build();
    // reopened while it was fading out: it stays
    if(root.hasAttribute('data-out')){clearTimeout(outT);root.removeAttribute('data-out');root.setAttribute('data-on','');}
    paint();
    if(!root.isConnected){d.body.appendChild(root);d.documentElement.style.overflow='hidden';void root.offsetWidth;root.setAttribute('data-on','');q('[role=dialog]',root).focus({preventScroll:true});}},
    function(){day=null;h.toast('This day could not be opened. Try again.','error');});};
// the panel is fetched and built ahead, so a click on a day opens it at once (no wait for the network)
(window.requestIdleCallback||function(c){setTimeout(c,800);})(function(){load().then(function(){if(!root)build();},function(){});});
// the panel follows the data (an approval, a folder change): it is repainted in place
var rep=ST.repaint;ST.repaint=function(){rep.apply(this,arguments);if(root&&root.isConnected&&day&&S.data)paint();};
})();
