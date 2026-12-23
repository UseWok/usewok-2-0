(function(){
// Strategist › Strategy: one row per content (articles and social posts together). Every cell has the same
// fixed levels: a value, a line of context, then a small visual. Every value comes from the workspace's records;
// a missing value is drawn as missing (dashed), never as a fake zero.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,d=document,DAY=864e5;
var COLS=[['content','Content',344],['keywords','Keywords & slice',196],['visuals','Visuals',160],['platforms','Platforms',160],['prompts','Prompts',124],['presence','Prompt presence',196],['status','Status',150],['activity','Latest activity',250]];
var STEPS=['Brief','Draft','Visuals','Review','Live'];
var PREF=['blog','medium','substack','x','linkedin','linkedin_article','reddit','quora','hashnode','facebook','instagram','bluesky','mastodon','tiktok','pinterest','devto'];
var esc=h.esc;
function num(v){return typeof v==='number'&&isFinite(v);}
function fmtN(n){return Number(n).toLocaleString('en-US');}
function short(v){if(!v)return '';var t=new Date(v);return isNaN(t)?'':t.toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function ago(v){var a=h.ago(v);return a?a+' ago':'';}

var SVG=function(p,cls){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(cls?' class="'+cls+'"':'')+'>'+p+'</svg>';};
var IC={quote:'<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',live:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  review:'<path d="M12 3.5l7 2.8v5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9v-5z"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',plan:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/>'};

// ---------- styles: the workspace tokens only; colours carry a meaning and nothing else ----------
var css=d.createElement('style');css.id='tt-sx-css';css.textContent=
'.tt-sx{--sx-brand:var(--brand);--sx-green:#16a34a;--sx-blue:#2563eb;--sx-amber:#d97706;--sx-red:var(--destructive,#dc2626);--sx-mute:color-mix(in oklch,var(--foreground) 6%,transparent);--sx-faint:color-mix(in oklch,var(--foreground) 22%,transparent);font-variant-numeric:tabular-nums;font-feature-settings:"cv11","ss01"}'+
'.tt-sx table{table-layout:fixed}'+
'.tt-st2-tbox.tt-sx tr>:first-child{width:344px!important;min-width:344px!important;max-width:344px!important}'+
'.tt-sx thead th{height:36px;padding:0 14px!important;font-size:11.5px;font-weight:500;color:var(--muted-foreground);letter-spacing:0}'+
'.tt-sx tbody td{height:108px;padding:12px 14px!important;vertical-align:middle;white-space:normal!important;overflow:hidden}'+
'.tt-sx tbody tr{cursor:pointer}'+
'.tt-sx-c{display:flex;flex-direction:column;justify-content:center;gap:6px;min-width:0}'+
'.tt-sx-v{font-size:13.5px;line-height:18px;font-weight:500;color:var(--foreground);min-width:0}'+
'.tt-sx-s{font-size:12px;line-height:16px;color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tt-sx-s b{font-weight:600}.tt-sx-s .is-brand{color:var(--sx-brand);font-weight:500}.tt-sx-s .is-amber{color:var(--sx-amber)}'+
// content
'.tt-sx-ent{display:flex;align-items:center;gap:12px;min-width:0}'+
'.tt-sx-cover{position:relative;flex:none;width:84px;height:56px;border-radius:7px;overflow:hidden;background:var(--muted)}'+
'.tt-sx-cover img{width:100%;height:100%;object-fit:cover;display:block}'+
'.tt-sx-cover::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgb(0 0 0/.06);pointer-events:none}'+
'.tt-sx-cover.is-empty{display:grid;place-items:center;background:transparent;border:1px dashed var(--sx-faint);font-size:11px;color:var(--muted-foreground)}.tt-sx-cover.is-empty::after{display:none}'+
'.tt-sx-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:19px;font-weight:600;color:var(--foreground);text-decoration:none;letter-spacing:-.005em}'+
'.tt-sx-title:hover{text-decoration:underline;text-underline-offset:2px}'+
// visuals
'.tt-sx-th{display:flex;gap:4px;align-items:center}'+
'.tt-sx-th>span{flex:none;width:30px;height:30px;border-radius:5px;overflow:hidden;background:var(--muted)}.tt-sx-th>span img{width:100%;height:100%;object-fit:cover;display:block}'+
'.tt-sx-th>.is-empty{background:transparent;border:1px dashed var(--sx-faint)}'+
'.tt-sx-th>.is-more{display:grid;place-items:center;font-size:11.5px;font-weight:600;color:var(--muted-foreground);background:var(--sx-mute)}'+
// platforms
'.tt-sx-pl{display:flex;gap:4px;align-items:center}'+
'.tt-sx-pi{position:relative;flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:6px;background:var(--sx-mute);color:var(--sx-faint)}'+
'.tt-sx-pi svg,.tt-sx-pi .tt-pl-ic{width:13px;height:13px}'+
'.tt-sx-pi.is-live{background:var(--foreground);color:var(--background)}'+
'.tt-sx-pi.is-sched{background:transparent;color:var(--foreground);box-shadow:inset 0 0 0 1px var(--sx-faint)}'+
'.tt-sx-pi.is-sched::after{content:"";position:absolute;top:-2px;right:-2px;width:7px;height:7px;border-radius:50%;background:var(--sx-amber);box-shadow:0 0 0 1.5px var(--background)}'+
'.tt-sx-pi.is-more{font-size:11px;font-weight:600;color:var(--muted-foreground)}'+
// real logos: a white tile with a crisp ring, full colour when live, colour with an amber dot when scheduled, faded when not planned
'.tt-sx-pl{gap:5px}.tt-sx-pi:has(.tt-sx-plg){width:28px;height:28px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--foreground) 12%,transparent),0 1px 2px rgb(0 0 0/.06)}'+
'.tt-sx-plg{width:16px;height:16px;object-fit:contain;display:block}.tt-sx-plg+.tt-pl-ic,.tt-sx-plg+svg{display:none}'+
'.tt-sx-pi:has(.tt-sx-plg):not(.is-live):not(.is-sched) .tt-sx-plg{filter:grayscale(1);opacity:.35}'+
'.tt-sx-pi.is-live:has(.tt-sx-plg){box-shadow:inset 0 0 0 1.5px color-mix(in oklch,var(--foreground) 22%,transparent),0 1px 3px rgb(0 0 0/.1)}'+
'.tt-sx-pi.is-sched:has(.tt-sx-plg){background:#fff}'+
'html.dark .tt-sx-pi:has(.tt-sx-plg){background:#fff}'+
// prompts
'.tt-sx-seg{display:flex;gap:3px}.tt-sx-seg>i{width:18px;height:5px;border-radius:3px;background:var(--sx-mute)}.tt-sx-seg>i.on{background:var(--sx-brand)}'+
// presence
'.tt-sx-pp{display:flex;align-items:center;gap:10px}.tt-sx-pp svg{flex:none;width:128px;height:34px;overflow:visible}'+
'.tt-sx-d{font-size:12.5px;font-weight:600;white-space:nowrap}.tt-sx-d.up{color:var(--sx-brand)}.tt-sx-d.down{color:var(--sx-red)}.tt-sx-d.flat{color:var(--muted-foreground)}'+
'.tt-sx-pc{position:relative;width:168px;max-width:100%;height:66px}'+
'.tt-sx-pv{position:absolute;left:0;top:0;font-size:20px;line-height:22px;font-weight:600;letter-spacing:-.01em;color:var(--foreground);font-variant-numeric:tabular-nums}'+
'.tt-sx-pg{position:absolute;left:0;right:0;bottom:0;height:36px}.tt-sx-pg svg,.tt-sx-pg>*{width:100%!important;height:36px!important;overflow:visible}'+
// status
'.tt-sx-st{display:flex;align-items:center;gap:8px}'+
'.tt-sx-pill{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;color:var(--c);background:color-mix(in oklch,var(--c) 9%,transparent)}'+
'.tt-sx-pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}'+
'.tt-sx-dt{font-size:12px;color:var(--muted-foreground);white-space:nowrap}'+
'.tt-sx-steps{display:flex;gap:3px;width:110px}.tt-sx-steps>i{flex:1;height:4px;border-radius:2px;background:var(--sx-mute)}.tt-sx-steps>i.on{background:var(--c)}'+
// activity
'.tt-sx-act{display:flex;align-items:center;gap:10px;min-width:0}'+
'.tt-sx-ai{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:6px;color:var(--c);background:color-mix(in oklch,var(--c) 11%,transparent)}.tt-sx-ai svg{width:13px;height:13px}'+
'.tt-sx-act .tt-sx-v{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
// skeleton: the same cells, with soft bars where the values appear
'.tt-sx-sk td{cursor:default}'+
// header export button: a quiet outline button, never the pink primary
'.tt-st2 .tt-st2-export{background:var(--background)!important;color:var(--foreground)!important;border:1px solid var(--border)!important;box-shadow:0 1px 2px rgb(0 0 0/.04)!important}.tt-st2 .tt-st2-export:hover{background:var(--muted)!important}.tt-st2 .tt-st2-export svg{color:var(--muted-foreground)}';
d.head.appendChild(css);

// ---------- cells ----------
function contentCell(c){var w=c.words||0,kind=c.kind==='post'?'Post':'Article',meta;
  if(!w)meta=kind+' · brief ready';
  else if(c.status==='planned')meta=kind+' · draft '+fmtN(w)+' words';
  else meta=kind+' · '+fmtN(w)+' words · '+Math.max(1,Math.round(w/230))+' min';
  var cover=c.image_url?'<span class="tt-sx-cover"><img alt="" data-src="'+esc(c.image_url)+'"></span>':'<span class="tt-sx-cover is-empty">No image yet</span>';
  return '<div class="tt-sx-ent">'+cover+'<div class="tt-sx-c"><a href="#" class="tt-sx-title" data-st-open="'+esc(c.id)+'" title="'+esc(c.title)+'">'+esc(c.title)+'</a><span class="tt-sx-s">'+esc(meta)+'</span></div></div>';}
function visualsCell(c){var v=c.visuals||[],n=Math.max(c.visual_total||0,v.length),feat=c.image_url?' · 1 featured':'',out='';
  if(!n){for(var i=0;i<3;i++)out+='<span class="is-empty"></span>';return '<div class="tt-sx-c"><div class="tt-sx-th">'+out+'</div><span class="tt-sx-s">0 body visuals'+feat+'</span></div>';}
  v.slice(0,3).forEach(function(src){out+='<span><img alt="" data-src="'+esc(src)+'"></span>';});
  if(n>3)out+='<span class="is-more">+'+(n-3)+'</span>';
  return '<div class="tt-sx-c"><div class="tt-sx-th">'+out+'</div><span class="tt-sx-s">'+n+' body'+feat+'</span></div>';}
// the platform's own full-colour logo on a white tile; the generic globe only for the brand's blog
function mark(p){var lg=p!=='blog'&&h.platformLogo(p);if(lg)return '<img class="tt-sx-plg" alt="" data-src="'+esc(lg)+'">'+h.platformMark(p);return p==='blog'?SVG('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>'):h.platformMark(p);}
function platformsCell(c,D,top){var pubs=D.pubsOf[c.id]||[],by={};
  pubs.forEach(function(p){if(!p.platform)return;var s=p.status==='live'?2:p.status==='scheduled'?1:0;by[p.platform]=Math.max(by[p.platform]||0,s);});
  var all=Object.keys(by),live=all.filter(function(k){return by[k]===2;}).length,sched=all.filter(function(k){return by[k]===1;}).length,extra=all.filter(function(k){return top.indexOf(k)<0;});
  var icons=top.map(function(k){var s=by[k],cls=s===2?' is-live':s===1?' is-sched':'',t=h.platformName(k)+(s===2?' · live':s===1?' · scheduled':' · not planned');
    return '<span class="tt-sx-pi'+cls+'" title="'+esc(t)+'" aria-label="'+esc(t)+'">'+mark(k)+'</span>';}).join('');
  if(extra.length)icons+='<span class="tt-sx-pi is-more" title="'+esc(extra.map(h.platformName).join(', '))+'">+'+extra.length+'</span>';
  var cap=all.length?live+'/'+all.length+' live'+(sched?' · <span class="is-amber">'+sched+' scheduled</span>':''):'Not published yet';
  return '<div class="tt-sx-c"><div class="tt-sx-pl" role="list" aria-label="Platforms">'+icons+'</div><span class="tt-sx-s">'+cap+'</span></div>';}
function promptsCell(c,D){var ps=D.promptsOf[c.id]||[],n=ps.length;
  if(!n)return '<div class="tt-sx-c"><span class="tt-sx-v">No prompt</span><span class="tt-sx-s">Nothing to track yet</span></div>';
  var cited={};(D.citesOf[c.id]||[]).forEach(function(s){if(s.prompt)cited[String(s.prompt).trim().toLowerCase()]=1;});
  var on=ps.map(function(p){return !!cited[String(p.prompt||'').trim().toLowerCase()];}),k=on.filter(Boolean).length;
  return '<div class="tt-sx-c" title="'+esc(ps.map(function(p,i){return (on[i]?'✓ ':'· ')+p.prompt;}).join('\n'))+'"><span class="tt-sx-v">'+n+(n===1?' prompt':' prompts')+'</span>'+
    '<div class="tt-sx-seg" role="img" aria-label="'+k+' of '+n+' prompts cited">'+on.slice(0,6).map(function(x){return '<i'+(x?' class="on"':'')+'></i>';}).join('')+'</div>'+
    '<span class="tt-sx-s">'+(k?'<span class="is-brand">'+k+' cited</span>':k+' cited')+' of '+n+'</span></div>';}

// presence: the share of scans of the linked prompts that name the brand, on one scale shared by every row
var W=128,H=34;
function y(v,max){return (H-3-Math.max(0,Math.min(1,v/max))*(H-7)).toFixed(1);}
function flat(level,max,label,sub){var yy=level==null?H/2:y(level,max);
  return '<div class="tt-sx-c"><div class="tt-sx-pp"><svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><path d="M0 '+yy+' H'+W+'" stroke="var(--sx-faint)" stroke-width="1.5" stroke-dasharray="3 4" stroke-linecap="round" fill="none"/></svg>'+(label?'<span class="tt-sx-d flat">'+label+'</span>':'')+'</div><span class="tt-sx-s">'+sub+'</span></div>';}
function curve(pre,post,max,color,id){var pubX=pre==null?0:Math.round(W*.24),n=post.length,pts=post.map(function(v,i){return [pubX+(n>1?i*(W-pubX)/(n-1):0),+y(v,max)];});
  var line=pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1];}).join(' '),last=pts[pts.length-1],g='tt-sx-g'+id;
  var s='<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+color+'" stop-opacity=".18"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs>';
  if(pre!=null)s+='<path d="M0 '+y(pre,max)+' H'+pubX+(pts[0]?' L'+pts[0][0]+' '+pts[0][1]:'')+'" stroke="var(--sx-faint)" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M'+pubX+' 1 V'+(H-1)+'" stroke="var(--sx-faint)" stroke-width="1" stroke-dasharray="2 3"/>';
  s+='<path d="'+line+' L'+last[0].toFixed(1)+' '+H+' L'+pts[0][0].toFixed(1)+' '+H+' Z" fill="url(#'+g+')"/><path d="'+line+'" stroke="'+color+'" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<circle cx="'+last[0].toFixed(1)+'" cy="'+last[1]+'" r="3" fill="var(--background)" stroke="'+color+'" stroke-width="1.75"/></svg>';return s;}
function presenceSeries(c){var ser=(c.presence_series||[]).filter(num);if(!ser.length&&num(c.presence_after))ser=[c.presence_after];return ser;}
// one label per weekly scan since publication, the last one today
function presenceDays(c,n){var now=Date.now(),pub=Date.parse(c.published_at)||now,shift=Math.max(0,pub+(n-1)*7*DAY-now),out=[];
  for(var i=0;i<n;i++)out.push(new Date(pub+i*7*DAY-shift).toLocaleDateString('en-US',{month:'short',day:'numeric'}));return out;}
// presence since publication only: the curve starts the day the content went live and reads on hover
function presenceCell(c,max,id){var live=c.status==='published',ser=live?presenceSeries(c):[];
  if(!ser.length)return flat(null,max,'',live?'Awaiting first scan':'Starts once published');
  var scans=ser.length,first=ser[0],last=ser[ser.length-1],delta=Math.round(last-first),down=delta<0,color=down?'var(--sx-red)':'var(--sx-brand)';
  // one large figure in the top-left corner of the chart, the curve set lower beneath it, no line of small text
  var svg=window.ttSpark?ttSpark.html(ser,{w:168,h:36,color:color,max:max,labels:presenceDays(c,scans),name:'Prompt presence',fmt:'pct'}):curve(null,ser,max,color,id);
  return '<div class="tt-sx-pc"><span class="tt-sx-pv">'+Math.round(last)+'%</span><div class="tt-sx-pg">'+svg+'</div></div>';}
// the Citations setting: AI citations per week since publication, on one scale shared by every row
function weekly(cites){if(!cites.length)return [];var start=Math.min.apply(null,cites.map(function(s){return Date.parse(s.scanned_at);})),n=Math.max(2,Math.ceil((Date.now()-start)/(7*DAY))),b=new Array(n).fill(0);
  cites.forEach(function(s){b[Math.min(n-1,Math.floor((Date.parse(s.scanned_at)-start)/(7*DAY)))]++;});return b;}
function citationsCell(c,D,max,id){var cites=D.citesOf[c.id]||[],w=weekly(cites);
  if(!w.length)return flat(null,max,'',c.status==='published'?'No citation yet':'Awaiting first scan');
  return '<div class="tt-sx-c"><div class="tt-sx-pp">'+curve(null,w,max,'var(--sx-brand)',id)+'<span class="tt-sx-d up">'+cites.length+'</span></div><span class="tt-sx-s">'+cites.length+(cites.length===1?' citation':' citations')+' since publish</span></div>';}

var TONE={pending_live:['Awaiting publication','var(--sx-amber)'],published:['Published','var(--sx-green)'],scheduled:['Scheduled','var(--sx-blue)'],in_review:['In review','var(--sx-amber)'],planned:['Planned','var(--muted-foreground)']};
function stepOf(c){if(c.status==='published')return 5;if(c.status==='scheduled'||c.status==='in_review')return 4;if(!c.words)return 1;return (c.visual_total||c.image_url)?3:2;}
function statusCell(c){var t=TONE[c.status]||TONE.planned,k=stepOf(c),steps='';for(var i=0;i<5;i++)steps+='<i'+(i<k?' class="on"':'')+'></i>';
  return '<div class="tt-sx-c" style="--c:'+t[1]+'"><div class="tt-sx-st"><span class="tt-sx-pill">'+t[0]+'</span><span class="tt-sx-dt">'+esc(short(ST.when(c)))+'</span></div>'+
    '<div class="tt-sx-steps" role="img" aria-label="Step '+k+' of 5">'+steps+'</div><span class="tt-sx-s">'+STEPS[k-1]+' · step '+k+'/5</span></div>';}
// the most recent thing that really happened to the content
function activityCell(c,D){var now=Date.now(),ev=null,ps=D.promptsOf[c.id]||[];
  function take(t,o){if(t&&t<=now&&(!ev||t>ev.t)){o.t=t;ev=o;}}
  (D.citesOf[c.id]||[]).forEach(function(s){var t=Date.parse(s.scanned_at),i=ps.map(function(p){return String(p.prompt||'').trim().toLowerCase();}).indexOf(String(s.prompt||'').trim().toLowerCase());
    take(t,{ic:'quote',c:'var(--sx-brand)',txt:'Cited by '+h.engineName(s.engine),sub:i>=0?'prompt '+(i+1)+'/'+ps.length:h.domain(s.url)});});
  (D.pubsOf[c.id]||[]).forEach(function(p){if(p.status==='live')take(Date.parse(p.published_at),{ic:'live',c:'var(--sx-green)',txt:'Published on '+h.platformName(p.platform),sub:h.domain(p.url)});});
  if(!ev){var up=Date.parse(c.updated_date||c.created_date)||now;
    if(c.status==='scheduled')ev={t:up,ic:'clock',c:'var(--sx-blue)',txt:'Scheduled',sub:'goes live '+short(c.scheduled_at)};
    else if(c.status==='in_review')ev={t:up,ic:'review',c:'var(--sx-amber)',txt:'Waiting for approval',sub:c.scheduled_at?'planned for '+short(c.scheduled_at):''};
    else if(c.words)ev={t:up,ic:'pen',c:'var(--sx-blue)',txt:'Draft in progress',sub:fmtN(c.words)+' words written'};
    else ev={t:Date.parse(c.created_date)||up,ic:'plan',c:'var(--muted-foreground)',txt:'Content planned',sub:ps.length?ps.length+(ps.length===1?' prompt':' prompts')+' to win':'brief ready'};}
  var when=ago(new Date(Math.min(ev.t,now)).toISOString());
  return '<div class="tt-sx-act" style="--c:'+ev.c+'"><span class="tt-sx-ai">'+SVG(IC[ev.ic])+'</span><div class="tt-sx-c"><span class="tt-sx-v" title="'+esc(ev.txt)+'">'+esc(ev.txt)+'</span><span class="tt-sx-s">'+esc([when,ev.sub].filter(Boolean).join(' · '))+'</span></div></div>';}

// keywords and slice: unchanged, the provided chips of the template
function keywordsCell(td,c){var chips=q(':scope>span',td);if(!chips)return;var groups=qa(':scope>span',chips),chipTpl=groups[0].cloneNode(true),more=q('button',chips),all=(c.keywords||[]).concat(c.slice?[c.slice]:[]);
  h.icon(q('[data-slot=tooltip-trigger]',chipTpl),'hash');
  chips.innerHTML='';all.slice(0,2).forEach(function(k,i){var g=chipTpl.cloneNode(true);q('[data-slot=tooltip-trigger] span',g).textContent=k;q('[data-slot=tooltip-trigger]',g).title=k;if(i===1&&all.length>2&&more){more.textContent='+'+(all.length-2);more.classList.add('tt-st2-kmore');more.setAttribute('aria-label',(all.length-2)+' more: '+all.slice(2).join(', '));more.title=all.slice(2).join(', ');g.appendChild(more);}chips.appendChild(g);});
  if(!all.length)chips.innerHTML='<span class="tt-sx-s">No keyword yet</span>';}

// ---------- header icons: one bold glyph per column, the Explorer header's size and placement ----------
var HI={content:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  keywords:'<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  visuals:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/>',
  platforms:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  prompts:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>',
  presence:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',citations:'<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',
  status:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>'};
function thLabel(k,label){return '<span class="tt-sx-h">'+(HI[k]?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+HI[k]+'</svg>':'')+'<span>'+esc(label)+'</span></span>';}
(function(){var s=document.createElement('style');s.textContent='.tt-sx-h{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-width:0}.tt-sx-h>svg{flex:none;width:15px;height:15px;color:var(--muted-foreground)}.tt-sx-h>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';document.head.appendChild(s);})();

// ---------- phones (under 768px): the reference's compact list in place of the table ----------
// one row per content: its cover as a small rounded tile, the title, where it lives and its status, then two figures
// on the right (AI presence and citations), exactly like the mobile Brandtracker list.
(function(){var s=document.createElement('style');s.textContent=
  '.tt-sxm{display:none;border:1px solid var(--border);border-radius:var(--card-radius,12px);background:var(--card);overflow:hidden;margin:0;padding:0;list-style:none}'+
  '@media (max-width:767px){.tt-sxm{display:block}.tt-st2-twrap:has(.tt-sx),[data-slot=table-container].tt-sx{display:none!important}}'+
  '.tt-sxm li{border-bottom:1px solid var(--border)}.tt-sxm li:last-child{border-bottom:0}'+
  '.tt-sxm button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-width:0;min-height:64px;padding:8px 12px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .1s,transform .1s}'+
  '.tt-sxm button:active{transform:scale(.99);background:color-mix(in oklch,var(--muted) 60%,transparent)}.tt-sxm button:focus-visible{box-shadow:inset 0 0 0 2px var(--ring)}'+
  '.tt-sxm__im{flex:none;width:32px;height:32px;border-radius:8px;overflow:hidden;background:var(--muted);box-shadow:0 0 0 1px color-mix(in oklch,var(--border) 70%,transparent)}.tt-sxm__im img{display:block;width:100%;height:100%;object-fit:cover}'+
  '.tt-sxm__t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}'+
  '.tt-sxm__n{font-size:13px;line-height:18px;font-weight:500;color:var(--foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-sxm__s{display:flex;align-items:center;gap:4px;min-width:0;font-size:11.5px;line-height:16px;font-weight:600;color:var(--muted-foreground)}.tt-sxm__s>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-sxm__s>span{flex:none}'+
  '.tt-sxm__k{flex:none;display:flex;align-items:center;gap:10px;font-size:11.5px;color:var(--muted-foreground);font-variant-numeric:tabular-nums}.tt-sxm__k>span{display:flex;align-items:center;gap:4px}.tt-sxm__k svg{width:14px;height:14px}';
  document.head.appendChild(s);})();
var MI={pres:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
  cite:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/></svg>'};
function mobileList(rows,D){var ul=document.createElement('ul');ul.className='tt-sxm';ul.setAttribute('role','list');ul.setAttribute('aria-label','Strategy contents');
  ul.innerHTML=rows.map(function(c){var pub=ST.canonical(c),plat=c.primary_platform||(pub&&pub.platform),where=pub&&pub.url?h.domain(pub.url):(plat?h.platformName(plat):(c.kind==='post'?'Post':'Article')),
    pres=typeof c.presence_after==='number'?Math.round(c.presence_after)+'%':'—',n=(D.citesOf[c.id]||[]).length,st=ST.STATUS[c.status]||c.status||'';
    return '<li role=listitem><button type=button data-st-open="'+esc(c.id)+'" aria-label="'+esc(c.title+', '+where+', '+st)+'"><span class=tt-sxm__im>'+(c.image_url?'<img alt="" loading=lazy data-src="'+esc(c.image_url)+'">':'')+'</span>'+
      '<span class=tt-sxm__t><span class=tt-sxm__n>'+esc(c.title)+'</span><span class=tt-sxm__s><span>'+esc(where)+'</span><span aria-hidden=true>·</span><span>'+esc(st)+'</span></span></span>'+
      '<span class=tt-sxm__k aria-hidden=true><span title="AI presence">'+MI.pres+pres+'</span><span title="Citations">'+MI.cite+n+'</span></span></button></li>';}).join('');
  [].forEach.call(ul.querySelectorAll('img[data-src]'),function(img){var s=img.getAttribute('data-src');img.removeAttribute('data-src');h.setImg(img,s,'');img.onerror=function(){img.remove();};});
  return ul;}

// ---------- the table shell: the provided table, container and header, with this table's columns ----------
function shell(){var t=h.tpl('p-strategy');if(!t)return null;var table=q('table',t),ths=qa('thead th',table),tr=q('tbody tr',table),tds=qa(':scope>td',tr);
  var P={t:t,table:table,thPin:ths[0].cloneNode(false),th:ths[1].cloneNode(false),tdPin:tds[0].cloneNode(false),td:tds[1].cloneNode(false),kw:tds[1].cloneNode(true),tr:tr.cloneNode(false)};
  q('caption',table).textContent='Strategy contents';
  var hr=q('thead tr',table),box=table.closest('[data-slot=table-container]');if(box)box.classList.add('tt-sx');
  hr.innerHTML='';COLS.forEach(function(c,i){var th=(i?P.th:P.thPin).cloneNode(false);th.setAttribute('data-k',c[0]);th.style.width=th.style.minWidth=th.style.maxWidth=c[2]+'px';
    var cit=c[0]==='presence'&&(ST.view||{}).metric==='citations';th.innerHTML=thLabel(cit?'citations':c[0],cit?'AI citations':c[1]);hr.appendChild(th);});
  q('tbody',table).innerHTML='';return P;}
function cell(P,i){var td=(i?P.td:P.tdPin).cloneNode(false);td.setAttribute('data-k',COLS[i][0]);td.style.width=td.style.minWidth=td.style.maxWidth=COLS[i][2]+'px';return td;}

ST.tabs.strategy=function(panel,D){var P=shell();if(!P)return;var body=q('tbody',P.table),V=ST.view||{},cit=V.metric==='citations';
  var rows=ST.order(D.contents.filter(ST.match));
  // the five platforms used most by this workspace, in a fixed order, so every row reads the same way
  var cnt={};D.publications.forEach(function(p){if(p.platform)cnt[p.platform]=(cnt[p.platform]||0)+1;});
  var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]||PREF.indexOf(a)-PREF.indexOf(b);}).slice(0,5).sort(function(a,b){var x=PREF.indexOf(a),z=PREF.indexOf(b);return (x<0?99:x)-(z<0?99:z);});
  if(!top.length)top=PREF.slice(0,5);
  // one scale for every curve, so rows can be compared
  var max=10;rows.forEach(function(c){var vals=cit?weekly(D.citesOf[c.id]||[]):presenceSeries(c);vals.forEach(function(v){if(v>max)max=v;});});
  max=Math.ceil(max/5)*5;
  rows.forEach(function(c,ri){var tr=P.tr.cloneNode(false);tr.setAttribute('data-st-id',c.id);
    var html=[contentCell(c),null,visualsCell(c),platformsCell(c,D,top),promptsCell(c,D),cit?citationsCell(c,D,max,ri):presenceCell(c,max,ri),statusCell(c),activityCell(c,D)];
    html.forEach(function(x,i){var td=cell(P,i);if(i===1){var kw=P.kw.cloneNode(true);td.innerHTML=kw.innerHTML;keywordsCell(td,c);}else td.innerHTML=x;tr.appendChild(td);});
    qa('img[data-src]',tr).forEach(function(img){var s=img.getAttribute('data-src');img.removeAttribute('data-src');h.setImg(img,s,'');img.onerror=function(){var p=img.parentNode;img.remove();if(img.classList.contains('tt-sx-plg'))return;if(p&&p.classList.contains('tt-sx-cover')){p.classList.add('is-empty');p.textContent='No image yet';}else if(p)p.classList.add('is-empty');};});
    body.appendChild(tr);});
  if(ST.applyCols)ST.applyCols(P.table);
  panel.innerHTML='';panel.appendChild(P.t);if(rows.length)panel.appendChild(mobileList(rows,D));
  if(ST.tableInit)ST.tableInit(P.table);
  if(!rows.length)ST.note(panel,ST.S.q.trim()?'No content matches your search.':'Add contents to populate this folder.',ST.S.q.trim()?'Try another keyword or prompt.':'Right click a content, then Move to folder.');
  panel.onclick=function(e){
    var o=e.target.closest('[data-st-open]');if(o){e.preventDefault();if(ST.openContent)ST.openContent(o.getAttribute('data-st-open'));return;}
    var tr=e.target.closest('tr[data-st-id]');if(tr&&!e.target.closest('button,a[target=_blank],input,select,textarea')){e.preventDefault();if(ST.openContent)ST.openContent(tr.getAttribute('data-st-id'));}};
};

// ---------- loading: this very table, same columns, widths and row height, with soft bars in place of the values ----------
ST.strategySkeleton=function(sk){var r=function(n,f){var o='';for(var i=0;i<n;i++)o+=f(i);return o;};
  var c=function(a,b,v){return '<div class="tt-sx-c">'+a+(v||'')+(b||'')+'</div>';};
  var cells=[function(i){return '<div class="tt-sx-ent">'+sk('84px',56,'border-radius:7px')+c(sk((86-i%3*14)+'%',13),sk('58%',11),sk((60-i%2*20)+'%',13))+'</div>';},
    function(){return c(sk('78%',12),sk('46%',18,'border-radius:6px'));},
    function(){return c('<div class="tt-sx-th">'+r(3,function(){return sk('30px',30,'border-radius:5px');})+'</div>',sk('70%',11));},
    function(){return c('<div class="tt-sx-pl">'+r(5,function(){return sk('24px',24,'border-radius:6px');})+'</div>',sk('64%',11));},
    function(){return c(sk('62%',13),sk('70%',11),'<div class="tt-sx-seg">'+r(3,function(){return sk('18px',5,'border-radius:3px');})+'</div>');},
    function(){return c('<div class="tt-sx-pp">'+sk('128px',34,'border-radius:6px')+'</div>',sk('72%',11));},
    function(){return c('<div class="tt-sx-st">'+sk('78px',22)+sk('36px',11)+'</div>',sk('60%',11),'<div class="tt-sx-steps">'+r(5,function(){return sk('100%',4,'flex:1');})+'</div>');},
    function(){return '<div class="tt-sx-act">'+sk('24px',24,'border-radius:6px')+c(sk('70%',13),sk('54%',11))+'</div>';}];
  return '<div class="tt-st2-twrap"><div class="tt-st2-tbox tt-sx" style="border:1px solid var(--border);border-radius:12px;overflow:hidden"><table style="border-collapse:separate;border-spacing:0;min-width:100%;table-layout:fixed"><thead><tr>'+
    COLS.map(function(col,j){return '<th style="width:'+col[2]+'px;min-width:'+col[2]+'px;background:var(--muted);text-align:left;white-space:nowrap;border-bottom:1px solid var(--border)">'+thLabel(col[0],col[1])+'</th>';}).join('')+
    '</tr></thead><tbody class="tt-sx-sk">'+r(7,function(i){return '<tr>'+COLS.map(function(col,j){return '<td style="width:'+col[2]+'px;min-width:'+col[2]+'px'+(i<6?';border-bottom:1px solid var(--border)':'')+'">'+cells[j](i)+'</td>';}).join('')+'</tr>';})+'</tbody></table></div></div>';};
})();
