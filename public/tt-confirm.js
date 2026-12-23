(function(){
// The workspace's confirmation window for irreversible actions (close the account, delete a workspace):
// drawn like the app's own dialogs, the red button stays off until the exact text is typed.
var d=document,active;
var st=d.createElement('style');st.textContent=
'.tt-cf-bd{position:fixed;inset:0;z-index:2147483000;background:rgb(0 0 0/.32);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .16s ease}'+
'.tt-cf{position:fixed;z-index:2147483001;top:50%;left:50%;width:calc(100% - 2rem);max-width:400px;max-height:calc(100dvh - 2rem - env(safe-area-inset-top) - env(safe-area-inset-bottom));translate:-50% -50%;scale:.96;opacity:0;display:flex;flex-direction:column;border-radius:var(--radius-card,16px);background:var(--muted);padding:4px;color:var(--popover-foreground);box-shadow:0 0 0 1px rgb(0 0 0/.06),0 24px 48px -12px rgb(0 0 0/.3);transition:opacity .16s ease,scale .18s cubic-bezier(.22,1,.36,1);outline:none}'+
'.tt-cf-bd[data-on],.tt-cf[data-on]{opacity:1;scale:1}'+
'.tt-cf__s{display:flex;flex-direction:column;gap:16px;overflow-y:auto;border-radius:12px;border:1px solid var(--border);background:var(--popover);padding:20px}'+
'.tt-cf__h{display:flex;flex-direction:column;gap:6px}.tt-cf__h h2{margin:0;font-size:var(--ds-text-lg,16px);line-height:1.4;font-weight:600}'+
'.tt-cf__h p,.tt-cf__n{margin:0;font-size:var(--ds-text-sm,13px);line-height:1.45;color:var(--muted-foreground)}.tt-cf__n{font-size:12px}'+
'.tt-cf__f{display:flex;flex-direction:column;gap:8px}.tt-cf__f label{font-size:12px;font-weight:500;overflow-wrap:anywhere}'+
'.tt-cf__f input{box-sizing:border-box;width:100%;height:36px;border-radius:8px;border:1px solid var(--input);background:var(--background);color:var(--foreground);padding:0 10px;font:inherit;font-size:13px;outline:none;transition:border-color .15s,box-shadow .15s}'+
'.tt-cf__f input:hover{border-color:color-mix(in oklch,var(--input),var(--foreground) 18%)}.tt-cf__f input:focus-visible{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklch,var(--ring) 22%,transparent)}'+
'.tt-cf__ft{display:flex;justify-content:flex-end;gap:8px;padding:12px 12px 8px}'+
'.tt-cf__b{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:500;cursor:pointer;transition:background-color .15s,box-shadow .15s,scale .15s,opacity .15s}'+
'.tt-cf__b:active{scale:.97}.tt-cf__b:focus-visible{box-shadow:0 0 0 2px var(--ring)}'+
'.tt-cf__b[data-v=ghost]{background:var(--background);color:var(--foreground);box-shadow:0 0 0 1px var(--border),0 1px 2px rgb(0 0 0/.05)}.tt-cf__b[data-v=ghost]:hover{background:var(--secondary)}'+
'html.dark .tt-cf__b[data-v=ghost]{background:var(--secondary)}html.dark .tt-cf__b[data-v=ghost]:hover{background:color-mix(in oklch,var(--secondary),var(--foreground) 6%)}'+
'.tt-cf__b[data-v=red]{background:#dc2626;color:#fff}.tt-cf__b[data-v=red]:hover{background:#c81e1e}.tt-cf__b[data-v=primary]{color:#fff;background:#dc2626}.tt-cf__b[data-v=primary]:hover{background:#c81e1e}.tt-cf__b[disabled]{opacity:.5;pointer-events:none}'+

'.tt-cf--wide{max-width:560px}.tt-cf__g{display:grid;grid-template-columns:1fr 1fr;gap:14px 12px}.tt-cf__g>.tt-cf__f{grid-column:1/-1}.tt-cf__g>.tt-cf__half{grid-column:auto}'+
'.tt-cf__f textarea{box-sizing:border-box;width:100%;min-height:96px;resize:vertical;border-radius:8px;border:1px solid var(--input);background:var(--background);color:var(--foreground);padding:8px 10px;font:inherit;font-size:13px;outline:none;transition:border-color .15s,box-shadow .15s}'+
'.tt-cf__f textarea:focus-visible{border-color:var(--ring);box-shadow:0 0 0 3px color-mix(in oklch,var(--ring) 22%,transparent)}.tt-cf__f input::placeholder,.tt-cf__f textarea::placeholder{color:var(--muted-foreground);opacity:.7}'+
'@media (max-width:519px){.tt-cf__g{grid-template-columns:1fr}}'+
'.tt-cf__e{margin:0;font-size:12px;line-height:1.4;color:#dc2626}.tt-cf__b[aria-busy]{opacity:.7}'+
'@media (max-width:639px){.tt-cf__ft{flex-direction:column-reverse}.tt-cf__b{width:100%}}'+
'@media (prefers-reduced-motion:reduce){.tt-cf,.tt-cf-bd{transition:none}}';
d.head.appendChild(st);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
// o: {title, text, note, match, cta, onConfirm}
window.ttConfirm=function(o){var prev=active?active.previous:d.activeElement;if(active)active.remove();var bd=d.createElement('div'),dl=d.createElement('div');bd.className='tt-cf-bd';
  var entry={previous:prev,remove:function(){removeEventListener('keydown',key,true);bd.remove();dl.remove();}};active=entry;
  dl.className='tt-cf'+(o.wide?' tt-cf--wide':'');dl.setAttribute('role','alertdialog');dl.setAttribute('aria-modal','true');dl.tabIndex=-1;dl.setAttribute('data-tt-notr','');
  dl.innerHTML='<div class=tt-cf__s><div class=tt-cf__h><h2 id=tt-cf-t>'+esc(o.title)+'</h2><p>'+esc(o.text)+'</p></div>'+(o.note?'<p class=tt-cf__n>'+esc(o.note)+'</p>':'')+
    (o.match?'<div class=tt-cf__f><label for=tt-cf-i>'+esc(o.label||('Type '+o.match+' to confirm'))+'</label><input id=tt-cf-i autocomplete=off spellcheck=false></div>':'')+
    (o.fields?'<div class=tt-cf__g>':'')+(o.fields||[]).map(function(f,i){var ph=f.placeholder?' placeholder="'+esc(f.placeholder)+'"':'';return '<div class="tt-cf__f'+(f.half?' tt-cf__half':'')+'"><label for=tt-cf-f'+i+'>'+esc(f.label)+'</label>'+
      (f.type==='area'?'<textarea id=tt-cf-f'+i+' data-k="'+esc(f.name)+'" maxlength=3000'+ph+'>'+esc(f.value||'')+'</textarea>':'<input id=tt-cf-f'+i+' data-k="'+esc(f.name)+'" type="'+esc(f.type||'text')+'" autocomplete="'+esc(f.autocomplete||'off')+'" maxlength=200'+ph+' value="'+esc(f.value||'')+'">')+'</div>';}).join('')+(o.fields?'</div>':'')+
    '<p class=tt-cf__e role=alert hidden></p></div>'+
    '<div class=tt-cf__ft><button type=button class=tt-cf__b data-v=ghost data-cf=no>'+esc(o.cancel||'Cancel')+'</button><button type=button class=tt-cf__b data-v='+ (o.variant==='primary'?'primary':'red') +' data-cf=yes'+(o.match?' disabled':'')+'>'+esc(o.cta)+'</button></div>';
  dl.setAttribute('aria-labelledby','tt-cf-t');d.body.appendChild(bd);d.body.appendChild(dl);
  var inp=dl.querySelector('input'),yes=dl.querySelector('[data-cf=yes]'),er=dl.querySelector('.tt-cf__e');
  if(o.fields)inp=null;
  // form windows (email, password): the action may fail, then the window stays open with the reason
  function values(){var v={};[].forEach.call(dl.querySelectorAll('[data-k]'),function(x){v[x.getAttribute('data-k')]=x.value;});return v;}
  function run(){if(yes.disabled)return;er.hidden=true;yes.disabled=true;yes.setAttribute('aria-busy','true');
    Promise.resolve().then(function(){return o.onConfirm&&o.onConfirm(values());}).then(close,function(e){er.textContent=(e&&e.message)||'Something went wrong. Please try again.';er.hidden=false;}).finally(function(){yes.disabled=false;yes.removeAttribute('aria-busy');});}
  dl.addEventListener('keydown',function(e){if(e.key==='Enter'&&o.fields&&e.target.tagName==='INPUT'){e.preventDefault();if(!yes.disabled)run();}});
  function close(){if(active!==entry)return;entry.remove();active=null;if(prev&&prev.isConnected)prev.focus();}
  function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}if(e.key!=='Tab')return;
    var focusable=Array.from(dl.querySelectorAll('input,button:not([disabled])')),first=focusable[0],last=focusable[focusable.length-1];
    if(!dl.contains(d.activeElement)||d.activeElement===dl||(e.shiftKey?d.activeElement===first:d.activeElement===last)){e.preventDefault();(e.shiftKey?last:first).focus();}}
  addEventListener('keydown',key,true);bd.addEventListener('click',close);
  if(inp)inp.addEventListener('input',function(){yes.disabled=inp.value.trim()!==o.match;});
  dl.addEventListener('click',function(e){var b=e.target.closest('[data-cf]');if(!b)return;if(b.getAttribute('data-cf')==='no'){close();return;}run();});
  requestAnimationFrame(function(){if(active!==entry)return;bd.setAttribute('data-on','');dl.setAttribute('data-on','');(inp||dl.querySelector('input')||dl).focus();});};
})();
