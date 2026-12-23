(async function(){
await window.uwConfigReady;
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
// the large window: the reference "home announcement dialog", markup and classes as captured (styles in tt-ref2.css)
var CTA="ui-button group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-[var(--press-dur)] ease-press outline-none select-none focus-visible:!shadow-none motion-safe:active:scale-press disabled:pointer-events-none disabled:opacity-50 disabled:!shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 bg-brand-solid text-brand-solid-foreground hover:bg-brand-solid-hover aria-expanded:bg-brand-solid-hover shadow-affordance-brand hover:shadow-affordance-brand-hover active:shadow-affordance-brand-press gap-1.5 text-caption font-medium h-10 rounded-full px-5",
  CLOSE='inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-bg-color-scale duration-[var(--press-dur)] ease-press after:absolute after:-inset-1 hover:bg-muted hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[var(--press-scale)] absolute right-4 top-4',
  TITLE='group-data-sectioned/dialog:text-stat group-data-sectioned/dialog:leading-tight group-data-sectioned/dialog:tracking-tight text-balance text-stat leading-tight tracking-tight';
function frame(){if(!ok(A.media_url))return '';var v=A.media_type==='video',inner=v?'<video controls playsinline autoplay muted loop preload="auto" class="size-full object-contain" data-testid="home announcement video" src="'+esc(A.media_url)+'"'+(ok(A.poster_url)?' poster="'+esc(A.poster_url)+'"':'')+'></video>':
  A.media_type==='image'?'<img class="size-full object-cover" alt="" src="'+esc(A.media_url)+'">':'';return inner?'<div data-slot="media-frame" class="overflow-hidden aspect-video rounded-card bg-surface-dark">'+inner+'</div>':'';}
function modal(){var host=d.createElement('div');host.setAttribute('data-base-ui-portal','');
  host.innerHTML='<div data-tt-ref2 data-open data-starting-style role="presentation" data-slot="dialog-backdrop" class="scrim-glass fixed inset-0 z-overlay scrim-motion" aria-hidden="true" data-an=x></div>'+
  '<div data-tt-ref2 data-open data-starting-style role="dialog" tabindex="-1" data-slot="dialog-content" data-sectioned aria-modal="true" data-testid="home announcement dialog" aria-labelledby="tt-an-t" aria-describedby="tt-an-d" class="group/dialog fixed z-overlay flex flex-col [--table-surface:var(--popover)] text-popover-foreground outline-none top-1/2 left-1/2 max-h-dialog -translate-x-1/2 -translate-y-1/2 gap-0 bg-transparent p-0 shadow-none modal-motion '+(frame()?'w-fluid-960':'w-dialog max-w-110')+' max-w-none">'+
  '<div data-slot="dialog-card" class="relative z-10 flex min-h-0 flex-1 flex-col gap-0 overflow-clip rounded-sheet surface-modal p-0"><div data-slot="dialog-surface" class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-5 pb-6"><div class="flex flex-col gap-5">'+frame()+
  '<div class="flex flex-col gap-1.5"><h2 id="tt-an-t" data-slot="dialog-title" class="'+TITLE+'" data-tt-notr><span>'+esc(A.title)+'</span></h2>'+(A.description?'<p id="tt-an-d" data-slot="dialog-description" class="max-w-[58ch] text-pretty text-body text-muted-foreground m-0" data-tt-notr><span>'+esc(A.description)+'</span></p>':'')+'</div></div>'+
  '<div class="flex items-center gap-4 justify-end"><button type="button" data-an='+(A.cta_label?'go':'x')+' data-testid="home announcement cta" data-slot="button" data-variant="primary" class="'+CTA+'" data-tt-notr>'+esc(A.cta_label||'Got it')+'</button></div></div>'+
  '<div data-slot="dialog-frame" class="shrink-0"></div><span data-slot="dialog-aura" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>'+
  '<button type="button" data-an=x data-slot="dialog-close-button" class="'+CLOSE+'"><svg viewBox="0 0 18 18" fill="none" class="size-4" aria-hidden="true"><path d="m14 4-10 10M4 4l10 10" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path></svg><span class="sr-only">Close</span></button></div>';
  d.body.appendChild(host);seen();var parts=[].slice.call(host.children),dl=parts[1];
  function close(){parts.forEach(function(x){x.setAttribute('data-ending-style','');});removeEventListener('keydown',key,true);setTimeout(function(){host.remove();},200);}
  function key(e){if(e.key==='Escape'){e.stopPropagation();close();}}
  addEventListener('keydown',key,true);wire(host,close);
  requestAnimationFrame(function(){requestAnimationFrame(function(){parts.forEach(function(x){x.removeAttribute('data-starting-style');});dl.focus();});});}
// once the workspace has finished loading and nothing else is open
function ready(){return window.ttGo&&!d.documentElement.hasAttribute('data-tt-loading')&&!d.querySelector('.tt-cf[data-on],[data-tt-wsload],#tt-wsl:not([data-out])')&&!d.documentElement.hasAttribute('data-modal-open');}
var n=0,iv=setInterval(function(){if(ready()||++n>40){clearInterval(iv);if(A.format==='modal'){if(window.ttConfirm)modal();}else side();}},500);
})();
