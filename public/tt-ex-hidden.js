(function(){
// Explorer › Hidden: the right-hand sheet listing hidden rows (search, one segment per tab, Show to bring a row back).
// Same layout, sizes and colours as the reference sheet.
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var SEARCH='<svg width=14 height=14 viewBox="0 0 18 18" aria-hidden=true><path d="M15.75 15.75L11.6386 11.6386" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M7.75 13.25C10.7875 13.25 13.25 10.7875 13.25 7.75C13.25 4.7125 10.7875 2.25 7.75 2.25C4.7125 2.25 2.25 4.7125 2.25 7.75C2.25 10.7875 4.7125 13.25 7.75 13.25Z" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg>';
var EYE='<svg width=14 height=14 viewBox="0 0 18 18" aria-hidden=true><path d="M9 11.75C10.5188 11.75 11.75 10.5188 11.75 9C11.75 7.48122 10.5188 6.25 9 6.25C7.48122 6.25 6.25 7.48122 6.25 9C6.25 10.5188 7.48122 11.75 9 11.75Z" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M15.9557 7.88669C16.3481 8.57939 16.3481 9.42049 15.9557 10.1132C15.0087 11.7849 12.7944 14.4999 9 14.4999C5.2056 14.4999 2.9912 11.7849 2.0443 10.1132C1.6519 9.42049 1.6519 8.57939 2.0443 7.88669C2.9913 6.21499 5.2056 3.5 9 3.5C12.7944 3.5 15.0088 6.21499 15.9557 7.88669Z" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg>';
var EYEOFF='<svg width=20 height=20 viewBox="0 0 18 18" aria-hidden=true><path d="M4.8077 13.1923C3.4687 12.267 2.56488 11.0325 2.04418 10.1133C1.65178 9.42061 1.65178 8.57951 2.04418 7.88681C2.99118 6.21511 5.2055 3.50009 8.9999 3.50009C10.708 3.50009 12.0959 4.0503 13.1921 4.8078" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M15.327 6.9151C15.578 7.2579 15.7869 7.58889 15.9556 7.88669C16.348 8.57939 16.348 9.42049 15.9556 10.1132C15.0086 11.7849 12.7943 14.4999 8.99994 14.4999C8.59234 14.4999 8.20304 14.4686 7.83154 14.4106" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M7.05551 10.9446C6.55781 10.4469 6.25 9.7594 6.25 9C6.25 7.4812 7.4812 6.25 9 6.25C9.7594 6.25 10.4469 6.55779 10.9445 7.05539" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M2 16L16 2" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg>';
var CLOSE='<svg width=16 height=16 viewBox="0 0 18 18" fill=none aria-hidden=true><path d="m14 4-10 10M4 4l10 10" stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path></svg>';

var css=d.createElement('style');css.id='tt-exh-css';css.textContent=
'.tt-exh-bg{position:fixed;inset:0;z-index:2147480100;background:var(--scrim,rgb(0 0 0/.2));opacity:0;transition:opacity .16s ease}.tt-exh-bg[data-on]{opacity:1}'+
'.tt-exh{--sc:var(--tw-shadow-color,black);position:fixed;z-index:2147480101;top:8px;bottom:8px;right:8px;width:min(420px,calc(100vw - 1rem));display:flex;flex-direction:column;gap:20px;padding:20px;overflow-y:auto;box-sizing:border-box;'+
  'border-radius:var(--card-radius,1rem);background:var(--popover);color:var(--popover-foreground);outline:none;font-family:inherit;'+
  'box-shadow:0 25px 50px 0 color-mix(in srgb,var(--sc) 5%,transparent),0 12px 24px 0 color-mix(in srgb,var(--sc) 4%,transparent),0 6px 12px 0 color-mix(in srgb,var(--sc) 3%,transparent),0 3px 6px 0 color-mix(in srgb,var(--sc) 2%,transparent),0 1.5px 3px 0 color-mix(in srgb,var(--sc) 2%,transparent),0 0 0 1px var(--smooth-ring-color,var(--border));'+
  'transform:translateX(calc(100% + 16px));transition:transform .28s cubic-bezier(.22,1,.36,1)}'+
'.tt-exh[data-on]{transform:none}'+
'.tt-exh h2{margin:0;padding-right:32px;font-size:var(--ds-text-lg,1rem);font-weight:600;line-height:1.4;text-wrap:balance}'+
'.tt-exh__s{position:relative;display:flex;align-items:center;margin-top:8px}'+
'.tt-exh__s>span{position:absolute;left:0;top:0;bottom:0;display:flex;align-items:center;padding:0 6px 0 10px;color:var(--muted-foreground);pointer-events:none}'+
'.tt-exh__s input{all:unset;box-sizing:border-box;width:100%;height:var(--control-h-md,2rem);padding:4px 10px 4px 30px;border:1px solid var(--input);border-radius:9999px;background:var(--background);color:var(--foreground);font-size:var(--ds-text-base,.8125rem);line-height:var(--ds-leading-body,1.25rem);'+
  'box-shadow:var(--affordance-bordered,0 1px 2px -1px #00000014);transition:border-color .12s,box-shadow .12s}'+
'.tt-exh__s input::placeholder{color:var(--muted-foreground)}.tt-exh__s input:hover{box-shadow:var(--affordance-bordered-hover,0 2px 4px -2px #0000001f)}.tt-exh__s input:focus-visible{border-color:var(--ring);box-shadow:none}'+
'html.dark .tt-exh__s input{background:color-mix(in srgb,var(--foreground) 4.5%,var(--background))}'+
'.tt-exh__seg{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px}'+
'.tt-exh__sg{display:inline-flex;width:fit-content;max-width:100%;overflow-x:auto;scrollbar-width:none;align-items:center;gap:2px;height:var(--control-h-sm,1.75rem);padding:4px;box-sizing:border-box;border-radius:9999px;background:var(--tabs-bar-bg,var(--muted));box-shadow:inset 0 0 0 1px var(--tabs-bar-ring,transparent)}'+
'.tt-exh__sg button{all:unset;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;height:100%;padding:0 12px;border:1px solid transparent;border-radius:9999px;font-size:var(--ds-text-sm,.75rem);line-height:var(--ds-leading-small,1rem);font-weight:500;white-space:nowrap;color:var(--muted-foreground);cursor:pointer;transition:background-color .12s,color .12s,box-shadow .12s}'+
'.tt-exh__sg button:hover{color:var(--foreground)}.tt-exh__sg button[aria-checked=true]{background:var(--tabs-pill-bg,var(--background));color:var(--tabs-pill-text,var(--foreground));box-shadow:var(--affordance-raised,0 0 0 1px #0000000f,0 1px 2px -1px #00000014)}'+
'.tt-exh__sg button:focus-visible{border-color:var(--ring)}'+
'.tt-exh__l{margin-top:8px;min-height:0;flex:1;overflow-y:auto}.tt-exh__l ul{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}'+
'.tt-exh__l li{display:flex;align-items:center;gap:12px;padding:8px;border-radius:8px;transition:background-color .12s}.tt-exh__l li:hover{background:var(--surface-card-hover,var(--muted))}'+
'.tt-exh__av{flex:none;display:inline-flex;width:32px;height:32px;box-sizing:border-box;padding:1px;border-radius:8px;overflow:hidden;background:var(--surface-icon-tile,#fff);box-shadow:0 0 0 1px color-mix(in oklab,var(--border) 70%,transparent)}'+
'.tt-exh__av img{width:100%;height:100%;object-fit:contain;border-radius:7px}'+
'.tt-exh__t{flex:1;min-width:0}.tt-exh__t p{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.tt-exh__t p:first-child{font-size:var(--ds-text-sm,.75rem);line-height:var(--ds-leading-small,1rem);font-weight:500;color:var(--foreground)}'+
'.tt-exh__t p+p{margin-top:2px;font-size:var(--ds-text-xs,.6875rem);line-height:var(--ds-leading-small,1rem);color:var(--muted-foreground)}'+
'.tt-exh__b{all:unset;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;height:var(--control-h-sm,1.75rem);padding:0 10px;border-radius:9999px;background:var(--background);color:var(--foreground);font-size:var(--ds-text-sm,.75rem);line-height:var(--ds-leading-small,1rem);white-space:nowrap;cursor:pointer;'+
  'box-shadow:var(--affordance-raised,0 0 0 1px #0000000f,0 1px 2px -1px #00000014);transition:background-color .12s,color .12s,box-shadow .12s,scale .1s}'+
'.tt-exh__b:has(svg){padding-left:6px}.tt-exh__b:hover{background:var(--secondary);color:var(--secondary-foreground);box-shadow:var(--affordance-raised-hover,0 0 0 1px #00000017,0 2px 4px -2px #0000001f)}.tt-exh__b:active{scale:.97;box-shadow:var(--affordance-press,0 0 0 1px #00000017,0 1px 1px #0000000d)}'+
'html.dark .tt-exh__b{background:var(--secondary)}html.dark .tt-exh__b:hover{background:color-mix(in oklch,var(--secondary),var(--foreground) 6%)}'+
'.tt-exh__e{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:280px;height:100%;padding:32px 16px;box-sizing:border-box;text-align:center;text-wrap:balance}'+
'.tt-exh__ei{display:grid;place-items:center;width:40px;height:40px;border-radius:8px;background:var(--muted);color:var(--foreground)}'+
'.tt-exh__e b{font-size:var(--ds-text-lg,1rem);font-weight:600;line-height:1.4;color:var(--foreground)}'+
'.tt-exh__e p{max-width:52ch;margin:0 0 4px;font-size:var(--ds-text-md,.875rem);line-height:var(--ds-leading-body,1.25rem);color:var(--muted-foreground);text-wrap:pretty}'+
'.tt-exh__x{all:unset;position:absolute;top:16px;right:16px;display:grid;place-items:center;width:36px;height:36px;border-radius:9999px;color:var(--muted-foreground);cursor:pointer;transition:background-color .12s,color .12s,scale .1s}'+
'.tt-exh__x:hover{background:var(--muted);color:var(--foreground)}.tt-exh__x:active{scale:.96}.tt-exh__x:focus-visible{box-shadow:0 0 0 1px var(--ring)}'+
'@media (prefers-reduced-motion:reduce){.tt-exh,.tt-exh-bg{transition:none}}';
d.head.appendChild(css);

var el=null,bg=null,o=null,tab=null,query='';
function day(ts){return ts?new Date(ts).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'';}
function paint(){if(!el)return;var tabs=o.tabs().filter(function(t){return t[0]===tab||o.items(t[0]).length;});
  if(!tabs.some(function(t){return t[0]===tab;}))tab=tabs.length?tabs[0][0]:tab;
  el.querySelector('.tt-exh__sg').innerHTML=tabs.map(function(t){return '<button type=button role=radio aria-checked="'+(t[0]===tab)+'" tabindex="'+(t[0]===tab?0:-1)+'" data-t="'+t[0]+'">'+esc(t[1])+' '+o.items(t[0]).length+'</button>';}).join('');
  var q=query.trim().toLowerCase(),all=o.items(tab),rows=all.filter(function(r){return !q||String(r.n).toLowerCase().indexOf(q)>=0;}),L=el.querySelector('.tt-exh__l'),lab=(o.tabs().filter(function(t){return t[0]===tab;})[0]||['',''])[2]||'rows';
  if(!rows.length){L.innerHTML='<div class=tt-exh__e><span class=tt-exh__ei>'+EYEOFF+'</span><b>'+(q&&all.length?'No results for “'+esc(query.trim())+'”':'No hidden '+esc(lab))+'</b><p>'+(q&&all.length?'Try another word.':'Hide a row with the eye next to its name to set it aside from your results.')+'</p><button type=button class=tt-exh__b data-back>Back to results</button></div>';return;}
  L.innerHTML='<ul>'+rows.map(function(r){return '<li data-k="'+esc(r.key)+'"><span class=tt-exh__av>'+(r.img?'<img alt="" src="'+esc(r.img)+'">':'')+'</span><div class=tt-exh__t><p>'+esc(r.n)+'</p><p>'+esc(day(r.ts))+'</p></div><button type=button class=tt-exh__b data-show="'+esc(r.key)+'">'+EYE+'Show</button></li>';}).join('')+'</ul>';}
function close(){if(!el)return;var a=el,b=bg;el=bg=null;a.removeAttribute('data-on');b.removeAttribute('data-on');d.removeEventListener('keydown',key,true);setTimeout(function(){a.remove();b.remove();},280);if(o&&o.onClose)o.onClose();}
function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}}
function open(opts){if(el)close();o=opts;tab=opts.cur;query='';
  bg=d.createElement('div');bg.className='tt-exh-bg';bg.setAttribute('aria-hidden','true');
  el=d.createElement('div');el.className='tt-exh';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','tt-exh-t');el.tabIndex=-1;el.setAttribute('data-testid','explorer hidden sheet');
  el.innerHTML='<h2 id=tt-exh-t>Hidden</h2><div class=tt-exh__s><span>'+SEARCH+'</span><input type=search placeholder=Search aria-label=Search></div>'+
    '<div class=tt-exh__seg><div class=tt-exh__sg role=radiogroup aria-label=Hidden></div></div><div class=tt-exh__l></div><button type=button class=tt-exh__x aria-label=Close>'+CLOSE+'</button>';
  d.body.appendChild(bg);d.body.appendChild(el);paint();void el.offsetWidth;el.setAttribute('data-on','');bg.setAttribute('data-on','');el.focus({preventScroll:true});
  bg.addEventListener('click',close);d.addEventListener('keydown',key,true);
  el.querySelector('input').addEventListener('input',function(e){query=e.target.value;paint();});
  el.addEventListener('click',function(e){var t=e.target;
    if(t.closest('.tt-exh__x')||t.closest('[data-back]')){close();return;}
    var s=t.closest('[data-t]');if(s){tab=s.getAttribute('data-t');paint();return;}
    var b=t.closest('[data-show]');if(b){var li=b.closest('li'),k=b.getAttribute('data-show'),done=function(){o.onShow(tab,k);paint();};
      if(li&&li.animate)li.animate([{opacity:1},{opacity:0,transform:'translateX(8px)'}],{duration:160,easing:'ease-in'}).onfinish=done;else done();}});}
window.ttExHidden={open:open,close:close,isOpen:function(){return !!el;},refresh:paint};
})();
