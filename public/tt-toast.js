(function(){
// The workspace's one notification: the small black bar centred at the bottom (the "Hidden … Undo" bar of the Explorer).
// ttToast(text, {name, icon, kind:'error', action:{label, fn}, ms}) — it never closes the window that triggered it.
if(window.ttToast)return;var d=document,el=null,tm=0;
var css=d.createElement('style');css.id='tt-toast-css';css.textContent=
'.tt-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:2147483600;display:flex;align-items:center;gap:10px;box-sizing:border-box;min-height:40px;max-width:calc(100vw - 24px);padding:0 6px 0 14px;border-radius:10px;background:#0b0b0c;color:#fafafa;border:1px solid #ffffff17;box-shadow:0 16px 40px -14px rgb(0 0 0/.5);font:400 13px/18px Inter,ui-sans-serif,system-ui,sans-serif;'+
  'opacity:0;translate:-50% 8px;pointer-events:none;transition:opacity .18s ease,translate .24s cubic-bezier(.2,0,0,1)}'+
'.tt-toast:not(:has(.tt-toast__a)){padding-right:14px}'+
'.tt-toast[data-on]{opacity:1;translate:-50% 0;pointer-events:auto}'+
'.tt-toast>svg{flex:none;width:14px;height:14px;opacity:.6}.tt-toast.is-error>svg{color:#f87171;opacity:1}'+
'.tt-toast__t{min-width:0;padding:10px 0;overflow-wrap:anywhere}'+
'.tt-toast__t b{display:inline-block;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom;font-weight:600}'+
'.tt-toast__a{all:unset;box-sizing:border-box;flex:none;height:28px;padding:0 10px;border-radius:7px;background:#ffffff14;font-size:12px;font-weight:500;cursor:pointer;transition:background-color .15s}'+
'.tt-toast__a:hover{background:#ffffff26}'+
'@media (max-width:767px){.tt-toast{bottom:calc(var(--mobile-content-bottom,env(safe-area-inset-bottom,0px)) + 16px)}}'+
'@media (prefers-reduced-motion:reduce){.tt-toast{transition:opacity .18s ease}}';
d.head.appendChild(css);
var OK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
var ERR='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg>';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function hide(){clearTimeout(tm);if(el)el.removeAttribute('data-on');}
window.ttToast=function(text,o){if(!text)return;o=o||{};var err=o.kind==='error';
  if(!el||!el.isConnected){el=d.createElement('div');d.body.appendChild(el);
    el.addEventListener('pointerdown',function(e){e.stopPropagation();});el.addEventListener('mousedown',function(e){e.stopPropagation();});
    el.addEventListener('pointerenter',function(){clearTimeout(tm);});el.addEventListener('pointerleave',function(){if(el.hasAttribute('data-on'))tm=setTimeout(hide,2400);});}
  el.className='tt-toast'+(err?' is-error':'');el.setAttribute('role',err?'alert':'status');el.setAttribute('aria-live',err?'assertive':'polite');
  el.innerHTML=(o.icon||(err?ERR:OK))+'<span class="tt-toast__t">'+esc(text)+(o.name?' <b>'+esc(o.name)+'</b>':'')+'</span>'+(o.action?'<button type="button" class="tt-toast__a"></button>':'');
  if(o.action){var a=el.querySelector('.tt-toast__a');a.textContent=o.action.label;a.onclick=function(e){e.stopPropagation();hide();o.action.fn();};}
  // a new message replaces the current one: it slides in again
  el.removeAttribute('data-on');void el.offsetWidth;el.setAttribute('data-on','');
  clearTimeout(tm);tm=setTimeout(hide,o.ms||4200);return hide;};
})();
