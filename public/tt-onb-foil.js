(function(){
// Onboarding preview card: it leans gently towards the pointer and catches the light, then settles back.
var d=document,foil=d.querySelector('.signup-foil');if(!foil)return;
var zone=foil.closest('[data-testid="signup preview"]')||foil,card=foil.querySelector('.signup-foil__card'),edge=foil.querySelector('.signup-foil__edge');
var css='.signup-foil{--foil-bands:repeating-linear-gradient(112deg,rgba(165,148,255,.95) 0%,rgba(196,184,255,.95) 6%,rgba(255,255,255,.9) 12%,rgba(125,104,242,.95) 18%,rgba(214,205,255,.95) 24%,rgba(165,148,255,.95) 30%)}'+
'.signup-foil__card{transform:perspective(900px) rotateX(var(--foil-rx,0deg)) rotateY(var(--foil-ry,0deg)) translate(var(--foil-tx,0px),var(--foil-ty,0px)) scale(var(--foil-s,1));transition:transform var(--foil-return,.5s) cubic-bezier(.22,1,.36,1);will-change:transform}'+
'.signup-foil .signup-foil__mark,.signup-foil .signup-foil__mark--foil{display:block!important;-webkit-mask-image:url(/logo-load.png);mask-image:url(/logo-load.png)}'+
'.signup-foil__mark--foil,.signup-foil__edge,.tt-foil-glare{transition:opacity .25s ease}'+
'.tt-foil-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;mix-blend-mode:screen;background:radial-gradient(circle at var(--foil-x,50%) var(--foil-y,50%),rgba(255,255,255,.16),rgba(165,148,255,.07) 30%,transparent 60%)}'+
'.signup-foil[data-foil-on] .signup-foil__mark--foil{opacity:.55}.signup-foil[data-foil-on] .signup-foil__edge,.signup-foil[data-foil-on] .tt-foil-glare{opacity:1}'+
'@media not all and (hover:hover) and (pointer:fine){.tt-foil-glare{display:none}.signup-foil__card{transform:none}}'+
'@media (prefers-reduced-motion:reduce){.tt-foil-glare{display:none}.signup-foil__card{transform:none;transition:none}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
if(edge){var g=d.createElement('span');g.className='tt-foil-glare';g.setAttribute('aria-hidden','true');edge.parentNode.insertBefore(g,edge.nextSibling);}
var V=['--foil-rx','--foil-ry','--foil-tx','--foil-ty','--foil-s'];
function rest(){foil.removeAttribute('data-foil-on');foil.style.setProperty('--foil-return','.5s');V.forEach(function(v){foil.style.removeProperty(v);});}
rest();foil.style.setProperty('--foil-x','50%');foil.style.setProperty('--foil-y','50%');
var raf=0,ev;
function apply(){raf=0;var r=foil.getBoundingClientRect(),x=Math.max(-.2,Math.min(1.2,(ev.clientX-r.left)/r.width)),y=Math.max(-.2,Math.min(1.2,(ev.clientY-r.top)/r.height));
  foil.setAttribute('data-foil-on','');foil.style.setProperty('--foil-return','.12s');
  foil.style.setProperty('--foil-ry',((x-.5)*9).toFixed(2)+'deg');foil.style.setProperty('--foil-rx',((.5-y)*7).toFixed(2)+'deg');
  foil.style.setProperty('--foil-tx',((x-.5)*5).toFixed(1)+'px');foil.style.setProperty('--foil-ty',((y-.5)*5).toFixed(1)+'px');foil.style.setProperty('--foil-s','1.012');
  foil.style.setProperty('--foil-x',(x*100).toFixed(1)+'%');foil.style.setProperty('--foil-y',(y*100).toFixed(1)+'%');}
zone.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;ev=e;if(!raf)raf=requestAnimationFrame(apply);});
zone.addEventListener('pointerleave',function(){if(raf){cancelAnimationFrame(raf);raf=0;}rest();});
})();
