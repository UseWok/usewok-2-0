(function(){
// Dark hover preview for images in the Strategist Strategy table only.
// It closes when the pointer leaves the thumbnail and preview.
var d=document;
var SEL='.tt-sx tr[data-st-id] .tt-sx-cover img,.tt-sx tr[data-st-id] .tt-sx-th img';
var ST={get S(){return (window.ttST&&ttST.S)||{};},get openContent(){return window.ttST&&ttST.openContent;}};
var box=null,cur=null,showT=0,hideT=0;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var st=d.createElement('style');st.textContent=
  '.tt-pk{position:fixed;z-index:2147483300;width:300px;max-width:calc(100vw - 16px);padding:12px;border-radius:18px;background:#2a2a2d;color:#fafafa;'+
  'box-shadow:inset 0 0 0 1px #ffffff14,0 16px 40px rgb(0 0 0/.28);font:500 14px/1.35 var(--default-font-family,Inter,system-ui,sans-serif);opacity:0;transform:scale(.97);transform-origin:var(--o,center top);transition:opacity .14s ease,transform .16s cubic-bezier(.22,1,.36,1);pointer-events:none}'+
  // hidden, it never catches the pointer (it used to sit invisible over the page and swallow clicks)
  '.tt-pk[data-on]{opacity:1;transform:none;pointer-events:auto}'+
  '.tt-pk__img{display:block;width:100%;max-height:min(420px,60vh);aspect-ratio:1/1;object-fit:cover;border-radius:12px;background:#3a3a3e}'+
  '.tt-pk__t{margin:12px 2px 2px;font-size:15px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-pk__s{margin:0 2px;font-size:13px;color:#a1a1aa}'+
  '.tt-pk__b{all:unset;box-sizing:border-box;display:block;width:100%;margin-top:12px;height:36px;line-height:36px;text-align:center;border-radius:9px;background:#3a3a3e;color:#fafafa;font-size:13.5px;cursor:pointer}.tt-pk__b:hover{background:#45454a}'+
  '@media (prefers-reduced-motion:reduce){.tt-pk{transition:none}}';
d.head.appendChild(st);
function info(img){var tr=img.closest('tr[data-st-id]'),id=tr&&tr.getAttribute('data-st-id'),c=id&&ST.S.data&&ST.S.data.byId[id];
  if(img.closest('.tt-sx-cover'))return {id:id,title:c?c.title:'',sub:'Featured image'};

  var row=img.closest('.tt-sx-th')||img.parentNode.parentNode,all=[].slice.call(row.querySelectorAll('img')),i=all.indexOf(img);
  var total=c?Math.max(c.visual_total||0,(c.visuals||[]).length):all.length;
  return {id:id,title:c?c.title:'',sub:'Visual '+(i+1)+' of '+Math.max(total,all.length)};}
function place(img){var r=img.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight,x=r.left+r.width/2-w/2,y=r.bottom+8;
  if(y+h>innerHeight-8){y=r.top-h-8;box.style.setProperty('--o','center bottom');}else box.style.setProperty('--o','center top');
  box.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,x)))+'px';box.style.top=Math.round(Math.max(8,y))+'px';}
function open(img){clearTimeout(hideT);if(cur===img&&box&&box.hasAttribute('data-on'))return;cur=img;var v=info(img);
  if(!box){box=d.createElement('div');box.className='tt-pk';box.setAttribute('role','tooltip');d.body.appendChild(box);
    box.addEventListener('pointerenter',function(){clearTimeout(hideT);});box.addEventListener('pointerleave',later);
    box.addEventListener('click',function(e){var b=e.target.closest('[data-pk-open]');if(!b)return;var id=b.getAttribute('data-pk-open');close();if(id&&ST.openContent)ST.openContent(id);});}
  box.innerHTML='<img class="tt-pk__img" alt="" src="'+esc(img.currentSrc||img.src)+'">'+(v.title?'<p class="tt-pk__t">'+esc(v.title)+'</p>':'')+'<p class="tt-pk__s">'+esc(v.sub)+'</p>'+
    (v.id?'<button type="button" class="tt-pk__b" data-pk-open="'+esc(v.id)+'">Click to see details</button>':'');
  // the picture keeps its own shape: a vertical visual shows tall, a wide one shows wide
  var im0=box.querySelector('img'),nw=img.naturalWidth,nh=img.naturalHeight;if(nw&&nh)im0.style.aspectRatio=String(Math.max(.6,Math.min(1.8,nw/nh)));
  place(img);var im=box.querySelector('img');if(im&&!im.complete)im.onload=function(){if(cur===img)place(img);};
  requestAnimationFrame(function(){if(box&&cur===img)box.setAttribute('data-on','');});}
function close(){clearTimeout(showT);clearTimeout(hideT);showT=0;want=null;cur=null;if(box)box.removeAttribute('data-on');}
function later(){clearTimeout(showT);showT=0;clearTimeout(hideT);hideT=setTimeout(close,140);}
// the picture is found from its frame too: overlays, rings and fade layers drawn above it never hide it from the pointer
var BOX='.tt-sx tr[data-st-id] .tt-sx-cover,.tt-sx tr[data-st-id] .tt-sx-th>span';
function pick(t){if(!t||!t.closest)return null;var im=t.closest(SEL);if(im&&im.tagName!=='IMG')im=im.tagName==='IMG'?im:im.querySelector('img')||null;if(im)return im.complete&&!im.naturalWidth?null:im;
  var b=t.closest(BOX);im=b&&b.querySelector('img');return im&&!im.hasAttribute('data-empty')&&!(im.complete&&!im.naturalWidth)?im:null;}
// the picture under the pointer is checked on every move too (pointerover alone misses a pointer that rests on a
// picture redrawn beneath it, or that arrives while the page is still painting), so the preview always comes
var want=null;
function track(e){if(e.pointerType&&e.pointerType!=='mouse')return;var img=pick(e.target);
  if(d.querySelector('.tt-sd:not([data-out]),.tt-day:not([data-out])')){close();return;}
  if(img){clearTimeout(hideT);if(img===cur&&box&&box.hasAttribute('data-on'))return;if(want===img&&showT)return;want=img;clearTimeout(showT);
    showT=setTimeout(function(){showT=0;want=null;if(img.isConnected)open(img);},cur?0:180);return;}
  want=null;if(box&&box.contains(e.target))return;if(showT){clearTimeout(showT);showT=0;}if(cur)later();}
d.addEventListener('pointerover',track,{passive:true});d.addEventListener('pointermove',track,{passive:true});
// only a scroll that really moves the picture closes the preview (other boxes of the page scroll on their own)
d.addEventListener('pointerleave',close);addEventListener('scroll',function(e){if(cur&&(e.target===d||e.target===d.documentElement||(e.target.contains&&e.target.contains(cur))))close();},true);addEventListener('blur',close);
d.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
d.addEventListener('click',function(e){if(e.target.closest(BOX))close();},true);
})();
