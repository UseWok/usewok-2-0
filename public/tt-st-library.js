(function(){
// Strategist › Library: every content as a card, filtered by the platform it is published on.
// Tabs: All, the four platforms carrying the most published contents (from the workspace's own records),
// then Others: on its own it gathers the contents live on every other platform; its "…" menu picks one of them.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,d=document;
var F={pf:'all',asc:false},BATCH=12;
var CHIP={published:'live',scheduled:'scheduled',in_review:'review',planned:'planned'};
// the folders' own "…" mark, so both buttons look identical
var MORE_ICON='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" aria-hidden="true">'+[9,3.25,14.75].map(function(x){return '<circle cx="'+x+'" cy="9" r=".5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" fill="currentColor"></circle>';}).join('')+'</svg>';
// platforms ranked by live contents, then by all contents placed on them
function platforms(D){var by={};D.publications.forEach(function(p){var k=p.platform;if(!k||!D.byId[p.content_id])return;var r=by[k]=by[k]||{key:k,live:{},all:{}};r.all[p.content_id]=1;if(p.status==='live')r.live[p.content_id]=1;});
  return Object.keys(by).map(function(k){var r=by[k];r.nLive=Object.keys(r.live).length;r.nAll=Object.keys(r.all).length;return r;})
    .sort(function(a,b){return b.nLive-a.nLive||b.nAll-a.nAll||a.key.localeCompare(b.key);});}
function inTab(pf,c,D,rest){if(pf==='all')return true;var pubs=D.pubsOf[c.id]||[];
  if(pf==='others')return c.status==='published'&&pubs.some(function(p){return p.status==='live'&&rest[p.platform];});
  return pubs.some(function(p){return p.platform===pf;});}

function card(slot,c,D){var art=q('article',slot),pubs=D.pubsOf[c.id]||[],prompts=D.promptsOf[c.id]||[],cites=D.citesOf[c.id]||[],can=ST.canonical(c),live=c.status==='published';
  art.setAttribute('data-card-id',c.id);art.style.cursor='pointer';art.removeAttribute('data-card-family');slot.removeAttribute('data-card-family');
  var open=q('[data-card-open]',art);open.setAttribute('aria-label','Open '+c.title);open.setAttribute('data-st-open',c.id);
  var sel=q('[data-slot=select-action]',art);if(sel)sel.remove();
  var chip=q('[data-testid="unified card status"]',art);chip.setAttribute('data-status',CHIP[c.status]);
  var lab=h.byText(chip,'Active')[0];if(lab)lab.textContent=ST.STATUS[c.status];
  var strongs=qa('strong',chip),range=q('span>strong+span',chip)||q('strong',chip).nextElementSibling;
  var age=live?h.ago(c.published_at):c.scheduled_at&&Date.parse(c.scheduled_at)>Date.now()?'in '+h.ago(new Date(2*Date.now()-Date.parse(c.scheduled_at)).toISOString()):'';
  strongs.forEach(function(s){s.textContent=age;});if(range)range.textContent=live?h.day(c.published_at,{year:undefined})+' → now':h.day(c.scheduled_at,{year:undefined})||'Not scheduled';
  if(!age)strongs.forEach(function(s){var n=s.nextSibling;if(n&&n.nodeType===3)n.textContent='';s.textContent='';});
  var tg=q('[data-slot=targeting-bar]',art),tt=tg&&q('span>span',tg);if(tt){tt.textContent=[c.slice].concat(c.keywords||[]).filter(Boolean).join(' · ')||'No audience slice yet';tt.title=tt.textContent;}
  var k=qa('[data-slot=kpi-bar] button',art);
  [[pubs.length===1?'Platform':'Platforms',String(pubs.length)],['Prompts',String(prompts.length)]].forEach(function(v,i){var sp=k[i]&&qa(':scope>span>span',k[i]);if(!sp)return;sp[0].textContent=v[0];sp[sp.length-1].textContent=v[1];k[i].tabIndex=-1;k[i].title=v[1]+' '+v[0].toLowerCase();k[i].setAttribute('aria-label',v[1]+' '+v[0].toLowerCase());h.icon(q('[data-slot=kpi-glyph]',k[i]),i?'chat':'share');});
  // cover: shown in its own rectangular proportions, never forced into a square
  var prev=q('[data-testid="unified card preview"]',art);if(prev){prev.setAttribute('data-st-media','');prev.setAttribute('data-st-open',c.id);prev.style.cursor='pointer';}
  var img=q('[data-testid="unified card media"]',art);
  if(c.image_url){h.setImg(img,c.image_url,c.title);img.removeAttribute('sizes');var shape=function(){var r=img.naturalWidth/img.naturalHeight;if(r>0&&isFinite(r)){art.toggleAttribute('data-st-portrait',r<1);img.style.setProperty('--ar',String(r<1?Math.max(.72,r):Math.min(2.4,r)));}};img.addEventListener('load',shape);if(img.complete)shape();}
  else h.pending(img);
  var foot=q('[data-slot=entity-footer]',art),av=q('[data-testid="unified card avatar"]',foot),pl=can?can.platform:c.primary_platform;var avn=av.closest('[data-slot=entity-avatar]'),plg=h.platformLogo(pl,can&&can.url);if(plg)h.setImg(av,plg,h.platformName(pl));else h.pending(av,'No platform yet');if(avn&&avn.nextElementSibling&&q('svg',avn.nextElementSibling))avn.nextElementSibling.remove();
  var tr=q('[data-slot=popover-trigger]',foot);tr.removeAttribute('role');tr.removeAttribute('aria-haspopup');tr.removeAttribute('aria-expanded');tr.removeAttribute('tabindex');tr.setAttribute('data-st-open',c.id);
  var names=h.byText(foot,'Blissy');if(names[0]){names[0].textContent=c.title;names[0].title=c.title;}
  var co=h.byText(foot,'Blissy, LLC')[0];if(co)co.textContent=c.kind==='post'?'Post':'Article';
  var stats=q('[data-testid="unified card google ad footer stats"]',foot),sv=h.byText(stats,'705')[0],tot=h.byText(stats,'/ 1.2K')[0],sr=h.byText(stats,'Active ads')[0];
  if(sv)sv.textContent=live?String(cites.length):'—';if(tot)tot.textContent='/ '+prompts.length+(prompts.length===1?' prompt':' prompts');if(sr)sr.textContent=' citations';
  var dot=stats&&q('[aria-hidden=true]',stats);if(dot&&!(live&&cites.length))dot.classList.add('tt-st2-dot-off');
  var acts=q('[data-testid="unified card actions"]',foot);if(acts)acts.parentNode.remove();
}

// the same card is used by the calendar's day panel (tt-st-day.js)
ST.libCard=card;
ST.libSlot=function(){var t=h.tpl('p-library'),g=t&&q('[data-testid="unified card grid"]>div',t);return g&&g.firstElementChild?g.firstElementChild.cloneNode(true):null;};

// Others: "…" menu listing every other platform with its mark and its number of contents
var menu=null;
function closeMenu(){if(!menu)return;var m=menu;menu=null;m.el.remove();m.btn.setAttribute('aria-expanded','false');m.tab.removeAttribute('data-st-menu');d.removeEventListener('pointerdown',m.out,true);d.removeEventListener('keydown',m.key,true);removeEventListener('resize',closeMenu);removeEventListener('scroll',m.sc,true);}
function openMenu(btn,tab,rest,counts){closeMenu();
  // always the dark floating surface: the marks are painted in its white text colour
  var w=d.createElement('div');w.className='tt-st2-pop dark';w.style.cssText='position:fixed;z-index:90;left:0;top:0';
  w.innerHTML='<div class="surface-glass"><div class="tt-st2-menu" role="menu" aria-label="Other platforms"></div></div>';var m=q('[role=menu]',w);
  rest.forEach(function(r){var b=d.createElement('button');b.type='button';b.className='tt-st2-mi';b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',F.pf===r.key?'true':'false');b.setAttribute('data-st-pick',r.key);
    b.innerHTML=h.platformMark(r.key)+'<span class="tt-st2-mi__l">'+h.esc(h.platformName(r.key))+'</span><span class="tt-st2-mi__n">'+(counts[r.key]||0)+'</span>'+(F.pf===r.key?'<span class="tt-st2-mi__end"><svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m1.76 7.004 2.25 3 6.23-8.258" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg></span>':'');m.appendChild(b);});
  if(!rest.length)m.innerHTML='<p class="tt-st2-mi" style="cursor:default;opacity:.65;margin:0">No other platform yet</p>';
  d.body.appendChild(w);var r=btn.getBoundingClientRect(),mw=w.offsetWidth,mh=w.offsetHeight,vw=d.documentElement.clientWidth;
  var left=Math.max(8,Math.min(r.right-mw+6,vw-mw-8)),top=r.bottom+6;if(top+mh>innerHeight-8)top=Math.max(8,r.top-mh-6);w.style.left=left+'px';w.style.top=top+'px';
  menu={el:w,btn:btn,tab:tab,out:function(e){if(!w.contains(e.target)&&!btn.contains(e.target))closeMenu();},key:function(e){if(e.key==='Escape'){e.preventDefault();closeMenu();btn.focus();}
      else if(/^Arrow(Down|Up)$/.test(e.key)){e.preventDefault();var it=qa('[role=menuitemradio]',m),i=it.indexOf(d.activeElement);it[(i+(e.key==='ArrowDown'?1:it.length-1))%it.length].focus();}},
    sc:function(e){if(!w.contains(e.target))closeMenu();}};
  btn.setAttribute('aria-expanded','true');tab.setAttribute('data-st-menu','');
  d.addEventListener('pointerdown',menu.out,true);d.addEventListener('keydown',menu.key,true);addEventListener('resize',closeMenu);addEventListener('scroll',menu.sc,true);
  m.addEventListener('click',function(e){var b=e.target.closest('[data-st-pick]');if(!b)return;F.pf=b.getAttribute('data-st-pick');closeMenu();ST.repaint();});
  var first=q('[aria-checked=true]',m)||q('[role=menuitemradio]',m);if(first)first.focus({preventScroll:true});}

var io=null;
ST.tabs.library=function(panel,D){closeMenu();if(io){io.disconnect();io=null;}
  var t=h.tpl('p-library'),tl=q('[role=tablist]',t),bs=qa('[role=tab]',tl),on=bs.filter(function(b){return b.getAttribute('aria-selected')==='true';})[0].cloneNode(false),off=bs.filter(function(b){return b.getAttribute('aria-selected')!=='true';})[0].cloneNode(false);
  tl.setAttribute('aria-label','Platforms');
  // a fixed row: All, Blog CMS, Facebook, Substack, LinkedIn, then Other with its "…" menu for every other platform
  var FIX=[['blog','Blog CMS'],['facebook','Facebook'],['substack','Substack'],['linkedin','LinkedIn']],fixKeys=FIX.map(function(x){return x[0];});
  var ranked=platforms(D),restList=ranked.filter(function(r){return fixKeys.indexOf(r.key)<0;}),rest={};restList.forEach(function(r){if(r.nLive)rest[r.key]=1;});
  var counts={};restList.forEach(function(r){counts[r.key]=D.contents.filter(function(c){return inTab(r.key,c,D,rest);}).length;});
  var hasOthers=true,TABS=[['all','All']].concat(FIX,[['others','Other']]);
  while(bs.length<TABS.length){var nb=bs[bs.length-1].cloneNode(true);tl.appendChild(nb);bs.push(nb);}
  var picked=restList.some(function(r){return r.key===F.pf;});
  if(!picked&&!TABS.some(function(x){return x[0]===F.pf;}))F.pf='all';
  bs.forEach(function(b,i){var tb=TABS[i];if(!tb){b.remove();return;}var isO=tb[0]==='others',active=tb[0]===F.pf||(isO&&picked);
    // a platform picked in the Others menu shows in the Others slot, with its own mark and name
    h.text(b,isO&&picked?h.platformName(F.pf):tb[1]);
    var n=isO&&picked?counts[F.pf]:D.contents.filter(function(c){return inTab(tb[0],c,D,rest);}).length;
    var ib=q('span[class*="svg]:size-3.5"]',b);if(ib){ib.classList.add('tt-st2-pfic');if(isO&&!picked)ib.remove();else if(tb[0]!=='all')ib.innerHTML=h.platformMark(isO?F.pf:tb[0]);}
    h.look(b,active?on:off);b.setAttribute('aria-selected',active?'true':'false');b.tabIndex=active?0:-1;b.setAttribute('data-st-pf',tb[0]);
    if(isO){if(!picked){qa(':scope>svg',b).forEach(function(s){s.remove();});qa(':scope>span',b).forEach(function(s){if(q('svg,.tt-pl-ic',s))s.remove();});}
      b.classList.add('tt-st2-others');var mb=d.createElement('span');mb.className='tt-st2-others__more';mb.setAttribute('role','button');mb.tabIndex=0;mb.setAttribute('aria-haspopup','menu');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Choose another platform');mb.setAttribute('data-st-more','');mb.innerHTML=MORE_ICON;b.appendChild(mb);}
    b.title=isO&&!picked?n+' published '+(n===1?'content':'contents')+' on '+Object.keys(rest).map(h.platformName).join(', '):n+(n===1?' content':' contents');});
  // "Search in this folder": the magnifying glass opens into a field that filters the cards
  // the folder search belongs to the Library only: Strategy in Cards shows no magnifying glass
  var ls=q('[data-testid="tracker library search"]',t),inLib=ST.S.tab==='library';
  if(ls&&!inLib){ls.remove();ls=null;}
  if(ls){var sw=d.createElement('div');sw.className='tt-st2-lsearch';if(F.qOpen)sw.setAttribute('data-open','');
    sw.innerHTML='<span class="tt-st2-lsearch__f"><input type="search" placeholder="Search in this folder" aria-label="Search in this folder" autocomplete="off" spellcheck="false"><button type="button" class="tt-st2-lsearch__x" aria-label="Clear search" data-lsx><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.75 4.75l6.5 6.5M11.25 4.75l-6.5 6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg></button></span>';
    ls.setAttribute('aria-label','Search in this folder');ls.setAttribute('aria-expanded',F.qOpen?'true':'false');ls.removeAttribute('data-testid');ls.setAttribute('data-lsb','');ls.classList.remove('ml-auto');
    ls.parentNode.insertBefore(sw,ls);sw.insertBefore(ls,sw.firstChild);var li=q('input',sw);li.value=F.q||'';
    li.addEventListener('input',function(){F.q=li.value;clearTimeout(F.qt);F.qt=setTimeout(function(){F.refocus=true;ST.repaint();},140);});
    // closing folds the field back and the glass returns in its place, animated (never a redraw that snaps)
    var shut=function(focus){F.qOpen=false;sw.removeAttribute('data-open');ls.setAttribute('aria-expanded','false');if(focus)setTimeout(function(){ls.focus({preventScroll:true});},260);};
    li.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();if(li.value){F.q='';F.refocus=true;ST.repaint();}else shut(true);}});
    li.addEventListener('blur',function(){setTimeout(function(){if(!F.refocus&&!(F.q||'').trim()&&sw.isConnected&&!sw.contains(d.activeElement))shut(false);},120);});}
  var ctrl=q('[data-testid="tracker library controls"]',t);if(ctrl)ctrl.remove();
  var sort=q('[aria-label^="Sort by:"]',t);if(sort){var sl=h.byText(sort,'First seen')[0];if(sl)sl.textContent='Date';sort.setAttribute('aria-label','Sort by date — '+(F.asc?'Ascending':'Descending'));sort.removeAttribute('aria-haspopup');sort.setAttribute('data-st-sort','');
    var ar=q('svg',sl&&sl.parentNode);if(ar)ar.style.transform=F.asc?'rotate(180deg)':'';}
  qa('[role=status]',t).forEach(function(n){n.remove();});
  var grid=q('[data-testid="unified card grid"]>div',t),slot=grid.firstElementChild.cloneNode(true);grid.innerHTML='';
  var fq=inLib?(F.q||'').trim().toLowerCase():'';
  var list=D.contents.filter(function(c){return inTab(F.pf,c,D,rest)&&ST.match(c)&&(!fq||[c.title,c.slice].concat(c.keywords||[]).join(' ').toLowerCase().indexOf(fq)>=0);}).sort(function(a,b){var x=Date.parse(ST.when(a))-Date.parse(ST.when(b));return F.asc?x:-x;});
  // the next cards arrive on their own as the end of the list comes into view
  var done=0,foot=d.createElement('p');foot.className='tt-st2-more';foot.setAttribute('role','status');foot.setAttribute('aria-live','polite');foot.textContent='Loading more contents';
  function more(){var end=Math.min(list.length,done+BATCH);for(;done<end;done++){var s=slot.cloneNode(true);card(s,list[done],D);grid.appendChild(s);}
    foot.hidden=done>=list.length;if(io&&!foot.hidden){io.unobserve(foot);io.observe(foot);}}
  panel.innerHTML='';panel.appendChild(t);
  if(list.length){grid.parentNode.appendChild(foot);if(window.IntersectionObserver)io=new IntersectionObserver(function(en){if(en.some(function(x){return x.isIntersecting;}))more();},{rootMargin:'0px 0px 400px 0px'});
    more();if(io&&!foot.hidden)io.observe(foot);else if(!io)while(done<list.length)more();}
  else{var em=d.createElement('div');grid.parentNode.appendChild(em);if(fq)ST.note(em,'Nothing in this folder matches “'+(F.q||'').trim()+'”.','Try another word or clear the search.');else ST.note(em,ST.S.q.trim()?'No content matches your search.':'Add contents to populate this folder.',ST.S.q.trim()?'Try another keyword or prompt.':F.pf==='others'?'Contents already live on your other platforms appear here.':'Contents published on this platform appear here.');}
  if(F.refocus){F.refocus=false;var ri=q('.tt-st2-lsearch input',panel);if(ri){ri.focus({preventScroll:true});var L=ri.value.length;try{ri.setSelectionRange(L,L);}catch(e){}}}
  panel.onclick=function(e){
    var lb=e.target.closest('[data-lsb]');if(lb){e.preventDefault();var sw=lb.parentNode,on=!sw.hasAttribute('data-open');F.qOpen=on;sw.toggleAttribute('data-open',on);lb.setAttribute('aria-expanded',String(on));
      if(on)q('input',sw).focus();else if(F.q){F.q='';ST.repaint();}return;}
    if(e.target.closest('[data-lsx]')){e.preventDefault();F.q='';F.refocus=true;ST.repaint();return;}
    var mo=e.target.closest('[data-st-more]');if(mo){e.preventDefault();e.stopPropagation();if(menu&&menu.btn===mo){closeMenu();return;}openMenu(mo,mo.closest('[data-st-pf]'),restList,counts);return;}
    var st=e.target.closest('[data-st-pf]');if(st){e.preventDefault();F.pf=st.getAttribute('data-st-pf');ST.repaint();return;}
    if(e.target.closest('[data-st-sort]')){e.preventDefault();F.asc=!F.asc;ST.repaint();return;}
    var o=e.target.closest('[data-st-open],[data-card-id]');if(o){e.preventDefault();ST.openContent&&ST.openContent(o.getAttribute('data-st-open')||o.getAttribute('data-card-id'));}};
  panel.onkeydown=function(e){var mo=e.target.closest&&e.target.closest('[data-st-more]');if(mo&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown')){e.preventDefault();e.stopPropagation();openMenu(mo,mo.closest('[data-st-pf]'),restList,counts);}};
};
// Strategy in Cards (the List / Cards switch): the same cards, platform row and search as the Library
var listView=ST.tabs.strategy;
if(listView)ST.tabs.strategy=function(panel,D){if(ST.S.display==='cards')return ST.tabs.library(panel,D);
  closeMenu();if(io){io.disconnect();io=null;}panel.onkeydown=null;return listView(panel,D);};
// leaving the Library (tab, page or workspace change) never leaves the menu open
d.addEventListener('click',function(e){if(menu&&!e.target.closest('.tt-st2-pop')&&!e.target.closest('[data-st-more]'))closeMenu();},true);
})();
