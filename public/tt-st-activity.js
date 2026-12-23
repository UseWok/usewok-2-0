(function(){
// Strategist › Activity: what happened to the workspace's contents, newest first: publications going live
// and AI answers citing them. Titles are plain text; only the "Open" buttons open the content's details.
// More activity loads by itself while scrolling; "Back to top" appears past 20% of the page.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,d=document,BATCH=20;
var F={type:'all',content:[],range:null},io=null;
var TYPES=[['all','All activity'],['publications','Publications'],['citations','Citations']];

// one event per content, entity (platform or assistant) and day: an article or a post going live on a platform,
// or an AI assistant citing the content. The logo on the left is always that entity's own logo.
function events(D){var out=[],idx={},R=F.range||{},from=R.from||0,now=R.to?Math.min(Date.now(),R.to+864e5-1):Date.now();
  function bucket(kind,c,ent,at,item){var key=kind+'|'+c.id+'|'+ent+'|'+String(at).slice(0,10),e=idx[key];
    if(!e){e=idx[key]={kind:kind,c:c,ent:ent,at:at,items:[]};out.push(e);}if(Date.parse(at)>Date.parse(e.at))e.at=at;e.items.push(item);}
  D.contents.forEach(function(c){if(F.content.length&&F.content.indexOf(c.id)<0)return;
    if(F.type!=='citations')(D.pubsOf[c.id]||[]).forEach(function(p){var t=Date.parse(p.published_at);if(p.status!=='live'||!(t>=from)||t>now)return;
      bucket(c.kind==='post'?'post':'article',c,p.platform||h.domain(p.url),p.published_at,{text:p.url?p.url.replace(/^https?:\/\/(www\.)?/,''):h.platformName(p.platform),sub:p.canonical?'Canonical version':'',url:p.url,logo:h.platformLogo(p.platform,p.url),at:p.published_at});});
    if(F.type!=='publications')(D.citesOf[c.id]||[]).forEach(function(s){var t=Date.parse(s.scanned_at);if(!(t>=from)||t>now)return;
      bucket('cite',c,s.engine||s.domain||'',s.scanned_at,{text:'Cited for “'+(s.prompt||'')+'”',sub:'',url:s.url,at:s.scanned_at});});});
  out.forEach(function(e){e.items.sort(function(a,b){return Date.parse(b.at)-Date.parse(a.at);});});
  return out.sort(function(a,b){return Date.parse(b.at)-Date.parse(a.at);});}
var KIND={article:['Article published','file'],post:['Post published','share'],cite:['AI citation','quote']};
function entName(e){return e.kind==='cite'?h.engineName(e.ent):h.platformName(e.ent);}
function entLogo(e){return e.kind==='cite'?h.engineLogo(e.ent):(e.items[0]&&e.items[0].logo)||h.platformLogo(e.ent,'');}
function phrase(e){var n=e.items.length;
  if(e.kind==='cite')return 'cited '+n+(n===1?' time':' times')+' by '+entName(e);
  return (e.kind==='post'?'posted on ':'published as an article on ')+entName(e);}
// the entity's logo in a small white tile; a neutral initial when the brand has no logo in the project
function logoTile(src,name){var t=d.createElement('span');t.className='tt-st2-alogo';t.title=name;
  if(src){var i=d.createElement('img');i.alt=name;i.src=src;i.loading='lazy';i.onerror=function(){t.textContent=(name||'?').charAt(0).toUpperCase();t.setAttribute('data-fallback','');};t.appendChild(i);}
  else{t.textContent=(name||'?').charAt(0).toUpperCase();t.setAttribute('data-fallback','');}return t;}

ST.tabs.activity=function(panel,D){
  if(io){io.disconnect();io=null;}
  var t=h.tpl('p-activity'),line=q('[data-slot=timeline]',t),sec=q('section',line),dayTpl=q('[data-slot=timeline-day]',sec).cloneNode(true),itTpl=q('[data-slot=timeline-item]',sec).cloneNode(true),secTpl=sec.cloneNode(false);
  var foot=t.lastElementChild;
  // the three filters open the provided windows (tt-st-actpop.js)
  if(!F.range)F.range=ST.actRange('last30');
  F.content=F.content.filter(function(id){return D.byId[id];});
  var AP=ST.actPop,bT=q('[aria-label="Activity type"]',t),bC=q('[aria-label="Tracker"]',t),bR=q('[aria-label="Date range"]',t),cT=D.byId[F.content[0]];
  bC.setAttribute('aria-label','Contents');
  AP.label(bT,TYPES.filter(function(x){return x[0]===F.type;})[0][1]);
  AP.label(bC,!F.content.length?'All contents':F.content.length===1?(cT.title.length>28?cT.title.slice(0,27)+'…':cT.title):F.content.length+' contents');bC.title=F.content.length===1?cT.title:'';
  AP.label(bR,ST.actRangeLabel(F.range));
  bT.onclick=function(e){e.preventDefault();AP.type(bT,TYPES,F.type,function(v){F.type=v;ST.repaint();});};
  bC.onclick=function(e){e.preventDefault();AP.tracker(bC,D,F.content,function(v){F.content=v;ST.repaint();});};
  bR.onclick=function(e){e.preventDefault();AP.range(bR,F.range,function(r){F.range=r;ST.repaint();});};
  qa('[role=status]',t).forEach(function(n){n.remove();});
  line.innerHTML='';var list=events(D),days={},done=0,best={};
  // "Loading activity" replaces the Load more button: the next items arrive as it scrolls into view
  foot.innerHTML='<p class="text-caption font-medium text-muted-foreground" role="status" aria-live="polite">Loading activity</p>';
  function item(e){var k=h.day(e.at);if(!days[k]){var s=secTpl.cloneNode(false),dd=dayTpl.cloneNode(true);[].slice.call(dd.childNodes).forEach(function(n){if(n.nodeType===3)n.remove();});dd.insertBefore(d.createTextNode(k),dd.lastElementChild);s.appendChild(dd);line.appendChild(s);days[k]=s;}
    var it=itTpl.cloneNode(true),node=q('[data-slot=timeline-node]',it),K=KIND[e.kind];node.setAttribute('aria-label',K[0]);h.icon(node,K[1]);
    var top=q('div>div',it),av=q('img',top),words=qa('p>span',top);av.replaceWith(logoTile(entLogo(e),entName(e)));
    words[0].textContent=e.c.title;words[1].textContent=phrase(e);
    var cards=qa(':scope>div>article',it),ct=cards[0].cloneNode(true);cards.forEach(function(a){a.remove();});var holder=q(':scope>div',it);
    e.items.slice(0,4).forEach(function(x){var a=ct.cloneNode(true),img=q('img',a);
      // a picture only when the content really has one, and never for a citation
      if(e.kind!=='cite'&&e.c.image_url){h.setImg(img,e.c.image_url,'');img.onerror=function(){img.remove();};}else img.remove();
      var p=q('p',a);p.textContent=x.text;p.title=x.text;if(x.sub){var sb=d.createElement('span');sb.className='tt-st2-asub';sb.textContent=x.sub;p.after(sb);}
      var tm=q('time',a);tm.setAttribute('datetime',x.at);tm.textContent=h.dateTime(x.at);
      var b=q('button',a);if(e.kind!=='cite'&&/^https?:\/\//.test(x.url||''))b.setAttribute('data-st-url',x.url);else b.setAttribute('data-st-open',e.c.id);b.setAttribute('aria-label','Open '+e.c.title);holder.appendChild(a);});
    days[k].appendChild(it);}
  function more(){var end=Math.min(list.length,done+BATCH);for(;done<end;done++)item(list[done]);foot.hidden=done>=list.length;
    // still in view after this batch: ask again so short pages keep filling
    if(io&&!foot.hidden){io.unobserve(foot);io.observe(foot);}}
  panel.innerHTML='';panel.appendChild(t);
  if(!list.length){foot.hidden=true;var em=d.createElement('div');line.appendChild(em);ST.note(em,'No activity in this period','Publications and AI citations of your contents appear here.');}
  // observed against the screen itself: works whichever box scrolls the list (desktop panel, phone page)
  else{if(window.IntersectionObserver)io=new IntersectionObserver(function(en){if(en.some(function(x){return x.isIntersecting;}))more();},{rootMargin:'0px 0px 320px 0px'});
    more();if(io&&!foot.hidden)io.observe(foot);else if(!io){while(done<list.length)more();}}
  // Open goes straight to the page: the publication itself, or the content's live page for a citation. No dialog.
  panel.onclick=function(e){var u=e.target.closest('[data-st-url]');if(u){e.preventDefault();window.open(u.getAttribute('data-st-url'),'_blank','noopener');return;}
    var o=e.target.closest('[data-st-open]');if(o){e.preventDefault();ST.openContent&&ST.openContent(o.getAttribute('data-st-open'));}};
  t.classList.add('tt-st2-actv');
  topInit(panel);
};

// "Back to top": shown in Activity once a fifth of the page is scrolled
var topBtn=null,scroller=null;
function topUpdate(){if(!topBtn)return;var sc=scroller,on=false;
  if(sc&&sc.isConnected&&sc.offsetParent!==null&&ST.S.tab==='activity'){var max=sc.scrollHeight-sc.clientHeight;on=max>0&&sc.scrollTop/max>=0.2;}
  topBtn.toggleAttribute('data-show',on);topBtn.tabIndex=on?0:-1;topBtn.setAttribute('aria-hidden',on?'false':'true');}
function topInit(panel){var sc=panel.closest('section');if(!sc)return;
  if(!topBtn){topBtn=d.createElement('button');topBtn.type='button';topBtn.className='tt-st2-top-btn';
    topBtn.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>Back to top';
    topBtn.addEventListener('click',function(){if(scroller)scroller.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
    d.body.appendChild(topBtn);
    // changing tab or leaving the Strategist hides it
    d.addEventListener('click',function(){setTimeout(topUpdate,0);},true);setInterval(topUpdate,1000);}
  if(scroller!==sc){if(scroller)scroller.removeEventListener('scroll',topUpdate);scroller=sc;sc.addEventListener('scroll',topUpdate,{passive:true});}
  topUpdate();}
})();
