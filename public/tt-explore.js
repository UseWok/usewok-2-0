(function(){
// Explorer: the original Explorer table, cell for cell, filled with what AI assistants say about the brand.
// Same chrome (tabs, search, Hidden), same table component (pinned entity column, chips, thumbnail strips, metrics with curves).
var d=document;
// Copilot's logo only exists as a vector file: any view still asking for the .png gets it at once
d.addEventListener('error',function(e){var im=e.target;if(im&&im.tagName==='IMG'&&/\/models\/copilot\.png$/.test(im.getAttribute('src')||''))im.src='/models/copilot.svg';},true);
var V=d.getElementById('tt-view-explorer');if(!V||!window.ttExData)return;
if(window.ttI18n)ttI18n({fr:{Sentiment:'Sentiments',Strengths:'Points forts',Weaknesses:'Points faibles'}});
var res=V.querySelector('[data-explorer-results]'),tabs=[].slice.call(V.querySelectorAll('[data-slot=entity-tabs] [role=tab]')),sb=V.querySelector('[data-slot=search-bar]');if(!res||tabs.length<6)return;
var hidBtn=V.querySelector('[data-testid="explorer hidden button"]');
var cr=d.createElement('style');cr.textContent='#tt-view-explorer [data-explorer-results]>:not(.tt-ex){display:none!important}'+
  '#tt-view-explorer [data-slot=search-bar-visual-search]{display:none!important}.tt-ex{padding:16px 0 56px}'+
  // the Strategist's white fade on the right edge, gone once the table is scrolled to its end
  '.tt-ex [data-slot=table-viewport]{position:relative}.tt-ex [data-slot=table-viewport]::after{content:"";position:absolute;top:1px;right:1px;bottom:1px;width:64px;z-index:30;pointer-events:none;border-top-right-radius:11px;border-bottom-right-radius:11px;background:linear-gradient(90deg,transparent,var(--table-surface,var(--background)) 88%);transition:opacity .2s ease}'+
  '.tt-ex [data-slot=table-viewport][data-end]::after{opacity:0}';
function edge(c){var v=c.closest('[data-slot=table-viewport]');if(v)v.toggleAttribute('data-end',c.scrollLeft>=c.scrollWidth-c.clientWidth-1);}
d.head.appendChild(cr);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var I={prompt:S('<path d="M21 12a8 8 0 0 1-11.6 7.2L4 20l.9-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>'),quote:S('<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>'),
  smile:S('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>'),scale:S('<path d="M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z"/>'),
  users:S('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14a6.5 6.5 0 0 1 3 6"/>'),globe:S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  bot:S('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>'),hash:S('<path d="M5 9h14M5 15h14M10 4l-2 16M16 4l-2 16"/>'),
  crown:S('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'),act:S('<path d="M3 12h4l3-8 4 16 3-8h4"/>'),clock:S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  bulb:S('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),bars:S('<path d="M5 20V10M12 20V4M19 20v-7"/>'),
  link:S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),tag:S('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>'),
  eyeOff:S('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  eye:S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),search:S('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')};
var TABS=[['prompts','Prompts',I.prompt,'Search prompts…','prompts'],['verbatim','Verbatim',I.quote,'Search what AI says about you…','quotes'],['sentiment','Sentiment',I.smile,'Search assistants or words…','assistants'],
  ['traits','Strengths',I.scale,'Search strengths and weaknesses…','traits'],['rivals','Competitors',I.users,'Search competitors…','competitors'],['markets','Markets',I.globe,'Search countries…','markets']];
// cards on phones, and on real tablets (touch screens); any desktop window wide enough keeps the table
var MQ=matchMedia('(max-width:767px),(pointer:coarse) and (max-width:1366px)');
var D=null,cur=(function(){try{return localStorage.getItem('tt-ex-tab')||'prompts';}catch(e){return 'prompts';}})(),query='',mf=null,fields={prompts:1,answers:1,sources:1},root,showHidden=false,HK='tt-ex-hidden',hidden={},gid=0;
try{hidden=JSON.parse(localStorage.getItem(HK)||'{}')||{};}catch(e){}
function saveHidden(){try{localStorage.setItem(HK,JSON.stringify(hidden));}catch(e){}}
function brand(){return window.ttBrand?ttBrand():'Antoine Valton';}
function logo(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (w&&w.logo)||'/logo.png';}
function mName(k){var m=D.models.filter(function(m){return m.k===k;})[0];return m?m.n:'';}
// "13 Oct · 15:25", in the visitor's own time zone
function fmtAt(iso){var t=new Date(iso);if(isNaN(t))return '';return t.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' · '+t.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function hl(t){return esc(t).split(esc(D.brand)).join('<mark>'+esc(D.brand)+'</mark>');}
function k1(v){if(v==null)return '—';return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function seed(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}

// ---------- the original table's building blocks ----------
var K={td:'whitespace-nowrap text-caption align-middle overflow-hidden px-3 py-2',tdB:'whitespace-nowrap text-caption align-bottom overflow-hidden px-3 py-2',
  pin:' sticky z-10 bg-inherit border-r border-r-border',
  media:'group/media relative flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted rounded-md ',
  chip:'inline-flex items-center gap-1.5 whitespace-nowrap outline-none transition-colors [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:text-muted-foreground rounded-full border border-input bg-background font-medium text-foreground h-6 min-w-0 max-w-full px-2.5 text-caption [&>span]:min-w-0 [&>span]:truncate [&>svg]:size-3',
  flag:'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full leading-none outline-1 -outline-offset-1 outline-foreground/12 outline-solid'};
function mimg(k){return k==='copilot'?'/models/copilot.svg':k==='google'?'/models/google-ai.svg':'/models/'+k+'.png';}
// a tiny answer card: the assistant's logo and its answer lines, your mention in violet
// the assistant's own logo on a white tile, greyed when it does not cite you
function ap(m,v){return '<span class=tt-ex-lt data-v="'+(v||'c')+'"><img src="'+mimg(m)+'" alt=""></span>';}
function lt(src){return '<span class=tt-ex-lt><img src="'+src+'" alt=""></span>';}
function media(inner,shape,size,flag){var m='<span data-slot=cell-media data-shape='+shape+' data-size=sm class="'+K.media+size+'">'+inner+'</span>';
  return '<span class="flex shrink-0"><span class="relative inline-flex self-start">'+m+(flag?'<img class=tt-ex-nf src="/flags/'+flag+'.png" alt="">':'')+'</span></span>';}
function entity(med,name,sub,micro,key){
  return '<div data-slot=cell-entity class="flex min-w-0 items-center gap-3">'+med+'<div class="flex min-w-0 flex-col"><span class="flex min-w-0 items-center gap-1.5"><span data-slot=cell-entity-name class="text-body font-medium text-foreground truncate"><span class="flex min-w-0 items-center gap-1.5"><span class="min-w-0 truncate"><span class=font-semibold title="'+esc(name)+'">'+esc(name)+'</span></span>'+
    '</span></span></span>'+
    '<span class="truncate text-caption text-muted-foreground"><span class="flex min-w-0 flex-col"><span class="flex min-w-0 items-center gap-1"><span class=truncate>'+sub+'</span></span><span class="truncate text-micro font-semibold tabular-nums">'+micro+'</span></span></span></div></div>';}
function chip(label,ic,img){return '<span class="'+K.chip+'">'+(img?'<img class=tt-ex-ci src="'+img+'" alt="">':ic||'')+'<span>'+esc(label)+'</span></span>';}
function chips(a,b,more,moreLab){return '<span class="flex min-w-0 flex-col gap-1 overflow-hidden" style=max-height:94px><span class="flex min-w-0 items-center gap-1.5">'+a+'</span>'+(b?'<span class="flex min-w-0 items-center gap-1.5">'+b+
  (more?'<span class="tt-ex-more bg-muted text-muted-foreground" title="'+esc(moreLab||'')+'">+'+more+'</span>':'')+'</span>':'')+'</span>';}
function strip(tiles,n,lab,feed){return '<div data-slot=cell-thumb-strip data-size=md class="[contain:inline-size] flex min-w-0 flex-col gap-1.5'+(tiles.src?' tt-ex-src':'')+'"><span class="flex min-w-0 items-center gap-1.5">'+
  tiles.map(function(t){return '<span class="group/tile relative flex shrink-0" title="'+esc(t[1]||'')+'"><span data-slot=cell-media data-shape='+(feed?'feed':'square')+' data-size=md class="'+K.media+(feed?'h-18 w-14':'size-18')+'">'+t[0]+'</span></span>';}).join('')+
  (tiles.more?'<span class="tt-ex-more bg-muted text-muted-foreground" title="'+esc(tiles.moreLab||'')+'">+'+tiles.more+'</span>':'')+
  '</span><span data-slot=cell-thumb-strip-caption class="truncate text-micro text-muted-foreground"><span class="flex min-w-0 items-baseline gap-1"><span class="text-caption font-semibold tabular-nums text-foreground">'+n+'</span> <span class="truncate text-micro font-semibold leading-4 text-muted-foreground">'+lab+'</span></span></span></div>';}
function pile(a){return '<span data-slot=cell-flags class=tt-ex-pile>'+a.map(function(s){return '<img src="'+s+'" alt="">';}).join('')+'</span>';}
function num(v){return String(v).replace(/[\d.]+/g,function(x){return x.split('').map(function(c){return '<span class=font-semibold>'+c+'</span>';}).join('');});}
function spark(vals,up){if(D&&D.real)return '';var mn=Math.min.apply(0,vals),mx=Math.max.apply(0,vals),n=vals.length,p=vals.map(function(v,i){return [i/(n-1)*64,1.5+(1-(v-mn)/(mx-mn||1))*30];}),id='ttExG'+(gid++);
  var dd='M '+p[0][0].toFixed(2)+' '+p[0][1].toFixed(2);for(var i=1;i<n;i++)dd+=' L '+p[i][0].toFixed(2)+' '+p[i][1].toFixed(2);
  var c=up?'text-success':'text-destructive';
  return '<span data-metric-curve=true class="flex justify-end min-w-0 flex-1" style=min-width:64px><span class="relative block rounded-sm" style=width:100%;max-width:160px;height:56px><svg class="shrink-0 overflow-visible '+c+'" width=100% height=56 fill=none aria-hidden=true>'+
    '<svg width=100% height=56 viewBox="0 0 64 56" preserveAspectRatio=none overflow=visible><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0% stop-color=currentColor stop-opacity=0.12></stop><stop offset=100% stop-color=currentColor stop-opacity=0></stop></linearGradient></defs>'+
    '<g><path d="'+dd+' L 64 56 L 0 56 Z" fill="url(#'+id+')"></path><path d="'+dd+'" class=stroke-current stroke-width=1.5 stroke-linecap=round stroke-linejoin=round vector-effect=non-scaling-stroke fill=none></path></g></svg></svg></span></span>';}
// tone chart of the Sentiment tab: the share of answers with that tone per scan day, the value of each day on hover
var TCOL={pos:'#16a34a',neu:'var(--muted-foreground)',res:'#d97706'};
function toneChart(vals,dates,tone){vals=(vals||[]).filter(function(v){return typeof v==='number';});if(!vals.length)return '';if(vals.length===1){vals=[vals[0],vals[0]];dates=[dates[0],dates[0]];}
  var n=vals.length,mx=Math.max.apply(0,vals.concat([1])),p=vals.map(function(v,i){return [i/(n-1)*100,3+(1-v/mx)*34];}),id='ttExT'+(gid++);
  var dd='M '+p[0][0].toFixed(2)+' '+p[0][1].toFixed(2);for(var i=1;i<n;i++)dd+=' L '+p[i][0].toFixed(2)+' '+p[i][1].toFixed(2);
  return '<span class="tt-ex-tc" data-l="'+TONE[tone]+'" data-v="'+vals.join(',')+'" data-d="'+esc(dates.join(','))+'" style="color:'+TCOL[tone]+'">'+
    '<svg width=100% height=40 viewBox="0 0 100 40" preserveAspectRatio=none overflow=visible aria-hidden=true><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0% stop-color=currentColor stop-opacity=0.16></stop><stop offset=100% stop-color=currentColor stop-opacity=0></stop></linearGradient></defs>'+
    '<path d="'+dd+' L 100 40 L 0 40 Z" fill="url(#'+id+')"></path><path d="'+dd+'" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round vector-effect=non-scaling-stroke fill=none></path></svg><i class="tt-ex-tc__dot"></i></span>';}
// Avg. rank of a prompt: its rank on each run as a line (#1 at the top), the rank of each run on hover
function rankSeries(p){var hs=(p.history||[]).filter(function(x){return typeof x.pos==='number'&&x.pos>0;});
  if(hs.length)return [hs.map(function(x){return x.pos;}),hs.map(function(x){return String(x.at||'').slice(0,10);})];
  if(!p.rank)return [[],[]];if(D&&D.real)return [[p.rank],[String((p.history&&p.history.length&&p.history[p.history.length-1].at)||'').slice(0,10)]];
  var v=series(p.id+'rk',true,8),mn=Math.min.apply(0,v),mx=Math.max.apply(0,v),hi=Math.max(p.rank+1.6,3),now=Date.now();
  v=v.map(function(x,i){return i===v.length-1?p.rank:Math.round((hi-(x-mn)/((mx-mn)||1)*(hi-1))*10)/10;});
  return [v,v.map(function(_,i){return new Date(now-(v.length-1-i)*7*864e5).toISOString().slice(0,10);})];}
function rankChart(vals,dates){if(!vals.length)return '';if(vals.length===1){vals=[vals[0],vals[0]];dates=[dates[0],dates[0]];}
  var n=vals.length,mx=Math.max.apply(0,vals.concat([2])),p=vals.map(function(v,i){return [i/(n-1)*100,3+((v-1)/(mx-1))*34];}),id='ttExR'+(gid++);
  var dd='M '+p[0][0].toFixed(2)+' '+p[0][1].toFixed(2);for(var i=1;i<n;i++)dd+=' L '+p[i][0].toFixed(2)+' '+p[i][1].toFixed(2);
  var up=vals[n-1]<=vals[0],col=up?'#16a34a':'#d97706';
  return '<span class="tt-ex-tc" data-rank data-l="Rank" data-v="'+vals.join(',')+'" data-d="'+esc(dates.join(','))+'" style="color:'+col+'">'+
    '<svg width=100% height=40 viewBox="0 0 100 40" preserveAspectRatio=none overflow=visible aria-hidden=true><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0% stop-color=currentColor stop-opacity=0.16></stop><stop offset=100% stop-color=currentColor stop-opacity=0></stop></linearGradient></defs>'+
    '<path d="'+dd+' L 100 40 L 0 40 Z" fill="url(#'+id+')"></path><path d="'+dd+'" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round vector-effect=non-scaling-stroke fill=none></path></svg><i class="tt-ex-tc__dot"></i></span>';}
function rankCell(p){var s=rankSeries(p),ch=rankChart(s[0],s[1]);
  if(!ch)return '<div class=tt-ex-rk><span class="text-body text-muted-foreground">—</span><span class="truncate text-micro text-muted-foreground">Not in answers</span></div>';
  return '<div class=tt-ex-rk>'+ch+'<span class="truncate text-micro text-muted-foreground">Avg <b class="font-semibold text-foreground tabular-nums">#'+(Math.round(p.rank*10)/10)+'</b>'+(p.best?' · best on '+esc(p.best.n):'')+'</span></div>';}
function toneSeries(s,k){if(s.trend&&s.trend.dates&&s.trend.dates.length)return [s.trend[k],s.trend.dates];
  if(D&&D.real)return [[s[k]],['']];var v=series('s'+k+s.m,k==='pos',8),now=Date.now(),mx=Math.max.apply(0,v)||1;
  return [v.map(function(x){return Math.round(Math.max(0,x)/mx*s[k]*10)/10;}),v.map(function(_,i){return new Date(now-(7-i)*864e5).toISOString().slice(0,10);})];}
(function(){if(window.ttExTone)return;window.ttExTone=1;var tip=null;
  function hide(){if(tip)tip.style.opacity='0';var on=document.querySelector('.tt-ex-tc[data-on]');if(on)on.removeAttribute('data-on');}
  function show(e){var c=e.target.closest&&e.target.closest('.tt-ex-tc');if(!c){hide();return;}
    var v=c.getAttribute('data-v').split(',').map(Number),dt=c.getAttribute('data-d').split(','),r=c.getBoundingClientRect(),i=Math.round(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*(v.length-1));
    var rk=c.hasAttribute('data-rank'),mx=Math.max.apply(0,v.concat([rk?2:1])),x=v.length>1?i/(v.length-1):0,y=(rk?3+((v[i]-1)/(mx-1))*34:3+(1-v[i]/mx)*34)/40,dot=c.querySelector('.tt-ex-tc__dot');
    c.setAttribute('data-on','');dot.style.left=(x*100)+'%';dot.style.top=(y*100)+'%';
    if(!tip){tip=document.createElement('div');tip.className='tt-ex-tct';tip.setAttribute('role','tooltip');document.body.appendChild(tip);}
    var day=dt[i]?new Date(dt[i]+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}):'';
    tip.innerHTML='<span>'+esc(c.getAttribute('data-l'))+(day?' · '+esc(day):'')+'</span><b>'+(rk?'#'+v[i]:v[i]+'%')+'</b>';tip.style.opacity='1';
    var tw=tip.offsetWidth,px=r.left+x*r.width,left=Math.max(8,Math.min(innerWidth-tw-8,px-tw/2));tip.style.left=left+'px';tip.style.top=Math.max(8,r.top+y*r.height-tip.offsetHeight-10)+'px';}
  document.addEventListener('pointermove',show,{passive:true});document.addEventListener('pointerdown',show,{passive:true});document.addEventListener('scroll',hide,true);
  var st=document.createElement('style');st.textContent='.tt-ex-tc{position:relative;display:block;flex:1;min-width:72px;max-width:160px;height:40px;cursor:crosshair;touch-action:pan-y}.tt-ex-tc svg{display:block}'+
    '.tt-ex-tc__dot{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:999px;background:currentColor;box-shadow:0 0 0 2px var(--card,#fff);opacity:0;pointer-events:none;transition:opacity .12s}.tt-ex-tc[data-on] .tt-ex-tc__dot{opacity:1}'+
    // the same flat dark card as the Strategist charts (tt-chart.js)
    '.tt-ex-tct{position:fixed;z-index:2147483200;display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:6px;background:#1f1f22;color:#fafafa;border:1px solid #ffffff1f;box-shadow:none;font:500 12px/1.3 var(--default-font-family,Inter,system-ui,sans-serif);white-space:nowrap;pointer-events:none;opacity:0;transition:none}'+
    '.tt-ex-tct span{color:#a1a1aa}.tt-ex-tct b{font-weight:500;color:#fafafa;font-variant-numeric:tabular-nums}';document.head.appendChild(st);})();
function series(s,up,n){if(D&&D.real)return [];var r=seed(s),a=[],v=50;for(var i=0;i<(n||6);i++){r=(r*1103515245+12345)>>>0;v+=(up?4:-4)+((r%1000)/1000-.5)*14;a.push(v);}return a;}
function metric(val,sub,curve,live){return '<div data-slot=cell-metric data-curve='+(curve?'beside':'none')+' class="'+(curve?'@container flex w-full min-w-0 items-center gap-2 [&>div:first-child]:min-w-14':'[contain:inline-size] flex w-full min-w-0 items-center gap-3')+'">'+
  '<div class="flex flex-col gap-1.5 min-w-(--cell-value-floor) flex-none" style=--cell-value-floor:'+(curve?'84px':'84px')+'><span class="flex w-full min-w-0 items-center gap-1.5">'+
  (live!=null?'<span class="flex shrink-0 items-center text-muted-foreground"><span data-slot=status-dot data-status='+(live?'live':'idle')+' class="size-1.5 shrink-0 rounded-full '+(live?'live-dot bg-status-dot':'tt-ex-idle')+'"></span></span>':'')+
  '<span class="flex shrink-0 items-baseline gap-1.5"><span data-metric-value=true class="text-body whitespace-nowrap text-foreground tabular-nums">'+val+'</span></span></span>'+
  '<span class="flex min-w-0 items-center gap-1.5 truncate text-micro text-muted-foreground">'+sub+'</span></div>'+(curve||'')+'</div>';}
function quoteCell(t,ms){var shown=ms.slice(0,5);
  return '<div class="tt-ex-vq"><p class="tt-ex-vq__t" data-card-name="'+esc(t)+'">“'+esc(t).split(esc(D.brand)).join('<b>'+esc(D.brand)+'</b>')+'”</p>'+
    '<div class="tt-ex-vq__by" role="list" aria-label="Said by '+esc(ms.map(mName).join(', '))+'">'+shown.map(function(k){return '<span role="listitem" class="tt-ex-vq__m" title="'+esc(mName(k))+'"><img src="'+mimg(k)+'" alt="'+esc(mName(k))+'"></span>';}).join('')+
    (ms.length>5?'<span class="tt-ex-vq__m tt-ex-vq__more">+'+(ms.length-5)+'</span>':'')+'</div></div>';}
function txt(t,mu){return '<div class="tt-ex-tx'+(mu?' mu':'')+'">'+t+'</div>';}
function ago(s){return '<span class=leading-3>'+s+'</span>';}
function srcLogo(k){return k.indexOf('.')>=0?'/api/logo?domain='+encodeURIComponent(k):k==='medium'?'/models/medium.png':'/brands/'+k+'.png';}
// three logos, then "+N" for the others, like the Intent column
function srcTiles(list){var t=list.slice(0,3).map(function(s){return [lt(srcLogo(s[0])),s[1]];});t.src=1;t.more=Math.max(0,list.length-3);t.moreLab=list.slice(3).map(function(s){return s[1];}).join(', ');return t;}
function srcsFor(ps){var seen={},out=[];ps.forEach(function(p){p.srcs.forEach(function(s){if(!seen[s[0]]){seen[s[0]]=1;out.push(s);}});});return out;}
function trend(v){if(v==null)return '—';return (v>=0?'+':'−')+Math.abs(v);}
var TONE={pos:'Positive',neu:'Neutral',res:'Reserved'},VERD={c:'Cited',r:'Cited with caveat',m:'Uncited mention',n:'Not mentioned',f:'Failed',u:'No data yet'},TV={pos:'c',neu:'c',res:'r'};

// ---------- one table per tab: [label, icon, width] columns, then rows ----------
var TAB_DEFS={
  prompts:function(){if(window.ttExPrompts)return ttExPrompts.def(D);return {cols:[['Prompt',I.prompt,320],['Intent',I.tag,156],['Sources cited',I.link,256],['Avg. rank',I.hash,184],['Asks/mo',I.bars,140],['Assistants',I.bot,136],['Recent runs',I.act,196]],
    rows:D.prompts.slice().sort(function(a,b){return b.vol-a.vol;}).map(function(p){
      var m=mf||(p.best?p.best.k:D.models[0].k),vd=mf?p.res[mf].v:p.verdict,src=D.real?'—':0;if(!D.real)D.models.forEach(function(x){src+=p.res[x.k].src;});
      var on=D.models.filter(function(x){return (p.res[x.k].v==='c'||p.res[x.k].v==='r');}),acc=0;
      return {id:p.id,m:m,p:p,key:p.id,text:p.t+' '+D.intent[p.intent]+' '+p.lead.n,cells:[
        entity(media(ap(m,vd),'landscape','h-11 w-20',p.mk[0]),p.t,D.intent[p.intent]+' prompt · '+(mf?mName(mf)+': ':'')+VERD[vd],p.vol==null?plural(p.sampled||0,'answer')+' checked':'~'+k1(p.vol)+' asks / mo',p.id),
        chips(chip(D.intent[p.intent],I.tag),p.rivals.length?chip(p.lead.n,null,p.lead.logo||'/brands/'+p.lead.k+'.png'):'—',p.rivals.length-1,p.rivals.slice(1).map(function(c){return c.n;}).join(', ')),
        strip(srcTiles(p.srcs),src,'Sources read'),
        rankCell(p),
        metric(num(k1(p.vol)),pile(p.mk.map(function(f){return '/flags/'+f+'.png';})),spark(series(p.id,p.verdict!=='n'),p.verdict!=='n'),null),
        metric(num(p.cited)+'<span class=text-muted-foreground>/'+(D.real?p.sampled:D.models.length)+'</span>',on.length?pile(on.slice(0,3).map(function(x){return mimg(x.k);})):ago('No assistant'),spark(p.hist.map(function(h){acc+=h==='c'?1:h==='r'?.6:0;return acc;}),runs>=7),p.cited>0),
        runs(p.hist,p.history)]};})};},
  // the quote first and large, with the logos of every assistant that said it right beside it
  verbatim:function(){return {cols:[['What AI says about you',I.quote,520],['Tone',I.smile,148],['Prompt',I.prompt,280],['Said by',I.bot,148],['Last seen',I.bars,148]],
    rows:D.quotes.slice().sort(function(a,b){return (b.n||1)-(a.n||1)||String(b.at).localeCompare(String(a.at));}).map(function(q,i){var ms=q.ms||[q.m],n=q.n||1;return {id:q.p.id,m:q.m,ms:ms,key:'q'+i,text:q.t+' '+ms.map(mName).join(' ')+' '+q.p.t,cells:[
      quoteCell(q.t,ms),
      '<span class="tt-ex-vt" data-t="'+q.tone+'">'+TONE[q.tone]+'</span>',
      txt(esc(q.p.t),1),
      '<div class="tt-ex-vs"><b>'+plural(ms.length,'assistant')+'</b><span>'+esc(ms.map(mName).slice(0,2).join(', '))+'</span></div>',
      '<div class="tt-ex-vs"><b>'+esc(fmtAt(q.at).split(' · ')[0])+'</b><span>'+esc(fmtAt(q.at).split(' · ')[1]||'')+'</span></div>']};})};},
  sentiment:function(){return {cols:[['Assistant',I.bot,248],['Words it uses about you',I.quote,256],['Positive',I.smile,208],['Neutral',I.bars,208],['Reserved',I.bars,208],['Its main reservation',I.bulb,412]],
    rows:D.sentiment.map(function(s){return {key:'s'+s.m,m:s.m,ms:[s.m],text:mName(s.m)+' '+s.words.join(' ')+' '+s.warn,cells:[
      entity(media(ap(s.m,'c'),'square','size-11'),mName(s.m),D.real?'Every scan':'Last 30 days',D.real?plural(s.count||0,'answer')+' measured':trend(s.chg)+' pts positive','s'+s.m),
      s.words.length?chips(chip(s.words[0],I.tag),chip(s.words[1],I.tag),Math.max(0,s.words.length-2),s.words.slice(2).join(', ')):'—',
      metric(num(s.pos)+'%',ago(s.chg==null?'Positive':trend(s.chg)+' pts'),toneChart.apply(0,toneSeries(s,'pos').concat(['pos']))),
      metric(num(s.neu)+'%',ago('Neutral'),toneChart.apply(0,toneSeries(s,'neu').concat(['neu']))),
      metric(num(s.res)+'%',ago('Reserved'),toneChart.apply(0,toneSeries(s,'res').concat(['res']))),txt(esc(s.warn),1)]};})};},
  traits:function(){return {cols:[['How AI sees you',I.scale,248],['Agreed by',I.bot,256],['Share of answers',I.bars,152],['How they put it',I.quote,336],['What to do next',I.bulb,300]],
    rows:D.traits.map(function(t,i){var s=t.k==='s';return {key:'t'+i,ms:t.ms,text:t.t+' '+t.q+' '+t.fix,cells:[
      entity(media(ap(t.ms[0],s?'c':'r'),'square','size-11'),t.t,s?'Strength':'Weakness',t.ms.length+' assistants agree','t'+i),
      strip(t.ms.slice(0,3).map(function(k){return [lt(mimg(k)),mName(k)];}),t.ms.length,'Assistants'),
      metric(num(t.f)+'%',ago('of answers'),spark(series('t'+i,s),s)),txt('“'+hl(t.q)+'”'),txt(esc(t.fix),1)]};})};},
  rivals:function(){var n=D.prompts.length,mr=D.sum.rank;if(D.real)return realRivals(n);return {cols:[['Competitor',I.users,248],['Strongest on',I.bot,156],['Sources behind them',I.link,256],['Avg. rank',I.hash,112],['Beats you on',I.crown,152],['Gap, 30 days',I.act,152],['What AI repeats',I.quote,216]],
    rows:D.rivals.map(function(r){var ps=D.prompts.filter(function(p){return p.rivals.some(function(c){return c.k===r.c.k;});}),ss=srcsFor(ps.length?ps:D.prompts.slice(0,2));
      return {id:ps[0]&&ps[0].id,key:'c'+r.c.k,text:r.c.n+' '+r.c.r,cells:[
      entity(media(lt(r.c.logo||'/brands/'+r.c.k+'.png'),'square','size-11 tt-ex-wl'),r.c.n,r.c.k,(D.real?'Observed on ':'Named first on ')+ps.length+' prompts','c'+r.c.k),
      chips(chip(mName(r.top),null,mimg(r.top)),r.rank==null?'—':chip(r.rank<mr?'Ranks above you':'Ranks below you',I.hash)),
      strip(srcTiles(ss),ss.length,'Sources'),
      metric(r.rank==null?'—':'#'+num(r.rank),ago(mr==null?'No ranked data':'You #'+mr)),
      metric(num(r.wins),ago('of '+n+' prompts'),spark(series('w'+r.c.k,r.wins>n/2),r.wins<=n/2)),
      metric(r.gap==null?'—':num(trend(r.gap))+' pts',ago(r.gap==null?'No earlier data':r.gap>0?'Ahead of you':'Behind you'),spark(series('g'+r.c.k,r.gap>0),r.gap<=0)),
      txt('“'+esc(r.c.r)+'”',1)]};})};},
  markets:function(){return {cols:[['Market',I.globe,248],['Leader there',I.crown,156],['Sources there',I.link,256],['Rank',I.hash,112],['Mentioned in',I.bars,152],['Top assistant',I.bot,152],['Recent runs',I.act,216]],
    rows:D.markets.map(function(m){var ps=D.prompts.filter(function(p){return p.mk.indexOf(m.f)>=0;}),ss=srcsFor(ps),tm=ps.slice(0,3);
      return {id:ps[0]&&ps[0].id,key:'m'+m.f,text:m.n+' '+m.l,cells:[
      entity(media('<span class=tt-ex-flg><img src="/flags/'+m.f+'.png" alt=""></span>','landscape','h-11 w-20'),m.n,m.l,ps.length+' prompts tracked','m'+m.f),
      chips(m.lead?chip(m.lead.n,null,'/brands/'+m.lead.k+'.png'):chip('You',null,logo())),
      strip(srcTiles(ss),ss.length,'Sources'),
      metric('#'+num(m.rank),ago('when cited')),
      metric(num(m.rate)+'%',ago(trend(m.chg)+' pts'),spark(series('m'+m.f,m.chg>=0),m.chg>=0)),
      metric(num(m.topShare)+'%',pile([mimg(m.top)])+ago(mName(m.top)),null,true),
      runs(mix(ps))]};})};}};
// Competitors from stored answers: every figure carries its context ("40 of 108 answers · 37%"), most named first
function realRivals(n){return {cols:[['Competitor',I.users,248],['Strongest on',I.bot,176],['Sources behind them',I.link,256],['Share of answers',I.bars,152],['Beats you on',I.crown,152],['Named without you',I.act,168],['Where they show up',I.quote,232]],
  rows:D.rivals.map(function(r){var ps=D.prompts.filter(function(p){return p.rivals.some(function(c){return c.k===r.c.k;});}),ss=r.srcs&&r.srcs.length?r.srcs:srcsFor(ps);
    return {id:ps[0]&&ps[0].id,key:'c'+r.c.k,text:r.c.n+' '+r.c.k,cells:[
    entity(media(lt(r.c.logo||'/brands/'+r.c.k+'.png'),'square','size-11 tt-ex-wl'),r.c.n,r.c.k,'Named in '+(r.seen||0)+' of '+(r.of||0)+' answers','c'+r.c.k),
    r.top?chips(chip(mName(r.top),null,mimg(r.top)),chip(plural(r.topN||0,'answer'),I.hash)):txt('Not named by any assistant yet',1),
    ss.length?strip(srcTiles(ss),ss.length,'Sources'):txt('No other source cited next to them',1),
    metric(num(r.share||0)+'%',ago((r.seen||0)+' of '+(r.of||0))),
    metric(num(r.wins)+'<span class=text-muted-foreground>/'+n+'</span>',ago('prompts')),
    metric(num(r.alone||0),ago(r.seen?Math.round((r.alone||0)/r.seen*100)+'% of their mentions':'answers')),
    txt('On '+plural(r.prompts||ps.length,'prompt')+' of '+n+(ps[0]?', e.g. “'+esc(ps[0].t)+'”':''),1)]};})};}
// the last 14 daily runs, one bar per day: cited, cited with a caveat, or left out
function mix(ps){var o=[];for(var i=0;i<14;i++){var c=0,r=0;ps.forEach(function(p){if(p.hist[i]==='c')c++;else if(p.hist[i]==='r')r++;});o.push(c>=ps.length/2?'c':c+r>=ps.length/2?'r':'n');}return o;}
function runs(h,history){if(D&&D.real){var total=h.filter(function(v){return ['c','r','m','n'].indexOf(v)>=0;}).length,cited=h.filter(function(v){return v==='c'||v==='r';}).length;return '<div class=tt-ex-runs><span class=tt-ex-rb>'+Array(14-h.length).fill('<i data-v=u title="No data yet"></i>').join('')+h.map(function(v,i){return '<i data-v="'+(v==='m'?'n':v)+'" title="'+esc((history&&history[i]?history[i].at+' · ':'')+VERD[v])+'"></i>';}).join('')+'</span><span class=tt-ex-rc><b>'+cited+'/'+total+'</b> runs cited</span></div>';}var n=h.filter(function(x){return x!=='n';}).length,t=new Date();
  return '<div class=tt-ex-runs><span class=tt-ex-rb>'+h.map(function(v,i){var dt=new Date(t.getFullYear(),t.getMonth(),t.getDate()-13+i);
    return '<i data-v='+v+' style="--i:'+i+'" title="'+dt.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' · '+VERD[v]+'"></i>';}).join('')+'</span>'+
    '<span class=tt-ex-rc><b>'+n+'/14</b> runs cited · 14d</span></div>';}

// ---------- table ----------
// a row opens the prompt's detail page right on the section of the tab it came from
// the icon of an Explorer tab, for the pages the Defense agents link to
window.ttExTabIcon=function(k){var t=TABS.filter(function(x){return x[0]===k;})[0];return t?t[2]:'';};
var VIEW={prompts:'overview',verbatim:'verbatim',sentiment:'sentiment',traits:'traits',rivals:'rivals',markets:'markets'};
function top(){return D.prompts.slice().sort(function(a,b){return b.vol-a.vol;})[0];}
function tabName(){return TABS.filter(function(x){return x[0]===cur;})[0];}
function w(c){return 'width:'+c+'px;min-width:'+c+'px;max-width:'+c+'px';}
// columns can be dragged into another order (tt-coldrag.js); the order is kept per tab
var colOrd={};try{colOrd=JSON.parse(localStorage.getItem('tt-ex-cols')||'{}')||{};}catch(e){}
function ordered(t){var names=t.cols.map(function(c){return c[0];}),ord=(colOrd[cur]||[]).filter(function(n){return names.indexOf(n)>0;});
  names.forEach(function(n,i){if(i&&ord.indexOf(n)<0)ord.push(n);});var P=[0].concat(ord.map(function(n){return names.indexOf(n);}));
  // the Strategist's widths: the first column at most 344px (the Verbatim quote, the content itself, 440px), any other at most 196px
  var cap=function(c,j){var mx=j?196:(cur==='verbatim'?440:344);return c[2]>mx?[c[0],c[1],mx]:c;};
  return {cols:P.map(function(i,j){return cap(t.cols[i],j);}),rows:t.rows.map(function(r){var o={};for(var k in r)o[k]=r[k];o.cells=P.map(function(i){return r.cells[i];});return o;})};}
function render(){gid=0;root.toggleAttribute('data-hid',showHidden);root.setAttribute('data-tab',cur);
  // the brand ranking (tt-ex-comp.js) lives in the prompt panel's Competitors section; this tab keeps its table
  var t=ordered(TAB_DEFS[cur]()),q=query.toLowerCase();
  var hidN=t.rows.filter(function(r){return hidden[cur+':'+r.key];}).length;
  var rows=t.rows.filter(function(r){var h=!!hidden[cur+':'+r.key];if(showHidden?!h:h)return false;
    if(mf&&r.ms&&r.ms.indexOf(mf)<0)return false;if(mf&&r.p&&['u'].indexOf(r.p.res[mf].v)>=0)return false;
    if(!q)return true;if(r.p&&window.ttExSearch)return !!ttExSearch.match(D,r.p,mf,q,fields);
    var hay=fold(r.text);return fold(q).split(/\s+/).filter(Boolean).every(function(w){return hay.indexOf(w)>=0;});});
  if(!rows.length){root.innerHTML=emptyState(q||mf,hidN);syncHidden();return;}
  // phones and tablets: prompts as cards, one or two per row
  if(cur==='prompts'&&MQ.matches&&window.ttExCards){if(ttExCards.close)ttExCards.close();root.innerHTML=ttExCards.html(rows,D,{logo:logo()});syncHidden();return;}
  var strips=t.cols.map(function(c,i){return t.rows[0]&&/cell-thumb-strip/.test(t.rows[0].cells[i]);});
  var h='<div class=[--table-surface:var(--card)] data-testid="explorer table results"><div class=w-full><div class="mx-auto w-full max-w-[var(--app-explorer-table-max-width)] tabular-nums"><div data-slot=table-viewport class="relative mx-auto w-full max-w-full">'+
    '<div data-slot=table-container class="group/table-scroll max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full rounded-xl border border-border"><table data-slot=table class="caption-bottom text-caption tabular-nums w-max" style=min-width:100%>'+
    '<thead data-slot=table-header class=[&_tr]:border-b><tr data-slot=table-row class="group/row transition-colors h-9 border-b hover:bg-transparent">'+
    t.cols.map(function(c,i){return '<th data-slot=table-head class="text-left align-middle font-medium whitespace-nowrap text-muted-foreground h-9 bg-muted group/head px-3 '+(i?'relative':'sticky z-20 border-r border-r-border')+'" scope=col data-k="'+esc(c[0])+'" style="'+w(c[2])+(i?'':';left:0px')+'">'+
      '<span class="inline-flex max-w-full items-center gap-1.5 overflow-hidden [&>*:last-child]:truncate"><span class="relative flex size-4 shrink-0 items-center justify-center"><span class="flex [&_svg]:size-4" aria-hidden=true>'+c[1]+'</span></span>'+c[0]+'</span></th>';}).join('')+
    '</tr></thead><tbody data-slot=table-body class=[&_tr:last-child]:border-0>';
  rows.forEach(function(r,j){h+='<tr data-slot=table-row class="group/row border-b transition-colors duration-fast ease-smooth motion-reduce:transition-none h-12 bg-[var(--table-surface)] hover:bg-muted outline-none focus-visible:bg-muted cursor-pointer tt-ex-row" style="--r:'+j+'" tabindex=0 data-key="'+esc(r.key)+'" data-open="'+(r.id||top().id)+'" data-view="'+VIEW[cur]+'"'+(r.m?' data-m="'+r.m+'"':'')+'>'+
    r.cells.map(function(c,i){return '<td data-slot=table-cell class="'+(strips[i]?K.tdB:K.td)+(i?'':K.pin)+'" style="'+w(t.cols[i][2])+(i?'':';left:0px')+'">'+c+'</td>';}).join('')+'</tr>';});
  root.innerHTML=h+'</tbody></table></div></div></div></div></div>';syncHidden();
  var tb=root.querySelector('table[data-slot=table]'),tab=cur,tc=root.querySelector('[data-slot=table-container]');if(tc){edge(tc);requestAnimationFrame(function(){edge(tc);});}
  if(tb&&window.ttColDrag)ttColDrag(tb,{fixed:1,onDrop:function(keys){colOrd[tab]=keys.slice(1);try{localStorage.setItem('tt-ex-cols',JSON.stringify(colOrd));}catch(e){}}});}
var compLoading=false;
function loadComp(){if(compLoading)return;compLoading=true;var v='?v='+(window.ttBuild?encodeURIComponent(String(ttBuild).replace(/\W/g,'')):Date.now());
  var add=function(src,next){var s=d.createElement('script');s.src=src+v;s.onload=next;s.onerror=next;d.head.appendChild(s);};
  add('/tt-ex-comp-chart.js',function(){add('/tt-ex-comp.js',function(){compLoading=false;if(cur!=='rivals'||!D)return;if(window.ttExComp)render();else root.innerHTML='<div class="rounded-xl border border-border tt-ex-empty"><b>The ranking could not load</b><p>Reload the page to try again.</p></div>';});});}
function emptyState(q,hidN){var t,s,b='';
  if(showHidden&&!q){t='Nothing hidden';s='Rows you hide stay here, so you can bring them back at any time.';b='<button type=button class=tt-ex-go data-x=back>Back to all '+tabName()[4]+'</button>';}
  else if(q||mf){t=query?'No results for “'+esc(query)+'”'+(mf?' in '+esc(mName(mf)):''):'Nothing from '+esc(mName(mf))+' here';s='Try another word, another assistant, or another tab.';b='<button type=button class=tt-ex-go data-x=clear>Clear search</button>';}
  else if(!hidN){t='No verified data yet';s='Verified scan results will appear here.';if(window.ttST&&ttST.emptyMarkup)return '<div class="tt-st2">'+ttST.emptyMarkup(t,s)+'</div>';}
  else{t='Everything here is hidden';s=hidN+' hidden '+tabName()[4]+'. Open Hidden to bring them back.';b='<button type=button class=tt-ex-go data-x=hidden>Show hidden</button>';}
  return '<div class="rounded-xl border border-border tt-ex-empty"><span class=tt-ex-ei>'+(q?I.search:I.eyeOff)+'</span><b>'+t+'</b><p>'+s+'</p>'+b+'</div>';}
function hiddenCount(){var n=0;for(var k in hidden)if(hidden[k]&&k.indexOf(cur+':')===0)n++;return n;}
function syncHidden(){if(!hidBtn)return;var n=hiddenCount(),lab=hidBtn.querySelector('span'),open=!!(window.ttExHidden&&ttExHidden.isOpen());
  hidBtn.setAttribute('aria-expanded',open?'true':'false');hidBtn.toggleAttribute('data-tt-on',open);
  if(lab)lab.textContent='Hidden';var c=hidBtn.querySelector('.tt-ex-hn');
  // the count sits after the label, small, grey and monospaced, like the reference
  if(n){if(!c){c=d.createElement('span');c.className='tt-ex-hn';c.setAttribute('data-slot','text');hidBtn.appendChild(c);}c.textContent=n;}else if(c)c.remove();}
// the Hidden sheet: every hidden row of every tab, searchable, with Show to bring one back
function hiddenItems(tab){var out=[];for(var k in hidden){if(!hidden[k]||k.indexOf(tab+':')!==0)continue;var v=hidden[k],key=k.slice(tab.length+1);
  out.push({key:key,n:nameOf(tab,key),img:v&&v.img,ts:v&&v.ts});}return out.sort(function(a,b){return (b.ts||0)-(a.ts||0);});}
function openHiddenSheet(){if(!window.ttExHidden||!ready)return;
  ttExHidden.open({cur:cur,tabs:function(){return TABS.map(function(t){return [t[0],t[1],t[4]];});},items:hiddenItems,
    onShow:function(tab,key){var v=hidden[tab+':'+key];delete hidden[tab+':'+key];saveHidden();if(tab===cur){render();fade();}else syncHidden();toast('Back in the table',(v&&v.n)||'',null);},
    onClose:function(){setTimeout(syncHidden,0);}});syncHidden();}
// a small confirmation with Undo, so hiding a row never feels lost
var tE,tT;
function toast(lab,name,key){if(window.ttToast){ttToast(lab,{name:name,icon:key?I.eyeOff:I.eye,action:key?{label:'Undo',fn:function(){delete hidden[key];saveHidden();render();fade();}}:null});return;}
  if(!tE){tE=d.createElement('div');tE.className='tt-ex-toast';tE.setAttribute('role','status');d.body.appendChild(tE);
    tE.addEventListener('click',function(e){if(!e.target.closest('[data-undo]')||!tE.k)return;delete hidden[tE.k];saveHidden();render();fade();tE.removeAttribute('data-on');});}
  tE.k=key;tE.innerHTML=(key?I.eyeOff:I.eye)+'<span>'+lab+(name?' <b>'+esc(name)+'</b>':'')+'</span>'+(key?'<button type=button data-undo>Undo</button>':'');
  tE.style.paddingRight=key?'':'14px';tE.removeAttribute('data-on');void tE.offsetWidth;tE.setAttribute('data-on','');clearTimeout(tT);tT=setTimeout(function(){tE.removeAttribute('data-on');},4200);}
function fade(){root.classList.remove('tt-ex-fade');void root.offsetWidth;root.classList.add('tt-ex-fade');}
function setTab(k){if(!tabs.some(function(b){return b.getAttribute('data-tt-extab')===k;}))k='prompts';cur=k;try{localStorage.setItem('tt-ex-tab',k);}catch(e){}tabs.forEach(function(b){var on=b.getAttribute('data-tt-extab')===k;b.toggleAttribute('data-active',on);b.toggleAttribute('data-composite-item-active',on);
    b.setAttribute('aria-selected',on?'true':'false');b.setAttribute('tabindex',on?'0':'-1');if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  if(!D)return;render();fade();if(visible()&&window.ttResetViewTop)ttResetViewTop('explorer');}
window.ttExResetEntry=function(){if(cur!=='prompts')setTab('prompts');};

// ---------- skeleton: the same table, soft bars in each cell ----------
function bar(wd,h,x){return '<span class=tt-sk style="display:block;width:'+wd+';height:'+(h||12)+'px'+(x?';'+x:'')+'"></span>';}
function skeleton(){var W=[248,156,232,112,152,152,216],r='';
  for(var i=0;i<8;i++)r+='<tr class="border-b" style="height:94px">'+W.map(function(c,j){return '<td class="px-3 py-2" style="'+w(c)+'">'+(j===0?'<div style="display:flex;gap:12px;align-items:center">'+bar('80px',44,'border-radius:6px')+'<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+bar('90%',12)+bar('60%',10)+'</div></div>':
    j===2||j===6?'<div style="display:flex;gap:6px">'+bar(j===6?'48px':'56px',56,'border-radius:6px')+bar(j===6?'48px':'56px',56,'border-radius:6px')+'</div>':bar(j===1?'80%':'56%',j===1?22:14))+'</td>';}).join('')+'</tr>';
  return '<div class="rounded-xl border border-border tt-sk-wrap" style="overflow:hidden" aria-busy=true><table class=w-max><thead><tr class=h-9>'+W.map(function(c){return '<th class="bg-muted px-3" style="'+w(c)+'">'+bar('60px',10)+'</th>';}).join('')+'</tr></thead><tbody>'+r+'</tbody></table></div>';}
var ready=false,shown=false,skT;
function reveal(){clearTimeout(skT);root.innerHTML=skeleton();
  var go=function(){skT=setTimeout(function(){D=ttExData(brand());render();fade();ready=true;},380);};
  // the page's security policy allows inline styles only, so the stylesheet is injected as a <style>
  // an older copy of the stylesheet (without the cards) is replaced, never kept
  var old=d.getElementById('tt-ex-css-live');if(old&&old.textContent.indexOf('.tt-xc{')>=0){go();return;}if(old)old.remove();
  fetch('/tt-explore.css?v=20',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
    if(t&&!d.getElementById('tt-ex-css-live')){var s=d.createElement('style');s.id='tt-ex-css-live';s.textContent=t;d.head.appendChild(s);}go();}).catch(go);}

// ---------- chrome: tabs, search, Hidden ----------
tabs.forEach(function(b,i){var t=TABS[i];b.setAttribute('data-tt-extab',t[0]);b.setAttribute('aria-label',t[1]);
  [].slice.call(b.children).forEach(function(c){if(c.getAttribute('data-slot')!=='tabs-indicator'&&c.getAttribute('data-slot')!=='entity-tab-label')c.remove();});
  // the reference motion icon: outline at rest, filled on hover and on the active tab
  var lab=b.querySelector('[data-slot=entity-tab-label]'),mi=window.ttMI&&ttMI(t[0]),ic;
  if(mi){var tmp=d.createElement('span');tmp.innerHTML=mi;ic=tmp.firstChild;}else{ic=d.createElement('span');ic.className='tt-ex-tic';ic.setAttribute('aria-hidden','true');ic.innerHTML=t[2];}
  b.insertBefore(ic,lab);if(lab)lab.textContent=t[1];});
// the search bar opens the dark keyword palette; what it applies shows back in the bar
var inp=null,trg=sb&&sb.querySelector('[data-slot=search-bar-trigger]');
function paintBar(){if(!trg)return;var on=query||mf;
  trg.innerHTML=on?(mf?'<span class=tt-exq-chip><img src="'+mimg(mf)+'" data-m="'+mf+'" alt="">'+esc(mName(mf))+'</span>':'')+'<span class=tt-exq-q>'+(query?esc(query):'Everything')+'</span><span class=tt-exq-x data-exq-clear role=button aria-label="Clear search">'+S('<path d="M17 7L7 17M7 7l10 10"/>')+'</span>':
    '<span class=tt-exq-l>Search</span><span class=tt-exq-s>prompts, answers, sources</span><kbd class=tt-exq-k>/</kbd>';
  trg.toggleAttribute('data-on',!!on);trg.setAttribute('aria-label',on?'Search: '+(mf?mName(mf)+', ':'')+(query||'everything'):'Search');}
function clearSearch(){query='';mf=null;paintBar();render();}
function openSearch(){if(!ready||!window.ttExSearch)return;
  ttExSearch.open({D:D,q:query,k:mf,fields:fields,anchor:sb,logo:logo(),
    onApply:function(v){query=v.q;mf=v.k;fields=v.fields;paintBar();render();fade();},
    onPick:function(p,k){if(window.ttExReplay)ttExReplay.open(D,p,k);}});}
['pointerdown','mousedown','click'].forEach(function(ev){addEventListener(ev,function(e){var t=e.target;if(!t.closest)return;
  var tb=t.closest('#tt-view-explorer [data-tt-extab]');if(tb){e.stopPropagation();if(ev==='click'){e.preventDefault();setTab(tb.getAttribute('data-tt-extab'));}return;}
  if(hidBtn&&hidBtn.contains(t)){e.stopPropagation();if(ev==='click'){e.preventDefault();if(showHidden){showHidden=false;render();}openHiddenSheet();}return;}
  if(sb&&sb.contains(t)){e.stopPropagation();e.preventDefault();if(ev==='click'){if(t.closest('[data-exq-clear]'))clearSearch();else openSearch();}}},true);});
addEventListener('keydown',function(e){if(e.key!=='/'||!visible()||(window.ttExSearch&&ttExSearch.isOpen()))return;var a=d.activeElement;
  if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable))return;e.preventDefault();openSearch();},true);

paintBar();
root=d.createElement('div');root.className='tt-ex';res.appendChild(root);d.documentElement.removeAttribute('data-uw-explorer-boot');
// the workspace sometimes rebuilds its own table: keep ours in place and theirs hidden
function guard(){if(!V.contains(res)){res=V.querySelector('[data-explorer-results]');if(!res)return;}
  [].slice.call(res.children).forEach(function(c){if(c!==root)c.style.display='none';});if(!res.contains(root))res.appendChild(root);}
new MutationObserver(guard).observe(res,{childList:true});new MutationObserver(guard).observe(V,{childList:true});
if(window.ttExCards)ttExCards.bind(root,{find:function(id){return D&&D.prompts.filter(function(z){return z.id===id;})[0];},D:function(){return D;},get hidden(){return showHidden;}});
if(MQ.addEventListener)MQ.addEventListener('change',function(){if(ready)render();});
// the pinned Prompt column: its divider turns solid as soon as other columns slide under it
// it turns black only while the columns move, then settles back to grey once they stop
addEventListener('scroll',function(e){var c=e.target;if(!c||!c.matches||!c.matches('.tt-ex [data-slot=table-container]'))return;
  c.toggleAttribute('data-sx',c.scrollLeft>0);edge(c);},true);
root.addEventListener('click',function(e){
  if(e.target.closest('[data-card-act]'))return;
  var x=e.target.closest('[data-x]');if(x){var k=x.getAttribute('data-x');if(k==='clear')clearSearch();else if(k==='hidden')openHiddenSheet();else{showHidden=false;render();fade();}return;}
  var hb=e.target.closest('[data-hide]');if(hb){e.stopPropagation();toggleHide(hb.closest('tr,.tt-xc'),hb.getAttribute('data-hide'));return;}
  var row=e.target.closest('[data-open]');if(!row||!window.ttExReplay)return;var p=D.prompts.filter(function(z){return z.id===row.getAttribute('data-open');})[0];
  if(p)ttExReplay.open(D,p,row.getAttribute('data-m')||(p.best&&p.best.k)||'chatgpt',row.getAttribute('data-view'));});
root.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('tr[data-open]'))e.target.click();
  if((e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))&&e.target.matches&&e.target.matches('tr[data-key]')){e.preventDefault();var r=e.target.getBoundingClientRect();rowMenu(e.target,r.left+24,r.top+r.height/2);}});
// hide a row (or bring it back while the Hidden view is open), with a short fade and an Undo toast
// the row's readable name (never its internal identifier): the prompt text, the quote, or the entity name
function rowName(tr){var nm=tr&&tr.querySelector('.tt-xp-q,[data-slot=cell-entity-name] [title],[data-card-name]');if(nm)return nm.title||nm.getAttribute('data-card-name')||nm.textContent;
  var p=tr&&D&&D.prompts.filter(function(z){return z.id===tr.getAttribute('data-open');})[0];return p&&cur==='prompts'?p.t:'';}
function nameOf(tab,key){var v=hidden[tab+':'+key];if(v&&v.n)return v.n;if(tab==='prompts'&&D){var p=D.prompts.filter(function(z){return z.id===key;})[0];if(p)return p.t;}return 'Hidden row';}
function toggleHide(tr,k){var key=cur+':'+k,im=tr&&tr.querySelector('[data-slot=cell-media] img,img'),name=rowName(tr);
  var was=showHidden||!!hidden[key],done=function(){if(was)delete hidden[key];else hidden[key]={n:name,img:im?im.getAttribute('src'):'',ts:Date.now()};saveHidden();render();toast(was?'Back in the table':'Hidden',name,was?null:key);};
  if(tr&&tr.animate)tr.animate([{opacity:1},{opacity:0,transform:'translateX(8px)'}],{duration:160,easing:'ease-in'}).onfinish=done;else done();}
// the row menu of the reference: right-click a row (long-press on touch screens)
var NOUN={prompts:'prompt',verbatim:'quote',sentiment:'assistant',traits:'insight',rivals:'competitor',markets:'market'};
var RI={edit:'<svg viewBox="0 0 18 18" aria-hidden=true><path d="M3.25 14.75h2.5l7.75-7.75-2.5-2.5-7.75 7.75v2.5Z" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></path><path d="M9.75 5.75l2.5 2.5" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round></path></svg>',
  look:'<svg viewBox="0 0 18 18" aria-hidden=true><path d="M3.756,9.809c-.342-.488-.342-1.13,0-1.618,.772-1.102,2.475-2.941,5.244-2.941s4.472,1.839,5.244,2.941c.342,.488,.342,1.13,0,1.618-.772,1.102-2.475,2.941-5.244,2.941s-4.472-1.839-5.244-2.941Z" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path><circle cx=9 cy=9 r=2 fill=currentColor></circle><path d="M2.25,5.75v-1.5c0-1.105,.895-2,2-2h1.5M12.25,2.25h1.5c1.105,0,2,.895,2,2v1.5M15.75,12.25v1.5c0,1.105-.895,2-2,2h-1.5M5.75,15.75h-1.5c-1.105,0-2-.895-2-2v-1.5" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path></svg>',
  copy:'<svg viewBox="0 0 18 18" aria-hidden=true><path d="M2.25 6.75V13.25C2.25 14.355 3.145 15.25 4.25 15.25H11.75" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M7.25 12.25H13.75C14.8546 12.25 15.75 11.355 15.75 10.25V4.75C15.75 3.645 14.8546 2.75 13.75 2.75H7.25C6.1454 2.75 5.25 3.645 5.25 4.75V10.25C5.25 11.355 6.1454 12.25 7.25 12.25Z" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg>',
  hide:'<svg viewBox="0 0 18 18" aria-hidden=true><path d="M4.8077 13.1923C3.4687 12.267 2.56488 11.0325 2.04418 10.1133C1.65178 9.42061 1.65178 8.57951 2.04418 7.88681C2.99118 6.21511 5.2055 3.50009 8.9999 3.50009C10.708 3.50009 12.0959 4.0503 13.1921 4.8078" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M15.327 6.9151C15.578 7.2579 15.7869 7.58889 15.9556 7.88669C16.348 8.57939 16.348 9.42049 15.9556 10.1132C15.0086 11.7849 12.7943 14.4999 8.99994 14.4999C8.59234 14.4999 8.20304 14.4686 7.83154 14.4106" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M7.05551 10.9446C6.55781 10.4469 6.25 9.7594 6.25 9C6.25 7.4812 7.4812 6.25 9 6.25C9.7594 6.25 10.4469 6.55779 10.9445 7.05539" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path><path d="M2 16L16 2" stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round fill=none></path></svg>',
  show:'<svg viewBox="0 0 18 18" aria-hidden=true><path d="M2.04 10.11a2.25 2.25 0 0 1 0-2.22C2.99 6.22 5.2 3.5 9 3.5s6.01 2.72 6.96 4.39a2.25 2.25 0 0 1 0 2.22C15.01 11.78 12.8 14.5 9 14.5s-6.01-2.72-6.96-4.39Z" stroke=currentColor stroke-width=1.5 fill=none stroke-linejoin=round></path><circle cx=9 cy=9 r=2.5 stroke=currentColor stroke-width=1.5 fill=none></circle></svg>',
  chart:'<svg viewBox="0 0 18 18" aria-hidden=true><path d="m2.75,2.75v10c0,1.105.895,2,2,2h10.5" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path><path d="m10.75,3.75h2c.5523,0,1,.4477,1,1v7h-4v-7c0-.5523.4477-1,1-1Z" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path><path d="m6.75,7.25h3v4.5h-4v-3.5c0-.5523.4477-1,1-1Z" fill=none stroke=currentColor stroke-linecap=round stroke-linejoin=round stroke-width=1.5></path></svg>'};
function rowMenu(tr,x,y){if(!window.ttExRowMenu||!D)return;var k=tr.getAttribute('data-key'),n=NOUN[cur]||'row',hid=showHidden||!!hidden[cur+':'+k],has=!!tr.getAttribute('data-open');
  var list=[];if(has)list.push({id:'look',label:'Look up',icon:RI.look});
  // rewording a tracked prompt: only on the Prompts table
  if(has&&cur==='prompts'&&window.ttPromptEdit)list.push({id:'edit',label:'Change prompt',icon:RI.edit});
  list.push({id:'copy',label:'Copy '+n,icon:RI.copy},'sep',{id:'hide',label:(hid?'Show ':'Hide ')+n+(hid?' again':''),icon:hid?RI.show:RI.hide});
  if(has&&cur!=='prompts')list.push('sep',{id:'analytics',label:'Prompt analytics',icon:RI.chart});
  tr.setAttribute('data-menu-open','');
  ttExRowMenu.open(x,y,list,function(id){tr.removeAttribute('data-menu-open');
    if(id==='look'||id==='analytics'){var p=D.prompts.filter(function(z){return z.id===tr.getAttribute('data-open');})[0];if(p&&window.ttExReplay)ttExReplay.open(D,p,tr.getAttribute('data-m')||(p.best&&p.best.k)||'chatgpt',id==='analytics'?'overview':tr.getAttribute('data-view'));}
    else if(id==='copy'){var t=rowName(tr);if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Copied',t,null);},function(){});}
    else if(id==='edit'){var pe=D.prompts.filter(function(z){return z.id===tr.getAttribute('data-open');})[0];if(pe)ttPromptEdit.open(pe.t);}
    else if(id==='hide')toggleHide(tr,k);},tr);
  var stop=setInterval(function(){if(!ttExRowMenu.isOpen()){tr.removeAttribute('data-menu-open');clearInterval(stop);}},200);}
root.addEventListener('contextmenu',function(e){var tr=e.target.closest('tr[data-key]');if(!tr)return;e.preventDefault();rowMenu(tr,e.clientX,e.clientY);});
var lpT=null;
root.addEventListener('pointerdown',function(e){if(e.pointerType!=='touch')return;var tr=e.target.closest('tr[data-key]');if(!tr)return;var x=e.clientX,y=e.clientY;clearTimeout(lpT);
  lpT=setTimeout(function(){lpT=null;tr.setAttribute('data-lp','');rowMenu(tr,x,y);setTimeout(function(){tr.removeAttribute('data-lp');},400);},480);});
['pointerup','pointercancel','pointermove'].forEach(function(t){root.addEventListener(t,function(e){if(t==='pointermove'&&e.pointerType!=='touch')return;clearTimeout(lpT);lpT=null;},{passive:true});});
root.addEventListener('click',function(e){var tr=e.target.closest('tr[data-lp]');if(tr){e.stopImmediatePropagation();e.preventDefault();}},true);
setTab(cur);
var last=brand();
function visible(){return V.style.display!=='none'&&V.offsetParent!==null;}
function check(){if(!visible()){if(window.ttExReplay)ttExReplay.close(true);return;}
  var savedCur=(function(){try{return localStorage.getItem('tt-ex-tab')||'prompts';}catch(e){return 'prompts';}})();
  if(savedCur!==cur||!tabs.some(function(b){return b.getAttribute('data-tt-extab')===cur&&b.hasAttribute('data-active');})){setTab(savedCur);}
  if(!shown||brand()!==last){shown=true;last=brand();reveal();}}
new MutationObserver(check).observe(V,{attributes:true,attributeFilter:['style','class','hidden']});
d.addEventListener('tt-ex-prompts-data',function(){if(ready&&cur==='prompts')render();});
d.addEventListener('tt:prompt-edits',function(){if(ready&&cur==='prompts')render();});
d.addEventListener('tt-home-metrics',function(){if(window.ttExReplay)ttExReplay.close(true);D=ttExData(brand());last=brand();if(shown){ready=true;render();}});
root.innerHTML=skeleton();check();addEventListener('load',check);
})();
