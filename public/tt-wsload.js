(function(){
var d=document;
// Workspace switch / create transition: the original dotted glow design, with the logo without background.
var LOGO='/logo-load.png';
var css='#tt-wsl{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;background:radial-gradient(circle at 50% 47%,color-mix(in srgb,var(--foreground) 5%,var(--background)),var(--background) 72%);transition:opacity .2s ease}'+
'#tt-wsl::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(color-mix(in srgb,var(--foreground) 10%,transparent) .7px,transparent 1px);background-size:4px 4px}'+
'#tt-wsl[data-out]{opacity:0;pointer-events:none}'+
'.tt-wsl__c{position:relative;width:84px;height:84px;display:grid;place-items:center}'+
'.tt-wsl__glow{position:absolute;inset:-34px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--brand,#a594ff) 30%,transparent),transparent 62%);animation:ttWslGlow .4s ease both}'+
'.tt-wsl__ring{position:absolute;inset:0;border-radius:50%;background-image:radial-gradient(color-mix(in srgb,var(--brand,#a594ff) 85%,transparent) .8px,transparent 1.1px);background-size:3.5px 3.5px;-webkit-mask:radial-gradient(circle,#000 52%,transparent 71%);mask:radial-gradient(circle,#000 52%,transparent 71%);opacity:0;animation:ttWslRing .36s .12s cubic-bezier(.22,1,.36,1) forwards}'+
'.tt-wsl__c img{position:relative;width:38px;height:38px;object-fit:contain;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--brand,#a594ff) 60%,transparent));animation:ttWslLogo .3s ease both}'+
// the halo breathes from the first frame (a slow inhale, a slow exhale), so even a short switch shows it; the ring stays put
'.tt-wsl__glow{animation:ttWslGlow .4s ease both,ttWslBreathe 2.6s ease-in-out infinite}'+
'.tt-wsl__ring{animation:ttWslRing .36s .12s cubic-bezier(.22,1,.36,1) forwards}'+
'@keyframes ttWslBreathe{0%,100%{transform:scale(.94)}50%{transform:scale(1.12)}}'+
'@keyframes ttWslPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.8;transform:scale(1.1)}}'+
'@keyframes ttWslGlow{from{opacity:0}}@keyframes ttWslLogo{from{opacity:0;transform:scale(.92)}}@keyframes ttWslRing{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}'+
'@media (prefers-reduced-motion:reduce){#tt-wsl *{animation-duration:1ms!important;animation-delay:0s!important}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
var pre=new Image();pre.src=LOGO;
var el=null,t1,t2;
// no fixed duration: the overlay stays until the page under it is really finished (translations, pictures, layout),
// then fades. hold: an extra promise to wait for. A short floor only keeps a very fast switch from flashing.
function frames(){return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});}
function pics(){var imgs=[].slice.call(d.images).filter(function(i){if(i.complete||i.offsetParent===null)return false;var r=i.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>=-200&&r.top<=innerHeight+200;});
  return Promise.all(imgs.map(function(i){return new Promise(function(r){i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true});});}));}
function settle(hold){return frames().then(function(){return Promise.all([hold,d.fonts&&d.fonts.ready,window.ttAutoTrIdle?ttAutoTrIdle():null,pics()]);}).then(frames);}
window.ttWsLoad=function(hold){clearTimeout(t1);clearTimeout(t2);if(el)el.remove();
  el=d.createElement('div');el.id='tt-wsl';el.setAttribute('aria-hidden','true');
  el.innerHTML='<div class=tt-wsl__c><span class=tt-wsl__glow></span><span class=tt-wsl__ring></span><img src="'+LOGO+'" alt=""></div>';
  d.documentElement.appendChild(el);var me=el,t0=Date.now();
  var out=function(){if(el!==me)return;t1=setTimeout(function(){me.setAttribute('data-out','');t2=setTimeout(function(){me.remove();if(el===me)el=null;},200);},Math.max(0,320-(Date.now()-t0)));};
  Promise.race([settle(hold),new Promise(function(r){setTimeout(r,10000);})]).then(out,out);};
// arriving from onboarding plays the same transition, and waits until the page, its fonts and its images are ready
// DOM readiness means every workspace script has run. Hidden support frames must not delay the workspace;
// settle() still waits for visible pictures, fonts, translation and the workspace's own readiness curtain.
function loaded(){return new Promise(function(r){if(d.readyState!=='loading')r();else d.addEventListener('DOMContentLoaded',function(){r();},{once:true});});}
// a refresh plays exactly the same screen until the workspace is revealed
var H=d.documentElement;if(H.hasAttribute('data-tt-loading')){ttWsLoad(new Promise(function(r){new MutationObserver(function(m,o){if(!H.hasAttribute('data-tt-loading')){o.disconnect();r();}}).observe(H,{attributes:true,attributeFilter:['data-tt-loading']});}).then(loaded));}
else try{if(sessionStorage.getItem('tt-wsl-once')){sessionStorage.removeItem('tt-wsl-once');ttWsLoad(loaded());}}catch(e){}
})();
