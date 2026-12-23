(function(){
// Desktop: Features, Use cases and Free tools open on hover (or click / keyboard focus) and close when left.
var d=document,mq=matchMedia('(min-width:992px)'),t=0;
var st=d.createElement('style');st.textContent='@media (min-width:992px){'+
  '[data-mega=group][data-mega-state=open] [data-mega=menu]{visibility:visible!important;transition-delay:0s!important}'+
  '[data-mega=group][data-mega-state=open] .nav_mega__wrap{transform:scale(1)!important;opacity:1!important;filter:none!important}'+
  '[data-mega=group][data-mega-state=open] .navlink_chevron{transform:rotate(180deg)}'+
  '.nav_mega__link{transition:background-color .15s}.nav_mega__link:hover{background-color:color-mix(in srgb,#7d68f2 10%,transparent)}}';
d.head.appendChild(st);
// Features and Use cases: every menu icon is drawn in the brand violet (the picture becomes a mask, so its shapes and shading stay)
var vs=d.createElement('style');vs.textContent='.nav_menu__icon{background-color:color-mix(in srgb,#7d68f2 14%,transparent)!important;outline-color:color-mix(in srgb,#7d68f2 30%,transparent)!important}'+
  '.tt-mi{display:block;width:100%;height:100%;background:linear-gradient(135deg,#c2b6ff,#7d68f2);-webkit-mask:var(--tt-mi) center/contain no-repeat;mask:var(--tt-mi) center/contain no-repeat}';
d.head.appendChild(vs);
[].forEach.call(d.querySelectorAll('.nav_menu__icon>img'),function(i){var s=i.getAttribute('src');if(!s||!/^data:image\/svg/.test(s))return;
  var m=d.createElement('span');m.className='tt-mi';m.setAttribute('aria-hidden','true');m.style.setProperty('--tt-mi','url("'+s.replace(/"/g,'%22')+'")');i.replaceWith(m);});
function groups(){return [].slice.call(d.querySelectorAll('[data-mega=group]'));}
function set(g,o){groups().forEach(function(x){var on=o&&x===g;x.setAttribute('data-mega-state',on?'open':'closed');
  var tr=x.querySelector('[data-mega=trigger]');if(tr)tr.setAttribute('aria-expanded',on?'true':'false');});}
function grp(e){return e.target.closest&&e.target.closest('[data-mega=group]');}
d.addEventListener('pointerover',function(e){if(!mq.matches||e.pointerType==='touch')return;var g=grp(e);if(!g)return;clearTimeout(t);set(g,true);});
d.addEventListener('pointerout',function(e){if(!mq.matches||e.pointerType==='touch')return;var g=grp(e);if(!g||g.contains(e.relatedTarget))return;clearTimeout(t);t=setTimeout(function(){set(null,false);},140);});
d.addEventListener('click',function(e){if(!mq.matches)return;var tr=e.target.closest&&e.target.closest('[data-mega=trigger]');
  if(tr){var g=tr.closest('[data-mega=group]');e.preventDefault();e.stopImmediatePropagation();set(g,g.getAttribute('data-mega-state')!=='open');return;}
  if(!grp(e))set(null,false);},true);
d.addEventListener('focusin',function(e){if(!mq.matches)return;var g=grp(e);set(g,!!g);});
d.addEventListener('keydown',function(e){if(e.key==='Escape')set(null,false);});
})();
