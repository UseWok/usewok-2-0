(function(){
// The card menu: a dark list under its "…" button (Open details, copies, download, approve), keyboard friendly.
var d=document,cur=null;
function close(){if(!cur)return;var m=cur;cur=null;m.btn.setAttribute('aria-expanded','false');m.el.removeAttribute('data-on');setTimeout(function(){m.el.remove();},140);}
function open(btn,items){if(cur&&cur.btn===btn){close();return;}close();var S=ttSP,el=d.createElement('div');el.className='tt-sp-menu';el.setAttribute('role','menu');
  el.innerHTML=items.map(function(x,i){return x==='sep'?'<i class=tt-sp-menu__sep role=separator></i>':'<button type=button role=menuitem data-i='+i+(x.tone?' data-tone='+x.tone:'')+'>'+(x.ic||'<span class=tt-sp-menu__no></span>')+'<span>'+S.esc(x.t)+'</span>'+(x.ext?S.I.arr:'')+'</button>';}).join('');
  d.body.appendChild(el);var r=btn.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,x=Math.min(innerWidth-w-8,Math.max(8,r.right-w)),y=r.bottom+6;
  if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);el.style.left=x+'px';el.style.top=y+'px';el.style.transformOrigin=(r.right-x>w/2?'100%':'0')+' '+(y<r.top?'100%':'0');
  btn.setAttribute('aria-expanded','true');cur={el:el,btn:btn};requestAnimationFrame(function(){el.setAttribute('data-on','');var f=el.querySelector('[role=menuitem]');f&&f.focus({preventScroll:true});});
  el.addEventListener('click',function(e){var b=e.target.closest('[role=menuitem]');if(!b)return;var it=items[+b.getAttribute('data-i')];close();btn.focus({preventScroll:true});it.fn();});
  el.addEventListener('keydown',function(e){var o=[].slice.call(el.querySelectorAll('[role=menuitem]')),i=o.indexOf(d.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();o[(i+(e.key==='ArrowDown'?1:o.length-1))%o.length].focus();}
    else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();e.stopPropagation();close();btn.focus();}});}
addEventListener('pointerdown',function(e){if(cur&&!cur.el.contains(e.target)&&!cur.btn.contains(e.target))close();},true);
addEventListener('resize',close);addEventListener('scroll',function(e){if(cur&&!cur.el.contains(e.target))close();},true);
window.ttSPMenu={open:open,close:close,isOpen:function(){return !!cur;}};
})();
