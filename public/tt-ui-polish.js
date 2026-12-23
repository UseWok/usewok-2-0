(function(){
// Small interface refinements of the workspace:
// - Hidden (eye) and Submit an idea (bulb): fully rounded, a lighter outline on computers
// - phones: the Hidden eye sits next to the bell in the top bar while the Explorer is open
// - phones: Ask UseWok AI uses the dark search bar look and never unfolds option buttons while typing
// - phones: the prompt card menu (Open answer, Ask ChatGPT…) opens as a bottom drawer
var d=document,css=d.createElement('style');css.id='tt-ui-polish';css.textContent=
// (the thin outlines and the compact Hidden button are in tt-tips.css)

'.tt-mib[data-tt-hid]{display:none}.tt-mib[data-tt-hid][data-show]{display:grid}'+
'.tt-mib[data-tt-hid][data-on]{color:var(--foreground);background:color-mix(in oklch,var(--foreground) 9%,transparent)}'+
'.tt-mib[data-tt-hid] em{position:absolute;top:3px;right:3px;min-width:14px;height:14px;padding:0 3px;border-radius:999px;background:var(--brand,#7c5cff);color:#fff;font:600 9px/14px var(--default-font-family,Inter,sans-serif);font-style:normal;text-align:center}'+
'@media (max-width:767px){'+
  '.tt-pa__op{display:none!important}'+
  '.tt-pa__sh{border-radius:16px!important;background:color-mix(in oklch,#18181b 92%,transparent)!important;-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);'+
    'box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.07),0 28px 70px -16px rgba(0,0,0,.65)!important}'+
  '.tt-pa[data-lift] .tt-pa__sh{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.1),0 28px 70px -16px rgba(0,0,0,.65)!important}'+
  '.tt-pa__row{align-items:center!important;padding:4px;border-radius:8px;background:rgba(0,0,0,.35);box-shadow:inset 0 1px 2px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.07);transition:box-shadow .15s}'+
  '.tt-pa__row:focus-within{box-shadow:inset 0 1px 2px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.16)}'+
  '.tt-pa__row .tt-pa__ib{width:28px;height:28px;border-radius:8px}.tt-pa textarea{height:28px;padding:4px 6px;line-height:20px}.tt-pa textarea::placeholder{font-size:13px}'+
  '.tt-xm{position:fixed!important;left:0!important;right:0!important;top:auto!important;bottom:0!important;width:auto!important;max-width:none!important;padding:8px 8px calc(12px + env(safe-area-inset-bottom))!important;border-radius:20px 20px 0 0!important;'+
    'transform-origin:50% 100%!important;box-shadow:0 0 0 100vmax rgb(0 0 0/.45),0 -12px 40px -12px rgb(0 0 0/.4)!important;transform:translateY(100%)!important;opacity:1!important;transition:transform .32s cubic-bezier(.22,1,.36,1)!important}'+
  '.tt-xm[data-on]{transform:none!important}'+
  '.tt-xm::before{content:"";display:block;width:36px;height:4px;margin:2px auto 8px;border-radius:999px;background:color-mix(in oklch,currentColor 25%,transparent)}'+
  '.tt-xm [data-mi]{min-height:44px}'+
'}';
d.head.appendChild(css);

// phones: the Hidden eye next to the bell
function eye(){var bar=d.querySelector('.tt-mact'),hid=d.querySelector('[data-testid="explorer hidden button"]');if(!bar||!hid)return false;
  var b=bar.querySelector('[data-tt-hid]');
  if(!b){b=d.createElement('button');b.type='button';b.className='tt-mib';b.style.position='relative';b.setAttribute('data-tt-hid','');b.setAttribute('aria-label','Hidden');
    var ic=hid.querySelector('svg');if(ic)b.appendChild(ic.cloneNode(true));bar.insertBefore(b,bar.firstChild);
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();hid.click();sync();});}
  return true;}
function sync(){var b=d.querySelector('.tt-mact [data-tt-hid]'),hid=d.querySelector('[data-testid="explorer hidden button"]'),v=d.getElementById('tt-view-explorer');if(!b||!hid)return;
  b.toggleAttribute('data-show',!!v&&v.style.display!=='none');var on=hid.hasAttribute('data-tt-on');b.toggleAttribute('data-on',on);b.setAttribute('aria-pressed',on?'true':'false');
  var n=(hid.querySelector('.tt-ex-hn')||{}).textContent||'',em=b.querySelector('em');on=hid.getAttribute('aria-expanded')==='true';b.toggleAttribute('data-on',on);if(n&&!em){em=d.createElement('em');b.appendChild(em);}if(em){if(n)em.textContent=n;else em.remove();}}
// computers and tablets: Hidden shows only its crossed-out eye when its row has no room for the word
function fit(){var hid=d.querySelector('[data-testid="explorer hidden button"]');if(!hid)return;hid.removeAttribute('data-tt-compact');
  if(innerWidth<768||!hid.offsetWidth)return;var row=hid.parentNode,box=row&&row.parentNode,over=function(n){return n&&n.scrollWidth>n.clientWidth+1;};
  if(over(row)||over(box)||innerWidth<1024)hid.setAttribute('data-tt-compact','');
  hid.title=hid.hasAttribute('data-tt-compact')?'Hidden':'';}
addEventListener('resize',function(){cancelAnimationFrame(fit._r);fit._r=requestAnimationFrame(fit);});
var tries=0,t=setInterval(function(){if(eye()||++tries>40){clearInterval(t);sync();fit();
  var hid=d.querySelector('[data-testid="explorer hidden button"]'),v=d.getElementById('tt-view-explorer');
  if(hid)new MutationObserver(sync).observe(hid,{attributes:true,childList:true,subtree:true});
  if(v)new MutationObserver(function(){sync();fit();}).observe(v,{attributes:true,attributeFilter:['style']});}},250);
})();
