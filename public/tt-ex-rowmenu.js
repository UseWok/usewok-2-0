(function(){
// Explorer › row menu: right-click (or long-press on touch) on a table row opens the dark floating menu of the reference
// ("expert table row menu"): #2b2b2f glass surface, 16px corners, 8px padding, 14px rows with 14px icons, hairline separators.
var d=document,el=null,cb=null,back=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var css=d.createElement('style');css.textContent=
'.tt-rm{position:fixed;z-index:2147483300;display:flex;flex-direction:column;min-width:13.5rem;max-width:min(320px,calc(100vw - 16px));max-height:calc(100vh - 16px);overflow-y:auto;padding:8px;box-sizing:border-box;border-radius:16px;'+
  'background:#2b2b2f;color:#fafafa;box-shadow:0 12px 28px -10px rgb(0 0 0/.3),inset 0 0 0 1px rgb(255 255 255/.09);font:400 14px/20px Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif;outline:none;transform-origin:var(--o,top left);animation:ttRmIn .1s ease-out both;scrollbar-width:none}'+
'@keyframes ttRmIn{from{opacity:0;transform:scale(.96)}}.tt-rm[data-out]{opacity:0;transform:scale(.96);transition:opacity .08s,transform .08s}'+
'.tt-rm__i{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:6px 8px;border-radius:8px;cursor:pointer;user-select:none;color:#fafafa}'+
'.tt-rm__i[data-hl]{background:rgb(255 255 255/.08)}.tt-rm__i[data-danger]{color:#fca5a5}'+
'.tt-rm__ic{display:flex;width:14px;height:14px;flex:none;align-items:center;justify-content:center;opacity:.8}.tt-rm__ic svg{width:14px;height:14px}'+
'.tt-rm__l{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.tt-rm__k{font-size:12px;color:#a1a1aa}'+
'.tt-rm__sep{height:1px;margin:6px 8px;background:rgb(255 255 255/.08);flex:none}'+
'@media (prefers-reduced-motion:reduce){.tt-rm{animation:none}}';
d.head.appendChild(css);

function items(){return el?[].slice.call(el.querySelectorAll('.tt-rm__i')):[];}
function hl(it){items().forEach(function(x){x.toggleAttribute('data-hl',x===it);});if(it)it.focus({preventScroll:true});}
function close(now){if(!el)return;var m=el;el=null;cb=null;d.removeEventListener('pointerdown',out,true);removeEventListener('resize',onWin);removeEventListener('scroll',onWin,true);
  if(now)m.remove();else{m.setAttribute('data-out','');setTimeout(function(){m.remove();},90);}
  if(back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}back=null;}
function out(e){if(el&&!el.contains(e.target))close();}
function onWin(e){if(e&&e.type==='scroll'&&el&&el.contains(e.target))return;close(true);}
// list: [{id,label,icon,danger,kbd}] or 'sep'
function open(x,y,list,onPick,from){close(true);back=from||d.activeElement;cb=onPick;
  el=d.createElement('div');el.className='tt-rm';el.setAttribute('role','menu');el.tabIndex=-1;el.setAttribute('data-testid','explorer table row menu');
  el.innerHTML=list.map(function(it){if(it==='sep')return '<div class=tt-rm__sep role=separator></div>';
    return '<div class=tt-rm__i role=menuitem tabindex=-1 data-id="'+esc(it.id)+'"'+(it.danger?' data-danger':'')+'><span class=tt-rm__ic>'+(it.icon||'')+'</span><span class=tt-rm__l>'+esc(it.label)+'</span>'+(it.kbd?'<span class=tt-rm__k>'+esc(it.kbd)+'</span>':'')+'</div>';}).join('');
  d.body.appendChild(el);var w=el.offsetWidth,h=el.offsetHeight,L=x,T=y,ox='left',oy='top';
  if(L+w>innerWidth-8){L=Math.max(8,x-w);ox='right';}if(T+h>innerHeight-8){T=Math.max(8,y-h);oy='bottom';}
  el.style.left=L+'px';el.style.top=T+'px';el.style.setProperty('--o',oy+' '+ox);
  el.addEventListener('pointermove',function(e){var it=e.target.closest('.tt-rm__i');if(it&&!it.hasAttribute('data-hl'))hl(it);});
  el.addEventListener('pointerleave',function(){hl(null);el&&el.focus({preventScroll:true});});
  el.addEventListener('click',function(e){var it=e.target.closest('.tt-rm__i');if(!it)return;var f=cb,id=it.getAttribute('data-id');back=null;close();if(f)f(id);});
  el.addEventListener('contextmenu',function(e){e.preventDefault();});
  el.addEventListener('keydown',function(e){var its=items(),i=its.indexOf(d.activeElement);
    if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();close();}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hl(its[(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length]);}
    else if((e.key==='Enter'||e.key===' ')&&i>=0){e.preventDefault();its[i].click();}});
  el.focus({preventScroll:true});
  setTimeout(function(){if(el){d.addEventListener('pointerdown',out,true);addEventListener('resize',onWin);addEventListener('scroll',onWin,true);}});}
window.ttExRowMenu={open:open,close:close,isOpen:function(){return !!el;}};
})();
