(function(){
// The workspace's confirmation window for irreversible actions (close the account, delete a workspace):
// drawn like the app's own dialogs, the red button stays off until the exact text is typed.
var d=document;
var st=d.createElement('style');st.textContent=
'.tt-cf-bd{position:fixed;inset:0;z-index:2147483645;background:rgb(0 0 0/.32);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .16s ease}'+
'.tt-cf{position:fixed;z-index:2147483646;top:50%;left:50%;width:calc(100% - 2rem);max-width:400px;max-height:calc(100dvh - 2rem);translate:-50% -50%;scale:.96;opacity:0;display:flex;flex-direction:column;border-radius:var(--radius-card,16px);background:var(--muted);padding:4px;color:var(--popover-foreground);box-shadow:0 0 0 1px rgb(0 0 0/.06),0 24px 48px -12px rgb(0 0 0/.3);transition:opacity .16s ease,scale .18s cubic-bezier(.22,1,.36,1);outline:none}'+
'.tt-cf-bd[data-on],.tt-cf[data-on]{opacity:1;scale:1}'+
'.tt-cf__s{display:flex;flex-direction:column;gap:10px;overflow-y:auto;border-radius:12px;border:1px solid var(--border);background:var(--popover);padding:20px}'+
'.tt-cf__h{display:flex;flex-direction:column;gap:6px}.tt-cf__h h2{margin:0;font-size:var(--ds-text-lg,16px);line-height:1.4;font-weight:600}'+
'.tt-cf__h p,.tt-cf__n{margin:0;font-size:var(--ds-text-sm,13px);line-height:1.45;color:var(--muted-foreground)}.tt-cf__n{font-size:12px}'+
'.tt-cf__f{display:flex;flex-direction:column;gap:8px}.tt-cf__f label{font-size:12px;font-weight:500;overflow-wrap:anywhere}'+
'.tt-cf__f input{box-sizing:border-box;width:100%;height:36px;border-radius:8px;border:1px solid var(--input);background:var(--background);color:var(--foreground);padding:0 10px;font:inherit;font-size:13px;outline:none;transition:border-color .15s,box-shadow .15s}'+
'.tt-cf__f input:hover{border-color:color-mix(in oklch,var(--input),var(--foreground) 18%)}.tt-cf__f input:focus-visible{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklch,var(--ring) 22%,transparent)}'+
'.tt-cf .tt-cf__ft{display:flex!important;flex-direction:row!important;justify-content:flex-end!important;align-items:center;gap:8px;padding:8px 8px 4px;margin:0}.tt-cf .tt-cf__ft .tt-cf__b{width:auto!important}'+
'.tt-cf__b{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:500;cursor:pointer;transition:background-color .15s,box-shadow .15s,scale .15s,opacity .15s}'+
'.tt-cf__b:active{scale:.97}.tt-cf__b:focus-visible{box-shadow:0 0 0 2px var(--ring)}'+
'.tt-cf__b[data-v=ghost]{background:var(--background);color:var(--foreground);box-shadow:0 0 0 1px var(--border),0 1px 2px rgb(0 0 0/.05)}.tt-cf__b[data-v=ghost]:hover{background:var(--secondary)}'+
'html.dark .tt-cf__b[data-v=ghost]{background:var(--secondary)}html.dark .tt-cf__b[data-v=ghost]:hover{background:color-mix(in oklch,var(--secondary),var(--foreground) 6%)}'+
'.tt-cf__b[data-v=red]{background:#dc2626;color:#fff}.tt-cf__b[data-v=red]:hover{background:#c81e1e}.tt-cf__b[disabled]{opacity:.5;pointer-events:none}'+
''+
'@media (prefers-reduced-motion:reduce){.tt-cf,.tt-cf-bd{transition:none}}';
d.head.appendChild(st);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
// o: {title, text, note, match, cta, onConfirm}
window.ttConfirm=function(o){var prev=d.activeElement,bd=d.createElement('div'),dl=d.createElement('div');bd.className='tt-cf-bd';
  dl.className='tt-cf';dl.setAttribute('role','alertdialog');dl.setAttribute('aria-modal','true');dl.tabIndex=-1;dl.setAttribute('data-tt-notr','');
  dl.innerHTML='<div class=tt-cf__s><div class=tt-cf__h><h2 id=tt-cf-t>'+esc(o.title)+'</h2><p>'+esc(o.text)+'</p></div>'+(o.note?'<p class=tt-cf__n>'+esc(o.note)+'</p>':'')+
    (o.match?'<div class=tt-cf__f><label for=tt-cf-i>'+esc(o.label||('Type '+o.match+' to confirm'))+'</label><input id=tt-cf-i autocomplete=off spellcheck=false></div>':'')+'</div>'+
    '<div class=tt-cf__ft><button type=button class=tt-cf__b data-v=ghost data-cf=no>'+esc(o.cancel||'Cancel')+'</button><button type=button class=tt-cf__b data-v=red data-cf=yes'+(o.match?' disabled':'')+'>'+esc(o.cta)+'</button></div>';
  dl.setAttribute('aria-labelledby','tt-cf-t');d.body.appendChild(bd);d.body.appendChild(dl);
  var inp=dl.querySelector('input'),yes=dl.querySelector('[data-cf=yes]');
  function close(){bd.removeAttribute('data-on');dl.removeAttribute('data-on');removeEventListener('keydown',key,true);setTimeout(function(){bd.remove();dl.remove();},180);if(prev&&prev.focus)prev.focus();}
  function key(e){if(e.key==='Escape'){e.stopPropagation();close();}}
  addEventListener('keydown',key,true);bd.addEventListener('click',close);
  if(inp)inp.addEventListener('input',function(){yes.disabled=inp.value.trim()!==o.match;});
  dl.addEventListener('click',function(e){var b=e.target.closest('[data-cf]');if(!b)return;if(b.getAttribute('data-cf')==='no'){close();return;}close();o.onConfirm&&o.onConfirm();});
  requestAnimationFrame(function(){bd.setAttribute('data-on','');dl.setAttribute('data-on','');(inp||dl).focus();});};
})();
