(function(){
// Explorer › Prompts: the table's cells (Prompt, Visibility, Engines, Avg. rank, Sources cited, Competitors named,
// What we do about it), read only from the stored answers (p.observations) and the Strategist contents linked to each prompt.
if(window.ttExPrompts)return;
var d=document,RUNS=30,STRAT=null,STRAT_WS=null,STRAT_BUSY=false;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p,w){return '<svg viewBox="0 0 24 24" width="'+(w||14)+'" height="'+(w||14)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var I={msg:S('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),eye:S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  spark:S('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
  trophy:S('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
  link:S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  users:S('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14a6.5 6.5 0 0 1 3 6"/>'),
  target:S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  doc:S('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',13),
  check:S('<path d="m5 12.5 4.5 4.5L19 7.5"/>',15),clock:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',15),
  plus:S('<path d="M12 5v14M5 12h14"/>',15),pen:S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',15)};
var INT={disc:S('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',12),price:S('<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10h9M4 14h9"/>',12),
  comp:S('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',12),prob:S('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',12),
  brand:S('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',12)};
var STAT={c:['Cited','ok'],r:['Cited with caveat','warn'],m:['Mentioned, not cited','warn'],n:['Not mentioned','off'],f:['Failed','bad'],u:['No data yet','off']};
var PFX=[['google',/^(google-ai-mode|ai-mode|google-ai)/],['chatgpt',/^(gpt-|o[134]-|chatgpt)/],['gemini',/^gemini-/],['copilot',/^copilot/],['grok',/^grok-/],['perplexity',/^sonar/],['claude',/^claude-/]];
function keyOf(model){var n=String(model||'').split('/').pop();for(var i=0;i<PFX.length;i++)if(PFX[i][1].test(n))return PFX[i][0];return '';}
function day(iso){var t=new Date(iso);return isNaN(t)?'':t.toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function logo(dom){return '/api/logo?domain='+encodeURIComponent(dom);}
function r1(v){return Math.round(v*10)/10;}

// ---------- the runs of one prompt: every engine's answer of one scan, the newest 30 ----------
function runsOf(p,D){if(p.__runs)return p.__runs;var keys={},by={};D.models.forEach(function(m){keys[m.k]=1;});
  (p.observations||[]).forEach(function(o){var k=keyOf(o.model);if(!keys[k]||o.status!=='ok'||typeof o.mentions_brand!=='boolean')return;
    var id=o.run_id||String(o.created_at||'').slice(0,13),r=by[id]||(by[id]={at:o.created_at,obs:[]});if(String(o.created_at)>String(r.at))r.at=o.created_at;r.obs.push({k:k,o:o});});
  var runs=Object.keys(by).map(function(id){var r=by[id],named={},pos=null,best=null;
    r.obs.forEach(function(x){if(x.o.mentions_brand){named[x.k]=1;var ps=x.o.position;if(typeof ps==='number'&&ps>0&&(pos==null||ps<pos)){pos=ps;best=x.k;}}});
    return {at:r.at,obs:r.obs,named:Object.keys(named).length,pos:pos,best:best};}).sort(function(a,b){return String(a.at).localeCompare(String(b.at));}).slice(-RUNS);
  return (p.__runs=runs);}

// ---------- the Strategist contents that target each prompt ----------
function strat(){var st=window.ttST&&ttST.S&&ttST.S.data;if(st)return st;return STRAT;}
function loadStrat(){var w=window.ttWS&&ttWS.cur&&ttWS.cur(),t=typeof window.ttToken==='function'?ttToken():null;if(!w||!t||STRAT_BUSY||(STRAT&&STRAT_WS===w.id))return;
  STRAT_BUSY=true;fetch('/api/strategist?ws='+encodeURIComponent(w.id),{cache:'no-store',headers:{authorization:'Bearer '+t}}).then(function(r){return r.ok?r.json():null;})
    .then(function(v){STRAT_BUSY=false;if(!v||!v.contents)return;STRAT=v;STRAT_WS=w.id;d.dispatchEvent(new Event('tt-ex-prompts-data'));},function(){STRAT_BUSY=false;});}
function contentsFor(p){var v=strat();if(!v||!v.contents)return null;var t=String(p.t||'').split('\n')[0].trim().toLowerCase(),ids={};
  (v.prompts||[]).forEach(function(x){if(String(x.prompt||'').trim().toLowerCase()===t)ids[x.content_id]=1;});
  return v.contents.filter(function(c){return ids[c.id];});}

// ---------- cells ----------
function promptCell(p,D){var s=STAT[p.verdict]||STAT.u,cs=contentsFor(p),t=window.ttPromptEdit?ttPromptEdit.wording(p.t):p.t;
  return '<div class=tt-xp-p><p class=tt-xp-q title="'+esc(t)+'">'+esc(t)+'</p><div class=tt-xp-tags><span class=tt-xp-int>'+(INT[p.intent]||INT.disc)+esc(D.intent[p.intent]||'Discovery')+'</span>'+
    '<span class=tt-xp-st data-s='+s[1]+'><i></i>'+s[0]+'</span>'+(cs&&cs.length?'<span class=tt-xp-meta>'+I.doc+cs.length+'</span>':'')+'</div></div>';}
function visCell(p,D){var runs=runsOf(p,D),n=runs.length,hit=runs.filter(function(r){return r.named>0;}).length,pct=n?Math.round(hit/n*100):0;
  var avg=runs.map(function(r,i){var a=runs.slice(Math.max(0,i-2),i+1);return r1(a.reduce(function(s,x){return s+x.named;},0)/a.length);});
  var ch=hit&&window.ttSpark?ttSpark.html(avg,{w:128,h:28,color:'var(--brand,#7c5cff)',max:D.models.length,labels:runs.map(function(r){return day(r.at);}),name:'Engines naming you'}):(window.ttSpark?ttSpark.html([],{w:128,h:28}):'');
  // the Strategist's chart cell: one large figure top left, the curve beneath it
  return pc(n?pct+'%':'—',!hit,ch);}
function pc(v,mute,ch){return '<div class=tt-xp-pc><span class="tt-xp-pv'+(mute?' is-mute':'')+'">'+v+'</span><div class=tt-xp-pg>'+ch+'</div></div>';}
function mlogo(k){return k==='copilot'?'/models/copilot.svg':k==='google'?'/models/google-ai.svg':'/models/'+k+'.png';}
function engCell(p,D){var on=0,tiles=D.models.map(function(m){var v=(p.res[m.k]||{}).v,y=v==='c'||v==='r'||v==='m';if(y)on++;
    return '<span class=tt-xp-e'+(y?' data-on':'')+' title="'+esc(m.n+(y?' · names you':' · does not name you'))+'"><img src="'+mlogo(m.k)+'" alt="'+esc(m.n)+'"></span>';}).join('');
  return '<div class=tt-xp-c><span class="tt-xp-big'+(on?'':' is-mute')+'">'+on+'<span class=tt-xp-of>/'+D.models.length+'</span></span><span class=tt-xp-eng>'+tiles+'</span><span class=tt-xp-s>engines name you</span></div>';}
function rankCell(p,D){var runs=runsOf(p,D),rk=runs.filter(function(r){return r.pos!=null;});
  if(!rk.length)return pc('—',true,window.ttSpark?ttSpark.html([],{w:128,h:28}):'');
  var vals=rk.map(function(r){return r.pos;}),avg=p.rank!=null?p.rank:r1(vals.reduce(function(a,b){return a+b;},0)/vals.length);
  return pc('#'+r1(avg),false,window.ttSpark?ttSpark.html(vals,{w:128,h:28,color:'#16a34a',invert:true,max:Math.max(3,Math.max.apply(0,vals)),labels:rk.map(function(r){return day(r.at);}),name:'Rank',fmt:'rank'}):'');}
function srcCell(p,D){var runs=runsOf(p,D),cnt={},url={},own=D.domain||'';
  runs.forEach(function(r){r.obs.forEach(function(x){(x.o.citations||[]).forEach(function(c){if(!c||!c.domain)return;cnt[c.domain]=(cnt[c.domain]||0)+1;url[c.domain]=url[c.domain]||c.url;});});});
  var list=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]||a.localeCompare(b);});
  if(!list.length)return '<div class=tt-xp-c><span class=tt-xp-s>No source cited yet</span></div>';
  var isOwn=function(x){return own&&(x===own||x.slice(-own.length-1)==='.'+own);};
  var tiles=list.slice(0,3).map(function(x){return '<span class=tt-xp-t title="'+esc(url[x]||x)+'"><img class=tt-xp-img src="'+logo(x)+'" alt="" data-i="'+esc(x.charAt(0).toUpperCase())+'">'+(isOwn(x)?'<span class=tt-xp-you>You</span>':'')+'</span>';}).join('');
  if(list.length>3)tiles+='<span class="tt-xp-t is-more" title="'+esc(list.slice(3).join('\n'))+'">+'+(list.length-3)+'</span>';
  return '<div class="tt-xp-c tt-xp-src"><span class=tt-xp-tiles>'+tiles+'</span><span class=tt-xp-s>Top <b>'+esc(list[0])+'</b> · '+list.length+' sources</span></div>';}
function rivalsOf(p,D){var runs=runsOf(p,D),seen={},names={};(D.comps||[]).forEach(function(c){names[c.k]=c.n;});(p.rivals||[]).forEach(function(c){names[c.k]=c.n;});
  runs.forEach(function(r,i){r.obs.forEach(function(x){var c=x.o.competitor_domain;if(!c||c===D.domain)return;(seen[c]=seen[c]||{})[i]=1;});});
  return Object.keys(seen).map(function(k){return {k:k,n:names[k]||k.split('.')[0].replace(/^./,function(c){return c.toUpperCase();}),v:Object.keys(seen[k]).length,of:runs.length};})
    .sort(function(a,b){return b.v-a.v||a.n.localeCompare(b.n);});}
function cmpRow(c,cls){return '<div class="'+cls+'"><span class=tt-xp-cl><img class=tt-xp-img src="'+logo(c.k)+'" alt="" data-i="'+esc(c.n.charAt(0))+'"></span><span class=tt-xp-cn>'+esc(c.n)+'</span>'+
  '<span class=tt-xp-cv><b>'+c.v+'</b>/'+c.of+'</span><span class=tt-xp-bar><i style="width:'+(c.of?Math.round(c.v/c.of*100):0)+'%"></i></span></div>';}
function cmpCell(p,D){var list=rivalsOf(p,D);if(!list.length)return '<div class=tt-xp-c><span class=tt-xp-s>No competitor named</span></div>';
  return '<div class=tt-xp-cmp>'+list.slice(0,2).map(function(c){return cmpRow(c,'tt-xp-cr');}).join('')+
    (list.length>2?'<button type=button class=tt-xp-more data-card-act data-cmp-more="'+esc(p.id)+'" aria-label="See all '+list.length+' competitors">+'+(list.length-2)+' more</button>':'')+'</div>';}
function actCell(p,D){var cs=contentsFor(p);if(!cs)return '<div class=tt-xp-c><span class=tt-xp-s>Loading contents…</span></div>';
  var rank={published:0,scheduled:1,in_review:2,planned:3},c=cs.slice().sort(function(a,b){return (rank[a.status]||9)-(rank[b.status]||9);})[0],k,t,s;
  if(!c){k='gap';t='Gap · no page answers this';s='No content targets this prompt yet';}
  else{var kind=c.kind==='post'?'Post':'Article',ser=(c.presence_series||[]).filter(function(v){return typeof v==='number';});
    if(c.status==='published'){k='live';t=kind+' live since '+day(c.published_at);s=ser.length>1?(ser[ser.length-1]-ser[0]>=0?'+':'−')+Math.abs(Math.round(ser[ser.length-1]-ser[0]))+' pts presence since publish':c.title;}
    else if(c.status==='scheduled'){k='sched';t=c.title+' · '+day(c.scheduled_at);s='Scheduled';}
    else if(c.status==='in_review'){k='sched';t=c.title;s='Awaiting approval';}
    else{k='draft';t=c.title;s='In writing';}}
  var ic={live:I.check,sched:I.clock,gap:I.plus,draft:I.pen}[k];
  return '<div class=tt-xp-act title="'+esc(s)+'"><span class=tt-xp-ai data-k='+k+'>'+ic+'</span><span class=tt-xp-at><b>'+esc(t)+'</b></span></div>';}

// ---------- the competitor list of a prompt, in the dark card of the workspace ----------
var pop=null,popFor=null;
function closePop(){if(pop){pop.remove();pop=null;popFor=null;}}
function openPop(btn,D){var id=btn.getAttribute('data-cmp-more');if(popFor===btn){closePop();return;}closePop();
  var p=D.prompts.filter(function(x){return x.id===id;})[0];if(!p)return;var list=rivalsOf(p,D);
  pop=d.createElement('div');pop.className='tt-xp-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Competitors named');popFor=btn;
  pop.innerHTML='<p class=tt-xp-pop__h><span>Competitors named</span><span>'+list.length+'</span></p>'+list.map(function(c){return cmpRow(c,'tt-xp-pr');}).join('');
  d.body.appendChild(pop);var r=btn.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-h-8;if(y<8)y=r.bottom+8;
  pop.style.left=x+'px';pop.style.top=y+'px';}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cmp-more]');if(b&&window.ttExData){e.stopPropagation();openPop(b,window.__ttExD||ttExData());return;}if(pop&&!pop.contains(e.target))closePop();},true);
d.addEventListener('keydown',function(e){if(e.key==='Escape')closePop();});addEventListener('scroll',closePop,true);addEventListener('resize',closePop);
// a logo that cannot load leaves its initial in the tile
d.addEventListener('error',function(e){var im=e.target;if(!im||!im.classList||!im.classList.contains('tt-xp-img'))return;var s=d.createElement('span');s.className='tt-xp-ini';s.textContent=im.getAttribute('data-i')||'?';im.replaceWith(s);},true);

function def(D){window.__ttExD=D;loadStrat();
  // the Strategist's column widths: 344 for the entity, 196 for a chart, 160–196 for the rest
  return {cols:[['Prompt',I.msg,344],['Visibility · '+RUNS+' runs',I.eye,196],['Engines',I.spark,176],['Avg. rank',I.trophy,196],['Sources cited',I.link,176],['Competitors named',I.users,196],['What we do about it',I.target,236]],
    rows:D.prompts.map(function(p){return {id:p.id,m:mf(p),p:p,key:p.id,text:p.t,cells:[promptCell(p,D),visCell(p,D),engCell(p,D),rankCell(p,D),srcCell(p,D),cmpCell(p,D),actCell(p,D)]};})
      .sort(function(a,b){var x=runsOf(a.p,D),y=runsOf(b.p,D),f=function(r){return r.length?r.filter(function(z){return z.named>0;}).length/r.length:-1;};return f(y)-f(x);})};
  function mf(p){return p.best?p.best.k:(D.models[0]||{}).k;}}
function foot(D){var last='';D.prompts.forEach(function(p){runsOf(p,D).forEach(function(r){if(String(r.at)>last)last=String(r.at);});});
  var t=last?new Date(last).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';
  return '<div class=tt-xp-foot><span>Visibility line = engines naming you per run, 3-run average, last '+RUNS+' runs (oldest left) · rank line: top = #1 · “You” = your domain · greyed engines = not naming you</span>'+(t?'<span>Last run '+esc(t)+'</span>':'')+'</div>';}

var st=d.createElement('style');st.textContent=
  // Keep the live table at the dimensions of its loading skeleton.
  '.tt-ex[data-tab=prompts] table td{white-space:normal!important;overflow:hidden}.tt-ex[data-tab=prompts] table th{height:36px;padding-inline:12px!important;font-size:11.5px}'+
  '.tt-ex[data-tab=prompts] table thead tr,.tt-ex[data-tab=prompts] table thead th{height:36px!important;max-height:36px}'+
  // the chart cell of the Strategist, to the pixel: 168×66 box, 20px figure top left, 36px curve at the bottom
  '.tt-xp-pc{position:relative;width:128px;max-width:100%;height:52px}.tt-xp-pv{position:absolute;left:0;top:0;font-size:20px;line-height:22px;font-weight:600;letter-spacing:-.01em;color:var(--foreground);font-variant-numeric:tabular-nums}.tt-xp-pv.is-mute{color:var(--muted-foreground);opacity:.6}'+
  '.tt-xp-pg .tt-sp__end{display:none}.tt-xp-pg{position:absolute;left:0;right:0;bottom:0;height:28px}.tt-xp-pg svg,.tt-xp-pg>*{width:100%!important;height:28px!important;overflow:visible}'+
  '.tt-ex[data-tab=prompts] .tt-xp-c{gap:6px}.tt-ex[data-tab=prompts] .tt-xp-big{font-size:13.5px;line-height:18px;font-weight:500;gap:6px}.tt-ex[data-tab=prompts] .tt-xp-big em{font-size:12px}.tt-ex[data-tab=prompts] .tt-xp-of{font-size:13px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-s,.tt-ex[data-tab=prompts] .tt-xp-meta,.tt-ex[data-tab=prompts] .tt-xp-int,.tt-ex[data-tab=prompts] .tt-xp-st{font-size:12px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-t{width:30px;height:30px;border-radius:7px}.tt-ex[data-tab=prompts] .tt-xp-t img{width:18px;height:18px}.tt-ex[data-tab=prompts] .tt-xp-tiles{gap:4px;padding-bottom:4px}.tt-ex[data-tab=prompts] .tt-xp-t.is-more{font-size:11.5px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-you{font-size:8.5px;line-height:11px;bottom:-6px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-cmp{gap:6px}.tt-ex[data-tab=prompts] .tt-xp-cn{font-size:13px}.tt-ex[data-tab=prompts] .tt-xp-cv{font-size:12px}.tt-ex[data-tab=prompts] .tt-xp-cr{row-gap:3px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-at b{font-size:13.5px}.tt-ex[data-tab=prompts] .tt-xp-at span{font-size:12px}.tt-ex[data-tab=prompts] .tt-xp-ai{width:24px;height:24px;border-radius:6px}'+
  '.tt-xp-p{display:flex;flex-direction:column;gap:6px;min-width:0}.tt-xp-q{margin:0;font-size:14px;line-height:19px;font-weight:600;color:var(--foreground);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
  '.tt-xp-tags{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.tt-xp-int{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border:1px solid var(--border);border-radius:999px;font-size:12.5px;font-weight:500;color:var(--foreground)}.tt-xp-int svg{color:var(--muted-foreground)}'+
  '.tt-xp-st{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500}.tt-xp-st i{width:6px;height:6px;border-radius:999px;background:currentColor}'+
  '.tt-xp-st[data-s=edit]{color:#7653d8}html.dark .tt-xp-st[data-s=edit]{color:#a88aff}.tt-xp-st[data-s=ok]{color:#16a34a}.tt-xp-st[data-s=warn]{color:#d97706}.tt-xp-st[data-s=off]{color:var(--muted-foreground)}.tt-xp-st[data-s=bad]{color:var(--destructive,#e5484d)}'+
  '.tt-xp-meta{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:var(--muted-foreground)}'+
  '.tt-xp-c{display:flex;flex-direction:column;gap:8px;min-width:0}.tt-xp-big{display:flex;align-items:baseline;gap:8px;font-size:20px;line-height:1.1;font-weight:600;color:var(--foreground);font-variant-numeric:tabular-nums}.tt-xp-big.is-mute{color:var(--muted-foreground);opacity:.6}'+
  '.tt-xp-big em{font-style:normal;font-size:12.5px;font-weight:600;color:var(--muted-foreground)}.tt-xp-big em.up{color:#16a34a}.tt-xp-big em.down{color:var(--destructive,#e5484d)}.tt-xp-of{font-size:15px;font-weight:500;color:var(--muted-foreground)}'+
  '.tt-xp-s{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;line-height:1.35;color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.tt-xp-s b{font-weight:600;color:var(--foreground)}.tt-xp-s.is-you{color:var(--brand,#7c5cff);font-weight:500}'+
  '.tt-xp-eng{display:flex;gap:4px;flex-wrap:wrap}.tt-xp-e{display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:var(--muted);box-shadow:inset 0 0 0 1px var(--border)}.tt-xp-e img{width:15px;height:15px;object-fit:contain;filter:grayscale(1);opacity:.4}'+
  '.tt-xp-e[data-on]{background:#fff}.tt-xp-e[data-on] img{filter:none;opacity:1}'+
  '.tt-xp-tiles{display:flex;gap:6px;padding-bottom:6px}.tt-xp-t{position:relative;display:grid;place-items:center;width:46px;height:46px;flex:none;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1px var(--border)}.tt-xp-t img{width:26px;height:26px;object-fit:contain;border-radius:4px}'+
  '.tt-xp-t.is-more{background:var(--muted);font-size:13px;font-weight:600;color:var(--muted-foreground)}'+
  '.tt-xp-you{position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);padding:0 5px;border-radius:999px;background:var(--background);border:1px solid var(--brand,#7c5cff);color:var(--brand,#7c5cff);font-size:9.5px;font-weight:600;line-height:13px}'+
  '.tt-xp-ini{display:grid;place-items:center;width:100%;height:100%;font-size:13px;font-weight:600;color:var(--muted-foreground)}'+
  '.tt-xp-cmp{display:flex;flex-direction:column;gap:10px;min-width:0}.tt-xp-cr,.tt-xp-pr{display:grid;grid-template-columns:24px minmax(0,1fr) auto;column-gap:9px;row-gap:5px;align-items:center}'+
  '.tt-xp-cl{grid-row:span 2;display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#fff;box-shadow:inset 0 0 0 1px var(--border);overflow:hidden}.tt-xp-cl img{width:16px;height:16px;object-fit:contain}'+
  '.tt-xp-cn{font-size:13.5px;font-weight:500;color:var(--foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tt-xp-cv{font-size:12.5px;color:var(--muted-foreground);font-variant-numeric:tabular-nums}.tt-xp-cv b{font-weight:600;color:var(--foreground)}'+
  '.tt-xp-bar{grid-column:2/4;height:4px;border-radius:999px;background:color-mix(in oklch,var(--foreground) 8%,transparent);overflow:hidden}.tt-xp-bar i{display:block;height:100%;border-radius:inherit;background:color-mix(in oklch,var(--foreground) 40%,var(--brand));opacity:.48}'+
  '.tt-xp-more{all:unset;cursor:pointer;align-self:flex-start;height:24px;padding:0 9px;border-radius:999px;border:1px solid var(--border);font-size:12px;font-weight:500;color:var(--muted-foreground)}.tt-xp-more:hover{color:var(--foreground);background:var(--muted)}.tt-xp-more:focus-visible{outline:2px solid var(--ring)}'+
  '.tt-xp-act{display:flex;gap:11px;align-items:flex-start;min-width:0}.tt-xp-ai{display:grid;place-items:center;width:30px;height:30px;flex:none;border-radius:9px}'+
  '.tt-xp-ai[data-k=live]{background:#16a34a1a;color:#16a34a}.tt-xp-ai[data-k=sched]{background:#d977061a;color:#d97706}.tt-xp-ai[data-k=gap]{background:color-mix(in oklch,var(--destructive,#e5484d) 12%,transparent);color:var(--destructive,#e5484d)}.tt-xp-ai[data-k=draft]{background:#2563eb1a;color:#2563eb}'+
  '.tt-xp-at{display:flex;flex-direction:column;gap:3px;min-width:0}.tt-xp-at b{font-size:14px;font-weight:600;line-height:1.3;color:var(--foreground)}.tt-xp-at span{font-size:12.5px;line-height:1.35;color:var(--muted-foreground)}'+
  '.tt-xp-foot{display:flex;justify-content:space-between;gap:16px;padding:12px 4px 0;font-size:12.5px;line-height:1.4;color:var(--muted-foreground)}.tt-xp-foot span:last-child{white-space:nowrap}'+
  '.tt-xp-pop{position:fixed;z-index:2147483200;width:280px;max-height:min(360px,calc(100dvh - 16px));overflow-y:auto;padding:10px 12px;border-radius:8px;background:#1f1f22;color:#fafafa;box-shadow:inset 0 0 0 1px #ffffff1f;font:500 13px/1.3 var(--default-font-family,Inter,system-ui,sans-serif);display:flex;flex-direction:column;gap:10px}'+
  // every cell fits the 108px row: small tiles, one line of tags, two competitors
  '.tt-ex[data-tab=prompts] .tt-xp-tags{gap:8px;flex-wrap:nowrap;min-width:0}.tt-ex[data-tab=prompts] .tt-xp-int{height:22px;padding:0 8px;font-size:12px}.tt-ex[data-tab=prompts] .tt-xp-int svg{width:12px;height:12px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-meta svg{width:12px;height:12px}.tt-ex[data-tab=prompts] .tt-xp-meta{gap:4px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-eng{flex-wrap:nowrap;gap:3px}.tt-ex[data-tab=prompts] .tt-xp-e{width:18px;height:18px;border-radius:5px}.tt-ex[data-tab=prompts] .tt-xp-e img{width:12px;height:12px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-cr{grid-template-columns:20px minmax(0,1fr) auto;column-gap:8px}.tt-ex[data-tab=prompts] .tt-xp-cl{width:20px;height:20px;border-radius:6px}.tt-ex[data-tab=prompts] .tt-xp-cl img{width:13px;height:13px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-more{height:22px;font-size:11.5px}.tt-ex[data-tab=prompts] .tt-xp-q{font-size:14px;line-height:19px}'+
  '.tt-ex[data-tab=prompts] .tt-xp-src{justify-content:center;gap:8px}.tt-ex[data-tab=prompts] .tt-xp-src .tt-xp-tiles{padding-bottom:6px}'+
  '.tt-ex[data-tab=prompts] table td>*{max-height:84px}.tt-ex[data-tab=prompts] .tt-xp-act,.tt-ex[data-tab=prompts] .tt-xp-p{overflow:hidden}'+
  '.tt-ex[data-tab=prompts] .tt-xp-at b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:18px}.tt-ex[data-tab=prompts] .tt-xp-at span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.tt-xp-pop__h{display:flex;justify-content:space-between;margin:0;font-size:12px;color:#a1a1aa}.tt-xp-pop .tt-xp-cn{color:#fafafa}.tt-xp-pop .tt-xp-cv{color:#a1a1aa}.tt-xp-pop .tt-xp-cv b{color:#fafafa}.tt-xp-pop .tt-xp-bar{background:#ffffff1f}.tt-xp-pop .tt-xp-bar i{background:color-mix(in oklch,#fafafa 62%,var(--brand))}.tt-xp-pop .tt-xp-cl{box-shadow:none}';
d.head.appendChild(st);
window.ttExPrompts={def:def,foot:foot};
})();
