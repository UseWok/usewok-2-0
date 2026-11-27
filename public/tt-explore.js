(function(){
// Explorer: the original Explorer table, cell for cell, filled with what AI assistants say about the brand.
// Same chrome (tabs, search, Hidden), same table component (pinned entity column, chips, thumbnail strips, metrics with curves).
var d=document,V=d.getElementById('tt-view-explorer');if(!V||!window.ttExData)return;
if(window.ttI18n)ttI18n({fr:{Sentiment:'Sentiments',Strengths:'Points forts',Weaknesses:'Points faibles'}});
var res=V.querySelector('[data-explorer-results]'),tabs=[].slice.call(V.querySelectorAll('[data-slot=entity-tabs] [role=tab]')),sb=V.querySelector('[data-slot=search-bar]');if(!res||tabs.length<6)return;
var hidBtn=V.querySelector('[data-testid="explorer hidden button"]');
var cr=d.createElement('style');cr.textContent='#tt-view-explorer [data-explorer-results]>:not(.tt-ex){display:none!important}'+
  '#tt-view-explorer [data-slot=search-bar-visual-search]{display:none!important}.tt-ex{padding:16px 0 56px}';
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
var D=null,cur='prompts',query='',mf=null,fields={prompts:1,answers:1,sources:1},root,showHidden=false,HK='tt-ex-hidden',hidden={},gid=0;
try{hidden=JSON.parse(localStorage.getItem(HK)||'{}')||{};}catch(e){}
function saveHidden(){try{localStorage.setItem(HK,JSON.stringify(hidden));}catch(e){}}
function brand(){return window.ttBrand?ttBrand():'Antoine Valton';}
function logo(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (w&&w.logo)||'/logo.png';}
function mName(k){return D.models.filter(function(m){return m.k===k;})[0].n;}
function hl(t){return esc(t).split(esc(D.brand)).join('<mark>'+esc(D.brand)+'</mark>');}
function k1(v){if(v==null)return '—';return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function seed(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}

// ---------- the original table's building blocks ----------
var K={td:'whitespace-nowrap text-caption align-middle overflow-hidden px-3 py-2',tdB:'whitespace-nowrap text-caption align-bottom overflow-hidden px-3 py-2',
  pin:' sticky z-10 bg-inherit border-r border-r-border',
  media:'group/media relative flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted rounded-md ',
  chip:'inline-flex items-center gap-1.5 whitespace-nowrap outline-none transition-colors [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg]:text-muted-foreground rounded-full border border-input bg-background font-medium text-foreground h-6 min-w-0 max-w-full px-2.5 text-caption [&>span]:min-w-0 [&>span]:truncate [&>svg]:size-3',
  flag:'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full leading-none outline-1 -outline-offset-1 outline-foreground/12 outline-solid'};
function mimg(k){return '/models/'+k+'.png';}
// a tiny answer card: the assistant's logo and its answer lines, your mention in violet
// the assistant's own logo on a white tile, greyed when it does not cite you
function ap(m,v){return '<span class=tt-ex-lt data-v="'+(v||'c')+'"><img src="'+mimg(m)+'" alt=""></span>';}
function lt(src){return '<span class=tt-ex-lt><img src="'+src+'" alt=""></span>';}
function media(inner,shape,size,flag){var m='<span data-slot=cell-media data-shape='+shape+' data-size=sm class="'+K.media+size+'">'+inner+'</span>';
  return '<span class="flex shrink-0"><span class="relative inline-flex self-start">'+m+(flag?'<img class=tt-ex-nf src="/flags/'+flag+'.png" alt="">':'')+'</span></span>';}
function entity(med,name,sub,micro,key){
  return '<div data-slot=cell-entity class="flex min-w-0 items-center gap-3">'+med+'<div class="flex min-w-0 flex-col"><span class="flex min-w-0 items-center gap-1.5"><span data-slot=cell-entity-name class="text-body font-medium text-foreground truncate"><span class="flex min-w-0 items-center gap-1.5"><span class="min-w-0 truncate"><span class=font-semibold title="'+esc(name)+'">'+esc(name)+'</span></span>'+
    '<span class="flex shrink-0 items-center"><button type=button class="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground/55 transition-colors outline-none group-hover/row:text-muted-foreground hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring tt-ex-hide" data-hide="'+esc(key)+'" aria-label="'+(showHidden?'Show again':'Hide')+'" title="'+(showHidden?'Show again':'Hide')+'">'+(showHidden?I.eye:I.eyeOff)+'</button></span></span></span></span>'+
    '<span class="truncate text-caption text-muted-foreground"><span class="flex min-w-0 flex-col"><span class="flex min-w-0 items-center gap-1"><span class=truncate>'+sub+'</span></span><span class="truncate text-micro font-semibold tabular-nums">'+micro+'</span></span></span></div></div>';}
function chip(label,ic,img){return '<span class="'+K.chip+'">'+(img?'<img class=tt-ex-ci src="'+img+'" alt="">':ic||'')+'<span>'+esc(label)+'</span></span>';}
function chips(a,b,more,moreLab){return '<span class="flex min-w-0 flex-col gap-1 overflow-hidden" style=max-height:94px><span class="flex min-w-0 items-center gap-1.5">'+a+'</span>'+(b?'<span class="flex min-w-0 items-center gap-1.5">'+b+
  (more?'<span class="flex h-6 flex-none items-center rounded-full bg-muted px-2 text-caption font-medium text-muted-foreground" title="'+esc(moreLab||'')+'">+'+more+'</span>':'')+'</span>':'')+'</span>';}
function strip(tiles,n,lab,feed){return '<div data-slot=cell-thumb-strip data-size=md class="[contain:inline-size] flex min-w-0 flex-col gap-1.5"><span class="flex min-w-0 items-center gap-1.5">'+
  tiles.map(function(t){return '<span class="group/tile relative flex shrink-0" title="'+esc(t[1]||'')+'"><span data-slot=cell-media data-shape='+(feed?'feed':'square')+' data-size=md class="'+K.media+(feed?'h-18 w-14':'size-18')+'">'+t[0]+'</span></span>';}).join('')+
  '</span><span data-slot=cell-thumb-strip-caption class="truncate text-micro text-muted-foreground"><span class="flex min-w-0 items-baseline gap-1"><span class="text-caption font-semibold tabular-nums text-foreground">'+n+'</span> <span class="truncate text-micro font-semibold leading-4 text-muted-foreground">'+lab+'</span></span></span></div>';}
function pile(a){return '<span data-slot=cell-flags class=tt-ex-pile>'+a.map(function(s){return '<img src="'+s+'" alt="">';}).join('')+'</span>';}
function num(v){return String(v).replace(/[\d.]+/g,function(x){return x.split('').map(function(c){return '<span class=font-semibold>'+c+'</span>';}).join('');});}
function spark(vals,up){if(D&&D.real)return '';var mn=Math.min.apply(0,vals),mx=Math.max.apply(0,vals),n=vals.length,p=vals.map(function(v,i){return [i/(n-1)*64,1.5+(1-(v-mn)/(mx-mn||1))*30];}),id='ttExG'+(gid++);
  var dd='M '+p[0][0].toFixed(2)+' '+p[0][1].toFixed(2);for(var i=1;i<n;i++){var a=p[i-1],b=p[i],dx=(b[0]-a[0])/3;dd+=' C '+(a[0]+dx).toFixed(2)+' '+a[1].toFixed(2)+', '+(b[0]-dx).toFixed(2)+' '+b[1].toFixed(2)+', '+b[0].toFixed(2)+' '+b[1].toFixed(2);}
  var c=up?'text-success':'text-destructive';
  return '<span data-metric-curve=true class="flex justify-end min-w-0 flex-1" style=min-width:64px><span class="relative block rounded-sm" style=width:100%;max-width:160px;height:56px><svg class="shrink-0 overflow-visible '+c+'" width=100% height=56 fill=none aria-hidden=true>'+
    '<svg width=100% height=56 viewBox="0 0 64 56" preserveAspectRatio=none overflow=visible><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0% stop-color=currentColor stop-opacity=0.12></stop><stop offset=100% stop-color=currentColor stop-opacity=0></stop></linearGradient></defs>'+
    '<g><path d="'+dd+' L 64 56 L 0 56 Z" fill="url(#'+id+')"></path><path d="'+dd+'" class=stroke-current stroke-width=1.5 stroke-linecap=round stroke-linejoin=round vector-effect=non-scaling-stroke fill=none></path></g></svg></svg></span></span>';}
function series(s,up,n){if(D&&D.real)return [];var r=seed(s),a=[],v=50;for(var i=0;i<(n||6);i++){r=(r*1103515245+12345)>>>0;v+=(up?4:-4)+((r%1000)/1000-.5)*14;a.push(v);}return a;}
function metric(val,sub,curve,live){return '<div data-slot=cell-metric data-curve='+(curve?'beside':'none')+' class="'+(curve?'@container flex w-full min-w-0 items-center gap-2 [&>div:first-child]:min-w-14':'[contain:inline-size] flex w-full min-w-0 items-center gap-3')+'">'+
  '<div class="flex flex-col gap-1.5 min-w-(--cell-value-floor) flex-none" style=--cell-value-floor:'+(curve?'84px':'84px')+'><span class="flex w-full min-w-0 items-center gap-1.5">'+
  (live!=null?'<span class="flex shrink-0 items-center text-muted-foreground"><span data-slot=status-dot data-status='+(live?'live':'idle')+' class="size-1.5 shrink-0 rounded-full '+(live?'live-dot bg-status-dot':'tt-ex-idle')+'"></span></span>':'')+
  '<span class="flex shrink-0 items-baseline gap-1.5"><span data-metric-value=true class="text-body whitespace-nowrap text-foreground tabular-nums">'+val+'</span></span></span>'+
  '<span class="flex min-w-0 items-center gap-1.5 truncate text-micro text-muted-foreground">'+sub+'</span></div>'+(curve||'')+'</div>';}
function txt(t,mu){return '<div class="tt-ex-tx'+(mu?' mu':'')+'">'+t+'</div>';}
function ago(s){return '<span class=leading-3>'+s+'</span>';}
function srcLogo(k){return k.indexOf('.')>=0?'/api/logo?domain='+encodeURIComponent(k):k==='medium'?'/models/medium.png':'/brands/'+k+'.png';}
function srcTiles(list){return list.slice(0,3).map(function(s){return [lt(srcLogo(s[0])),s[1]];});}
function srcsFor(ps){var seen={},out=[];ps.forEach(function(p){p.srcs.forEach(function(s){if(!seen[s[0]]){seen[s[0]]=1;out.push(s);}});});return out;}
function trend(v){if(v==null)return '—';return (v>=0?'+':'−')+Math.abs(v);}
var TONE={pos:'Positive',neu:'Neutral',res:'Reserved'},VERD={c:'Cited',r:'Cited with caveat',m:'Mentioned without citation',n:'Not mentioned',f:'Failed',u:'No data yet'},TV={pos:'c',neu:'c',res:'r'};

// ---------- one table per tab: [label, icon, width] columns, then rows ----------
var TAB_DEFS={
  prompts:function(){return {cols:[['Prompt',I.prompt,320],['Intent',I.tag,156],['Sources cited',I.link,256],['Avg. rank',I.hash,112],['Asks/mo',I.bars,140],['Assistants',I.bot,136],['Last 14 runs',I.act,196]],
    rows:D.prompts.slice().sort(function(a,b){return b.vol-a.vol;}).map(function(p){
      var m=mf||(p.best?p.best.k:D.models[0].k),vd=mf?p.res[mf].v:p.verdict,src=D.real?'—':0;if(!D.real)D.models.forEach(function(x){src+=p.res[x.k].src;});
      var on=D.models.filter(function(x){return (p.res[x.k].v==='c'||p.res[x.k].v==='r');}),acc=0;
      return {id:p.id,m:m,p:p,key:p.id,text:p.t+' '+D.intent[p.intent]+' '+p.lead.n,cells:[
        entity(media(ap(m,vd),'landscape','h-11 w-20',p.mk[0]),p.t,D.intent[p.intent]+' prompt · '+(mf?mName(mf)+': ':'')+VERD[vd],(p.vol==null?'—': '~'+k1(p.vol))+' asks / mo',p.id),
        chips(chip(D.intent[p.intent],I.tag),p.rivals.length?chip(p.lead.n,null,p.lead.logo||'/brands/'+p.lead.k+'.png'):'—',p.rivals.length-1,p.rivals.slice(1).map(function(c){return c.n;}).join(', ')),
        strip(srcTiles(p.srcs),src,'Sources read'),
        metric(p.rank?'#'+num(p.rank):'—',ago(p.best?'Best on '+p.best.n:'Not in answers')),
        metric(num(k1(p.vol)),pile(p.mk.map(function(f){return '/flags/'+f+'.png';})),spark(series(p.id,p.verdict!=='n'),p.verdict!=='n'),null),
        metric(num(p.cited)+'<span class=text-muted-foreground>/'+(D.real?p.sampled:D.models.length)+'</span>',on.length?pile(on.slice(0,3).map(function(x){return mimg(x.k);})):ago('No assistant'),spark(p.hist.map(function(h){acc+=h==='c'?1:h==='r'?.6:0;return acc;}),runs>=7),p.cited>0),
        runs(p.hist,p.history)]};})};},
  verbatim:function(){return {cols:[['Assistant',I.bot,248],['Tone',I.smile,156],['What it says, word for word',I.quote,516],['Prompt',I.prompt,256],['Sources',I.link,116]],
    rows:D.quotes.map(function(q,i){var r=q.p.res[q.m];return {id:q.p.id,m:q.m,ms:[q.m],key:'q'+i,text:q.t+' '+mName(q.m)+' '+q.p.t,cells:[
      entity(media(ap(q.m,TV[q.tone]),'landscape','h-11 w-20',q.p.mk[0]),mName(q.m),'Seen '+q.ago+' ago',D.intent[q.p.intent]+' prompt','q'+i),
      chips(chip(TONE[q.tone],'<span class="tt-ex-td" data-t="'+q.tone+'"></span>'),chip(VERD[r.v],I.crown)),
      txt('“'+hl(q.t)+'”'),txt(esc(q.p.t),1),metric(r.src==null?'—':num(r.src),ago('pages read'))]};})};},
  sentiment:function(){return {cols:[['Assistant',I.bot,248],['Words it uses about you',I.quote,256],['Positive',I.smile,152],['Neutral',I.bars,112],['Reserved',I.bars,112],['Its main reservation',I.bulb,412]],
    rows:D.sentiment.map(function(s){return {key:'s'+s.m,m:s.m,ms:[s.m],text:mName(s.m)+' '+s.words.join(' ')+' '+s.warn,cells:[
      entity(media(ap(s.m,'c'),'landscape','h-11 w-20'),mName(s.m),'Last 30 days',trend(s.chg)+' pts positive','s'+s.m),
      s.words.length?chips(chip(s.words[0],I.tag),chip(s.words[1],I.tag),Math.max(0,s.words.length-2),s.words.slice(2).join(', ')):'—',
      metric(num(s.pos)+'%',ago(trend(s.chg)+' pts'),spark(series('s'+s.m,s.chg>=0),s.chg>=0)),metric(num(s.neu)+'%',ago('of answers')),metric(num(s.res)+'%',ago('of answers')),txt(esc(s.warn),1)]};})};},
  traits:function(){return {cols:[['How AI sees you',I.scale,248],['Agreed by',I.bot,256],['Share of answers',I.bars,152],['How they put it',I.quote,336],['What to do next',I.bulb,300]],
    rows:D.traits.map(function(t,i){var s=t.k==='s';return {key:'t'+i,ms:t.ms,text:t.t+' '+t.q+' '+t.fix,cells:[
      entity(media(ap(t.ms[0],s?'c':'r'),'landscape','h-11 w-20'),t.t,s?'Strength':'Weakness',t.ms.length+' assistants agree','t'+i),
      strip(t.ms.slice(0,3).map(function(k){return [lt(mimg(k)),mName(k)];}),t.ms.length,'Assistants'),
      metric(num(t.f)+'%',ago('of answers'),spark(series('t'+i,s),s)),txt('“'+hl(t.q)+'”'),txt(esc(t.fix),1)]};})};},
  rivals:function(){var n=D.prompts.length,mr=D.sum.rank;return {cols:[['Competitor',I.users,248],['Strongest on',I.bot,156],['Sources behind them',I.link,256],['Avg. rank',I.hash,112],['Beats you on',I.crown,152],['Gap, 30 days',I.act,152],['What AI repeats',I.quote,216]],
    rows:D.rivals.map(function(r){var ps=D.prompts.filter(function(p){return p.rivals.some(function(c){return c.k===r.c.k;});}),ss=srcsFor(ps.length?ps:D.prompts.slice(0,2));
      return {id:ps[0]&&ps[0].id,key:'c'+r.c.k,text:r.c.n+' '+r.c.r,cells:[
      entity(media(lt(r.c.logo||'/brands/'+r.c.k+'.png'),'landscape','h-11 w-20 tt-ex-wl'),r.c.n,r.c.k,(D.real?'Observed on ':'Named first on ')+ps.length+' prompts','c'+r.c.k),
      chips(chip(mName(r.top),null,mimg(r.top)),r.rank==null?'—':chip(r.rank<mr?'Ranks above you':'Ranks below you',I.hash)),
      strip(srcTiles(ss),ss.length,'Sources'),
      metric(r.rank==null?'—':'#'+num(r.rank),ago(mr==null?'No ranked data':'You #'+mr)),
      metric(num(r.wins),ago('of '+n+' prompts'),spark(series('w'+r.c.k,r.wins>n/2),r.wins<=n/2)),
      metric(r.gap==null?'—':num(trend(r.gap))+' pts',ago(r.gap==null?'No earlier data':r.gap>0?'Ahead of you':'Behind you'),spark(series('g'+r.c.k,r.gap>0),r.gap<=0)),
      txt('“'+esc(r.c.r)+'”',1)]};})};},
  markets:function(){return {cols:[['Market',I.globe,248],['Leader there',I.crown,156],['Sources there',I.link,256],['Rank',I.hash,112],['Mentioned in',I.bars,152],['Top assistant',I.bot,152],['Last 14 runs',I.act,216]],
    rows:D.markets.map(function(m){var ps=D.prompts.filter(function(p){return p.mk.indexOf(m.f)>=0;}),ss=srcsFor(ps),tm=ps.slice(0,3);
      return {id:ps[0]&&ps[0].id,key:'m'+m.f,text:m.n+' '+m.l,cells:[
      entity(media('<span class=tt-ex-flg><img src="/flags/'+m.f+'.png" alt=""></span>','landscape','h-11 w-20'),m.n,m.l,ps.length+' prompts tracked','m'+m.f),
      chips(m.lead?chip(m.lead.n,null,'/brands/'+m.lead.k+'.png'):chip('You',null,logo())),
      strip(srcTiles(ss),ss.length,'Sources'),
      metric('#'+num(m.rank),ago('when cited')),
      metric(num(m.rate)+'%',ago(trend(m.chg)+' pts'),spark(series('m'+m.f,m.chg>=0),m.chg>=0)),
      metric(num(m.topShare)+'%',pile([mimg(m.top)])+ago(mName(m.top)),null,true),
      runs(mix(ps))]};})};}};
// the last 14 daily runs, one bar per day: cited, cited with a caveat, or left out
function mix(ps){var o=[];for(var i=0;i<14;i++){var c=0,r=0;ps.forEach(function(p){if(p.hist[i]==='c')c++;else if(p.hist[i]==='r')r++;});o.push(c>=ps.length/2?'c':c+r>=ps.length/2?'r':'n');}return o;}
function runs(h,history){if(D&&D.real){var total=h.filter(function(v){return ['c','r','m','n'].indexOf(v)>=0;}).length,cited=h.filter(function(v){return v==='c'||v==='r';}).length;return '<div class=tt-ex-runs><span class=tt-ex-rb>'+Array(14-h.length).fill('<i data-v=u title="No data yet"></i>').join('')+h.map(function(v,i){return '<i data-v="'+(v==='m'?'n':v)+'" title="'+esc((history&&history[i]?history[i].at+' · ':'')+VERD[v])+'"></i>';}).join('')+'</span><span class=tt-ex-rc><b>'+cited+'/'+total+'</b> runs cited</span></div>';}var n=h.filter(function(x){return x!=='n';}).length,t=new Date();
  return '<div class=tt-ex-runs><span class=tt-ex-rb>'+h.map(function(v,i){var dt=new Date(t.getFullYear(),t.getMonth(),t.getDate()-13+i);
    return '<i data-v='+v+' style="--i:'+i+'" title="'+dt.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' · '+VERD[v]+'"></i>';}).join('')+'</span>'+
    '<span class=tt-ex-rc><b>'+n+'/14</b> runs cited · 14d</span></div>';}

// ---------- table ----------
// a row opens the prompt's detail page right on the section of the tab it came from
var VIEW={prompts:'overview',verbatim:'verbatim',sentiment:'sentiment',traits:'traits',rivals:'rivals',markets:'markets'};
function top(){return D.prompts.slice().sort(function(a,b){return b.vol-a.vol;})[0];}
function tabName(){return TABS.filter(function(x){return x[0]===cur;})[0];}
function w(c){return 'width:'+c+'px;min-width:'+c+'px;max-width:'+c+'px';}
function render(){gid=0;root.toggleAttribute('data-hid',showHidden);var t=TAB_DEFS[cur](),q=query.toLowerCase();
  var hidN=t.rows.filter(function(r){return hidden[cur+':'+r.key];}).length;
  var rows=t.rows.filter(function(r){var h=!!hidden[cur+':'+r.key];if(showHidden?!h:h)return false;
    if(mf&&r.ms&&r.ms.indexOf(mf)<0)return false;if(mf&&r.p&&['u'].indexOf(r.p.res[mf].v)>=0)return false;
    if(!q)return true;return r.p&&window.ttExSearch?!!ttExSearch.match(D,r.p,mf,q,fields):r.text.toLowerCase().indexOf(q)>=0;});
  if(!rows.length){root.innerHTML=emptyState(q||mf,hidN);syncHidden();return;}
  // phones and tablets: prompts as cards, one or two per row
  if(cur==='prompts'&&MQ.matches&&window.ttExCards){if(ttExCards.close)ttExCards.close();root.innerHTML=ttExCards.html(rows,D,{logo:logo()});syncHidden();return;}
  var strips=t.cols.map(function(c,i){return t.rows[0]&&/cell-thumb-strip/.test(t.rows[0].cells[i]);});
  var h='<div class=[--table-surface:var(--card)] data-testid="explorer table results"><div class=w-full><div class="mx-auto w-full max-w-[var(--app-explorer-table-max-width)] tabular-nums"><div data-slot=table-viewport class="relative mx-auto w-full max-w-full">'+
    '<div data-slot=table-container class="group/table-scroll max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full rounded-xl border border-border"><table data-slot=table class="caption-bottom text-caption tabular-nums w-max" style=min-width:100%>'+
    '<thead data-slot=table-header class=[&_tr]:border-b><tr data-slot=table-row class="group/row transition-colors h-9 border-b hover:bg-transparent">'+
    t.cols.map(function(c,i){return '<th data-slot=table-head class="text-left align-middle font-medium whitespace-nowrap text-muted-foreground h-9 bg-muted group/head px-3 '+(i?'relative':'sticky z-20 border-r border-r-border')+'" scope=col style="'+w(c[2])+(i?'':';left:0px')+'">'+
      '<span class="inline-flex max-w-full items-center gap-1.5 overflow-hidden [&>*:last-child]:truncate"><span class="relative flex size-4 shrink-0 items-center justify-center"><span class="flex [&_svg]:size-4" aria-hidden=true>'+c[1]+'</span></span>'+c[0]+'</span></th>';}).join('')+
    '</tr></thead><tbody data-slot=table-body class=[&_tr:last-child]:border-0>';
  rows.forEach(function(r,j){h+='<tr data-slot=table-row class="group/row border-b transition-colors duration-fast ease-smooth motion-reduce:transition-none h-12 bg-[var(--table-surface)] hover:bg-muted outline-none focus-visible:bg-muted cursor-pointer tt-ex-row" style="--r:'+j+'" tabindex=0 data-open="'+(r.id||top().id)+'" data-view="'+VIEW[cur]+'"'+(r.m?' data-m="'+r.m+'"':'')+'>'+
    r.cells.map(function(c,i){return '<td data-slot=table-cell class="'+(strips[i]?K.tdB:K.td)+(i?'':K.pin)+'" style="'+w(t.cols[i][2])+(i?'':';left:0px')+'">'+c+'</td>';}).join('')+'</tr>';});
  root.innerHTML=h+'</tbody></table></div></div></div></div></div>';syncHidden();}
function emptyState(q,hidN){var t,s,b='';
  if(showHidden&&!q){t='Nothing hidden';s='Rows you hide stay here, so you can bring them back at any time.';b='<button type=button class=tt-ex-go data-x=back>Back to all '+tabName()[4]+'</button>';}
  else if(q||mf){t=query?'No results for “'+esc(query)+'”'+(mf?' in '+esc(mName(mf)):''):'Nothing from '+esc(mName(mf))+' here';s='Try another word, another assistant, or another tab.';b='<button type=button class=tt-ex-go data-x=clear>Clear search</button>';}
  else if(!hidN){t='No verified data yet';s='';}
  else{t='Everything here is hidden';s=hidN+' hidden '+tabName()[4]+'. Open Hidden to bring them back.';b='<button type=button class=tt-ex-go data-x=hidden>Show hidden</button>';}
  return '<div class="rounded-xl border border-border tt-ex-empty"><span class=tt-ex-ei>'+(q?I.search:I.eyeOff)+'</span><b>'+t+'</b><p>'+s+'</p>'+b+'</div>';}
function hiddenCount(){var n=0;for(var k in hidden)if(hidden[k]&&k.indexOf(cur+':')===0)n++;return n;}
function syncHidden(){if(!hidBtn)return;var n=hiddenCount(),lab=hidBtn.querySelector('span');
  hidBtn.setAttribute('aria-pressed',showHidden?'true':'false');hidBtn.toggleAttribute('data-tt-on',showHidden);
  if(lab)lab.innerHTML='Hidden'+(n?'<em class=tt-ex-hn>'+n+'</em>':'');}
// a small confirmation with Undo, so hiding a row never feels lost
var tE,tT;
function toast(lab,name,key){if(!tE){tE=d.createElement('div');tE.className='tt-ex-toast';tE.setAttribute('role','status');d.body.appendChild(tE);
    tE.addEventListener('click',function(e){if(!e.target.closest('[data-undo]')||!tE.k)return;delete hidden[tE.k];saveHidden();render();fade();tE.removeAttribute('data-on');});}
  tE.k=key;tE.innerHTML=(key?I.eyeOff:I.eye)+'<span>'+lab+(name?' <b>'+esc(name)+'</b>':'')+'</span>'+(key?'<button type=button data-undo>Undo</button>':'');
  tE.style.paddingRight=key?'':'14px';tE.removeAttribute('data-on');void tE.offsetWidth;tE.setAttribute('data-on','');clearTimeout(tT);tT=setTimeout(function(){tE.removeAttribute('data-on');},4200);}
function fade(){root.classList.remove('tt-ex-fade');void root.offsetWidth;root.classList.add('tt-ex-fade');}
function setTab(k){cur=k;tabs.forEach(function(b){var on=b.getAttribute('data-tt-extab')===k;b.toggleAttribute('data-active',on);b.toggleAttribute('data-composite-item-active',on);
    b.setAttribute('aria-selected',on?'true':'false');b.setAttribute('tabindex',on?'0':'-1');if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  if(!D)return;render();fade();}

// ---------- skeleton: the same table, soft bars in each cell ----------
function bar(wd,h,x){return '<span class=tt-sk style="display:block;width:'+wd+';height:'+(h||12)+'px'+(x?';'+x:'')+'"></span>';}
function skeleton(){var W=[248,156,232,112,152,152,216],r='';
  for(var i=0;i<8;i++)r+='<tr class="border-b h-12">'+W.map(function(c,j){return '<td class="px-3 py-2" style="'+w(c)+'">'+(j===0?'<div style="display:flex;gap:12px;align-items:center">'+bar('80px',44,'border-radius:6px')+'<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+bar('90%',12)+bar('60%',10)+'</div></div>':
    j===2||j===6?'<div style="display:flex;gap:6px">'+bar(j===6?'56px':'72px',72,'border-radius:6px')+bar(j===6?'56px':'72px',72,'border-radius:6px')+'</div>':bar(j===1?'80%':'56%',j===1?22:14))+'</td>';}).join('')+'</tr>';
  return '<div class="rounded-xl border border-border tt-sk-wrap" style="overflow:hidden" aria-busy=true><table class=w-max><thead><tr class=h-9>'+W.map(function(c){return '<th class="bg-muted px-3" style="'+w(c)+'">'+bar('60px',10)+'</th>';}).join('')+'</tr></thead><tbody>'+r+'</tbody></table></div>';}
var ready=false,shown=false,skT;
function reveal(){clearTimeout(skT);root.innerHTML=skeleton();
  var go=function(){skT=setTimeout(function(){D=ttExData(brand());render();fade();ready=true;},380);};
  // the page's security policy allows inline styles only, so the stylesheet is injected as a <style>
  // an older copy of the stylesheet (without the cards) is replaced, never kept
  var old=d.getElementById('tt-ex-css-live');if(old&&old.textContent.indexOf('.tt-xc{')>=0){go();return;}if(old)old.remove();
  fetch('/tt-explore.css?v=10',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
    if(t&&!d.getElementById('tt-ex-css-live')){var s=d.createElement('style');s.id='tt-ex-css-live';s.textContent=t;d.head.appendChild(s);}go();}).catch(go);}

// ---------- chrome: tabs, search, Hidden ----------
tabs.forEach(function(b,i){var t=TABS[i];b.setAttribute('data-tt-extab',t[0]);b.setAttribute('aria-label',t[1]);
  [].slice.call(b.children).forEach(function(c){if(c.getAttribute('data-slot')!=='tabs-indicator'&&c.getAttribute('data-slot')!=='entity-tab-label')c.remove();});
  var lab=b.querySelector('[data-slot=entity-tab-label]'),ic=d.createElement('span');ic.className='tt-ex-tic';ic.setAttribute('aria-hidden','true');ic.innerHTML=t[2];b.insertBefore(ic,lab);if(lab)lab.textContent=t[1];});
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
  var tb=t.closest('#tt-view-explorer [data-tt-extab]');if(tb){e.stopPropagation();if(ev==='click'){e.preventDefault();if(ready)setTab(tb.getAttribute('data-tt-extab'));}return;}
  if(hidBtn&&hidBtn.contains(t)){e.stopPropagation();if(ev==='click'){e.preventDefault();if(ready){showHidden=!showHidden;render();fade();}}return;}
  if(sb&&sb.contains(t)){e.stopPropagation();e.preventDefault();if(ev==='click'){if(t.closest('[data-exq-clear]'))clearSearch();else openSearch();}}},true);});
addEventListener('keydown',function(e){if(e.key!=='/'||!visible()||(window.ttExSearch&&ttExSearch.isOpen()))return;var a=d.activeElement;
  if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable))return;e.preventDefault();openSearch();},true);

paintBar();
root=d.createElement('div');root.className='tt-ex';res.appendChild(root);
// the workspace sometimes rebuilds its own table: keep ours in place and theirs hidden
function guard(){if(!V.contains(res)){res=V.querySelector('[data-explorer-results]');if(!res)return;}
  [].slice.call(res.children).forEach(function(c){if(c!==root)c.style.display='none';});if(!res.contains(root))res.appendChild(root);}
new MutationObserver(guard).observe(res,{childList:true});new MutationObserver(guard).observe(V,{childList:true});
if(window.ttExCards)ttExCards.bind(root,{find:function(id){return D&&D.prompts.filter(function(z){return z.id===id;})[0];},D:function(){return D;},get hidden(){return showHidden;}});
if(MQ.addEventListener)MQ.addEventListener('change',function(){if(ready)render();});
// the pinned Prompt column: its divider turns solid as soon as other columns slide under it
// it turns black only while the columns move, then settles back to grey once they stop
addEventListener('scroll',function(e){var c=e.target;if(!c||!c.matches||!c.matches('.tt-ex [data-slot=table-container]'))return;
  c.toggleAttribute('data-sx',c.scrollLeft>0);},true);
root.addEventListener('click',function(e){
  if(e.target.closest('[data-card-act]'))return;
  var x=e.target.closest('[data-x]');if(x){var k=x.getAttribute('data-x');if(k==='clear')clearSearch();else{showHidden=k==='hidden';render();fade();}return;}
  var hb=e.target.closest('[data-hide]');if(hb){e.stopPropagation();var key=cur+':'+hb.getAttribute('data-hide'),tr=hb.closest('tr,.tt-xc'),nm=tr&&tr.querySelector('[data-slot=cell-entity-name] [title],[data-card-name]');
    var was=showHidden,done=function(){if(was)delete hidden[key];else hidden[key]=1;saveHidden();render();toast(was?'Back in the table':'Hidden',nm?nm.title:'',was?null:key);};
    if(tr&&tr.animate)tr.animate([{opacity:1},{opacity:0,transform:'translateX(8px)'}],{duration:160,easing:'ease-in'}).onfinish=done;else done();return;}
  var row=e.target.closest('[data-open]');if(!row||!window.ttExReplay)return;var p=D.prompts.filter(function(z){return z.id===row.getAttribute('data-open');})[0];
  if(p)ttExReplay.open(D,p,row.getAttribute('data-m')||(p.best&&p.best.k)||'chatgpt',row.getAttribute('data-view'));});
root.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('tr[data-open]'))e.target.click();});
setTab(cur);
var last=brand();
function visible(){return V.style.display!=='none'&&V.offsetParent!==null;}
function check(){if(!visible()){if(window.ttExReplay)ttExReplay.close(true);return;}if(!shown||brand()!==last){shown=true;last=brand();reveal();}}
new MutationObserver(check).observe(V,{attributes:true,attributeFilter:['style','class','hidden']});
d.addEventListener('tt-home-metrics',function(){if(window.ttExReplay)ttExReplay.close(true);D=ttExData(brand());last=brand();if(shown){ready=true;render();}});
root.innerHTML=skeleton();check();addEventListener('load',check);
})();
