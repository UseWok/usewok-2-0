(function(){
// The promotion banner, at the top of the workspace only: one thin dark bar above every page.
// It shows the promotion running now (set in the admin, read by tt-promo.js), in the colors of its event;
// the cross removes it for good in this browser, and it never shows to a workspace that already pays.
var d=document,K=window.ttPromoKit;if(!K)return;var P=K.promo;
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function paid(){if(ls('tt-paid')==='1')return true;try{return !!(JSON.parse(ls('tt-onb')||'{}')||{}).plan;}catch(e){return false;}}
function live(){return !!P&&P.show_banner!==false&&!ls('tt-ad-x:'+P.id)&&!paid()&&Date.now()<K.end;}
var TAB={monthly:0,quarterly:1,yearly:2},
  XS='<svg viewBox="0 0 18 18" aria-hidden=true><path d="M14 4L4 14M4 4l10 10" fill=none stroke=currentColor stroke-linecap=round stroke-width=1.5 /></svg>',DOT='<span aria-hidden=true class=tt-ad__d>·</span>';
var st=d.createElement('style');st.textContent=
'.tt-ad{position:relative;display:flex;flex:none;align-items:center;height:40px;margin-bottom:8px;border-radius:12px;border:1px solid rgb(255 255 255/.06);background:#0b1010;color:#fff;font-size:14px;line-height:20px;animation:ttAdIn .25s ease both}'+
'@keyframes ttAdIn{from{opacity:0;translate:0 -4px}}'+
'.tt-ad__go{all:unset;box-sizing:border-box;display:flex;flex:1;min-width:0;height:100%;align-items:center;justify-content:center;gap:10px;padding:0 16px;white-space:nowrap;overflow:hidden;cursor:pointer;border-radius:12px;transition:background-color .15s}'+
'.tt-ad__go:hover{background:rgb(255 255 255/.03)}'+
'.tt-ad__go:focus-visible,.tt-ad__x:focus-visible{box-shadow:inset 0 0 0 2px #a78bfa}'+
'.tt-ad__t{display:inline-flex;align-items:center;gap:6px;font-weight:600}.tt-ad__t svg{width:16px;height:16px;color:var(--tt-ad-c)}'+
'.tt-ad__d{color:rgb(255 255 255/.35)}.tt-ad__o{color:rgb(255 255 255/.8)}.tt-ad__o b{font-weight:inherit;color:var(--tt-ad-c)}'+
'.tt-ad__tm{display:inline-flex;align-items:center;gap:10px;color:rgb(255 255 255/.45);font-variant-numeric:tabular-nums}'+
'.tt-ad__c{display:inline-flex;align-items:center;gap:4px;font-weight:600}.tt-ad__c i{font-style:normal;transition:translate .15s ease}.tt-ad__go:hover .tt-ad__c i{translate:2px 0}'+
'.tt-ad__x{all:unset;box-sizing:border-box;display:grid;place-items:center;flex:none;width:28px;height:28px;margin-right:6px;border-radius:6px;color:rgb(255 255 255/.55);cursor:pointer;transition:background-color .15s,color .15s}'+
'.tt-ad__x:hover{background:rgb(255 255 255/.1);color:#fff}.tt-ad__x:active{background:rgb(255 255 255/.14)}.tt-ad__x svg{width:16px;height:16px}'+
'@media (max-width:767px){.tt-ad__tm{display:none}}@media (max-width:639px){.tt-ad__s{display:none}.tt-ad__go{gap:8px;padding:0 10px}}'+
'@media (prefers-reduced-motion:reduce){.tt-ad{animation:none}}';
d.head.appendChild(st);
function html(){var t=K.T[K.lang()];
  return '<button type=button class=tt-ad__go data-tt-ad=go><span class=tt-ad__t>'+K.icon()+K.esc(P.name)+'</span>'+DOT+'<span class=tt-ad__o>'+K.offer(true)+'</span>'+
    '<span class=tt-ad__tm>'+DOT+'<span role=timer data-tt-ad=tm>'+t[0]+' '+K.left()+'</span></span>'+DOT+'<span class=tt-ad__c>'+t[1]+'<i aria-hidden=true>→</i></span></button>'+
    '<button type=button class=tt-ad__x data-tt-ad=x aria-label="'+t[2]+'">'+XS+'</button>';}
function paint(){var on=live(),key=on?K.lang()+P.id:'';
  [].forEach.call(d.querySelectorAll('main[data-testid=workspace-shell]'),function(m){var b=m.querySelector(':scope>.tt-ad');
    if(!on){if(b)b.remove();return;}
    if(!b){b=d.createElement('div');b.className='tt-ad';b.setAttribute('role','region');b.setAttribute('data-tt-notr','');b.setAttribute('data-testid','promo top banner');b.style.setProperty('--tt-ad-c',K.theme()[0]);m.insertBefore(b,m.firstChild);}
    if(b.getAttribute('data-k')!==key){b.innerHTML=html();b.setAttribute('data-k',key);b.setAttribute('aria-label',P.name);}});}
// the offer opens the packs window on the billing period it applies to
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tt-ad [data-tt-ad]');if(!b||!P)return;e.preventDefault();
  if(b.getAttribute('data-tt-ad')==='x'){try{localStorage.setItem('tt-ad-x:'+P.id,'1');}catch(x){}paint();return;}
  if(!window.ttGo)return;ttGo({modal:'upgrade'});var i=TAB[P.applies_to];if(i===undefined)return;
  setTimeout(function(){var t=d.querySelectorAll('#tt-portal-upgrade [data-testid=billing-period-tabs] [role=tab],#tt-portal-upgrade [data-testid=billing-period-tabs] [role=radio]');if(t[i])t[i].click();},120);});
// the countdown ticks in tt-promo.js; the bar leaves by itself when the offer ends
setInterval(function(){if(P&&!live())paint();},1000);
new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++){var n=ms[i].addedNodes[j];
  if(n.nodeType===1&&(n.matches('main[data-testid=workspace-shell]')||n.querySelector('main[data-testid=workspace-shell]'))){paint();return;}}})
  .observe(d.body,{childList:true,subtree:true});
new MutationObserver(paint).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('storage',paint);window.ttAdPaint=paint;paint();
})();
