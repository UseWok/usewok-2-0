(function(){
// Sections that are not open yet: greyed, not clickable, with the same "Soon" tag as Academy (styles in #tt-tabs-css).
// Community roadmap in the account menu, and MCP, Members and API in the settings.
var SEL='[data-testid="account menu community roadmap"],[data-testid="settings dialog nav members"],[data-testid="settings dialog nav api"]';
var st=document.createElement('style');
st.textContent='[data-testid^="settings dialog nav"][data-tt-soon] .tt-soon-b{background:color-mix(in oklch,var(--brand,#a594ff) 18%,transparent);color:var(--brand-ink,#7c5cff)}'+
  'html.dark [data-testid^="settings dialog nav"][data-tt-soon] .tt-soon-b{color:#cbbdff}';
document.head.appendChild(st);
function mark(){[].forEach.call(document.querySelectorAll(SEL.split(',').map(function(s){return s+':not([data-tt-soon])';}).join(',')),function(a){
  a.setAttribute('data-tt-soon','');a.setAttribute('aria-disabled','true');a.removeAttribute('href');a.tabIndex=-1;
  a.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();},true);
  var b=document.createElement('span');b.className='tt-soon-b';b.textContent='Soon';a.appendChild(b);});}
mark();new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});

// Academy in the sidebar: hovering or tapping it shows a "Soon" bubble to its right. The bubble appears and
// disappears instantly, cannot be clicked, and the item itself does nothing.
var SOON={en:'Soon',fr:'Bientôt',es:'Próximamente',de:'Bald verfügbar',it:'Presto',pt:'Em breve',nl:'Binnenkort',zh:'即将推出'};
st.textContent+='[data-testid="workspace nav academy"]{pointer-events:none}'+
  '.tt-soon-tip{position:fixed;z-index:2147483600;pointer-events:none;display:none;align-items:center;height:30px;padding:0 10px;border-radius:8px;background:#29292d;color:#fff;font:500 13px/1 Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif;white-space:nowrap;box-shadow:0 0 0 1px rgba(255,255,255,.06),0 6px 18px -4px rgba(0,0,0,.35);transform:translateY(-50%)}'+
  '.tt-soon-tip::before{content:"";position:absolute;left:-5px;top:50%;width:10px;height:10px;margin-top:-5px;background:inherit;border-radius:2px;transform:rotate(45deg)}'+
  '.tt-soon-tip[data-on]{display:flex}';
var tip=null,host=null;
function hostOf(t){var li=t&&t.closest&&t.closest('li');return li&&li.querySelector('[data-testid="workspace nav academy"]')?li:null;}
function show(h){if(!tip){tip=document.createElement('div');tip.className='tt-soon-tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);}
  var l=(window.ttLangCode||document.documentElement.lang||'en').slice(0,2);tip.textContent=SOON[l]||SOON.en;
  var r=(h.querySelector('[data-testid="workspace nav academy"]')||h).getBoundingClientRect();
  tip.style.left=Math.round(r.right+10)+'px';tip.style.top=Math.round(r.top+r.height/2)+'px';tip.setAttribute('data-on','');host=h;}
function hide(){if(tip)tip.removeAttribute('data-on');host=null;}
document.addEventListener('pointerover',function(e){var h=hostOf(e.target);if(h){if(h!==host)show(h);}else if(host&&!host.contains(e.target))hide();},true);
document.addEventListener('pointerdown',function(e){var h=hostOf(e.target);if(h)show(h);else hide();},true);
document.addEventListener('click',function(e){if(hostOf(e.target)){e.preventDefault();e.stopPropagation();}},true);
addEventListener('scroll',hide,true);addEventListener('blur',hide);
document.addEventListener('pointerleave',hide);
})();
