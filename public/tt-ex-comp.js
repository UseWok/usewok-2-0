(function(){
// Explorer › Competitors: the brand ranking of the reference. Every brand the answers name, yours included and treated
// exactly like the others, A to Z by default. One compact row per brand (rank, logo, name), each figure right-aligned with
// its change against the previous period. A figure's header opens the Sort window: value high-low, value low-high,
// positive trend, negative trend (pick the checked one again to go back to A to Z). Under it, the curves (tt-ex-comp-chart.js).
if(window.ttExComp)return;
function createRanking(home){
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p,w){return '<svg viewBox="0 0 24 24" width="'+(w||14)+'" height="'+(w||14)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
// the reference's chevrons: the lower one lit for high-low, the upper one for low-high
function chev(dir){return '<svg class=tt-cp-chev data-dir="'+(dir||'')+'" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class=tt-cp-cd d="m7 15 5 5 5-5"/><path class=tt-cp-cu d="m7 9 5-5 5 5"/></svg>';}
var CHECK=S('<path d="M20 6 9 17l-5-5"/>'),BRAND='<svg viewBox="0 0 14 14" width="20" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M2 3.5h10M2 7h10M2 10.5h6"/></svg>';
var TUP=S('<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>'),TDN=S('<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>');
// one dedicated icon per way of sorting, in the dark menu of the app
var MICON={desc:S('<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h10"/><path d="M11 8h7"/><path d="M11 12h4"/>'),
  asc:S('<path d="m3 8 4-4 4 4"/><path d="M7 4v16"/><path d="M11 12h4"/><path d="M11 16h7"/><path d="M11 20h10"/>'),tup:TUP,tdn:TDN};
var COLS=[['vis','Visibility','Share of answers that name the brand'],['sov','SoV','Share of voice: the brand\u2019s share of every brand mention'],
  ['pos','Position','Average order of appearance when named (#1 = first)'],['win','Win rate','How often it comes ahead of another brand, pair by pair'],
  ['sent','Sentiment','Tone of the verified quotes about the brand, 0 to 100']];
// the Sort window: [id, label, detail]
var MODES=[['desc','Value','High - low'],['asc','Value','Low - high'],['tup','Positive trend',''],['tdn','Negative trend','']];
var PAL=['#a594ff','#0ea5e9','#f97316','#10b981','#ef4444','#eab308','#ec4899','#14b8a6','#6366f1','#84cc16','#f43f5e','#06b6d4','#a855f7','#22c55e','#f59e0b'];
// each column keeps its own way of sorting; the ranking follows the column chosen last (k)
var sort={k:null,modes:{}};try{var sv=JSON.parse(localStorage.getItem(home?'uw-home-columns':'tt-cp-sort2')||'null');if(sv&&sv.modes)sort={k:sv.k||null,modes:sv.modes,base:sv.base};}catch(e){}
function mode(k){return k&&sort.modes[k]||null;}
var root=null,D=null,opts={},B=[],pop=null,popFor=null;
// the stylesheet travels as a <style>: the page's security policy allows inline styles only
(function(){if(home||d.getElementById('tt-cp-css'))return;fetch('/tt-ex-comp.css?v=8',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){
  if(t&&!d.getElementById('tt-cp-css')){var s=d.createElement('style');s.id='tt-cp-css';s.textContent=t;d.head.appendChild(s);}});})();

// in the prompt panel the ranking is this prompt's only: its index in the day-by-day counts (ranking.series)
var PI=-1;
function promptIdx(t){var L=(D.ranking&&D.ranking.series&&D.ranking.series.prompts)||[],k=String(t||'').split('\n')[0].trim().slice(0,180);
  for(var i=0;i<L.length;i++)if(L[i].t===k)return i;return -1;}
function cols(){return PI>=0?COLS.slice(0,4):COLS;}
// this prompt's last 14 days against the 14 before, from the stored counts: visibility, share of voice, position
function scope(out){var S=D.ranking.series,nd=S.days.length,h=Math.floor(nd/2);
  function agg(lo,hi){var a={n:0,m:{},s:{},w:{},l:{},all:0};S.rows.forEach(function(r){if(r[1]!==PI||r[0]<lo||r[0]>hi)return;a.n+=r[4];
    r[5].forEach(function(v,b){a.m[b]=(a.m[b]||0)+v;a.all+=v;});r[6].forEach(function(v,b){a.s[b]=(a.s[b]||0)+v;});
    (r[7]||[]).forEach(function(v,b){a.w[b]=(a.w[b]||0)+v;});(r[8]||[]).forEach(function(v,b){a.l[b]=(a.l[b]||0)+v;});});return a;}
  function f(a,b,k){var m=a.m[b]||0,w=a.w[b]||0,l=a.l[b]||0;if(k==='vis')return a.n?m/a.n*100:null;if(k==='sov')return a.all?m/a.all*100:null;
    if(k==='win')return w+l?w/(w+l)*100:null;return m?a.s[b]/m:null;}
  var c=agg(h,nd-1),p=agg(0,h-1),seen=agg(0,nd-1);
  return out.filter(function(b){return b.own||seen.m[b.idx];}).map(function(b){['vis','sov','pos','win'].forEach(function(k){var v=f(c,b.idx,k),w=f(p,b.idx,k);
    b[k]={v:v,t:v!=null&&w!=null?v-w:null};});b.sent=null;b.pid='';return b;});}
function brands(data){var L=(data&&data.ranking&&data.ranking.brands)||[];
  var out=L.map(function(b,i){return {k:b.k,n:b.n||b.k,own:!!b.own,pid:b.pid||'',logo:b.logo||('/api/logo?domain='+encodeURIComponent(b.k)),idx:i,vis:b.vis,sov:b.sov,pos:b.pos,win:b.win,sent:b.sent,answers:b.answers,mentions:b.mentions};});
  if(PI>=0)out=scope(out);
  out.sort(function(a,b){return a.n.localeCompare(b.n,'en',{sensitivity:'base'});});
  out.forEach(function(b,i){b.color=PAL[i%PAL.length];});return out;}
function val(b,k){return b[k]&&typeof b[k].v==='number'?b[k].v:null;}
function trd(b,k){return b[k]&&typeof b[k].t==='number'?b[k].t:null;}
// a change is good when the figure goes up, except Position where #1 is best
function good(k,t){return k==='pos'?-t:t;}
function fmt(k,v){if(v==null)return null;if(k==='pos')return '#'+(Math.round(v*10)/10);if(k==='sent')return String(Math.round(v));return Math.round(v)+'%';}
function trendHtml(k,t){if(t==null||t===0)return '<span class=tt-cp-t data-z>\u2013</span>';var a=Math.abs(t),g=good(k,t)>0;
  return '<span class=tt-cp-t data-g="'+(g?1:0)+'" title="'+(g?'Better':'Worse')+' than the previous period">'+(t>0?'+':'\u2212')+(k==='pos'?Math.round(a*10)/10:Math.round(a))+'</span>';}
// Explorer's own table: same viewport, same pinned first column, same header and row classes
var TH='text-left align-middle font-medium whitespace-nowrap text-muted-foreground h-9 bg-muted group/head px-3 ',TD='whitespace-nowrap text-caption align-middle overflow-hidden px-3 py-2',WB=264,WC=150;
// in the prompt panel the brand column is narrower and the table fills the panel, so Win rate fits as a fourth figure
function w(c){if(PI>=0)c=c===WB?176:112;return 'width:'+c+'px;min-width:'+c+'px';}
function cell(b,k){var v=fmt(k,val(b,k));
  if(v==null)return '<td data-slot=table-cell class="'+TD+' tt-cp-num" style="'+w(WC)+'" title="'+(k==='sent'?'No verified quote yet':'Not named in this period')+'"><span class=tt-cp-nil>'+S('<path d="M5 12h14"/>',16)+'</span></td>';
  return '<td data-slot=table-cell class="'+TD+' tt-cp-num" style="'+w(WC)+'"><span class="tt-cp-v" data-metric-value=true>'+v+'</span>'+trendHtml(k,trd(b,k))+'</td>';}
function head(){return '<thead data-slot=table-header class=[&_tr]:border-b><tr data-slot=table-row class="group/row transition-colors h-9 border-b hover:bg-transparent">'+
  '<th data-slot=table-head scope=col class="'+TH+'sticky z-20 border-r border-r-border" style="'+w(WB)+';left:0px"><span class="inline-flex max-w-full items-center gap-1.5 overflow-hidden"><span class="flex [&_svg]:size-4" aria-hidden=true>'+BRAND+'</span>Brand</span></th>'+
  cols().map(function(c){var cm=mode(c[0]),on=(home||sort.k===c[0])&&!!cm,dir=on?(cm==='desc'||cm==='tup'?'desc':'asc'):'';
    return '<th data-slot=table-head scope=col class="'+TH+'relative tt-cp-th" style="'+w(WC)+'" aria-sort="'+(on?(dir==='desc'?'descending':'ascending'):'none')+'">'+
      '<button type=button class=tt-cp-hb data-cp-col="'+c[0]+'" aria-haspopup=menu aria-expanded="'+(popFor===c[0])+'" title="'+esc(c[2])+'"'+(on?' data-on':'')+(cm&&!on?' data-set':'')+'><span class=truncate>'+esc(c[1])+'</span>'+(cm?'<span class=tt-cp-mi>'+MICON[cm]+'</span>':chev(''))+'</button></th>';}).join('')+'</tr></thead>';}
function ordered(list,k=sort.k,m=mode(k)){var L=list.slice();if(!k||!m)return L;
  var key=function(b){if(m==='desc'||m==='asc'){var v=val(b,k);return v==null?null:(m==='desc'?-v:v);}var t=trd(b,k);return t==null?null:(m==='tup'?-good(k,t):good(k,t));};
  return L.sort(function(a,b){var x=key(a),y=key(b);if(x==null&&y==null)return a.n.localeCompare(b.n);if(x==null)return 1;if(y==null)return -1;return (x-y)||a.n.localeCompare(b.n);});}
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function visible(){var q=fold(opts.query);return B.filter(function(b){return !q||fold(b.n+' '+b.k).indexOf(q)>=0;});}
function rows(){var L=home&&sort.base?ordered(visible(),sort.k,sort.base):ordered(visible()),columns={},pin=window.ttExCompChart&&ttExCompChart.pinned();
  if(!L.length)return '<tbody data-slot=table-body><tr><td colspan='+(cols().length+1)+' class=tt-cp-none>No brand matches \u201c'+esc(opts.query)+'\u201d</td></tr></tbody>';
  return '<tbody data-slot=table-body class=[&_tr:last-child]:border-0>'+L.map(function(b,j){return '<tr data-slot=table-row class="group/row border-b transition-colors bg-[var(--table-surface)] hover:bg-muted outline-none focus-visible:bg-muted cursor-pointer tt-ex-row tt-cp-br" style="--r:'+j+'" tabindex=0 data-cp-k="'+esc(b.k)+'"'+(b.pid?' data-open="'+esc(b.pid)+'" data-view=rivals':'')+' aria-pressed="'+(pin===b.k)+'" title="Open '+esc(b.n)+'">'+
    '<td data-slot=table-cell class="'+TD+' sticky z-10 bg-inherit border-r border-r-border" style="'+w(WB)+';left:0px"><div data-slot=cell-entity class="flex min-w-0 items-center gap-3"><span class="tt-cp-rk tabular-nums">'+(j+1)+'</span>'+
    '<span data-slot=cell-media data-shape=square class="group/media relative flex shrink-0 items-center justify-center overflow-hidden border border-border bg-muted rounded-md tt-cp-tile"><img src="'+esc(b.logo)+'" alt="" loading=lazy decoding=async></span>'+
    '<div class="flex min-w-0 flex-col"><span data-slot=cell-entity-name class="text-body font-semibold text-foreground truncate" title="'+esc(b.n)+'">'+esc(b.n)+'</span><span class="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground"><i class=tt-cp-dot style="background:'+b.color+'" aria-hidden=true></i><span class=truncate>'+esc(b.k)+'</span></span></div></div></td>'+
    cols().map(function([k]){const owner=columns[k]?.[j];if(!owner)return cell(b,k);return cell(owner,k).replace('data-slot=table-cell','data-slot=table-cell data-owner="'+esc(owner.k)+'"').replace('><span','><small class="uw-col-brand">'+esc(owner.n)+'</small><span');}).join('')+'</tr>';}).join('')+'</tbody>';}
function table(){return '<div class=[--table-surface:var(--card)] data-testid="explorer competitors table"><div data-slot=table-viewport class="relative mx-auto w-full max-w-full"><div data-slot=table-container class="group/table-scroll max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full rounded-xl border border-border">'+
  '<table data-slot=table aria-label="Brand ranking" class="caption-bottom text-caption tabular-nums w-max" style="min-width:100%'+(PI>=0?';width:100%;table-layout:fixed':'')+'">'+head()+rows()+'</table></div></div></div>';}
function period(){var R=D.ranking||{},f=R.from&&new Date(R.from),t=R.to&&new Date(R.to),o={month:'short',day:'numeric',timeZone:'UTC'};
  if(PI>=0){var S=R.series.days,h=Math.floor(S.length/2),a=new Date(S[h]+'T00:00:00Z'),b=new Date(S[S.length-1]+'T00:00:00Z');
    return a.toLocaleDateString('en-US',o)+' \u2013 '+b.toLocaleDateString('en-US',o)+' \u00b7 this prompt \u00b7 trend vs the '+h+' days before';}
  return f&&t?f.toLocaleDateString('en-US',o)+' \u2013 '+t.toLocaleDateString('en-US',o)+' \u00b7 trend vs the '+(R.days||14)+' days before':'';}
function sortLabel(){if(!mode(sort.k)&&!sort.base)return 'A to Z';var c=cols().filter(function(x){return x[0]===sort.k;})[0],m=MODES.filter(function(x){return x[0]===(sort.base||mode(sort.k));})[0];return c&&m?c[1]+' \u00b7 '+(m[2]||m[1]):'A to Z';}
function paintTable(){var h=root&&root.querySelector('[data-cp-table]');if(!h)return;var offset=h.querySelector('[data-slot=table-container]')?.scrollLeft||0;h.innerHTML=table();if(offset)h.querySelector('[data-slot=table-container]').scrollLeft=offset;var n=root.querySelector('[data-cp-sorted]');if(n)n.textContent=sortLabel();
  // Explorer's right-edge fade disappears when the whole table already fits
  if(home){h.querySelectorAll('[data-cp-col]').forEach(btn=>{btn.setAttribute('aria-label','Sort by '+btn.textContent.trim());btn.closest('th').onclick=e=>{if(!btn.contains(e.target)){e.stopPropagation();openPop(btn);}};});}
  var c=h.querySelector('[data-slot=table-container]');if(c)requestAnimationFrame(function(){c.parentNode.toggleAttribute('data-end',c.scrollLeft>=c.scrollWidth-c.clientWidth-1);});}
// empty: the Strategist's empty state (dashed frame, soft artwork), drawn as a brand ranking with its trend line
var ILLU='<svg class=tt-cp-il viewBox="0 0 220 180" fill=none aria-hidden=true>'+[[24,1,148],[74,.6,112],[124,.4,80]].map(function(r,i){var y=r[0];
  return '<g class=tt-il-in style="--d:'+i*80+'ms"><g opacity="'+r[1]+'"><rect x=24 y="'+y+'" width=172 height=40 rx=10 class=tt-il-card stroke-width=1.5 /><text x=40 y="'+(y+25)+'" class=tt-il-n>'+(i+1)+'</text>'+
    '<rect x=56 y="'+(y+11)+'" width=18 height=18 rx=5 class=tt-il-line stroke-width=1.5 /><rect x=84 y="'+(y+13)+'" width="'+(r[2]-60)+'" height=6 rx=3 class=tt-il-bar /><rect x=84 y="'+(y+24)+'" width=28 height=4 rx=2 class=tt-il-bar2 /></g></g>';}).join('')+
  '<g class=tt-il-pop style="--d:340ms"><path d="M150 58 L164 46 L176 52 L192 34" class=tt-il-acc stroke-width=2 stroke-linecap=round stroke-linejoin=round fill=none /><circle cx=192 cy=34 r=3.5 class=tt-il-dot /></g></svg>';
function state(t,s){return '<section class=tt-cp-state role=status>'+ILLU+'<h3>'+esc(t)+'</h3>'+(s?'<p>'+esc(s)+'</p>':'')+'</section>';}
function empty(){return state('No verified competitor data yet','Brands appear here as soon as AI answers name them.');}
function render(el,data,o){closePop();root=el;D=data||{};opts=o||{};PI=opts.prompt!=null?promptIdx(opts.prompt):-1;
  if(opts.prompt!=null&&PI<0){root.innerHTML='<div class=tt-cp>'+state('No competitor data for this prompt yet','It appears once this prompt has answers from the last 30 days.')+'</div>';return;}

  B=brands(D);
  if(!B.length){root.innerHTML='<div class=tt-cp>'+empty()+'</div>';return;}
  root.innerHTML='<div class=tt-cp><div class=tt-cp-hd><div><b>Ranking</b><span>'+esc(home?'Last 30 days':period())+'</span></div><span class=tt-cp-n>'+(home?'':B.length+' brands \u00b7 ')+'<span data-cp-sorted>'+esc(sortLabel())+'</span></span></div>'+
    '<div data-cp-table></div><div data-cp-chart></div></div>';
  paintTable();
  if(home){const label=root.querySelector('[data-cp-sorted]');label.setAttribute('role','button');label.tabIndex=0;label.style.cursor='pointer';label.setAttribute('aria-haspopup','menu');label.setAttribute('aria-label','Sort by');label.title='Sort by';label.onclick=e=>{e.stopPropagation();openPop(label);};label.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();label.click();}};}
  if(!home&&window.ttExCompChart)ttExCompChart.mount(root.querySelector('[data-cp-chart]'),D,B,{p:PI>=0?PI:null});}

// ---------- the Sort window ----------
function closePop(){if(!pop)return;pop.remove();pop=null;var b=root&&popFor&&root.querySelector(popFor==='all'?'[data-cp-sorted]':'[data-cp-col="'+popFor+'"]');popFor=null;if(b){b.setAttribute('aria-expanded','false');b.focus({preventScroll:true});}}
function openPop(btn){var k=btn.getAttribute('data-cp-col')||'all';if(popFor===k){closePop();return;}closePop();popFor=k;btn.setAttribute('aria-expanded','true');
  pop=d.createElement('div');pop.className=home?'uw-home-sort tt-cp-pop':'tt-xm tt-cp-pop';pop.setAttribute('role','menu');pop.setAttribute('aria-label','Sort options');
  pop.innerHTML='<div class=tt-cp-pl>Sort by</div>'+MODES.map(function(m){var on=mode(k)===m[0];
    return '<button type=button role=menuitemcheckbox data-mi data-cp-mode="'+m[0]+'" aria-checked="'+on+'"><span class=tt-xm__i>'+MICON[m[0]]+'</span><span class=tt-cp-ml>'+esc(m[1])+(m[2]?'<small>'+esc(m[2])+'</small>':'')+'</span><span class=tt-cp-ck>'+CHECK+'</span></button>';}).join('');
  if(k==='all')pop.innerHTML='<div class=tt-cp-pl>Sort by</div>'+[['name','A to Z'],...cols()].map(([key,label])=>'<button type=button role=menuitemcheckbox data-cp-mode="'+key+'" aria-checked="'+((sort.k||'name')===key)+'"><span class=tt-cp-ml>'+esc(label)+'</span><span class=tt-cp-ck>'+CHECK+'</span></button>').join('');
  d.body.appendChild(pop);var r=btn.getBoundingClientRect(),pw=pop.offsetWidth,left=Math.max(8,Math.min(innerWidth-pw-8,r.left));
  pop.style.left=left+'px';pop.style.top=Math.max(8,r.bottom+pop.offsetHeight+14>innerHeight?r.top-pop.offsetHeight-6:r.bottom+6)+'px';
  requestAnimationFrame(function(){if(!pop)return;pop.setAttribute('data-on','');var f=pop.querySelector('[aria-checked=true]')||pop.querySelector('[role=menuitemcheckbox]');if(f)f.focus({preventScroll:true});});}
// picking a column's checked mode again while it leads the ranking clears that column only; the other columns keep theirs
function pick(m){var k=popFor;if(!k)return;
  if(home&&k!=='all'){if(sort.k===k&&!sort.base)sort.base=sort.modes[k];if(mode(k)===m)delete sort.modes[k];else sort.modes[k]=m;}
  else if(k==='all'){sort.base=null;sort.modes={};sort.k=m==='name'?null:m;if(sort.k)sort.modes[m]=m==='pos'?'asc':'desc';}
  else if(sort.k===k&&mode(k)===m){delete sort.modes[k];sort.k=null;}else{sort.modes[k]=m;sort.k=k;}
  try{localStorage.setItem(home?'uw-home-columns':'tt-cp-sort2',JSON.stringify(sort));}catch(e){}popFor=null;if(pop){pop.remove();pop=null;}paintTable();
  var b=root.querySelector(k==='all'?'[data-cp-sorted]':'[data-cp-col="'+k+'"]');if(b){b.setAttribute('aria-expanded','false');b.focus({preventScroll:true});}}

d.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  if(pop&&pop.contains(t)){var mi=t.closest('[data-cp-mode]');if(mi)pick(mi.getAttribute('data-cp-mode'));return;}
  if(!root||!root.contains(t)){if(pop)closePop();return;}
  if(home&&t.closest('[data-cp-sorted]'))return;
  const owner=home&&t.closest('[data-owner]')?.dataset.owner;if(owner){e.stopPropagation();Array.from(root.querySelectorAll('tr[data-cp-k]')).find(row=>row.dataset.cpK===owner)?.click();return;}
  var hb=t.closest('[data-cp-col]');if(hb){e.preventDefault();e.stopPropagation();openPop(hb);return;}
  if(pop)closePop();
  // in the prompt panel, a brand row highlights its curve in the trends below
  var tr=PI>=0&&t.closest('[data-cp-k]');if(tr&&window.ttExCompChart){ttExCompChart.pin(tr.getAttribute('data-cp-k'));paintTable();}},true);
d.addEventListener('keydown',function(e){
  if(pop){var items=[].slice.call(pop.querySelectorAll('[role=menuitemcheckbox]')),i=items.indexOf(d.activeElement);
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePop();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length];if(n)n.focus();return;}
    if((e.key==='Enter'||e.key===' ')&&i>=0){e.preventDefault();pick(items[i].getAttribute('data-cp-mode'));return;}
    if(e.key==='Tab'){closePop();return;}}},true);
addEventListener('scroll',function(e){if(!pop||pop.contains(e.target))return;if(home&&e.target!==d&&!e.target.contains?.(root.querySelector('[data-cp-col]')))return;closePop();},true);
addEventListener('resize',function(){if(pop)closePop();});
d.addEventListener('pointerover',function(e){if(home||!root||!window.ttExCompChart)return;var tr=e.target.closest&&e.target.closest('[data-cp-k]');if(tr&&root.contains(tr))ttExCompChart.focus(tr.getAttribute('data-cp-k'));});
d.addEventListener('pointerout',function(e){if(home||!root||!window.ttExCompChart)return;var tr=e.target.closest&&e.target.closest('[data-cp-k]');if(tr&&(!e.relatedTarget||!tr.contains(e.relatedTarget)))ttExCompChart.focus(null);});
return {render:render,state:state,close:function(){closePop();if(!home&&window.ttExCompChart)ttExCompChart.hide();}};}
window.ttExComp=createRanking(false);window.ttHomeRanking=createRanking(true);
})();
