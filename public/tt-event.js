(function(){
// Event arrival screen (Black Friday, Cyber Monday…): shown once per running promotion in the workspace,
// in the event's colour, with the end date on split-flap tiles. "Claim the offer" opens the plans window.
var K=window.ttPromoKit,P=K&&K.promo;if(!P)return;
var d=document,de=d.documentElement,ID='tt-ev-seen:'+(P.id||P.event+'|'+P.ends_at);
try{if(localStorage.getItem(ID))return;}catch(e){return;}
var NAME={black_friday:{en:'Black Friday'},cyber_monday:{en:'Cyber Monday'},
  summer_sale:{en:'Summer Sale',fr:'Soldes d’été',es:'Rebajas de verano',de:'Sommer-Sale',it:'Saldi estivi',pt:'Saldos de verão',nl:'Zomersale',zh:'夏季大促'},
  new_year:{en:'New Year sale',fr:'Offre du Nouvel An',es:'Oferta de Año Nuevo',de:'Neujahrsangebot',it:'Offerta di Capodanno',pt:'Oferta de Ano Novo',nl:'Nieuwjaarsactie',zh:'新年特惠'},
  spring_sale:{en:'Spring Sale',fr:'Soldes de printemps',es:'Rebajas de primavera',de:'Frühlings-Sale',it:'Saldi di primavera',pt:'Saldos de primavera',nl:'Lentesale',zh:'春季大促'}};
// [title before the event name, title after it, "Later", dialog label]
// the event name sits between the two parts of the title, so every event name reads correctly in every language
var L={en:['',' is on at UseWok.','Later'],fr:['C’est parti : ',' chez UseWok.','Plus tard'],
  es:['Ya empezó: ',' en UseWok.','Más tarde'],de:['Jetzt bei UseWok: ','.','Später'],
  it:['Ci siamo: ',' su UseWok.','Più tardi'],pt:['Já começou: ',' na UseWok.','Mais tarde'],
  nl:['Nu bij UseWok: ','.','Later'],zh:['UseWok ','已开启。','稍后']};
var CSS='.tt-ev{position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .22s ease}'+
'.tt-ev[data-on]{opacity:1}'+
'.tt-ev__d{position:relative;isolation:isolate;width:min(760px,100%);max-height:calc(100dvh - 32px);overflow:hidden;border-radius:24px;background:#0b0b0b;color:#fff;font-family:Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.06),0 30px 80px -20px rgba(0,0,0,.6);transform:scale(.96);transition:transform .32s cubic-bezier(.16,1,.3,1)}'+
'.tt-ev[data-on] .tt-ev__d{transform:none}'+
'@property --tt-ev-a{syntax:"<angle>";inherits:false;initial-value:0deg}'+
'.tt-ev__beam{position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;padding:1px;background:conic-gradient(from var(--tt-ev-a),transparent 0deg 250deg,color-mix(in oklab,var(--q4) 60%,transparent) 300deg,var(--q4) 345deg,#fff 355deg,transparent 360deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:ttEvSpin 7s linear infinite}'+
'.tt-ev__beam[data-glow]{filter:blur(8px);opacity:.7;padding:3px}@keyframes ttEvSpin{to{--tt-ev-a:360deg}}'+
'.tt-ev__in{position:relative;display:flex;flex-direction:column;gap:32px;padding:40px 32px}@media (min-width:640px){.tt-ev__in{padding:48px}}'+
'.tt-ev__t{margin:0;max-width:18ch;font-size:clamp(30px,5vw,44px);font-weight:600;line-height:1.08;letter-spacing:-.025em;text-wrap:balance}.tt-ev__t span{color:var(--q4)}'+
'.tt-ev__p{margin:20px 0 0;max-width:48ch;font-size:16px;line-height:1.6;color:rgba(255,255,255,.6)}.tt-ev__p b{color:#fff;font-weight:500}'+
'.tt-ev__date{display:flex;align-items:center;gap:4px;perspective:400px}@media (min-width:640px){.tt-ev__date{gap:12px}}'+
'.tt-ev__g{display:flex;gap:4px}.tt-ev__sep{font-size:24px;line-height:1;color:rgba(255,255,255,.4)}'+
'.tt-ev__f{position:relative;display:flex;align-items:center;justify-content:center;width:31px;height:44px;overflow:hidden;border-radius:6px;border:1px solid rgba(0,0,0,.6);background:linear-gradient(to bottom,#2a2a2a 0%,#242424 49.9%,#151515 50.1%,#101010 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);font-size:30px;line-height:1;font-variant-numeric:tabular-nums}'+
'.tt-ev__f::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:#000}'+
'.tt-ev__f i{position:relative;z-index:1;font-style:normal;animation:ttEvFlap .26s cubic-bezier(.16,1,.3,1) both}'+
'@keyframes ttEvFlap{from{opacity:0;transform:translateY(-55%) rotateX(-70deg)}}'+
'.tt-ev__a{display:flex;flex-wrap:wrap;align-items:center;gap:12px}'+
'.tt-ev__b{height:36px;padding:0 12px;border:0;border-radius:10px;font:inherit;font-size:13px;font-weight:500;cursor:pointer;transition:background-color .15s,color .15s,scale .1s}.tt-ev__b:active{scale:.97}'+
'.tt-ev__b--go{background:var(--q4);color:#190b08}.tt-ev__b--go:hover{background:color-mix(in oklab,var(--q4) 82%,#fff)}'+
'.tt-ev__b--later{background:transparent;color:rgba(255,255,255,.6)}.tt-ev__b--later:hover{background:rgba(255,255,255,.1);color:#fff}'+
'.tt-ev__b:focus-visible{outline:2px solid color-mix(in oklab,var(--q4) 70%,#fff);outline-offset:2px}'+
'.tt-ev__glow{position:absolute;right:-96px;top:-112px;z-index:-1;width:420px;height:420px;border-radius:50%;background:color-mix(in oklab,var(--q4) 25%,transparent);filter:blur(130px);pointer-events:none}'+
'@media (prefers-reduced-motion:reduce){.tt-ev__beam,.tt-ev__f i{animation:none}.tt-ev,.tt-ev__d{transition:none}}';

function esc(s){return K.esc(s);}
function lang(){var l=K.lang();return L[l]?l:'en';}
function open(){
  var l=lang(),t=L[l],nm=NAME[P.event]||NAME.black_friday,name=nm[l]||nm.en;
  var end=new Date(K.end),dd=String(end.getDate()).padStart(2,'0'),mm=String(end.getMonth()+1).padStart(2,'0'),yy=String(end.getFullYear());
  var ends=K.T[l][6].replace('{d}',end.toLocaleDateString(de.lang||'en',{day:'numeric',month:'long'}));
  function tiles(s,delay){return '<div class=tt-ev__g>'+s.split('').map(function(c,i){return '<span class=tt-ev__f><i style="animation-delay:'+(delay+i*45)+'ms">'+c+'</i></span>';}).join('')+'</div>';}
  var st=d.createElement('style');st.textContent=CSS;d.head.appendChild(st);
  var w=d.createElement('div');w.className='tt-ev notranslate';w.setAttribute('translate','no');
  w.innerHTML='<div class=tt-ev__d role=dialog aria-modal=true aria-labelledby=tt-ev-t aria-describedby=tt-ev-p style="--q4:'+K.theme()[0]+'">'+
    '<span class=tt-ev__beam aria-hidden=true></span><span class=tt-ev__beam data-glow aria-hidden=true></span>'+
    '<div class=tt-ev__in><div><h2 class=tt-ev__t id=tt-ev-t>'+esc(t[0])+'<span>'+esc(name)+'</span>'+esc(t[1])+'</h2>'+
    '<p class=tt-ev__p id=tt-ev-p>'+K.offer(true).replace(/<span[^>]*>|<\/span>/g,'')+'. '+esc(ends)+'.</p></div>'+
    '<div class=tt-ev__date role=img aria-label="'+yy+'-'+mm+'-'+dd+'">'+tiles(dd,120)+'<span class=tt-ev__sep aria-hidden=true>·</span>'+tiles(mm,240)+'<span class=tt-ev__sep aria-hidden=true>·</span>'+tiles(yy,360)+'</div>'+
    '<div class=tt-ev__a><button type=button class="tt-ev__b tt-ev__b--go" data-ev=go>'+esc(K.T[l][1])+'</button><button type=button class="tt-ev__b tt-ev__b--later" data-ev=later>'+esc(t[2])+'</button></div></div>'+
    '<span class=tt-ev__glow aria-hidden=true></span></div>';
  d.body.appendChild(w);var had=de.hasAttribute('data-modal-open');de.setAttribute('data-modal-open','');
  try{localStorage.setItem(ID,'1');}catch(e){}
  requestAnimationFrame(function(){w.setAttribute('data-on','');var b=w.querySelector('[data-ev=go]');if(b)b.focus({preventScroll:true});});
  function close(then){if(!w.parentNode)return;w.removeAttribute('data-on');if(!had)de.removeAttribute('data-modal-open');removeEventListener('keydown',key,true);
    setTimeout(function(){w.remove();st.remove();if(then)then();},220);}
  function key(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}}
  addEventListener('keydown',key,true);
  w.addEventListener('mousedown',function(e){if(e.target===w)close();});
  w.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ev]');if(!b)return;
    if(b.getAttribute('data-ev')==='go')close(function(){if(window.ttGo)ttGo({modal:'upgrade'});});else close();});
}
// waits for the workspace to finish loading and for any other window to close first
var n=0;(function wait(){if(++n>120)return;
  var busy=!window.ttGo||de.hasAttribute('data-tt-loading')||de.hasAttribute('data-modal-open')||d.querySelector('[data-tt-wsload],#tt-wsl:not([data-out]),.tt-cf[data-on]');
  if(busy){setTimeout(wait,500);return;}setTimeout(open,600);})();
})();
