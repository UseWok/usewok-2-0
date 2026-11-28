(function(){
// The active announcement set in the admin, shown once per person when the workspace is ready:
// either the small dark card in the bottom corner (next to the sidebar), or the large centered window.
var d=document,A=window.ttConfig&&ttConfig.announcement,PAGES={home:1,explorer:1,strategist:1,defense:1,folders:1};
if(!A||!A.title)return;
var KEY='tt-ann-seen:'+A.id,NID=String(A.id).split(':')[0];
try{if(localStorage.getItem(KEY))return;}catch(e){return;}
if(window.ttI18n)ttI18n({fr:{Later:'Plus tard','Got it':'Compris',New:'Nouveau',Improved:'Amélioré',Close:'Fermer'},es:{Later:'Más tarde','Got it':'Entendido',New:'Nuevo',Improved:'Mejorado',Close:'Cerrar'},
  de:{Later:'Später','Got it':'Verstanden',New:'Neu',Improved:'Verbessert',Close:'Schließen'},it:{Later:'Più tardi','Got it':'Ho capito',New:'Nuovo',Improved:'Migliorato',Close:'Chiudi'},
  pt:{Later:'Mais tarde','Got it':'Entendi',New:'Novo',Improved:'Melhorado',Close:'Fechar'},nl:{Later:'Later','Got it':'Begrepen',New:'Nieuw',Improved:'Verbeterd',Close:'Sluiten'},zh:{Later:'稍后','Got it':'知道了',New:'新',Improved:'改进',Close:'关闭'}});
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ok(u){return /^(https:\/\/|\/)/.test(u||'');}
function seen(){try{localStorage.setItem(KEY,'1');}catch(e){}}
// the button opens a workspace page, this update on the What's new page, or a web address in a new tab
function go(){var t=A.cta_target||'';if(t==='changelog'){window.ttChangelog&&ttChangelog.open(NID);}
  else if(PAGES[t]){window.ttGo&&ttGo({view:t,modal:null});}else if(/^https:\/\//.test(t))window.open(t,'_blank','noopener');}
function media(cls,inner){if(A.media_type==='image'&&ok(A.media_url))return '<div class="'+cls+'"><img class="'+inner+'" src="'+esc(A.media_url)+'" alt=""></div>';
  if(A.media_type==='video'&&ok(A.media_url))return '<div class="'+cls+'"><video class="'+inner+'" src="'+esc(A.media_url)+'"'+(ok(A.poster_url)?' poster="'+esc(A.poster_url)+'"':'')+' autoplay muted loop playsinline></video></div>';return '';}
// the workspace's own button and badge classes, exactly as in the original design (tt-changelog.css adds the missing ones)
var BASE='group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] outline-none select-none focus-visible:!shadow-none motion-safe:active:scale-[var(--press-scale)] h-control-lg gap-1.5 px-3 text-caption font-medium ',
  PRIMARY=BASE+"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 bg-brand-solid text-brand-solid-foreground hover:bg-brand-solid-hover aria-expanded:bg-brand-solid-hover shadow-affordance-brand hover:shadow-affordance-brand-hover active:shadow-affordance-brand-press",
  GHOST=BASE+"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 hover:bg-ghost-hover hover:text-foreground aria-expanded:bg-ghost-selected aria-expanded:text-foreground",
  BADGE='group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-3xl border border-transparent font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-instant ease-smooth focus-visible:border-ring [&>svg]:pointer-events-none [&>svg]:size-3! px-1.5 text-micro ';
// the workspace badge: New = brand-solid, Improved = eu
function badge(){if(A.tag==='none')return '';var imp=A.tag==='improved';
  return '<div class="mb-2 flex"><span data-slot=badge data-variant='+(imp?'eu':'brand-solid')+' class="'+BADGE+(imp?'bg-eu/15 text-eu':'bg-brand-solid text-brand-solid-foreground')+'">'+(imp?'Improved':'New')+'</span></div>';}
function buttons(){return '<div class="mt-4 flex items-center gap-1.5">'+(A.cta_label?'<button type=button data-slot=button data-variant=primary data-size=default class="'+PRIMARY+'" data-an=go data-tt-notr>'+esc(A.cta_label)+'</button>':'')+
  '<button type=button data-slot=button data-variant=ghost data-size=default class="'+GHOST+'" data-an=x>'+(A.cta_label?'Later':'Got it')+'</button></div>';}
var st=d.createElement('style');st.textContent=
// corner card: leaves the way it came in
'.tt-sa-out{transition:opacity .2s ease-in,translate .2s ease-in;opacity:0;translate:0 12px}'+
// large window
'.tt-an{max-width:720px}.tt-an .tt-cf__s{padding:6px;gap:0;display:grid}@media (min-width:640px){.tt-an .tt-cf__s{grid-template-columns:1.15fr 1fr}}'+
'.tt-an__m{aspect-ratio:16/10;border-radius:8px;overflow:hidden;background:var(--secondary)}.tt-an__m>*{display:block;width:100%;height:100%;object-fit:cover}'+
'.tt-an__b{display:flex;flex-direction:column;padding:16px 14px 12px}.tt-an__b h2{margin:0}.tt-an__b .mt-4{margin-top:auto;padding-top:16px}'+
'.tt-an__x{all:unset;position:absolute;top:12px;right:12px;display:grid;place-items:center;width:28px;height:28px;border-radius:999px;background:rgb(0 0 0/.45);color:#fff;cursor:pointer;transition:background-color .15s}.tt-an__x:hover{background:rgb(0 0 0/.65)}.tt-an__x:focus-visible{box-shadow:0 0 0 2px var(--ring)}'+
'@media (prefers-reduced-motion:reduce){.tt-sa-out{transition-duration:.01s}}';
d.head.appendChild(st);
function body(cls){return '<div class="'+cls+'">'+badge()+'<h2 class="m-0 text-balance text-stat tracking-tight" id=tt-an-t data-tt-notr>'+esc(A.title)+'</h2>'+
  (A.description?'<p class="m-0 mt-1 text-pretty text-lead text-muted-foreground" data-tt-notr>'+esc(A.description)+'</p>':'')+buttons()+'</div>';}
function wire(el,close){el.addEventListener('click',function(e){var b=e.target.closest('[data-an]');if(!b)return;close();if(b.getAttribute('data-an')==='go')go();});}
// the corner card, with the exact markup and classes of the original
function side(){var el=d.createElement('article');
  el.className='surface-inverted rounded-3xl bg-surface-dark p-2.5 text-foreground shadow-modal ring-1 ring-border fixed bottom-4 left-4 z-overlay w-[340px] animate-in fade-in slide-in-from-bottom-3 duration-300 ease-out max-md:right-4 max-md:bottom-[calc(var(--mobile-content-bottom,env(safe-area-inset-bottom,0px))+var(--mobile-floating-gap,0.75rem))] max-md:w-auto md:left-[calc(var(--app-rail-width,80px)+0.5rem)]';
  el.setAttribute('role','region');el.setAttribute('aria-labelledby','tt-an-t');el.setAttribute('data-testid','workspace announcement');
  el.innerHTML=media('relative h-[148px] overflow-hidden rounded-xl bg-surface-inverted-strong','absolute inset-0 size-full object-cover')+body('px-2.5 pt-4 pb-2');d.body.appendChild(el);seen();
  wire(el,function(){el.classList.add('tt-sa-out');setTimeout(function(){el.remove();},200);});}
function modal(){var bd=d.createElement('div'),dl=d.createElement('div'),m=media('tt-an__m','');bd.className='tt-cf-bd';dl.className='tt-cf tt-an';dl.setAttribute('role','dialog');dl.setAttribute('aria-modal','true');dl.setAttribute('aria-labelledby','tt-an-t');dl.tabIndex=-1;
  if(!m)dl.style.maxWidth='420px';
  dl.innerHTML='<div class=tt-cf__s'+(m?'':' style="grid-template-columns:1fr"')+'>'+m+body('tt-an__b')+'</div><button type=button class=tt-an__x data-an=x aria-label=Close><svg viewBox="0 0 18 18" width=14 height=14 aria-hidden=true><path d="M14 4L4 14M4 4l10 10" fill=none stroke=currentColor stroke-linecap=round stroke-width=1.6 /></svg></button>';
  d.body.appendChild(bd);d.body.appendChild(dl);seen();
  function close(){bd.removeAttribute('data-on');dl.removeAttribute('data-on');removeEventListener('keydown',key,true);setTimeout(function(){bd.remove();dl.remove();},180);}
  function key(e){if(e.key==='Escape'){e.stopPropagation();close();}}
  addEventListener('keydown',key,true);bd.addEventListener('click',close);wire(dl,close);
  requestAnimationFrame(function(){bd.setAttribute('data-on','');dl.setAttribute('data-on','');dl.focus();});}
// once the workspace has finished loading and nothing else is open
function ready(){return window.ttGo&&!d.documentElement.hasAttribute('data-tt-loading')&&!d.querySelector('.tt-cf[data-on],[data-tt-wsload],#tt-wsl:not([data-out])')&&!d.documentElement.hasAttribute('data-modal-open');}
var n=0,iv=setInterval(function(){if(ready()||++n>40){clearInterval(iv);if(A.format==='modal'){if(window.ttConfirm)modal();}else side();}},500);
})();
