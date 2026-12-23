(function(){
// Strategist: what a content really is, shown on the drawer's stage. An article reads like a page of the
// blog (same fonts, headings, lists, tables and pictures); a post reads like a social post card.
// Also the line chart of the drawer's Performance card. The text is fetched once per content and cached.
var ST=window.ttST;if(!ST)return;var h=ST.h,d=document,cache=Object.create(null),wait=Object.create(null);
function docKey(id){var ws=window.ttWS?.cur()?.id,row=ST.S.ws===ws?ST.S.data?.byId?.[id]:null;return JSON.stringify([ws,id,row?.updated_date||'']);}
function cached(id){return cache[docKey(id)]??null;}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function el(tag,cls,text){var e=d.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}

// ---------- text of a content ----------
// a request that does not answer within 12 s is given up, so the drawer never waits forever
function get(q){var w=window.ttWS&&ttWS.cur&&ttWS.cur(),t=typeof window.ttToken==='function'?ttToken():null;if(!w||!t)return Promise.reject(new Error('signed out'));
  var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort();},12000);
  return fetch('/api/strategist?ws='+encodeURIComponent(w.id)+'&'+q,{cache:'no-store',headers:{authorization:'Bearer '+t},signal:ac?ac.signal:undefined})
    .then(function(r){clearTimeout(tm);if(!r.ok)throw new Error(String(r.status));return r.json();},function(e){clearTimeout(tm);throw e;});}
// resolves with the text ('' when none is written), or false when it could not be loaded (not cached: the next open tries again)
function body(id){var k=docKey(id);if(k in cache)return Promise.resolve(cache[k]);
  if(wait[k])return wait[k].batch?wait[k].then(function(text){return text===false&&docKey(id)===k?body(id):text;}):wait[k];
  wait[k]=get('content='+encodeURIComponent(id)).then(function(v){return cache[k]=typeof v.body==='string'?v.body:'';},function(){return false;}).finally(function(){delete wait[k];});
  return wait[k];}
// Batch only the documents that are not already cached or in flight.
function prefetch(ids){var entries=ids.filter(Boolean).map(function(id){return [id,docKey(id)];}).filter(function(pair){return !(pair[1] in cache)&&!wait[pair[1]];}).slice(0,16);if(!entries.length)return;
  var p=get('bodies='+entries.map(function(pair){return encodeURIComponent(pair[0]);}).join(',')).catch(function(){return null;});
  entries.forEach(function(pair){var id=pair[0],k=pair[1];wait[k]=p.then(function(v){delete wait[k];var text=v?.bodies?.[id];if(typeof text==='string')return cache[k]=text;return false;});wait[k].batch=true;});}

// ---------- Markdown, escaped first ----------
function inline(s){return esc(s)
  .replace(/!\[([^\]]*)\]\((https?:[^)\s]+)\)/g,'')
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noreferrer">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/`([^`]+)`/g,'<code>$1</code>');}
function cells(l){return l.trim().replace(/^\||\|$/g,'').split('|').map(function(x){return x.trim();});}
// ---------- charts written in the text ----------
// a short figure ("38%", "$1,200", "4.5x") reads as a number; anything longer stays text
var NUM=/^[~≈<>+]?\s*[$€£]?\s*-?\d[\d,.\s]*\s*(%|pts?|k|K|M|x|×)?$/;
function num(s){s=String(s||'').replace(/\*\*/g,'').trim();if(s.length>14||!NUM.test(s))return null;var v=parseFloat(s.replace(/[^\d.\-]/g,''));return isFinite(v)?v:null;}
function pct(v,mx){return mx>0?Math.max(2,Math.round(Math.abs(v)/mx*100)):0;}
// ```chart block: "title: …", optional "type: line", then one "Label: value" per line
function chartBlock(lines){var title='',type='bar',pts=[];
  lines.forEach(function(l){var m=/^\s*([^:]+?)\s*:\s*(.+?)\s*$/.exec(l);if(!m)return;var k=m[1].toLowerCase();
    if(k==='title')title=m[2];else if(k==='type')type=m[2].toLowerCase();else{var v=num(m[2]);if(v!=null)pts.push({l:m[1],v:v,raw:m[2]});}});
  if(pts.length<2)return '<pre><code>'+esc(lines.join('\n'))+'</code></pre>';
  var cap=title?'<figcaption class="tt-chart__cap">'+inline(title)+'</figcaption>':'',aria=esc(title||'Chart');
  if(type==='line'&&pts.length>2){var raw={};pts.forEach(function(p){raw[p.v]=p.raw;});
    return '<figure class="tt-chart" data-type="line">'+cap+'<div class="tt-chart__line">'+chart(pts.map(function(p){return p.v;}),pts.map(function(p){return p.l;}),function(v){return raw[v]!=null?raw[v]:String(v);},title||'Chart')+'</div></figure>';}
  var mx=Math.max.apply(0,pts.map(function(p){return Math.abs(p.v);})),top=pts.reduce(function(a,p,i){return Math.abs(p.v)>Math.abs(pts[a].v)?i:a;},0);
  return '<figure class="tt-chart" data-type="bar" role="img" aria-label="'+aria+'">'+cap+'<div class="tt-chart__bars">'+pts.map(function(p,i){
    return '<div class="tt-chart__row"'+(i===top?' data-top':'')+'><span class="tt-chart__l">'+inline(p.l)+'</span><span class="tt-chart__t"><i style="--w:'+pct(p.v,mx)+'%"></i></span><b class="tt-chart__v">'+esc(p.raw)+'</b></div>';}).join('')+'</div></figure>';}
function md(src,post){var L=String(src||'').replace(/\r/g,'').split('\n'),o=[],i=0,para=[];
  // the highest heading level of the text becomes a section title (h2), as on the blog, whether it was written # or ##
  var top=Math.min.apply(0,L.map(function(l){var m=/^(#{1,4})\s+\S/.exec(l);return m?m[1].length:9;}).concat([9])),shift=top<9?2-top:1;
  function flush(){if(para.length){o.push('<p>'+para.map(inline).join(post?'<br>':' ')+'</p>');para=[];}}
  while(i<L.length){var l=L[i],m;
    if(!l.trim()){flush();i++;continue;}
    if(/^\s*```/.test(l)){flush();var lang=l.trim().slice(3).trim().toLowerCase(),buf=[];i++;while(i<L.length&&!/^\s*```/.test(L[i]))buf.push(L[i++]);i++;
      o.push(lang==='chart'?chartBlock(buf):'<pre><code>'+esc(buf.join('\n'))+'</code></pre>');continue;}
    if((m=/^(#{1,4})\s+(.*)$/.exec(l))){flush();var n=Math.min(4,Math.max(2,m[1].length+shift));o.push('<h'+n+'>'+inline(m[2])+'</h'+n+'>');i++;continue;}
    if((m=/^\s*!\[([^\]]*)\]\((https?:[^)\s]+)\)\s*$/.exec(l))){flush();o.push('<figure><img data-md-src="'+esc(m[2])+'" alt="'+esc(m[1])+'"></figure>');i++;continue;}
    if(/^\s*\|/.test(l)&&L[i+1]&&/^\s*\|?\s*:?-{2,}/.test(L[i+1])){flush();var hd=cells(l),rows=[];i+=2;while(i<L.length&&/^\s*\|/.test(L[i]))rows.push(cells(L[i++]));
      o.push('<div data-table="wrap"><div data-table="scroll" tabindex="0"><table data-table="table"><thead><tr>'+hd.map(function(c){return '<th scope="col">'+inline(c)+'</th>';}).join('')+'</tr></thead><tbody>'+
        rows.map(function(r){return '<tr>'+r.map(function(c,j){return j?'<td>'+inline(c)+'</td>':'<th scope="row">'+inline(c)+'</th>';}).join('')+'</tr>';}).join('')+'</tbody></table></div></div>');continue;}
    if(/^\s*>\s?/.test(l)){flush();var qt=[];while(i<L.length&&/^\s*>\s?/.test(L[i]))qt.push(L[i++].replace(/^\s*>\s?/,''));o.push('<blockquote>'+inline(qt.join(' '))+'</blockquote>');continue;}
    if(!post&&/^\s*([-*]|\d+\.)\s+/.test(l)){flush();var ol=/^\s*\d+\./.test(l),it=[],tasks=0;
      while(i<L.length&&/^\s*([-*]|\d+\.)\s+/.test(L[i])){var li=L[i++].replace(/^\s*([-*]|\d+\.)\s+/,''),tk=/^\[( |x|X)\]\s+/.exec(li);
        // "- [ ]" and "- [x]": a checklist item with its box, ticked or not
        if(tk){tasks++;var on=tk[1]!==' ';it.push('<li class="tt-doc__task"'+(on?' data-done':'')+'><span class="tt-doc__box" role="checkbox" aria-checked="'+on+'" aria-disabled="true"></span><span>'+inline(li.slice(tk[0].length))+'</span></li>');}
        else it.push('<li><p>'+inline(li)+'</p></li>');}
      var tag=ol&&!tasks?'ol':'ul';o.push('<'+tag+(tasks?' class="tt-doc__tasks"':'')+'>'+it.join('')+'</'+tag+'>');continue;}
    para.push(l.trim());i++;}
  flush();return o.join('');}
function plain(src){return String(src||'').replace(/\r/g,'').replace(/^\s*```[\s\S]*?^\s*```\s*$/gm,'').split('\n').filter(function(l){return !/^\s*\|?\s*:?-{2,}/.test(l)&&!/^\s*!\[/.test(l);})
  .map(function(l){return l.replace(/^#{1,4}\s+/,'').replace(/^\s*>\s?/,'').replace(/^\s*\|(.*)\|\s*$/,function(_,x){return x.split('|').map(function(c){return c.trim();}).join(' · ');})
    .replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');}).join('\n').replace(/\n{3,}/g,'\n\n').trim();}
function images(box){h.qa('img[data-md-src]',box).forEach(function(i){h.setImg(i,i.getAttribute('data-md-src'),i.alt);i.loading='lazy';});}
function skeleton(n){var s=el('div','tt-doc__sk');s.setAttribute('aria-hidden','true');for(var i=0;i<(n||7);i++){var b=el('span');b.style.width=(i%4===3?58:i%3===0?92:100)+'%';s.appendChild(b);}return s;}
function brand(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (window.ttBrand&&ttBrand())||(w&&w.name)||'Your brand';}

// ---------- article: the blog post page of the site, same order and forms ----------
// Hero in the blog's stacked order (breadcrumb, cover, title, author), then the table of content and the rich text.
function readTime(text){return text?Math.max(1,Math.round(plain(text).split(/\s+/).length/220))+' min read':'';}
function metaLine(c,text){return [h.day(c.published_at||c.scheduled_at),readTime(text)].filter(Boolean).join(' · ');}
function article(c,D,text){var pub=ST.canonical(c),host=pub&&pub.url?h.domain(pub.url):'',plat=c.primary_platform||(pub&&pub.platform)||'',w=window.ttWS&&ttWS.cur&&ttWS.cur();
  var box=el('div','tt-doc');box.setAttribute('data-sd-doc','article');var pg=el('article','tt-doc__page');box.appendChild(pg);
  var hero=el('header','tt-doc__hero'),cr=el('nav','tt-doc__crumbs');cr.setAttribute('aria-label','Breadcrumb');cr.appendChild(el('span','tt-doc__crumb','Blog'));
  var topic=(c.keywords||[]).map(function(k){return String(k||'').trim();}).filter(Boolean)[0];
  if(topic){cr.appendChild(el('span','tt-doc__sep','/'));cr.appendChild(el('span','tt-doc__crumb',topic));}
  hero.appendChild(cr);
  if(c.image_url){var fig=el('figure','tt-doc__cover'),im=el('img');fig.appendChild(im);h.setImg(im,c.image_url,c.title);hero.appendChild(fig);}
  hero.appendChild(el('h1','tt-doc__title',c.title));
  // author block: the logo of the platform the article is published on, the brand's name and the date line
  var by=el('div','tt-doc__by'),grp=el('span','tt-doc__group'),av=el('img','tt-doc__av');av.setAttribute('data-plat','');
  h.setImg(av,plat&&plat!=='blog'?h.platformLogo(plat):host?h.favicon(host):h.platformLogo('blog'),plat?h.platformName(plat):'');grp.appendChild(av);
  var who=el('span','tt-doc__who');who.appendChild(el('b','',brand()));who.appendChild(el('span','tt-doc__meta',metaLine(c,text)));by.appendChild(grp);by.appendChild(who);hero.appendChild(by);
  pg.appendChild(hero);
  var main=el('div','tt-doc__body'),rt=el('div','tt-doc__rt');
  if(text==null)rt.appendChild(skeleton(9));
  else if(text){rt.innerHTML=md(text,false);images(rt);}
  else rt.innerHTML='<p class="tt-doc__empty">The text of this article is not written yet.</p>';
  main.appendChild(toc(rt));main.appendChild(rt);pg.appendChild(main);
  box.addEventListener('scroll',function(){if(!box._spy)box._spy=requestAnimationFrame(function(){box._spy=0;spy(box);});},{passive:true});
  box.addEventListener('click',function(e){var b=e.target.closest('[data-toc]');if(!b)return;var hd=box.querySelectorAll('.tt-doc__rt h2')[+b.getAttribute('data-toc')];if(!hd)return;
    box.scrollTo({top:hd.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-24,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});
  return box;}
// "Table of content" of the blog: one line per section title, the section being read is highlighted
function toc(rt){var nav=el('nav','tt-doc__toc'),hs=rt.querySelectorAll('h2');nav.setAttribute('aria-label','Table of content');if(hs.length<2){nav.hidden=true;return nav;}
  nav.appendChild(el('p','tt-doc__label','Table of content'));var list=el('div','tt-doc__toclist');
  [].forEach.call(hs,function(hd,i){var b=el('button','tt-doc__toclink');b.type='button';b.setAttribute('data-toc',i);if(!i)b.setAttribute('data-on','');b.appendChild(el('span','',hd.textContent));list.appendChild(b);});
  nav.appendChild(list);return nav;}
function spy(box){var hs=box.querySelectorAll('.tt-doc__rt h2'),ls=box.querySelectorAll('[data-toc]');if(!ls.length)return;var top=box.getBoundingClientRect().top+120,on=0;
  [].forEach.call(hs,function(hd,i){if(hd.getBoundingClientRect().top<=top)on=i;});[].forEach.call(ls,function(l,i){l.toggleAttribute('data-on',i===on);});}

// ---------- post: a social post card ----------
function post(c,D,text){var pub=ST.canonical(c),plat=c.primary_platform||(pub&&pub.platform)||'linkedin',w=window.ttWS&&ttWS.cur&&ttWS.cur();
  var box=el('div','tt-post');box.setAttribute('data-sd-doc','post');var hd=el('div','tt-post__head'),av=el('img','tt-post__av');
  av.setAttribute('data-plat','');h.setImg(av,h.platformLogo(plat),h.platformName(plat));hd.appendChild(av);
  var who=el('div','tt-post__who');who.appendChild(el('b','',brand()));who.appendChild(el('span','',[h.platformName(plat),h.day(c.published_at||c.scheduled_at)].filter(Boolean).join(' · ')));hd.appendChild(who);
  var pm=el('span','tt-post__pl');pm.innerHTML=h.platformMark(plat);hd.appendChild(pm);box.appendChild(hd);
  var tx=el('div','tt-post__text');if(text==null)tx.appendChild(skeleton(5));else if(text){tx.innerHTML=md(text,true);images(tx);}else tx.textContent=c.title;box.appendChild(tx);
  if(c.image_url){var fig=el('figure','tt-post__media'),im=el('img','tt-post__img');h.setImg(im,c.image_url,c.title);fig.appendChild(im);box.appendChild(fig);}
  return box;}

// ---------- line chart of the provided Performance card ----------
var gid=0;
// Never breaks on odd data: missing or invalid values read as 0, a single week is drawn as a flat line,
// and no data at all gives an empty baseline instead of a broken drawing.
function chart(vals,labels,fmt,aria){vals=(vals||[]).map(function(v){v=+v;return isFinite(v)?Math.max(0,v):0;});labels=(labels||[]).map(function(x){return x==null?'':String(x);});
  if(!vals.length){vals=[0,0];labels=['',''];}else if(vals.length===1){vals=[vals[0],vals[0]];labels=[labels[0]||'',labels[0]||''];}
  while(labels.length<vals.length)labels.push('');
  var n=vals.length,X0=12,X1=290,Y0=120,TOP=22,mx=Math.max.apply(0,vals.concat([0]))||1;
  var pt=vals.map(function(v,i){return [n>1?X0+(X1-X0)*i/(n-1):X0,Y0-(Y0-TOP)*v/mx];});
  var dd='M'+pt[0][0]+','+pt[0][1];for(var i=0;i<n-1;i++){var a=pt[i-1]||pt[i],b=pt[i],c=pt[i+1],e=pt[i+2]||c;
    dd+=' C'+(b[0]+(c[0]-a[0])/6)+','+(b[1]+(c[1]-a[1])/6)+' '+(c[0]-(e[0]-b[0])/6)+','+(c[1]-(e[1]-b[1])/6)+' '+c[0]+','+c[1];}
  var id='ttSdG'+(gid++),mi=vals.indexOf(Math.max.apply(0,vals)),lab=function(i,anchor,x,y){return '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="var(--tt-sd-ink)" stroke="var(--card)" stroke-width="3" stroke-linejoin="round" paint-order="stroke" class="text-micro font-medium">'+esc(fmt(vals[i]))+'</text>';};
  var s='<svg viewBox="0 0 302 144" class="absolute inset-0 block size-full touch-pan-y" role="img" aria-label="'+esc(aria)+'" preserveAspectRatio="none"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--tt-sd-ink)" stop-opacity="0.24"></stop><stop offset="100%" stop-color="var(--tt-sd-ink)" stop-opacity="0"></stop></linearGradient></defs>'+
    [120,87.33,54.67].map(function(y){return '<line x1="12" x2="290" y1="'+y+'" y2="'+y+'" stroke="var(--tt-sd-grid)" stroke-width="1"></line>';}).join('')+
    '<path d="'+dd+' L'+X1+','+Y0+' L'+X0+','+Y0+' Z" fill="url(#'+id+')"></path><path d="'+dd+'" fill="none" stroke="var(--tt-sd-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>'+
    lab(0,'start',2,pt[0][1]-7)+(mi>0&&mi<n-1?lab(mi,'middle',pt[mi][0],pt[mi][1]-7):'')+(n>1?lab(n-1,'end',300,Math.max(15,pt[n-1][1]-7)):'')+
    '<text x="12" y="138" text-anchor="start" class="fill-muted-foreground text-micro">'+esc(labels[0])+'</text>'+(n>2?'<text x="'+pt[Math.floor((n-1)/2)][0]+'" y="138" text-anchor="middle" class="fill-muted-foreground text-micro">'+esc(labels[Math.floor((n-1)/2)])+'</text>':'')+
    (n>1?'<text x="290" y="138" text-anchor="end" class="fill-muted-foreground text-micro">'+esc(labels[n-1])+'</text>':'')+'</svg>';
  return s;}

// stage element for a content: the article page or the post card
// The page is drawn at once; when the text arrives only its text parts are swapped in place, so the cover,
// the title and the scroll position never move or blink.
var FAIL='<p class="tt-doc__empty">The text could not be loaded right now. Close and open the content again.</p>';
function stage(c,D){var id=c.id,text=cached(id),make=c.kind==='post'?post:article,node=make(c,D,text);
  if(text==null)body(id).then(function(t){if(!node.isConnected)return;
    if(t===false){var tx=node.querySelector('.tt-doc__rt,.tt-post__text');if(tx)tx.innerHTML=FAIL;return;}
    var fresh=make(c,D,t);['.tt-doc__meta','.tt-doc__toc','.tt-doc__rt','.tt-post__text'].forEach(function(s){var a=node.querySelector(s),b=fresh.querySelector(s);if(a&&b)a.replaceWith(b);});});
  return node;}
function render(src,isPost){var rt=el('div','tt-doc__rt uw-mail-text');rt.innerHTML=md(src,isPost);images(rt);return rt;}
ST.doc={body:body,prefetch:prefetch,cached:cached,plain:plain,stage:stage,chart:chart,render:render};
})();
