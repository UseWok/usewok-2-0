(function(){
// A refresh brings the workspace back exactly where the visitor was (the open page and window). A new visit
// (the tab was closed, a new tab, a new window) always starts on Home, with Explorer and Strategist on their
// first tab. The page is kept per tab (sessionStorage), so a closed tab forgets it.
// Within a visit, opening a page or one of its tabs always shows it from the very top, whatever was scrolled before.
// The workspace scripts load after this one, so it waits until their navigation is ready before restoring,
// and only starts saving once the restore is done (saving earlier stored "Home" over the real page).
var K='tt-nav',SK='tt-nav-scroll',SKIP={account:1,notif:1,upgrade:1,newws:1,affverify:1};
var FIRST={explorer:['tt-ex-tab','prompts'],strategist:['tt-st2-tab','strategy']};
var fresh=false;
try{fresh=!sessionStorage.getItem(K);localStorage.removeItem(K);
  // a new visit: inner tabs back to their first one before the views read them, and no remembered scroll
  if(fresh){Object.keys(FIRST).forEach(function(v){localStorage.setItem(FIRST[v][0],FIRST[v][1]);});}sessionStorage.removeItem(SK);}catch(e){}
function read(){try{return JSON.parse(sessionStorage.getItem(K)||'null');}catch(e){return null;}}
function ready(){var s=window.ttState;return !!(s&&window.ttGo&&s.view&&!document.documentElement.hasAttribute('data-tt-loading'));}
function home(){var s=window.ttState;if(s.view!=='home'&&document.getElementById('tt-view-home')){try{ttGo({view:'home'});}catch(e){}}}
function restore(){var s=window.ttState,v=read(),p={};
  var explicit=document.documentElement.getAttribute('data-tt-boot'),view=explicit||v?.view;
  if(!view){home();return;}
  if(view&&view!==s.view&&document.getElementById('tt-view-'+view))p.view=view;
  if(v?.modal&&!s.modal&&!SKIP[v.modal])p.modal=v.modal;
  if(p.view||p.modal){try{ttGo(p);}catch(e){}}}

// ---------- every page (and every tab of a page) opens at the very top ----------
// every box that scrolls vertically around the open page, plus the page itself
// (the page's own scrolling box sits inside the view, and every table scrolls sideways on its own: all of them count)
var INNER='main,[data-slot=scroll-area-viewport],[data-radix-scroll-area-viewport],[data-slot=table-container],.tt-st2-tbox,[class*="overflow-auto"],[class*="overflow-y-auto"],[class*="overflow-x-auto"]';
function scrollers(view){var v=document.getElementById('tt-view-'+view),el=v,out=[document.scrollingElement||document.documentElement];
  while(el&&el!==document.body){var cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY))out.push(el);el=el.parentElement;}
  if(v){out.push(v);[].slice.call(v.querySelectorAll(INNER)).forEach(function(x){out.push(x);});}return out;}
// instant, never animated, and never repeated against the visitor's own scrolling
function reset(el){if(!el.scrollTop&&!el.scrollLeft)return;try{el.scrollTo({top:0,left:0,behavior:'instant'});}catch(e){el.scrollTop=0;el.scrollLeft=0;}}
function toTop(view){scrollers(view).forEach(reset);}
// a window that closed without giving the page back its scrolling (the page stuck, the whole interface bouncing
// instead of scrolling) is caught here: no window open, no lock
setInterval(function(){var de=document.documentElement;if(de.style.overflow==='hidden'&&!document.querySelector('.tt-sd:not([data-out]),.tt-day:not([data-out]),.tt-cs'))de.style.overflow='';},500);

window.ttResetViewTop=toTop;
function save(){var s=window.ttState,last='';
  setInterval(function(){if(window.ttDemoTour?.running())return;var cur=JSON.stringify({view:s.view,modal:SKIP[s.modal]?null:(s.modal||null)});
    if(cur!==last){last=cur;try{sessionStorage.setItem(K,cur);}catch(e){}}},100);
  toTop(s.view);}
var n=0,t=setInterval(function(){
  if(ready()){clearInterval(t);restore();document.documentElement.removeAttribute('data-tt-boot');save();}
  else if(++n>150){clearInterval(t);if(window.ttState)save();}},100);
})();
