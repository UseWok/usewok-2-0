(function(){
// What's new: every update set in the admin (Help menu > What's new). The list and the update page use the
// workspace's own markup and classes, as in the original design; tt-changelog.css adds the few utilities missing.
var d=document,ex=d.getElementById('tt-view-explorer');if(!ex||!window.ttState)return;
var NEWS=[],CUR='tt-news-cur',PAGES={home:'home',explorer:'explorer',strategist:'strategist',defense:'defense',folders:'boards',changelog:'changelog'};
var V=ex.cloneNode(false),mc=ex.querySelector('.app-main-content').cloneNode(false),root=d.createElement('div');
V.id='tt-view-changelog';V.style.display=ttState.view==='changelog'?'':'none';mc.removeAttribute('data-scroll-restoration-id');
root.className='page-transition-frame';mc.appendChild(root);V.appendChild(mc);ex.parentNode.insertBefore(V,ex.nextSibling);
if(window.ttI18n)ttI18n({
  fr:{"What's new at UseWok":'Les nouveautés de UseWok','Every update, shipped every week. Follow how UseWok evolves.':'Toutes les mises à jour, livrées chaque semaine. Suivez l’évolution de UseWok.','All updates':'Toutes les nouveautés',New:'Nouveau',Improved:'Amélioré','Play the video':'Lire la vidéo','Update history':'Historique des nouveautés','Nothing new for now':'Rien de nouveau pour l’instant','New features will show up here.':'Les nouvelles fonctionnalités apparaîtront ici.'},
  es:{"What's new at UseWok":'Novedades de UseWok','Every update, shipped every week. Follow how UseWok evolves.':'Todas las actualizaciones, cada semana. Sigue la evolución de UseWok.','All updates':'Todas las novedades',New:'Nuevo',Improved:'Mejorado','Play the video':'Reproducir el vídeo','Update history':'Historial de novedades','Nothing new for now':'Nada nuevo por ahora','New features will show up here.':'Las nuevas funciones aparecerán aquí.'},
  de:{"What's new at UseWok":'Neues bei UseWok','Every update, shipped every week. Follow how UseWok evolves.':'Alle Updates, jede Woche. Verfolge, wie sich UseWok entwickelt.','All updates':'Alle Neuigkeiten',New:'Neu',Improved:'Verbessert','Play the video':'Video abspielen','Update history':'Verlauf der Neuigkeiten','Nothing new for now':'Derzeit nichts Neues','New features will show up here.':'Neue Funktionen erscheinen hier.'},
  it:{"What's new at UseWok":'Le novità di UseWok','Every update, shipped every week. Follow how UseWok evolves.':'Tutti gli aggiornamenti, ogni settimana. Segui l’evoluzione di UseWok.','All updates':'Tutte le novità',New:'Nuovo',Improved:'Migliorato','Play the video':'Riproduci il video','Update history':'Cronologia delle novità','Nothing new for now':'Nessuna novità per ora','New features will show up here.':'Le nuove funzionalità appariranno qui.'},
  pt:{"What's new at UseWok":'Novidades da UseWok','Every update, shipped every week. Follow how UseWok evolves.':'Todas as atualizações, todas as semanas. Acompanhe a evolução da UseWok.','All updates':'Todas as novidades',New:'Novo',Improved:'Melhorado','Play the video':'Reproduzir o vídeo','Update history':'Histórico de novidades','Nothing new for now':'Nada de novo por agora','New features will show up here.':'As novas funcionalidades aparecerão aqui.'},
  nl:{"What's new at UseWok":'Nieuw bij UseWok','Every update, shipped every week. Follow how UseWok evolves.':'Elke update, elke week. Volg hoe UseWok zich ontwikkelt.','All updates':'Alle updates',New:'Nieuw',Improved:'Verbeterd','Play the video':'Video afspelen','Update history':'Geschiedenis van updates','Nothing new for now':'Voorlopig niets nieuws','New features will show up here.':'Nieuwe functies verschijnen hier.'},
  zh:{"What's new at UseWok":'UseWok 新功能','Every update, shipped every week. Follow how UseWok evolves.':'每周发布的所有更新。关注 UseWok 的发展。','All updates':'全部更新',New:'新',Improved:'改进','Play the video':'播放视频','Update history':'更新历史','Nothing new for now':'暂无新内容','New features will show up here.':'新功能将显示在这里。'}});

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ok(u){return /^(https:\/\/|\/)/.test(u||'');}
var LOC={en:'en-US',fr:'fr-FR',es:'es-ES',de:'de-DE',it:'it-IT',pt:'pt-PT',nl:'nl-NL',zh:'zh-CN'};
function day(s){var l=(d.documentElement.lang||'en').slice(0,2),t=Date.parse(/Z|[+-]\d\d:?\d\d$/.test(s)?s:s+'Z');return isNaN(t)?'':new Date(t).toLocaleDateString(LOC[l]||'en-US',{day:'numeric',month:'short',year:'numeric'});}
function link(i){return (location.pathname.endsWith('/changelog')?location.pathname:'/workspace?view=changelog')+(i<0?'':'#'+encodeURIComponent(NEWS[i].id));}
// the workspace badge (New = brand-solid, Improved = eu)
var BADGE='group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-3xl border border-transparent font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-instant ease-smooth focus-visible:border-ring [&>svg]:pointer-events-none [&>svg]:size-3! px-1.5 text-micro ';
function badge(t){if(t==='none')return '';var imp=t==='improved';
  return '<span><span data-slot=badge data-variant='+(imp?'eu':'brand-solid')+' class="'+BADGE+(imp?'bg-eu/15 text-eu':'bg-brand-solid text-brand-solid-foreground')+'">'+(imp?'Improved':'New')+'</span></span>';}
function vsrc(a){return esc(a.media_url)+(ok(a.poster_url)?'':'#t=0.1');}
function poster(a){return ok(a.poster_url)?' poster="'+esc(a.poster_url)+'"':'';}
function time(a){return '<time class="text-caption tabular-nums text-muted-foreground" datetime="'+esc(a.date)+'" data-tt-notr>'+esc(day(a.date))+'</time>';}
// the full text: a blank line starts a paragraph, lines starting with "-" become a bullet list
function prose(t){return String(t||'').split(/\n\s*\n/).map(function(b){var L=b.split('\n').filter(function(x){return x.trim();});if(!L.length)return '';
  if(L.every(function(x){return /^\s*[-•]\s+/.test(x);}))return '<ul>'+L.map(function(x){return '<li>'+esc(x.replace(/^\s*[-•]\s+/,''))+'</li>';}).join('')+'</ul>';
  return '<p>'+L.map(esc).join('<br>')+'</p>';}).join('');}
var SPARK='<svg xmlns=http://www.w3.org/2000/svg width=28 height=28 viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';

// ---------- the list ----------
function thumb(a){if(a.media_type==='video'&&ok(a.media_url))return '<video preload=metadata playsinline muted tabindex=-1 aria-hidden=true class="aspect-video w-full bg-surface-dark object-cover" src="'+vsrc(a)+'"'+poster(a)+'></video>';
  if(a.media_type==='image'&&ok(a.media_url))return '<img alt="" loading=lazy class="aspect-video w-full bg-muted object-cover" src="'+esc(a.media_url)+'">';
  return '<div aria-hidden=true class="tt-cl-ph aspect-video w-full">'+SPARK+'</div>';}
function list(){
  return '<main class="min-h-full bg-canvas px-4 pt-12 pb-24 sm:px-6 lg:px-8" data-testid="workspace changelog"><div class="@container/changelog mx-auto w-full max-w-[80rem]">'+
    '<div data-slot=page-header class="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 mb-10"><div class=min-w-0><div class="flex items-center gap-2"><h1 data-slot=page-header-title class="text-display leading-9 font-semibold text-foreground">What\'s new at UseWok</h1></div>'+
    '<p data-slot=page-header-description class="mt-1.5 max-w-xl text-lead text-muted-foreground">Every update, shipped every week. Follow how UseWok evolves.</p></div></div>'+
    (NEWS.length?'<ul class="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-12 @min-[46rem]/changelog:grid-cols-2 @min-[70rem]/changelog:grid-cols-3">'+NEWS.map(function(a,i){
      return '<li><a class="group block focus-visible:outline-none" data-testid="changelog entry" data-cl-open='+i+' href="'+link(i)+'">'+
        '<div class="overflow-hidden rounded-card ring-1 ring-border ring-inset group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-inset">'+thumb(a)+'</div>'+
        '<h2 class="mt-4 text-title text-balance transition-colors group-hover:text-brand-ink" data-tt-notr>'+esc(a.title)+'</h2>'+
        (a.description?'<p class="mt-2 line-clamp-3 text-body text-muted-foreground" data-tt-notr>'+esc(a.description)+'</p>':'')+
        '<div class="mt-3 flex flex-wrap items-center gap-2.5">'+time(a)+badge(a.tag)+'</div></a></li>';}).join('')+'</ul>'
    :'<div class="flex flex-col items-center gap-1 rounded-card px-4 py-16 text-center ring-1 ring-border ring-inset"><span class="mb-2 text-muted-foreground">'+SPARK+'</span><p class="text-title">Nothing new for now</p><p class="text-body text-muted-foreground">New features will show up here.</p></div>')+
    '</div></main>';}

// ---------- one update ----------
var BTN='group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding whitespace-nowrap transition-[background-color,border-color,color,box-shadow,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] outline-none select-none focus-visible:!shadow-none motion-safe:active:scale-[var(--press-scale)] [&_svg]:pointer-events-none [&_svg]:shrink-0 ';
var BACK=BTN+"hover:bg-ghost-hover hover:text-foreground aria-expanded:bg-ghost-selected aria-expanded:text-foreground h-control-sm gap-1 rounded-md px-2.5 text-caption has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5 -ml-2";
var CTA=BTN+"[&_svg:not([class*='size-'])]:size-4 rounded-lg bg-brand-solid text-brand-solid-foreground hover:bg-brand-solid-hover shadow-affordance-brand hover:shadow-affordance-brand-hover active:shadow-affordance-brand-press h-control-lg gap-1.5 px-3 text-caption font-medium";
var ARROW='<svg xmlns=http://www.w3.org/2000/svg width=18px height=18px viewBox="0 0 18 18" aria-hidden=true data-icon=inline-start><line x1=2.75 y1=9 x2=15.25 y2=9 fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></line><polyline points="7 13.25 2.75 9 7 4.75" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></polyline></svg>';
var PLAY='<svg xmlns=http://www.w3.org/2000/svg width=18px height=18px viewBox="0 0 18 18" aria-hidden=true class="size-5 translate-x-px"><path d="M15.1,7.478L5.608,2.222c-.553-.306-1.206-.297-1.749,.023-.538,.317-.859,.877-.859,1.499V14.256c0,.622,.321,1.182,.859,1.499,.279,.164,.586,.247,.895,.247,.293,0,.586-.075,.854-.223l9.491-5.256c.556-.307,.901-.891,.901-1.522s-.345-1.215-.9-1.522Z" fill=currentColor></path></svg>';
function media(a){
  if(a.media_type==='video'&&ok(a.media_url))return '<div><div class="relative overflow-hidden rounded-card"><video playsinline preload=metadata class="block h-auto max-h-[30rem] w-full bg-surface-dark" src="'+vsrc(a)+'"'+poster(a)+'></video>'+
    '<button type=button data-ce=play class="t-press absolute inset-0 flex items-center justify-center bg-surface-dark/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" aria-label="Play the video"><span class="flex size-14 items-center justify-center rounded-full bg-surface-dark-foreground/90 text-surface-dark shadow-floating">'+PLAY+'</span></button></div></div>';
  if(a.media_type==='image'&&ok(a.media_url))return '<div><div class="relative overflow-hidden rounded-card"><img alt="" class="block h-auto max-h-[30rem] w-full bg-muted object-cover" src="'+esc(a.media_url)+'"></div></div>';return '';}
function entry(i){var a=NEWS[i],m=media(a);
  return '<main class=bg-canvas data-testid="changelog entry page"><header data-slot=page-bar class="sticky top-0 z-30 shrink-0 items-center gap-3 border-b border-border bg-surface-page flex h-[60px] px-6 max-md:px-3"><div class="flex min-w-0 flex-1 items-center gap-2">'+
    '<a data-slot=button data-variant=ghost data-size=sm class="'+BACK+'" data-cl-open=-1 href="'+link(-1)+'">'+ARROW+'<span>All updates</span></a></div></header>'+
    '<div data-slot=page-body class="w-full min-w-0 pb-24 pt-6 px-6 max-md:px-3"><div class="@container/entry mx-auto w-full max-w-[72rem]"><div class="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 @min-[60rem]/entry:grid-cols-[14rem_minmax(0,1fr)] @min-[60rem]/entry:gap-12">'+
    '<nav aria-label="Update history" class="@min-[60rem]/entry:sticky @min-[60rem]/entry:top-6 @min-[60rem]/entry:self-start" data-testid="changelog timeline"><ol class="flex gap-2 overflow-x-auto overflow-y-hidden @min-[60rem]/entry:flex-col @min-[60rem]/entry:gap-0 @min-[60rem]/entry:overflow-visible">'+
    NEWS.map(function(n,j){var on=j===i;return '<li class="shrink-0 @min-[60rem]/entry:shrink"><a'+(on?' aria-current=page':'')+' class="flex items-center gap-3 rounded-lg px-2.5 py-2 text-caption tabular-nums transition-colors '+(on?'bg-secondary text-foreground':'text-muted-foreground hover:bg-muted hover:text-foreground')+'" data-cl-open='+j+' href="'+link(j)+'">'+
      '<span aria-hidden=true class="size-1.5 shrink-0 rounded-full '+(on?'bg-status-dot':'bg-border')+'"></span><span data-tt-notr>'+esc(day(n.date))+'</span></a></li>';}).join('')+'</ol></nav>'+
    '<article class=min-w-0>'+m+'<h1 class="'+(m?'mt-6 ':'')+'text-display text-balance tracking-tight" data-tt-notr>'+esc(a.title)+'</h1><div class="mt-2 flex flex-wrap items-center gap-3">'+time(a)+badge(a.tag)+'</div>'+
    '<div class="announcement-prose mt-6 text-body" data-tt-notr>'+prose(a.body||a.description)+'</div>'+
    (a.cta_label&&(PAGES[a.cta_target]||/^https:\/\//.test(a.cta_target||''))?'<div class=mt-6><button type=button data-slot=button data-variant=primary class="'+CTA+'" data-ce=go data-tt-notr>'+esc(a.cta_label)+'</button></div>':'')+
    '</article></div></div></div></main>';}

var cur=-1;
function show(i,scroll){if(!NEWS[i])i=-1;cur=i;try{if(i<0)sessionStorage.removeItem(CUR);else sessionStorage.setItem(CUR,NEWS[i].id);}catch(e){}
  [].forEach.call(root.querySelectorAll('video'),function(v){v.pause();});
  root.innerHTML=i<0?list():entry(i);if(scroll!==false)mc.scrollTo({top:0});
  var t=root.querySelector('[data-testid="changelog timeline"] [aria-current]');if(t&&t.scrollIntoView&&innerWidth<960)t.scrollIntoView({block:'nearest',inline:'center'});}
function idx(id){for(var j=0;j<NEWS.length;j++)if(NEWS[j].id===id)return j;return -1;}
// the menu opens the list; an announcement can open its own update; a refresh reopens the one being read
window.ttChangelog={open:function(id){show(id?idx(id):-1);ttGo({view:'changelog',modal:null});}};
root.textContent='Loading updates…';
Promise.resolve(window.uwConfigReady).then(function(){NEWS=window.ttConfig?.news||[];var id;try{id=decodeURIComponent(location.hash.slice(1))||sessionStorage.getItem(CUR);}catch(e){}show(idx(id),false);});
window.addEventListener('popstate',function(){if(ttState.view==='changelog')show(NEWS.findIndex(function(a){return '#'+encodeURIComponent(a.id)===location.hash;}));});
window.addEventListener('click',function(e){if(!root.contains(e.target))return;var b=e.target.closest('[data-cl-open],[data-ce]');if(!b)return;
  e.stopImmediatePropagation();
  if(b.hasAttribute('data-cl-open')){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();var index=Number(b.dataset.clOpen);if(index!==cur)history.pushState(history.state,'',link(index));return show(index);}
  var k=b.getAttribute('data-ce');
  if(k==='play'){var v=b.parentNode.querySelector('video');b.remove();v.controls=true;v.play();return;}
  if(k==='go'){var t=NEWS[cur].cta_target;if(t==='changelog'){history.pushState(history.state,'',link(-1));show(-1);}else if(PAGES[t])ttGo({view:PAGES[t],modal:null});else window.open(t,'_blank','noopener');}},true);
// leaving the page stops any video playing
new MutationObserver(function(){if(V.style.display==='none')[].forEach.call(root.querySelectorAll('video'),function(v){v.pause();});}).observe(V,{attributes:true,attributeFilter:['style']});
})();
