(async function(){
await window.uwConfigReady;
// Help > What's new: first the "What's new" window, with the original markup and classes (the latest update
// highlighted on top, the others listed under it), then its bottom button opens the full What's new page.
// Every update comes from the admin (window.ttConfig.news).
var d=document,de=d.documentElement,NEWS=(window.ttConfig&&ttConfig.news)||[];
if(window.ttI18n)ttI18n({
  fr:{"What's new":'Nouveautés','The latest from UseWok, shipped every week.':'Les dernières nouveautés de UseWok, livrées chaque semaine.',"Close what's new":'Fermer les nouveautés',Close:'Fermer','See all updates':'Voir toutes les nouveautés','Just released':'Vient de sortir',New:'Nouveau',Improved:'Amélioré','Nothing new for now':'Rien de nouveau pour l’instant'},
  es:{"What's new":'Novedades','The latest from UseWok, shipped every week.':'Lo último de UseWok, cada semana.',"Close what's new":'Cerrar las novedades',Close:'Cerrar','See all updates':'Ver todas las novedades','Just released':'Recién salido',New:'Nuevo',Improved:'Mejorado','Nothing new for now':'Nada nuevo por ahora'},
  de:{"What's new":'Neuigkeiten','The latest from UseWok, shipped every week.':'Das Neueste von UseWok, jede Woche.',"Close what's new":'Neuigkeiten schließen',Close:'Schließen','See all updates':'Alle Neuigkeiten ansehen','Just released':'Gerade erschienen',New:'Neu',Improved:'Verbessert','Nothing new for now':'Derzeit nichts Neues'},
  it:{"What's new":'Novità','The latest from UseWok, shipped every week.':'Le ultime novità di UseWok, ogni settimana.',"Close what's new":'Chiudi le novità',Close:'Chiudi','See all updates':'Vedi tutte le novità','Just released':'Appena uscito',New:'Nuovo',Improved:'Migliorato','Nothing new for now':'Nessuna novità per ora'},
  pt:{"What's new":'Novidades','The latest from UseWok, shipped every week.':'As últimas novidades da UseWok, todas as semanas.',"Close what's new":'Fechar as novidades',Close:'Fechar','See all updates':'Ver todas as novidades','Just released':'Acabou de sair',New:'Novo',Improved:'Melhorado','Nothing new for now':'Nada de novo por agora'},
  nl:{"What's new":'Nieuw','The latest from UseWok, shipped every week.':'Het laatste van UseWok, elke week.',"Close what's new":'Nieuws sluiten',Close:'Sluiten','See all updates':'Alle updates bekijken','Just released':'Net uit',New:'Nieuw',Improved:'Verbeterd','Nothing new for now':'Voorlopig niets nieuws'},
  zh:{"What's new":'新功能','The latest from UseWok, shipped every week.':'UseWok 每周发布的最新内容。',"Close what's new":'关闭新功能',Close:'关闭','See all updates':'查看全部更新','Just released':'刚刚发布',New:'新',Improved:'改进','Nothing new for now':'暂无新内容'}});
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var LOC={en:'en-US',fr:'fr-FR',es:'es-ES',de:'de-DE',it:'it-IT',pt:'pt-PT',nl:'nl-NL',zh:'zh-CN'};
function day(s){var l=(de.lang||'en').slice(0,2),t=Date.parse(/Z|[+-]\d\d:?\d\d$/.test(s)?s:s+'Z');return isNaN(t)?'':new Date(t).toLocaleDateString(LOC[l]||'en-US',{day:'numeric',month:'short',year:'numeric'});}
// the original classes, as captured
var BADGE='group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-3xl border border-transparent font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-instant ease-smooth focus-visible:border-ring has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:pointer-events-none [&>svg]:size-3! ';
function badge(t){if(t==='none')return '';var imp=t==='improved';
  return '<span data-slot=badge data-variant='+(imp?'eu':'brand-solid')+' class="'+BADGE+(imp?'bg-eu/15 text-eu':'bg-brand-solid text-brand-solid-foreground [a]:hover:bg-brand-solid-hover')+' px-1.5 text-micro">'+(imp?'Improved':'New')+'</span>';}
var DLG='group/dialog fixed z-overlay flex flex-col bg-popover [--table-surface:var(--popover)] text-popover-foreground smooth-shadow-ring-lg outline-none top-1/2 left-1/2 max-h-[calc(var(--app-dvh)-4rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-0 overflow-hidden rounded-card p-0 h-[min(680px,82dvh)] max-w-lg tt-wn';
var X_BTN='relative inline-flex items-center justify-center text-muted-foreground transition-[background-color,color,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] after:absolute after:-inset-1 hover:bg-muted hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[var(--press-scale)] -mr-1 -mt-1 size-10 rounded-full';
var ALL="group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] outline-none select-none focus-visible:!shadow-none motion-safe:active:scale-[var(--press-scale)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 hover:bg-ghost-hover aria-expanded:bg-ghost-selected aria-expanded:text-foreground h-control-lg gap-1.5 px-3 text-caption font-medium has-data-[icon=inline-start]:pl-2 has-data-[icon=inline-end]:pr-2 [&_[data-icon]:not([class*='size-'])]:size-3.5 w-full text-muted-foreground hover:text-foreground";
var MEGA='<svg xmlns=http://www.w3.org/2000/svg width=18px height=18px viewBox="0 0 18 18" class="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden=true><path d=M3.75,11.457v2.704c0,.41,.25,.778,.631,.929l1.945,.773c.4,.159,.856,.044,1.134-.284l1.666-1.979 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 data-color=color-2></path><ellipse cx=13.5 cy=9 rx=2.75 ry=6.25 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></ellipse><path d=M12.954,15.125L2.61,11.002c-.256-.099-.457-.296-.564-.549-.148-.35-.296-.847-.296-1.453,0-.271,.03-.817,.289-1.436,.108-.257,.313-.466,.573-.566,3.638-1.409,6.704-2.715,10.342-4.124 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path><path d=M14.5,9c0-.828-.672-1.5-1.5-1.5-.053,0-.103,.01-.155,.016-.058,.452-.095,.945-.095,1.484s.037,1.032,.095,1.484c.052,.005,.102,.016,.155,.016,.828,0,1.5-.672,1.5-1.5Z fill=currentColor data-color=color-2 data-stroke=none></path></svg>';
var XI='<svg viewBox="0 0 18 18" fill=none class=size-4 aria-hidden=true><path d="m14 4-10 10M4 4l10 10" stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path></svg>';
var OUT='<svg xmlns=http://www.w3.org/2000/svg width=18px height=18px viewBox="0 0 18 18" data-icon=inline-end aria-hidden=true><line x1=14.25 y1=3.75 x2=3.75 y2=14.25 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5 data-color=color-2></line><polyline points="8.24 3.75 14.25 3.75 14.25 9.76" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></polyline></svg>';
function top(a){return '<article class="mb-5 overflow-hidden rounded-card bg-brand-tint/40 ring-1 ring-brand-solid/15"><div class=p-4><div class="flex items-center gap-2">'+(a.tag==='none'?'':'<span>'+badge(a.tag)+'</span>')+
  '<span class="text-micro tabular-nums text-muted-foreground"><span>Just released</span> · <span data-tt-notr>'+esc(day(a.date))+'</span></span></div>'+
  '<h3 class="mt-2 text-balance text-title" data-tt-notr>'+esc(a.title)+'</h3>'+(a.description?'<p class="mt-1 text-pretty text-body text-muted-foreground" data-tt-notr>'+esc(a.description)+'</p>':'')+'</div></article>';}
function row(a){return '<article class="flex gap-3"><div class=mt-0.5>'+badge(a.tag)+'</div><div class="min-w-0 flex-1"><div class="flex items-baseline justify-between gap-3">'+
  '<h3 class="text-pretty text-body font-medium" data-tt-notr>'+esc(a.title)+'</h3><time class="shrink-0 text-micro tabular-nums text-muted-foreground" data-tt-notr>'+esc(day(a.date))+'</time></div>'+
  (a.description?'<p class="mt-1 text-pretty text-caption text-muted-foreground" data-tt-notr>'+esc(a.description)+'</p>':'')+'</div></article>';}
function entry(a,render){var body=render(a);return a.id?'<a class="tt-wn-entry block text-inherit" data-wn="entry" data-news-id="'+esc(a.id)+'" href="#">'+body+'</a>':body;}
function html(){return '<header class="flex shrink-0 items-start gap-3 border-b border-border/60 p-5 pr-4">'+MEGA+'<div class="min-w-0 flex-1"><h2 id=tt-wn-t data-slot=dialog-title class="text-body font-medium">What\'s new</h2>'+
  '<p id=tt-wn-d data-slot=dialog-description class="text-muted-foreground text-caption">The latest from UseWok, shipped every week.</p></div>'+
  '<button type=button data-slot=dialog-close-button data-wn=x aria-label="Close what\'s new" class="'+X_BTN+'">'+XI+'<span class=sr-only>Close</span></button></header>'+
  '<div data-slot=scroll-fade data-axis=y class="min-h-0 min-w-0 t-scroll-fade-y overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable] [scrollbar-width:thin] flex-1 p-5">'+
  (NEWS.length?entry(NEWS[0],top)+'<div class="flex flex-col gap-5">'+NEWS.slice(1).map(function(a){return entry(a,row);}).join('')+'</div>':'<p class="py-10 text-center text-body text-muted-foreground">Nothing new for now</p>')+'</div>'+
  '<footer class="border-t border-border/60 p-3"><button type=button data-slot=button data-variant=ghost data-size=default data-wn=all class="'+ALL+'">See all updates'+OUT+'</button></footer>';}
var st=d.createElement('style');st.textContent=
  '.tt-wn{opacity:0;scale:.95;transition:opacity .15s ease,scale .15s ease}.tt-wn[data-open]{opacity:1;scale:1}'+
  '.tt-wn-bd{opacity:0;transition:opacity .15s ease}.tt-wn-bd[data-open]{opacity:1}'+
  '.tt-wn header,.tt-wn [data-wn=x]{position:relative;z-index:1}.tt-wn-entry{text-decoration:none;border-radius:var(--radius-card,14px)}.tt-wn-entry:hover,.tt-wn-entry:hover article{box-shadow:none}.tt-wn-entry:hover h3{text-decoration:underline;text-underline-offset:3px}'+
  '@media (prefers-reduced-motion:reduce){.tt-wn{scale:1}.tt-wn,.tt-wn-bd{transition-duration:.01s}}';
d.head.appendChild(st);
var dl=null,bd=null,back=null;
function close(then){if(!dl)return;var a=dl,b=bd;dl=bd=null;a.removeAttribute('data-open');b.removeAttribute('data-open');de.removeAttribute('data-modal-open');
  removeEventListener('keydown',key,true);removeEventListener('click',click,true);a.style.pointerEvents='none';b.style.pointerEvents='none';setTimeout(function(){a.remove();b.remove();},160);
  if(then)then();else if(back&&back.focus&&d.contains(back))back.focus({preventScroll:true});}
function click(e){if(!dl)return;var t=e.target,b=t.closest&&t.closest('[data-wn]'),inside=dl.contains(t);if(inside&&!b)return;
  e.preventDefault();e.stopPropagation();if(!inside){close();return;}var key=b.dataset.wn;if(key==='x'){close();return;}
  close(function(){if(window.ttChangelog)ttChangelog.open(key==='entry'?b.dataset.newsId:null);});}
function key(e){if(!dl)return;if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close();return;}
  if(e.key==='Tab'){var f=[].slice.call(dl.querySelectorAll('button,[href],[tabindex]:not([tabindex="-1"])'));if(!f.length)return;
    var i=f.indexOf(d.activeElement);if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}}
function open(){if(dl)return;back=d.activeElement;
  bd=d.createElement('div');bd.setAttribute('role','presentation');bd.setAttribute('data-slot','dialog-backdrop');bd.className='scrim-glass fixed inset-0 z-overlay tt-wn-bd';bd.setAttribute('aria-hidden','true');
  dl=d.createElement('div');dl.setAttribute('role','dialog');dl.tabIndex=-1;dl.setAttribute('data-slot','dialog-content');dl.setAttribute('aria-modal','true');dl.setAttribute('data-testid','whats new dialog');
  dl.setAttribute('aria-labelledby','tt-wn-t');dl.setAttribute('aria-describedby','tt-wn-d');dl.className=DLG;dl.innerHTML=html();
  d.body.appendChild(bd);d.body.appendChild(dl);de.setAttribute('data-modal-open','');
  addEventListener('click',click,true);
  addEventListener('keydown',key,true);
  requestAnimationFrame(function(){if(!dl)return;bd.setAttribute('data-open','');dl.setAttribute('data-open','');    dl.focus({preventScroll:true});});}
window.ttNews={open:open,close:close};
})();
