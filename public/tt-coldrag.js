(function(){
// Column drag for the workspace tables (Strategist and Explorer). Open hand on the headers, six-dot grip on hover.
// The picked column stays in place and turns the same light grey as a hovered column (its header keeps the
// header grey). Only the pointer travels: once it is 40% into the next column, the two columns swap with a
// short slide, one column at a time, so crossing several columns swaps them one after the other.
// ttColDrag(table,{fixed:1,onDrop:function(keys){}}); keys come from th[data-k].
var d=document;
var GREY='color-mix(in oklch,var(--foreground) 4%,transparent)';
var CSS='.tt-cd-th{cursor:grab!important;user-select:none;-webkit-user-select:none;touch-action:pan-y}'+
  'html.tt-cd-grabbing,html.tt-cd-grabbing *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}'+
  'td.tt-cd-hov,td.tt-cd-drag{background-color:'+GREY+'!important}'+
  '.tt-sx-h>.tt-cd-slot{position:relative;display:inline-flex;flex:none;width:15px;height:15px;align-items:center;justify-content:center;color:var(--muted-foreground)}.tt-cd-slot>.tt-cd-ico{width:15px;height:15px}'+
  '.tt-cd-ico{transition:opacity .15s cubic-bezier(.4,0,1,1)}.tt-cd-grip{position:absolute;inset:0;margin:auto;width:14px;height:14px;opacity:0;transition:opacity .15s cubic-bezier(.4,0,1,1)}'+
  '.tt-cd-th:hover .tt-cd-grip,.tt-cd-drag .tt-cd-grip{opacity:1}.tt-cd-th:hover .tt-cd-ico,.tt-cd-drag .tt-cd-ico{opacity:0}'+
  '@media (prefers-reduced-motion:reduce){.tt-cd-ico,.tt-cd-grip{transition:none}}';
function css(){if(d.getElementById('tt-cd-css'))return;var s=d.createElement('style');s.id='tt-cd-css';s.textContent=CSS;d.head.appendChild(s);}
var GRIP='<svg class="tt-cd-grip" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><circle cx="6.75" cy="3.75" r="1.25"/><circle cx="6.75" cy="9" r="1.25"/><circle cx="6.75" cy="14.25" r="1.25"/><circle cx="11.25" cy="3.75" r="1.25"/><circle cx="11.25" cy="9" r="1.25"/><circle cx="11.25" cy="14.25" r="1.25"/></svg>';
var reduce=function(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;};
function col(table,i){var out=[];[].forEach.call(table.rows,function(r){if(r.children[i])out.push(r.children[i]);});return out;}
function shown(c){return c.offsetParent!==null&&getComputedStyle(c).display!=='none';}
// a swapped column glides from where it is on screen (even mid-animation) to its new place: no jump when
// several swaps follow each other quickly
function visX(cells){return cells.length?cells[0].getBoundingClientRect().left:0;}
function glide(cells,before){if(!cells.length||reduce())return;
  cells.forEach(function(c){c.style.transition='none';c.style.transform='';});
  var from=before-visX(cells);if(Math.abs(from)<.5)return;
  cells.forEach(function(c){c.style.transform='translateX('+from+'px)';});
  void d.body.offsetWidth;
  cells.forEach(function(c){c.style.transition='transform .36s cubic-bezier(.25,1,.5,1)';c.style.transform='';clearTimeout(c.__cdT);c.__cdT=setTimeout(function(){c.style.transition='';},380);});}

window.ttColDrag=function(table,o){if(!table||table.__ttcd)return;table.__ttcd=1;o=o||{};css();
  var fixed=o.fixed==null?1:o.fixed,head=table.tHead&&table.tHead.rows[0],busy=false,hov=null;if(!head)return;
  [].forEach.call(head.children,function(th,i){if(i<fixed)return;th.classList.add('tt-cd-th');th.setAttribute('data-cd','');
    // the six-dot grip replaces the icon on hover (the Strategist template already has its own)
    var slot=th.querySelector('.tt-sx-h>svg,span.relative');if(!slot)return;
    if(slot.tagName.toLowerCase()==='svg'){var wrap=d.createElement('span');wrap.className='tt-cd-slot';slot.replaceWith(wrap);wrap.appendChild(slot);slot=wrap;}
    var ic=slot.firstElementChild;if(ic)ic.classList.add('tt-cd-ico');slot.insertAdjacentHTML('beforeend',GRIP);});
  function idxOf(th){return [].indexOf.call(head.children,th);}
  function tds(th){return col(table,idxOf(th)).filter(function(c){return c.tagName==='TD';});}
  // hovering a header never greys its column: the grey only appears while the header is held to be moved
  function unhov(){}
  head.addEventListener('pointerdown',function(e){var th=e.target.closest('th[data-cd]');if(!th||e.button!==0||e.target.closest('button,a,input,select'))return;start(e,th);});

  function start(e,th){var box=table.closest('[data-slot=table-container]')||table.parentNode,sx=e.clientX,x=sx,drag=false,raf=0,cells=col(table,idxOf(th));
    // held: the column greys at once (before any movement)
    cells.forEach(function(c){c.classList.add('tt-cd-drag');});
    function begin(){drag=busy=true;d.documentElement.classList.add('tt-cd-grabbing');loop();}
    function vis(){return [].filter.call(head.children,function(c){return c.hasAttribute('data-cd')&&shown(c);});}
    // the pointer, in the table's own coordinates (independent of the slide animations)
    // a header's real place on screen, without the slide still running on it (offsetLeft ignored the table's
    // horizontal scroll, which made columns swap far too early once the table was scrolled)
    function L(c){var r=c.getBoundingClientRect().left,t=getComputedStyle(c).transform;if(t&&t!=='none'){var m=t.match(/matrix\(([^)]+)\)/);if(m)r-=parseFloat(m[1].split(',')[4])||0;}return r;}
    var lastX=sx+box.scrollLeft,dir=0;
    function tick(){var tableX=x+box.scrollLeft;if(tableX!==lastX){dir=Math.sign(tableX-lastX);lastX=tableX;}
      var guard=0;while(guard++<40){var v=vis(),k=v.indexOf(th),nx=v[k+1],pv=v[k-1],p=x;
      // Only consider the current direction so narrow columns cannot swap back on the same frame.
      if(dir>0&&nx&&p>=L(nx)+.4*nx.offsetWidth){swap(nx,true);continue;}
      if(dir<0&&pv&&p<=L(pv)+.6*pv.offsetWidth){swap(pv,false);continue;}
      break;}}
    function swap(nb,right){var i=idxOf(th),j=idxOf(nb),mine=col(table,i),theirs=col(table,j),a0=visX(mine),b0=visX(theirs);
      [].forEach.call(table.rows,function(r){var a=r.children[i],b=r.children[j];if(!a||!b)return;if(right)r.insertBefore(b,a);else r.insertBefore(a,b);});
      glide(mine,a0);glide(theirs,b0);}
    // near an edge the table scrolls by itself so a column can travel the whole width
    function loop(){if(!drag)return;var r=box.getBoundingClientRect(),pin=head.children[0]?head.children[0].getBoundingClientRect().right:r.left;
      if(x>r.right-48)box.scrollLeft+=Math.ceil((x-(r.right-48))/4);else if(x<pin+48)box.scrollLeft-=Math.ceil((pin+48-x)/4);
      tick();raf=requestAnimationFrame(loop);}
    function move(ev){x=ev.clientX;if(!drag&&Math.abs(x-sx)>4)begin();}
    function up(){removeEventListener('pointermove',move,true);removeEventListener('pointerup',up,true);removeEventListener('pointercancel',up,true);
      cells.forEach(function(c){c.classList.remove('tt-cd-drag');});
      if(!drag)return;drag=busy=false;cancelAnimationFrame(raf);d.documentElement.classList.remove('tt-cd-grabbing');
      // the click that ends a drag never reaches the table
      function stop(ev){ev.stopPropagation();ev.preventDefault();removeEventListener('click',stop,true);}
      addEventListener('click',stop,true);setTimeout(function(){removeEventListener('click',stop,true);},80);
      if(o.onDrop)o.onDrop([].map.call(head.children,function(c){return c.getAttribute('data-k');}));}
    addEventListener('pointermove',move,true);addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);}
};
})();
