(function(){
// Settings > Appearance > Language: the reference picker with the reference's round flags, and the account
// email under "Close my account". Replaces the older picker, which pasted mis-sized flags into the window.
var d=document;
var LN={en:'English',fr:'Français',es:'Español',pt:'Português',de:'Deutsch',nl:'Nederlands',it:'Italiano',zh:'中文'};
var P='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="size-full shrink-0" aria-hidden="true"><g>',E='</g></svg>',C='<path fill="#F0F0F0" d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12"/>';
var FLAG={
  en:P+C+'<path fill="#0052B4" d="M2.48 4.694A12 12 0 0 0 .414 8.87h6.243zM23.587 8.87a12 12 0 0 0-2.068-4.176L17.344 8.87zM.413 15.13a12 12 0 0 0 2.068 4.176l4.175-4.176zM19.306 2.48A12 12 0 0 0 15.13.414v6.243zM4.694 21.52a12 12 0 0 0 4.176 2.067v-6.243zM8.87.413a12 12 0 0 0-4.176 2.068L8.87 6.656zm6.26 23.174a12 12 0 0 0 4.176-2.068l-4.176-4.175zm2.214-8.457 4.175 4.176a12 12 0 0 0 2.068-4.176z"/><g fill="#D80027"><path d="M23.898 10.435H13.565V.102a12 12 0 0 0-3.13 0v10.333H.102a12 12 0 0 0 0 3.13h10.333v10.333a12 12 0 0 0 3.13 0V13.565h10.333a12 12 0 0 0 0-3.13"/><path d="m15.13 15.13 5.355 5.355q.37-.37.706-.77l-4.585-4.584zm-6.26 0-5.355 5.355q.37.37.77.706l4.585-4.585zm0-6.26L3.515 3.515a12 12 0 0 0-.706.77L7.394 8.87zm6.26 0 5.355-5.355a12 12 0 0 0-.77-.706l-4.584 4.585z"/></g>'+E,
  fr:P+C+'<path fill="#D80027" d="M24 12c0-5.16-3.256-9.558-7.826-11.254v22.508C20.744 21.558 24 17.16 24 12"/><path fill="#0052B4" d="M0 12c0 5.16 3.257 9.558 7.826 11.254V.746C3.256 2.442 0 6.84 0 12"/>'+E,
  es:P+'<path fill="#FFDA44" d="M0 12c0 1.468.264 2.874.746 4.174L12 17.217l11.254-1.043c.482-1.3.746-2.706.746-4.174s-.264-2.874-.746-4.174L12 6.783.746 7.826A12 12 0 0 0 0 12"/><path fill="#D80027" d="M23.254 7.826C21.558 3.256 17.16 0 12 0S2.442 3.257.746 7.826zM.746 16.174C2.442 20.744 6.84 24 12 24s9.558-3.256 11.254-7.826z"/>'+E,
  pt:P+'<path fill="#6DA544" d="M0 12c0 5.16 3.257 9.558 7.826 11.254L8.87 12 7.826.746C3.256 2.442 0 6.84 0 12"/><path fill="#D80027" d="M24 12c0-6.627-5.373-12-12-12-1.468 0-2.874.264-4.174.746v22.508c1.3.482 2.706.746 4.174.746 6.627 0 12-5.373 12-12"/><path fill="#FFDA44" d="M7.826 16.174a4.174 4.174 0 1 0 0-8.348 4.174 4.174 0 0 0 0 8.348"/><path fill="#D80027" d="M5.478 9.913v2.609a2.348 2.348 0 1 0 4.696 0V9.913z"/><path fill="#F0F0F0" d="M7.826 13.304a.784.784 0 0 1-.783-.782v-1.044H8.61v1.044a.783.783 0 0 1-.783.782"/>'+E,
  de:P+'<path fill="#FFDA44" d="M.746 16.174C2.442 20.744 6.84 24 12 24s9.558-3.257 11.254-7.826L12 15.13z"/><path fill="#000" d="M12 0C6.84 0 2.442 3.257.746 7.826L12 8.87l11.254-1.044C21.558 3.256 17.16 0 12 0"/><path fill="#D80027" d="M.746 7.826A12 12 0 0 0 0 12c0 1.468.264 2.874.746 4.174h22.508c.482-1.3.746-2.706.746-4.174s-.264-2.874-.746-4.174z"/>'+E,
  nl:P+C+'<path fill="#A2001D" d="M12 0C6.84 0 2.442 3.257.746 7.826h22.508C21.558 3.256 17.16 0 12 0"/><path fill="#0052B4" d="M12 24c5.16 0 9.558-3.256 11.254-7.826H.746C2.442 20.744 6.84 24 12 24"/>'+E,
  it:P+C+'<path fill="#D80027" d="M24 12c0-5.16-3.256-9.558-7.826-11.254v22.508C20.744 21.558 24 17.16 24 12"/><path fill="#6DA544" d="M0 12c0 5.16 3.257 9.558 7.826 11.254V.746C3.256 2.442 0 6.84 0 12"/>'+E,
  zh:P+'<path fill="#D80027" d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12"/><path fill="#FFDA44" d="m6.567 7.303 1.036 3.188h3.352l-2.71 1.973 1.036 3.188-2.714-1.97-2.714 1.97 1.04-3.188-2.713-1.973h3.35zm7.66 11.283-.793-.975-1.171.455.68-1.055-.793-.98 1.214.324.684-1.055.066 1.256 1.219.324-1.177.45zm1.575-2.859.375-1.2-1.027-.727 1.256-.019.37-1.2.408 1.19 1.257-.013-1.008.75.403 1.19-1.027-.726zm2.123-6.919-.553 1.13.9.876-1.242-.178-.553 1.125-.216-1.238-1.247-.178 1.116-.586-.216-1.242.9.877zM14.26 5.386l-.094 1.252 1.167.473-1.224.3-.089 1.256-.66-1.069-1.224.3.81-.96-.665-1.065 1.167.474z"/>'+E};
var FCLS='inline-flex items-center justify-center leading-none rounded-full shrink-0 overflow-hidden outline-1 -outline-offset-1 outline-foreground/12 outline-solid size-4';
function flag(c){return '<span data-slot="flag" aria-hidden="true" class="'+FCLS+'">'+FLAG[c]+'</span>';}
function cur(){var l='en';try{l=(localStorage.getItem('tt-lang')||'en').slice(0,2);}catch(e){}return LN[l]?l:'en';}
var btn=null,pop=null,pk=null;
function paint(){if(!btn)return;var c=cur(),v=btn.querySelector('[data-slot=select-value]');
  if(v)v.innerHTML='<span class="flex items-center gap-1.5">'+flag(c)+'<span></span></span>',v.querySelector('span span:last-child').textContent=LN[c];
  var hid=btn.nextElementSibling;if(hid&&hid.tagName==='INPUT')hid.value=c;}
function close(){if(pop){pop.remove();pop=null;}if(pk&&pk.anchor)pk.anchor.setAttribute('aria-expanded','false');pk=null;d.removeEventListener('pointerdown',outside,true);d.removeEventListener('keydown',key,true);}
function outside(e){if(pop&&!pop.contains(e.target)&&!(pk&&pk.anchor.contains(e.target)))close();}
function key(e){if(!pop)return;var os=[].slice.call(pop.querySelectorAll('[role=option]')),i=os.indexOf(d.activeElement);
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();var a=pk&&pk.anchor;close();if(a)a.focus();}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=os[(i+(e.key==='ArrowDown'?1:os.length-1))%os.length];n.focus();}
  else if(e.key==='Enter'||e.key===' '){if(i>=0){e.preventDefault();os[i].click();}}}
function choose(c){close();if(c===cur())return;var it=d.querySelector('#tt-lang-sub [data-tt-lang="'+c+'"]');
  if(it)it.click();else{try{localStorage.setItem('tt-lang',c);}catch(e){}location.reload();}setTimeout(paint,50);}
// the window of the picker, for any button: list = [[code, label, flag html]], onPick(code)
function pick(anchor,list,c,onPick){if(pop){var same=pk&&pk.anchor===anchor;close();if(same)return;}pk={anchor:anchor};
  pop=d.createElement('div');pop.className='tt-sl-pop';pop.setAttribute('role','listbox');pop.setAttribute('aria-label','Language');
  list.forEach(function(it){var k=it[0],o=d.createElement('div');o.className='tt-sl-opt';o.setAttribute('role','option');o.tabIndex=-1;o.setAttribute('aria-selected',k===c?'true':'false');
    o.innerHTML=(it[2]||'')+'<span class="tt-sl-l"></span>'+(k===c?'<svg viewBox="0 0 12 12" fill="none" class="tt-sl-ck" aria-hidden="true"><path d="m1.76 7.004 2.25 3 6.23-8.258" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>':'');
    o.querySelector('.tt-sl-l').textContent=it[1];o.addEventListener('click',function(e){e.stopPropagation();var a=pk&&pk.anchor;close();if(a)try{a.focus({preventScroll:true});}catch(x){}onPick(k);});pop.appendChild(o);});
  d.body.appendChild(pop);var r=anchor.getBoundingClientRect();pop.style.width=Math.max(r.width,200)+'px';
  var h=pop.offsetHeight,top=r.bottom+6;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-6);
  pop.style.top=top+'px';pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pop.offsetWidth-8))+'px';anchor.setAttribute('aria-expanded','true');
  (pop.querySelector('[aria-selected=true]')||pop.firstChild).focus();
  d.addEventListener('pointerdown',outside,true);d.addEventListener('keydown',key,true);}
function open(){pick(btn,Object.keys(LN).map(function(k){return [k,LN[k],flag(k)];}),cur(),choose);}
window.ttLangPick={pick:pick,flag:flag,names:LN};
function email(){var s=window.ttSession&&ttSession(),e=(window.ttAccess&&ttAccess.user&&ttAccess.user.email)||(s&&s.user&&s.user.email)||'',
  el=d.querySelector('#settings-profile-close-account .break-words span');if(el&&e&&el.textContent!==e)el.textContent=e;return !!e;}
function init(){var old=d.querySelector('#tt-portal-settings-appearance [aria-label="Language"][data-slot=select-trigger]');
  if(old){btn=old.cloneNode(true);old.replaceWith(btn);btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open();});
    btn.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='Enter'||e.key===' '){e.preventDefault();open();}});paint();}
  addEventListener('storage',function(e){if(e.key==='tt-lang')paint();});
  var n=0,t=setInterval(function(){if(email()||++n>40)clearInterval(t);},500);
  // the profile window may be rebuilt when it opens: the email is written again each time
  var pf=d.getElementById('tt-portal-settings-profile');if(pf)new MutationObserver(function(){if(pf.style.display!=='none')email();}).observe(pf,{attributes:true,attributeFilter:['style']});}
var css=d.createElement('style');css.textContent='.tt-sl-pop{position:fixed;z-index:2147483000;padding:4px;border-radius:12px;background:var(--popover,var(--background));color:var(--popover-foreground,var(--foreground));border:1px solid color-mix(in oklch,var(--foreground) 10%,transparent);box-shadow:0 12px 32px -8px rgb(0 0 0/.18),0 2px 6px rgb(0 0 0/.06);animation:ttSlIn .16s cubic-bezier(.22,1,.36,1);max-height:320px;overflow:auto}'+
  '.tt-sl-opt{display:flex;align-items:center;gap:8px;height:32px;padding:0 8px;border-radius:8px;font-size:13px;cursor:default;outline:0;user-select:none}.tt-sl-opt:hover,.tt-sl-opt:focus{background:color-mix(in oklch,var(--foreground) 6%,transparent)}'+
  '.tt-sl-l{flex:1;min-width:0;white-space:nowrap}.tt-sl-ck{width:12px;height:12px;flex:none}@keyframes ttSlIn{from{opacity:0;transform:translateY(-4px) scale(.98)}}@media (prefers-reduced-motion:reduce){.tt-sl-pop{animation:none}}';
d.head.appendChild(css);
// after every page script has run, so the older picker is fully replaced
if(d.readyState==='complete')init();else addEventListener('load',init,{once:true});
})();
