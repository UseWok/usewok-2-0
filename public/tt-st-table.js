(function(){
// Strategist › List table, on the Explorer's system: the Content column stays pinned with one divider on its right.
// At rest the divider is the table's light border; as soon as the table is scrolled (the columns slide under
// Content) it turns a medium grey and stays so until the table is back at its start.
// Below the table, a very light track that only spans the scrolling columns (never under Content), with the
// moving thumb inside it showing where you are. A fade on the right until the very end, and column drag (tt-coldrag.js).
var ST=window.ttST;if(!ST)return;var d=document;
ST.tableInit=function(table){var box=table.closest('[data-slot=table-container]')||table.parentNode,wrap=box.parentNode;
  box.classList.add('tt-st2-tbox');wrap.classList.add('tt-st2-twrap');
  var old=wrap.querySelector(':scope>.tt-st2-sbar');if(old)old.remove();
  var bar=d.createElement('div');bar.className='tt-st2-sbar';bar.setAttribute('aria-hidden','true');bar.innerHTML='<div class="tt-st2-sbar__thumb"></div>';wrap.appendChild(bar);var thumb=bar.firstChild,geo={};
  function pin(){var r=table.tHead&&table.tHead.rows[0],f=r&&r.children[0];return f?f.offsetWidth:0;}
  function paint(){var max=box.scrollWidth-box.clientWidth,sl=box.scrollLeft;
    box.toggleAttribute('data-sx',sl>0);wrap.toggleAttribute('data-end',max<=1||sl>=max-1);
    bar.hidden=max<=1;if(max<=1)return;
    var p=pin(),tw=Math.max(40,box.clientWidth-p),th=Math.max(36,Math.round(tw*tw/(tw+max)));
    geo={max:max,tw:tw,th:th};
    bar.style.left=(box.offsetLeft+box.clientLeft+p)+'px';bar.style.width=tw+'px';
    thumb.style.width=th+'px';thumb.style.transform='translateX('+Math.round((tw-th)*sl/max)+'px)';}
  // like the vertical overlay scroll bar: visible while the table scrolls or the bar is handled, then fades away
  var hideT=0;function wake(){bar.setAttribute('data-show','');clearTimeout(hideT);hideT=setTimeout(function(){if(!bar.hasAttribute('data-active')&&!bar.matches(':hover'))bar.removeAttribute('data-show');},900);}
  bar.addEventListener('pointerleave',wake);
  box.addEventListener('scroll',function(){paint();wake();},{passive:true});
  if(window.ResizeObserver){var ro=new ResizeObserver(paint);ro.observe(box);ro.observe(table);}
  paint();requestAnimationFrame(paint);
  // the thumb can be dragged; a click on the track moves one view towards it
  thumb.addEventListener('pointerdown',function(e){if(e.button!==0)return;e.preventDefault();var sx=e.clientX,s0=box.scrollLeft;thumb.setPointerCapture(e.pointerId);bar.setAttribute('data-active','');
    function mv(ev){var room=geo.tw-geo.th;if(room>0)box.scrollLeft=s0+(ev.clientX-sx)*geo.max/room;}
    function end(){thumb.removeEventListener('pointermove',mv);thumb.removeEventListener('pointerup',end);thumb.removeEventListener('pointercancel',end);bar.removeAttribute('data-active');wake();}
    thumb.addEventListener('pointermove',mv);thumb.addEventListener('pointerup',end);thumb.addEventListener('pointercancel',end);});
  bar.addEventListener('pointerdown',function(e){if(e.target!==bar||e.button!==0)return;var r=thumb.getBoundingClientRect(),dir=e.clientX<r.left?-1:1;
    box.scrollBy({left:dir*(box.clientWidth-pin())*.9,behavior:'smooth'});});
  if(window.ttColDrag)ttColDrag(table,{fixed:1,onDrop:function(keys){var V=ST.view;if(!V)return;
    var order=keys.filter(function(k){return k&&k!=='content';});if(order.length!==V.order.length)return;V.order=order;if(ST.saveView)ST.saveView();paint();}});
};
})();
