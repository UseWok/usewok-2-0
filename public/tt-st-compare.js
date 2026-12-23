(function(){
// Strategist › Compare: the sources AI answers cite for the workspace's prompts, from the scan records.
// A source is the website an answer cites (the brand's blog, X, Reddit, G2…); it is a different dimension
// from the platform a content is published on, from the content's type, and from the assistant that cites it.
// Two modes, the same category filter in both: Ranking (top 7 sources, chart, per-source history) and
// Head to head (up to three sources side by side).
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,d=document;
var F={mode:'ranking',cat:'all',pin:null,hidden:{},cols:null,best:true};
// "Highlight best" is remembered across refreshes
try{F.best=localStorage.getItem('tt-st-best')!=='0';}catch(e){}
function setBest(v){F.best=v;try{localStorage.setItem('tt-st-best',v?'1':'0');}catch(e){}}
var TOP=7,DAY=864e5,COLORS=['var(--viz-1)','var(--viz-2)','var(--viz-3)','var(--viz-4)','var(--viz-5)','#14b8a6','#f43f5e'];
var MODES=[['ranking','Ranking'],['h2h','Head to head']];
var CATS=[['all','All'],['article','Article'],['social','Social Media'],['directory','Directory']];
// the settings page's own switch (the long one), with its exact classes
function sw(on,label){var st=on?'data-checked':'data-unchecked';
  return '<span '+st+' role=switch tabindex=0 aria-checked='+on+' aria-label="'+label+'" data-slot=switch data-size=default data-st-best class="peer group/switch relative inline-flex shrink-0 items-center justify-center rounded-full border border-transparent outline-none transition-[border-color,box-shadow,opacity,scale] duration-[var(--press-dur)] ease-[var(--press-ease)] motion-safe:active:scale-[var(--press-scale)] data-[size=default]:h-10 data-[size=default]:w-12.5 cursor-pointer">'+
    '<span aria-hidden=true data-slot=switch-track class="pointer-events-none relative inline-flex shrink-0 items-center justify-start rounded-full transition-colors group-data-[size=default]/switch:h-5 group-data-[size=default]/switch:w-12.5 group-data-checked/switch:bg-brand-solid group-data-unchecked/switch:bg-input dark:group-data-unchecked/switch:bg-input/80">'+
    '<span '+st+' data-slot=switch-thumb class="pointer-events-none block rounded-full shadow-raised ring-0 group-focus-visible/switch:ring-2 group-focus-visible/switch:ring-inset group-focus-visible/switch:ring-ring bg-background dark:data-unchecked:bg-foreground motion-safe:transition-transform group-data-[size=default]/switch:h-4 group-data-[size=default]/switch:w-8 translate-x-0.5 group-data-[size=default]/switch:data-checked:translate-x-4"></span></span></span>';}
var SOCIAL={'reddit.com':1,'x.com':1,'facebook.com':1,'linkedin.com':1,'instagram.com':1,'tiktok.com':1,'youtube.com':1,'threads.net':1,'mastodon.social':1,'quora.com':1,'pinterest.com':1};
var DIRECTORY={'g2.com':1,'capterra.com':1,'producthunt.com':1,'trustpilot.com':1,'getapp.com':1,'crunchbase.com':1,'f6s.com':1,'alternativeto.net':1,'saasworthy.com':1,'softwareadvice.com':1,'clutch.co':1,'sourceforge.net':1,'betalist.com':1,'saashub.com':1,'theresanaiforthat.com':1,'futuretools.io':1,'toolify.ai':1,'yelp.com':1};
var SNAME={'reddit.com':'Reddit','x.com':'X','facebook.com':'Facebook','linkedin.com':'LinkedIn','instagram.com':'Instagram','tiktok.com':'TikTok','youtube.com':'YouTube','quora.com':'Quora','medium.com':'Medium','substack.com':'Substack','dev.to':'DEV','hashnode.com':'Hashnode',
  'g2.com':'G2','capterra.com':'Capterra','producthunt.com':'Product Hunt','trustpilot.com':'Trustpilot','crunchbase.com':'Crunchbase','forbes.com':'Forbes','hubspot.com':'HubSpot','techcrunch.com':'TechCrunch'};
var ICON={article:'<path d="M5.25 2.25h5.5l3 3v9.5a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1v-11.5a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/><path d="M7 8.5h4M7 11.5h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  post:'<path d="M3 4.75a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2H8.5L5.25 15v-2.75H5a2 2 0 0 1-2-2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="none"/>',
  social:'<circle cx="13.25" cy="4.25" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="4.75" cy="9" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="13.25" cy="13.75" r="2" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="m6.5 8 5-2.75M6.5 10l5 2.75" stroke="currentColor" stroke-width="1.5"/>',
  directory:'<rect x="2.25" y="3" width="2.5" height="2.5" rx=".75" fill="currentColor"/><path d="M7 4.25h8.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><rect x="2.25" y="7.75" width="2.5" height="2.5" rx=".75" fill="currentColor"/><path d="M7 9h8.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><rect x="2.25" y="12.5" width="2.5" height="2.5" rx=".75" fill="currentColor"/><path d="M7 13.75h8.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'};

function host(s){var x=String(s.domain||h.domain(s.url||'')||'').toLowerCase().replace(/^www\./,'');if(x==='twitter.com')return 'x.com';
  if(/\.substack\.com$/.test(x))return 'substack.com';if(/\.medium\.com$/.test(x))return 'medium.com';return x;}
function sName(k,brand){return k===brand?k:SNAME[k]||k;}
// which category filters a citation belongs to (not exclusive: a LinkedIn post is both a post and social media)
function inCat(s,k,D){if(F.cat==='all')return true;var c=s.content_id&&D.byId[s.content_id];
  if(F.cat==='directory')return !!DIRECTORY[k];if(F.cat==='social')return !!SOCIAL[k];
  return c?c.kind==='article':!SOCIAL[k]&&!DIRECTORY[k];}
function brandOf(D){var b=D.publications.filter(function(p){return p.platform==='blog'&&p.url;})[0];return b?h.domain(b.url):'';}
function rank(D,brand){var by={},now=Date.now();
  D.sources.forEach(function(s){var k=host(s),t=Date.parse(s.scanned_at);if(!k||!isFinite(t)||!inCat(s,k,D))return;(by[k]=by[k]||{key:k,list:[]}).list.push(s);});
  var rows=Object.keys(by).map(function(k){var r=by[k];r.value=r.list.length;r.own=k===brand;r.name=sName(k,brand);
    var ts=r.list.map(function(s){return Date.parse(s.scanned_at);});r.first=Math.min.apply(null,ts);r.last=Math.max.apply(null,ts);
    r.recent=ts.filter(function(t){return now-t<30*DAY;}).length;r.before=ts.filter(function(t){return now-t>=30*DAY&&now-t<60*DAY;}).length;
    r.points=r.list.map(function(s){return [Date.parse(s.scanned_at),1];});return r;});
  return rows.sort(function(a,b){return b.value-a.value||a.key.localeCompare(b.key);});}
function fmt(n){n=Math.round(n*10)/10;return n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(n);}
// growth over the last 30 days against the 30 before; nothing is shown without a comparable period
function growth(r){if(r.before)return {v:Math.round((r.recent-r.before)/r.before*1000)/10,t:null};return r.recent?{v:null,t:'New'}:{v:null,t:'—'};}
function growthText(g){return g.v==null?g.t:(g.v>0?'+':g.v<0?'−':'')+Math.abs(g.v)+'%';}
function svg(p){return '<svg viewBox="0 0 18 18" width="18" height="18" fill="none" aria-hidden="true" class="shrink-0">'+p+'</svg>';}

// a segmented control of the provided component, driven by our own options
function segmented(group,opts,cur,attr,label,icons){var items=qa('[role=radio]',group),on=items.filter(function(b){return b.getAttribute('aria-checked')==='true';})[0].cloneNode(false),off=items.filter(function(b){return b.getAttribute('aria-checked')!=='true';})[0].cloneNode(false);
  qa('input',group).forEach(function(i){i.remove();});items.forEach(function(b){b.remove();});group.setAttribute('aria-label',label);
  opts.forEach(function(o){var b=(o[0]===cur?on:off).cloneNode(false);b.textContent='';if(icons&&icons[o[0]])b.insertAdjacentHTML('beforeend',icons[o[0]]);b.appendChild(d.createTextNode(o[1]));
    b.setAttribute('aria-checked',o[0]===cur?'true':'false');b.tabIndex=o[0]===cur?0:-1;b.setAttribute(attr,o[0]);group.appendChild(b);});}

function ranking(t,D,rows,brand){
  var top=rows.slice(0,TOP),total=rows.reduce(function(a,r){return a+r.value;},0)||1,best=top[0]?top[0].value:1,pin=top.map(function(r){return r.key;}).indexOf(F.pin);if(pin<0)F.pin=null;
  var cl=q('[data-slot=chart-line]',t),wrap=cl.parentNode,box=d.createElement('div');cl.innerHTML='';box.style.cssText='position:absolute;inset:0';cl.appendChild(box);
  var now=new Date(),gFrom=new Date(now.getFullYear()-1,11,1).getTime(),tracked=Math.min.apply(null,D.sources.map(function(s){return Date.parse(s.scanned_at);}).filter(isFinite));
  // All: the product's fixed window (December of last year to today), never shortened.
  // A category (Article, Social Media, Directory): the chart starts with that category's first citation.
  var first=Math.min.apply(null,rows.map(function(r){return r.first;})),from=F.cat==='all'||!isFinite(first)?gFrom:first;
  var cap=d.createElement('div');cap.className='tt-st2-cmp__cap';
  cap.innerHTML='<span><b>Top '+top.length+' sources</b> · '+h.esc(h.day(from,{day:undefined}))+' to today</span>';
  var still=F.still;F.still=false;
  window.ttChart.mount(box,{axis:true,tip:'top',animate:!still,agg:'sum',fmt:fmt,from:from,since:F.cat==='all'&&isFinite(tracked)?tracked:undefined,aria:'Citations of the top sources',
    series:top.map(function(r,k){return {name:r.name+(r.own?' (you)':''),color:COLORS[k],hidden:!!F.hidden[r.key],points:r.points};})});
  wrap.insertBefore(cap,cl);
  var ol=q('ol',t),lis=qa(':scope>li',ol),liT=lis[0].cloneNode(true);ol.innerHTML='';ol.classList.add('tt-st2-cmp__list');
  top.forEach(function(r,i){var li=liT.cloneNode(true),fill=q('[data-slot=ratio-bar-fill]',li);fill.style.width=Math.max(2,r.value/best*100)+'%';li.setAttribute('data-k',i);
    fill.nextElementSibling.textContent=i+1;var bts=qa(':scope>button',li),swb=bts[0],sp=q('span',swb),off=!!F.hidden[r.key];
    swb.setAttribute('aria-pressed',off?'false':'true');swb.setAttribute('aria-label','Show or hide '+r.name+' in the chart');swb.setAttribute('data-st-series',r.key);sp.style.background=off?'transparent':COLORS[i];sp.style.boxShadow=off?'inset 0 0 0 1.5px '+COLORS[i]:'';
    // clicking a source only brings its line forward in the chart; the row itself is never selected as a whole
    var main=bts[1];main.setAttribute('data-st-pin',r.key);main.setAttribute('aria-pressed',pin===i?'true':'false');main.setAttribute('aria-label',(pin===i?'Stop highlighting ':'Highlight ')+r.name+' in the chart, '+r.value+' citations');
    var img=q('img',main);h.setImg(img,h.favicon(r.key),'');img.classList.add('tt-st2-cmp__logo');
    var nm=q('[title]',main);nm.title=r.key;nm.textContent=r.name+(r.own?' · you':'');if(r.own)nm.classList.add('tt-st2-own');
    var vs=q(':scope>span:last-child',main),vals=qa(':scope>span',vs),g=growth(r);
    vals[0].textContent=Math.round(r.value/total*100)+'%';vals[1].textContent=fmt(r.value);vals[2].textContent=growthText(g);vals[2].className='w-14 text-right text-caption tt-st2-cmp__g';if(g.v!=null)vals[2].setAttribute('data-dir',g.v>0?'up':g.v<0?'down':'flat');
    vals[2].title='Last 30 days compared with the 30 days before';
    ol.appendChild(li);});
  // hovering a source puts its line in front and fades the others; a clicked source stays in front
  if(pin>=0)window.ttChart.focus(box,pin);
  ol.onpointerover=function(e){var li=e.target.closest('li[data-k]');if(li)window.ttChart.focus(box,+li.getAttribute('data-k'));};
  ol.onpointerleave=function(){window.ttChart.focus(box,pin>=0?pin:null);};
}

function headToHead(t,D,rows,brand){var sec=q('[data-testid="tracker compare board"]',t),chart=q('[data-slot=chart-line]',t).parentNode,ol=q('ol',t);chart.remove();ol.remove();
  var by={};rows.forEach(function(r){by[r.key]=r;});F.cols=F.cols?F.cols.filter(function(k){return by[k];}):rows.slice(0,3).map(function(r){return r.key;});
  var cols=F.cols.map(function(k){return by[k];}),total=rows.reduce(function(a,r){return a+r.value;},0)||1,gc='grid-template-columns:minmax(7rem,11rem) repeat('+Math.max(1,cols.length)+',minmax(0,1fr))';
  var engines={};D.sources.forEach(function(s){if(s.engine)engines[s.engine]=1;});
  function distinct(r,f){var o={};r.list.forEach(function(s){if(s[f])o[s[f]]=1;});return Object.keys(o).length;}
  function type(r){return r.own?'Your website':DIRECTORY[r.key]?'Directory':SOCIAL[r.key]?'Social media':'Website';}
  // [label, value per source, number used to find the best (higher wins) or null]
  var SECS=[['Citations',[['Citations',function(r){return [fmt(r.value),r.value];}],['Share of citations',function(r){return [Math.round(r.value/total*100)+'%',r.value];}],
      ['30d growth',function(r){var g=growth(r);return [g.v==null?'<span class="tt-st2-h2h__na">'+g.t+'</span>':'<span class="tt-st2-cmp__g" data-dir="'+(g.v>0?'up':g.v<0?'down':'flat')+'">'+growthText(g)+'</span>',g.v,1];}],
      ['Prompts covered',function(r){var n=distinct(r,'prompt');return [String(n),n];}],['Your contents cited',function(r){var n=distinct(r,'content_id');return [n?String(n):'<span class="tt-st2-h2h__na">—</span>',n,1];}]]],
    ['Identity',[['Type',function(r){return [h.esc(type(r)),null];}],['First cited',function(r){return [h.esc(h.day(r.first)),null];}],['Last cited',function(r){return [h.esc(h.day(r.last)),r.last];}]]],
    ['AI assistants',Object.keys(engines).sort().map(function(e){return ['<span class="tt-st2-h2h__eng">'+(h.engineLogo(e)?'<img src="'+h.esc(h.engineLogo(e))+'" alt="">':'')+h.esc(h.engineName(e))+'</span>',function(r){var n=r.list.filter(function(s){return s.engine===e;}).length;return [n?String(n):'<span class="tt-st2-h2h__na">0</span>',n,1];}];})]];
  var html='<div class="tt-st2-h2h__bar"><span class="tt-st2-h2h__sw">'+sw(F.best,'Highlight best')+'<span data-st-best>Highlight best</span></span></div>';
  if(!cols.length)html+='<div class="tt-st2-h2h__empty"></div>';
  else{html+='<div class="tt-st2-h2h__scroll"><div class="tt-st2-h2h__in"><div class="tt-st2-h2h__head" style="'+gc+'"><span></span>'+cols.map(function(r){
      return '<span class="tt-st2-h2h__who"><img src="'+h.esc(h.favicon(r.key))+'" alt="" loading="lazy"><span class="tt-st2-h2h__nm"><a href="https://'+h.esc(r.key)+'" target="_blank" rel="noopener" title="'+h.esc(r.name)+'">'+h.esc(r.name)+(r.own?' · you':'')+'</a><span title="'+h.esc(r.key)+'">'+h.esc(r.key)+'</span></span>'+
        '<button type="button" aria-label="Remove '+h.esc(r.name)+' from comparison" data-st-rm="'+h.esc(r.key)+'">'+svg('<path d="M14 4 4 14M4 4l10 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>')+'</button></span>';}).join('')+'</div>';
    SECS.forEach(function(sx){if(!sx[1].length)return;html+='<section><h3 class="tt-st2-h2h__t">'+sx[0]+'</h3>';
      sx[1].forEach(function(row){var cells=cols.map(function(r){return row[1](r);}),nums=cells.map(function(c){return c[1];}).filter(function(v){return typeof v==='number'&&isFinite(v);}),mx=nums.length>1?Math.max.apply(null,nums):null;
        html+='<div class="tt-st2-h2h__row" style="'+gc+'"><span class="tt-st2-h2h__k">'+row[0]+'</span>'+cells.map(function(c){var on=F.best&&cols.length>1&&mx!=null&&mx>0&&c[1]===mx;
          return '<span class="tt-st2-h2h__v'+(on?' is-best':'')+'">'+(c[2]?c[0]:'<span class="tabular-nums">'+c[0]+'</span>')+'</span>';}).join('')+'</div>';});html+='</section>';});
    html+='</div></div>';}
  var box=d.createElement('div');box.className='tt-st2-h2h';box.innerHTML=html;sec.appendChild(box);
  if(!cols.length)ST.note(q('.tt-st2-h2h__empty',box),rows.length?'No source left to compare':'Nothing to compare yet',rows.length?'Switch to Ranking and back to compare the top three sources again.':'Sources cited by AI answers appear here after the first scan.');}

ST.tabs.compare=function(panel,D){
  var t=h.tpl('p-compare'),groups=qa('[data-slot=segmented-control]',t),brand=brandOf(D);
  var lib=h.tpl('p-library'),allIc=lib&&q('[role=tab] span[class*="svg]:size-3.5"] svg',lib),icons={all:allIc?allIc.outerHTML.replace('<svg','<svg class="shrink-0"'):''};
  Object.keys(ICON).forEach(function(k){icons[k]=svg(ICON[k]);});
  segmented(groups[0],MODES,F.mode,'data-st-mode','Compare');
  segmented(groups[1],CATS,F.cat,'data-st-cat','Source category',icons);
  // Head to head compares sources across every category: the category filter leaves (no animation) and comes back in Ranking
  var cat=F.cat;if(F.mode==='h2h'){F.cat='all';var gw=groups[1].closest('[data-slot=segmented-control]')||groups[1];gw.style.display='none';}
  var rows=rank(D,brand);F.cat=cat;
  t.classList.add('tt-st2-cmp');
  if(F.mode==='h2h')headToHead(t,D,rows,brand);else if(rows.length)ranking(t,D,rows,brand);
  panel.innerHTML='';panel.appendChild(t);
  if(F.mode==='ranking'&&!rows.length){var cl=q('[data-slot=chart-line]',t).parentNode,ol=q('ol',t);cl.remove();ol.innerHTML='';var em=d.createElement('div');ol.parentNode.appendChild(em);
    ST.note(em,F.cat==='all'?'No AI answers scanned yet':'No citations in this category yet',F.cat==='all'?'The websites AI assistants cite for your prompts appear here after the first scan.':'Pick another category or come back after the next scan.');}
  panel.onclick=function(e){var m=e.target.closest('[data-st-mode]');if(m){var nm=m.getAttribute('data-st-mode');if(nm!==F.mode&&nm==='h2h')F.cols=null;F.mode=nm;ST.repaint();return;}
    var c=e.target.closest('[data-st-cat]');if(c){F.cat=c.getAttribute('data-st-cat');F.pin=null;ST.repaint();return;}
    var s=e.target.closest('[data-st-series]');if(s){var k=s.getAttribute('data-st-series');F.hidden[k]=!F.hidden[k];ST.repaint();return;}
    var pn=e.target.closest('[data-st-pin]');if(pn){var pk=pn.getAttribute('data-st-pin');F.pin=F.pin===pk?null:pk;F.still=true;ST.repaint();return;}
    var rm=e.target.closest('[data-st-rm]');if(rm){var key=rm.getAttribute('data-st-rm');F.cols=F.cols.filter(function(x){return x!==key;});ST.repaint();return;}
    if(e.target.closest('[data-st-best]')){e.preventDefault();setBest(!F.best);ST.repaint();}};
  // the radio groups: Enter or Space picks, arrows move along the group
  panel.onkeydown=function(e){var sb=e.target.closest&&e.target.closest('[role=switch][data-st-best]');if(sb&&(e.key===' '||e.key==='Enter')){e.preventDefault();setBest(!F.best);ST.repaint();var f=q('[role=switch][data-st-best]',panel);if(f)f.focus();return;}
    var b=e.target.closest&&e.target.closest('[data-st-mode],[data-st-cat]');if(!b)return;
    if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click();return;}
    if(!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();var attr=b.hasAttribute('data-st-mode')?'data-st-mode':'data-st-cat',all=qa('['+attr+']',b.parentNode),i=all.indexOf(b),n=all[(i+(e.key==='ArrowRight'?1:all.length-1))%all.length];
    n.click();var f=q('['+attr+'="'+n.getAttribute(attr)+'"]',panel);if(f)f.focus();};
};
})();
