(function(){
// Defense › Workflow: the agent's reasoning, written as it goes, in one small scrollable box (no chevrons).
// Reads the steps of the live mission (or the last one): each step is one line, the reasoning lines in full.
if(window.ttDfReason)return;
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function html(m,KI){if(!m)return '<p class=tt-dfrs-e>No mission yet. The reasoning appears here as soon as the agent starts.</p>';
  var S=(m.steps||[]),live=m.status==='live';
  if(!S.length)return '<p class=tt-dfrs-e>'+(m.status==='scheduled'?'Starts at the next mission.':'No reasoning recorded for this mission.')+'</p>';
  return '<ol class=tt-dfrs-l>'+S.map(function(s,i){var last=live&&i===S.length-1;
    return '<li data-k="'+esc(s.k)+'"'+(last?' data-live':'')+'><span class=tt-dfrs-i>'+(KI[s.k]||'')+'</span><span class=tt-dfrs-t><b>'+esc(s.t)+'</b>'+(s.d?'<small>'+esc(s.d)+'</small>':'')+'</span></li>';}).join('')+'</ol>';}
// the box keeps its place unless the reader was already at the bottom, where it follows the newest line
function mount(card,m,KI){var box=d.createElement('div');box.className='tt-dfrs';box.setAttribute('role','log');box.setAttribute('aria-live','polite');box.setAttribute('aria-label','Agent reasoning');
  box.innerHTML=html(m,KI);card.appendChild(box);requestAnimationFrame(function(){box.scrollTop=box.scrollHeight;});return box;}
window.ttDfReason={mount:mount};
var css='.tt-dfrs{max-height:15rem;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:.75rem}'+
'.tt-dfrs-l{display:flex;flex-direction:column;gap:.625rem;margin:0;padding:0;list-style:none}'+
'.tt-dfrs-l li{display:flex;align-items:flex-start;gap:.5rem;animation:dfpIn .3s ease both}'+
'.tt-dfrs-i{display:grid;flex:none;place-items:center;width:1.25rem;height:1.25rem;color:var(--muted-foreground)}.tt-dfrs-i svg{width:14px;height:14px}'+
'.tt-dfrs-t{display:flex;min-width:0;flex-direction:column;gap:1px;font-size:var(--ds-text-base,13px);line-height:1.25rem}'+
'.tt-dfrs-t b{font-weight:500;color:var(--foreground);overflow-wrap:anywhere}.tt-dfrs-t small{font-size:12px;line-height:1rem;color:var(--muted-foreground)}'+
'.tt-dfrs-l li[data-k=think] .tt-dfrs-t b{font-weight:400;color:var(--muted-foreground)}'+
'.tt-dfrs-l li[data-live] .tt-dfrs-t b::after{content:"";display:inline-block;width:.4em;height:1em;margin-left:.2em;vertical-align:-.15em;background:currentColor;animation:dfrsC 1s steps(1) infinite}'+
'@keyframes dfrsC{50%{opacity:0}}.tt-dfrs-e{margin:0;font-size:12px;color:var(--muted-foreground)}'+
'@media (prefers-reduced-motion:reduce){.tt-dfrs-l li,.tt-dfrs-l li[data-live] .tt-dfrs-t b::after{animation:none}}';
var s=d.createElement('style');s.textContent=css;d.head.appendChild(s);
})();
