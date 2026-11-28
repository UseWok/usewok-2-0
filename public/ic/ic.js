(function(){
var P=parent&&parent!==window&&parent.ttIC;if(!P)return;var d=document;
function q(s,r){return (r||d).querySelector(s);}function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
(function(){function ph(){try{d.documentElement.classList.toggle('ic-phone',parent.matchMedia('(max-width:767px)').matches);}catch(e){}}ph();try{parent.addEventListener('resize',ph);}catch(e){}})();
var isHome=!!q('#spaces-home'),isHelp=!!q('#spaces-help'),isConv=!!q('[role=log]'),isMsgs=!isConv&&!!q('[data-testid=messages-body]');

// ---------- shared: tabs, close, keyboard ----------
// the team avatar shows UseWok, never a sample agent
qa('[aria-label="Profile image for Steven"]').forEach(function(a){a.setAttribute('aria-label','UseWok');});qa('.e2rn66r0').forEach(function(a){if(a.textContent.trim()==='S'&&!a.children.length)a.textContent='U';});
d.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-testid=close-button]');if(t){e.preventDefault();P.close();return;}
  t=e.target.closest&&e.target.closest('[role=tab]');if(t){e.preventDefault();P.go(t.getAttribute('data-testid'));}});
d.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(window.icEsc&&window.icEsc())return;P.close();return;}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role=button]')&&!e.target.isContentEditable){e.preventDefault();e.target.click();}});
function on(sel,fn){d.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest(sel);if(t){e.preventDefault();fn(t,e);}});}
function fillItem(root,t){var l=P.last(t);if(!l){root.style.display='none';return;}root.style.display='';var sp=qa('.intercom-1pkpkc6',root);if(sp[0])sp[0].textContent=l.f==='me'?P.name():(l.n||'UseWok');
  if(sp[1])sp[1].textContent=(l.f==='me'?'You: ':'')+P.preview(l);var ag=q('.intercom-12ve7f8',root);if(ag)ag.textContent=P.ago(l.d);
  var ab=q('.intercom-fup3w2',root),av=l.f==='me'&&P.avatar?P.avatar():(l.av||'/logo.png');if(ab){if(ab.__o==null)ab.__o=ab.innerHTML.replace(/>S</,'>U<').replace(/Steven/g,'UseWok');ab.innerHTML=av?'<img class=ic-av-l src="'+esc(av)+'" alt="">':ab.__o;}}

// ---------- HOME ----------
if(isHome){
  qa('img[alt="Profile image for Romain"]').forEach(function(i){i.src=P.founderAvatar();i.alt='Profile image for Antoine Valton';});
  window.icRefresh=function(){var h=q('[data-testid=title]');if(h)h.textContent='Hi '+P.name()+' \uD83D\uDC4B';
    var rc=q('[data-testid=recent-conversations]'),th=P.threads();if(rc)rc.style.display=th.length?'':'none';qa('[data-testid=conversation-list-item]').forEach(function(r){fillItem(r,th[0]);});};
  on('[data-testid=recent-conversations]',function(){var th=P.threads();if(th[0])P.select(th[0].id);P.go('conv');});
  on('.intercom-1k5d801',function(){P.newConv();P.go('conv');});
  on('[data-testid=search-browse-item]',function(t){var title=t.textContent.trim(),i=P.arts().map(function(a){return a.t;}).indexOf(title);P.go('help',{art:i});});
  on('.intercom-lvp9yb',function(){P.go('help',{focus:true});});
  window.icShow=function(){var s=q('.intercom-home-screen');if(s)s.scrollTop=0;icRefresh();};
  icRefresh();
}

// ---------- MESSAGES ----------
if(isMsgs){
  // one row per cloud conversation of this account; "Send us a message" always opens a new one
  var ul=q('[data-testid=messages-body] ul'),tpl=ul&&ul.querySelector('li')?ul.querySelector('li').cloneNode(true):null;
  window.icRefresh=function(){if(!ul||!tpl)return;var th=P.threads();ul.innerHTML='';
    if(!th.length){ul.innerHTML='<li class=ic-empty style="padding:40px 24px;text-align:center;color:rgb(108,111,116)"><b style="display:block;color:rgb(20,22,26);margin-bottom:4px">No messages</b>Messages from the team will be shown here</li>';return;}
    th.forEach(function(t){var li=tpl.cloneNode(true),it=q('[data-testid=conversation-list-item]',li);if(it)it.setAttribute('data-ic-thread',t.id);fillItem(li,t);ul.appendChild(li);});};
  on('[data-testid=conversation-list-item]',function(t){var id=t.getAttribute('data-ic-thread');if(id)P.select(id);P.go('conv');});
  on('[data-testid=send-a-message-button]',function(){P.newConv();P.go('conv');});
  window.icShow=icRefresh;icRefresh();
}

// ---------- HELP ----------
if(isHelp){
  var inp=q('input[aria-label="Search for help"]'),phd=q('.search-input-placeholder'),list=q('.intercom-1dghsa3'),host=list.parentNode;
  var cardTpl=q('[data-testid=collection-card]').closest('li').cloneNode(true),box=d.createElement('div');box.className='ic-fade';host.appendChild(box);box.style.display='none';
  var COLS=qa('[data-testid=collection-card]').map(function(c){return q('.intercom-pwjxw2',c).textContent.trim();});
  function inCol(n){return P.arts().map(function(a,i){return [a,i];}).filter(function(x){return x[0].c===n;});}
  qa('[data-testid=collection-card]').forEach(function(c,i){var n=inCol(COLS[i]).length,s=q('.intercom-14lqvr0',c);if(s)s.textContent=n+(n===1?' article':' articles');});
  function card(title,desc,meta,attr){var li=cardTpl.cloneNode(true),c=q('[data-testid=collection-card]',li);c.removeAttribute('data-testid');c.setAttribute('data-ic-art',attr);
    q('.intercom-pwjxw2',li).textContent=title;q('.intercom-1ivqh2p',li).textContent=desc;q('.intercom-14lqvr0',li).textContent=meta;return li;}
  function listBox(head,items,back){box.innerHTML='';box.style.display='';list.style.display='none';
    var w=list.cloneNode(false);w.innerHTML='<header class="intercom-1ohwi49 e1rmpfyb7"><h2 class="intercom-yst596 e1rmpfyb6"></h2></header><ul class="intercom-qr8q5p e1rmpfyb1"></ul>';
    q('h2',w).textContent=head;var ul=q('ul',w);items.forEach(function(x){ul.appendChild(card(x[0].t,x[0].b.slice(0,90)+'\u2026',x[0].c,x[1]));});
    if(back){var b=d.createElement('button');b.className='ic-back';b.setAttribute('data-ic-back','');b.textContent='\u2039 All collections';box.appendChild(b);}
    box.appendChild(w);scrollTop();}
  function scrollTop(){var s=q('.intercom-scrollable');if(s)s.scrollTop=0;}
  function home(){box.style.display='none';box.innerHTML='';list.style.display='';scrollTop();}
  var view='home',lastCol=null;
  window.render=function(){var v=inp.value.trim(),lv=v.toLowerCase();if(phd)phd.style.opacity=v?'0':'';
    if(!v){if(view==='search'){view='home';home();}return;}view='search';
    var r=P.arts().map(function(a,i){return [a,i];}).filter(function(x){return (x[0].t+' '+x[0].b+' '+x[0].c).toLowerCase().indexOf(lv)>=0;});
    if(r.length){listBox(r.length+(r.length===1?' result':' results'),r,false);}
    else{box.style.display='';list.style.display='none';box.innerHTML='<div class=ic-empty><b>No results</b>We couldn\u2019t find anything for \u2018'+esc(v)+'\u2019</div>';}};
  window.icArticle=function(i){var a=P.arts()[i];if(!a)return;view='article';box.style.display='';list.style.display='none';
    box.innerHTML='<button class=ic-back data-ic-back>\u2039 '+esc(lastCol||'All collections')+'</button><div class=ic-article><h3>'+esc(a.t)+'</h3>'+a.b.split('\n').map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+'</div>';scrollTop();};
  on('[data-testid=collection-card]',function(t){var n=q('.intercom-pwjxw2',t).textContent.trim();lastCol=n;view='col';listBox(n,inCol(n),true);});
  on('[data-ic-art]',function(t){icArticle(+t.getAttribute('data-ic-art'));});
  on('[data-ic-back]',function(){if(view==='article'&&lastCol){view='col';listBox(lastCol,inCol(lastCol),true);return;}lastCol=null;inp.value='';view='home';if(phd)phd.style.opacity='';home();});
  inp.addEventListener('input',function(){lastCol=null;render();});
  if(phd)phd.addEventListener('click',function(){inp.focus();});
  window.icShow=function(o){if(o&&o.art!=null&&o.art>=0){lastCol=null;icArticle(o.art);}else if(view!=='search'){view='home';home();}if(o&&o.focus)setTimeout(function(){inp.focus();},60);};
}

// ---------- CONVERSATION ----------
if(isConv){
  var log=q('[role=log]'),parts=q('[data-testid=conversation-parts-inner-wrapper]>div'),box2=d.createElement('div');box2.style.display='contents';
  // no sample conversation: only this account's real messages are shown
  while(parts.firstChild)parts.removeChild(parts.firstChild);parts.appendChild(box2);
  qa('h1.intercom-1l0ysft').forEach(function(h){h.textContent='UseWok';});qa('p.intercom-ulcvhr').forEach(function(p){p.textContent='Active';});
  var ed=q('[data-testid=rich-text-editor-content]'),ph=q('[data-testid=rich-text-editor-placeholder]'),sb=q('.intercom-composer-send-button');
  var compRoot=q('[aria-live=off].e1y8qs782'),compInner=compRoot.firstElementChild,preHost=q('.intercom-wbnp2s>div',compRoot);
  var pending=[],sel=null,blobs=P.blobs();
  function txt(){return (ed.innerText||'').replace(/\u00a0/g,' ').trim();}
  function upd(){var v=txt();ph.style.display=v?'none':'';var ok=(v||pending.length)&&!(P.sending&&P.sending());if(ok){sb.removeAttribute('disabled');sb.setAttribute('aria-disabled','false');}else{sb.setAttribute('disabled','');sb.setAttribute('aria-disabled','true');}}
  function clear(){ed.innerHTML='<p class=messenger-rte-paragraph dir=auto><br></p>';upd();}
  function send(){var v=txt();if(!v&&!pending.length)return;if(pending.some(function(p){return p.wait;}))return;var files=pending.map(function(p){var f={n:p.file.name,u:p.url};if(p.img)f.img=p.img;return f;});pending=[];renderPending();clear();P.add('me',v,{files:files});}
  ed.addEventListener('input',upd);
  ed.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}});
  ed.addEventListener('paste',function(e){e.preventDefault();var t=e.clipboardData?e.clipboardData.getData('text/plain'):'';d.execCommand('insertText',false,t);});
  ed.addEventListener('blur',function(){var s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))sel=s.getRangeAt(0).cloneRange();});
  sb.addEventListener('click',function(e){e.preventDefault();send();});
  function caretEnd(){var r=d.createRange();r.selectNodeContents(ed);r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r);}
  function insert(t){ed.focus();var s=getSelection();if(sel&&ed.contains(sel.startContainer)){s.removeAllRanges();s.addRange(sel);}else caretEnd();d.execCommand('insertText',false,t);sel=null;upd();}

  // messages
  function emojiOnly(t){return /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f){1,8}$/u.test(t)&&!/^[\d#*]+$/.test(t);}
  function wrap(inner,label,extra){return '<div class="ic-in'+(extra?' '+extra:'')+'" style=opacity:1><div tabindex=-1 role=none><div tabindex=-1 role=article aria-roledescription=message aria-label="'+esc(label)+'" data-testid=conversation-part class="'+inner[0]+' eqhze2h0">'+inner[1]+'</div></div></div>';}
  function para(t){return '<div class="intercom-1ip5b4f er4a1r20">'+t.split('\n').map(function(l){return '<div data-testid=paragraph-block dir=auto class="intercom-block-paragraph e16pl8n50 intercom-5et881">'+(esc(l)||'<br>')+'</div>';}).join('')+'</div>';}
  function filesHtml(list,solo,follow){return '<div class="ic-files'+(solo?' solo':'')+(follow?' follow':'')+'">'+list.map(function(f){if(f.img)return '<a class=ic-imgm href="'+esc(f.img)+'" target=_blank><img src="'+esc(f.img)+'" alt="'+esc(f.n)+'"></a>';
      var u=blobs[f.u]?f.u:'';return '<a class=ic-file'+(u?' href="'+u+'" target=_blank download="'+esc(f.n)+'"':'')+'>\uD83D\uDCCE <span>'+esc(f.n)+'</span></a>';}).join('')+'</div>';}
  function host(block,av,side,alt){if(!av)return block;return '<div class="ic-bubblehost '+(side==='me'?'me':'them')+'">'+block+'<img class=ic-av src="'+esc(av)+'" alt="'+esc(alt)+'"></div>';}
  function partHtml(x,lastG,first,metaOn){
    var label=x.f==='me'?(x.seen?'Seen':'Not seen yet')+' \u2022 '+P.ago(x.d):esc(x.n||'UseWok')+' \u2022 '+P.ago(x.d);
    var meta='<div class="ic-foot'+(metaOn?' on':'')+'"'+(lastG?' data-last':'')+'><span>'+label+'</span></div>';
    var retry=x.fail?'<button type=button class=ic-retry>Not sent · Tap to retry</button>':'';
    var pad=lastG?'intercom-1jsccv1':'intercom-y7iksr';
    var files=x.files&&x.files.length?filesHtml(x.files,!x.t,!first):'';
    var mid=x.id||String(x.d);
    if(x.f==='me'){
      var block;
      if(x.voice)block='<div class="ic-ubub'+(lastG?'':' mid')+'"><div>\uD83C\uDF99\uFE0F Voice message \u00b7 '+esc(x.voice)+'</div>'+(x.audio&&blobs[x.audio]?'<audio controls src="'+x.audio+'"></audio>':'')+'</div>';
      else if(x.t&&emojiOnly(x.t))block='<div data-testid=conversation-comment-container role=none tabindex=-1 class="intercom-drthay ekd1qb49"><div class="intercom-comment-single intercom-1ja904c ekd1qb48"><div role=img class="intercom-1g2xuyx e61srep1">'+esc(x.t)+'</div></div></div>';
      else if(x.t)block='<div data-testid=conversation-comment-container role=none tabindex=-1 class="ic-ubub'+(lastG?'':' mid')+' ekd1qb49"><div class="intercom-comment">'+para(x.t)+'</div></div>';
      else block='';
      var av=lastG&&P.avatar?(P.avatar()||''):'';
      var inner=host(block||files,av,'me',P.name())+(block?files:'')+meta+retry;
      return wrap([pad,'<div class="ic-me'+(av?' ic-me-av':'')+'" data-mid="'+esc(mid)+'">'+inner+'</div>'],P.name()+' says\u2026');}
    var them;
    if(x.t&&emojiOnly(x.t)&&!files)them='<div data-testid=conversation-comment-container role=none tabindex=-1 class="intercom-3ld1lz ekd1qb49"><div role=img class="intercom-1g2xuyx e61srep1">'+esc(x.t)+'</div></div>';
    else if(x.t)them='<div data-testid=conversation-comment-container role=none tabindex=-1 class="ic-tbub'+(first?'':' mid')+' ekd1qb49"><div class="intercom-comment intercom-c6jzfa ekd1qb48">'+para(x.t)+'</div></div>';
    else them='';
    var teamAv=lastG?(x.av||'/logo.png'):'';
    var themInner=host(them||files,teamAv,'them',x.n||'UseWok Team')+(them?files:'')+meta;
    return wrap([pad,'<div class="ic-them'+(teamAv?' ic-them-av':'')+'" data-mid="'+esc(mid)+'">'+themInner+'</div>'],(x.n||'UseWok Team')+' says\u2026','ic-from-admin');}
  var shown=0,drawn='';
  // header: rounded UseWok logo, brand name, and the identity currently answering
  var hav=q('[data-testid=avatar-cutout-wrapper]'),hsub=q('p.intercom-ulcvhr');
  function head(m){var who=null;for(var i=m.length-1;i>=0;i--)if(m[i].f!=='me'){who=m[i];break;}
    var av=who?(who.av||'/logo.png'):'/logo.png',team=!who||/\/logo\.png/.test(av);
    if(hav)hav.innerHTML='<img class="ic-hd-av'+(team?' ic-hd-logo':'')+'" src="'+esc(av)+'" alt="'+esc(who?who.n:'UseWok')+'">';
    if(hsub)hsub.textContent=who?who.n:'Active';}
  function dayLabel(date){var today=new Date(),yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);var key=date.toDateString();
    if(key===today.toDateString())return 'Today';if(key===yesterday.toDateString())return 'Yesterday';
    var o={month:'long',day:'numeric'};if(date.getFullYear()!==today.getFullYear())o.year='numeric';return date.toLocaleDateString('en',o);}
  function isAdmin(x){return !!(x&&x.f!=='me'&&!x.ev);}
  var feet={};
  var autoId='';
  function pickAuto(m){var r=m.filter(function(x){return !x.ev;});var t=r.length>1?r[r.length-2]:r[0];autoId=t?(t.id||String(t.d)):'';}
  function label(x){return x.f==='me'?(x.seen?'Seen':'Not seen yet')+' \u2022 '+P.ago(x.d):(x.n||'UseWok')+' \u2022 '+P.ago(x.d);}
  function one(m,i,last){var x=m[i];if(x.ev)return '<div class=ic-ev><img src="'+esc(x.av||'/logo.png')+'" alt=""><span><b>'+esc(x.n||'UseWok Team')+'</b> Joined the conversation</span></div>';
    var pv=m[i-1],id=x.id||String(x.d),known=Object.prototype.hasOwnProperty.call(feet,id),show=known?feet[id]:id===autoId;
    return partHtml(x,!!last,!pv||pv.f!==x.f,show);}
  function htmlOf(m){var h='',day='';m.forEach(function(x,i){var date=new Date(x.d),key=date.toDateString();if(key!==day){day=key;var has=false;for(var j=i;j<m.length&&new Date(m[j].d).toDateString()===key;j++)if(!m[j].ev){has=true;break;}if(has)h+='<div class="ic-day">'+esc(dayLabel(date))+'</div>';}if(!x.ev){var nx=m[i+1];h+=one(m,i,!nx||nx.f!==x.f||nx.ev);}else h+=one(m,i,false);});return h;}
  window.icRender=function(){var m=P.msgs(),atBottom=log.scrollHeight-log.scrollTop-log.clientHeight<80,oldTop=log.scrollTop;head(m);pickAuto(m);
    var ids=m.filter(function(x){return !x.ev;}).map(function(x){return x.id||String(x.d);});
    var have=[].map.call(qa('[data-mid]',box2),function(el){return el.getAttribute('data-mid');});
    var prefix=have.length&&have.length<=ids.length&&have.every(function(id,i){return id===ids[i];});
    if(prefix&&have.length<ids.length){
      var start=0,n=0;for(var i=0;i<m.length;i++){if(!m[i].ev){if(n===have.length){start=i;break;}n++;}}
      var h='',prev=m[start-1];
      for(var k=start;k<m.length;k++){var x=m[k],nx=m[k+1];
        if(!x.ev&&(!prev||new Date(prev.d).toDateString()!==new Date(x.d).toDateString()))h+='<div class="ic-day">'+esc(dayLabel(new Date(x.d)))+'</div>';
        h+=one(m,k,!nx||nx.f!==x.f||!!(nx&&nx.ev));prev=x;}
      var extra=d.createElement('div');extra.innerHTML=h;while(extra.firstChild)box2.appendChild(extra.firstChild);
    }else if(!prefix||have.length!==ids.length){box2.innerHTML=htmlOf(m);}
    else {m.forEach(function(x){if(x.ev)return;var id=x.id||String(x.d),row=q('[data-mid="'+id.replace(/"/g,'')+'"]',box2);if(!row)return;
      var btn=q('.ic-retry',row);if(x.fail&&!btn){var b=d.createElement('button');b.type='button';b.className='ic-retry';b.textContent='Not sent · Tap to retry';row.appendChild(b);}if(!x.fail&&btn)btn.remove();});}
    m.forEach(function(x){if(x.ev)return;var id=x.id||String(x.d),row=q('[data-mid="'+id.replace(/"/g,'')+'"]',box2);if(!row)return;var f=q('.ic-foot',row);if(!f)return;
      var sp=q('span',f),lb=label(x);if(sp&&sp.textContent!==lb)sp.textContent=lb;
      var on=Object.prototype.hasOwnProperty.call(feet,id)?feet[id]:id===autoId;if(f.classList.contains('on')!==on)f.classList.toggle('on',on);});
    drawn=1;var news=qa('.ic-in',box2);news.forEach(function(el,i){if(i<news.length-1)el.classList.remove('ic-in');});
    var changed=shown!==m.length;shown=m.length;if(atBottom||changed)log.scrollTop=log.scrollHeight;else log.scrollTop=oldTop;upd();};
  if(!log._uwAdmin){log._uwAdmin=1;log.addEventListener('click',function(e){
    var retry=e.target.closest&&e.target.closest('.ic-retry');
    if(retry){e.preventDefault();var row=retry.closest('[data-mid]');if(row&&P.retry)P.retry(row.getAttribute('data-mid'));return;}
    var bubble=e.target.closest&&e.target.closest('.ic-me,.ic-them');if(!bubble||e.target.closest('a,button,audio'))return;
    var foot=q('.ic-foot',bubble);if(!foot)return;var id=bubble.getAttribute('data-mid')||'';
    var on=!foot.classList.contains('on');feet[id]=on;foot.classList.toggle('on',on);});}
  window.icFocus=function(){ed.focus();};

  // attachments
  var attTpl=q('#ic-tpl-att');
  function ext(n){var i=n.lastIndexOf('.');return i>0?[n.slice(0,i),n.slice(i)]:[n,''];}
  function renderPending(){preHost.innerHTML='';if(!pending.length){upd();return;}
    var reg=attTpl.content.firstElementChild.cloneNode(true),item=reg.firstElementChild;reg.innerHTML='';
    pending.forEach(function(p,i){var it=item.cloneNode(true),a=q('a',it),nm=ext(p.file.name);a.href=p.url;a.setAttribute('aria-label','Open '+p.file.name);a.setAttribute('download',p.file.name);
      var tp=q('p',it);if(tp)tp.title=p.file.name;var s=qa('[data-testid=truncated-file-name]>span',it);if(s[0])s[0].textContent=nm[0];if(s[1])s[1].textContent=nm[1];
      q('[aria-label="Remove file"]',it).setAttribute('data-ic-rm',i);if(p.wait)it.classList.add('ic-att-wait');reg.appendChild(it);});
    preHost.appendChild(reg);upd();}
  // images become a small picture kept with the message, so they still show after a refresh
  function shrink(u){return new Promise(function(res){var im=new Image();im.onload=function(){var k=Math.min(1,720/Math.max(im.naturalWidth,im.naturalHeight)),c=d.createElement('canvas');
    c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);try{res(c.toDataURL('image/jpeg',.8));}catch(e){res('');}};im.onerror=function(){res('');};im.src=u;});}
  function addFiles(list){[].forEach.call(list||[],function(f){var u=URL.createObjectURL(f),p={file:f,url:u};blobs[u]=1;pending.push(p);
    if(/^image\//.test(f.type)){p.wait=1;shrink(u).then(function(x){p.wait=0;if(x)p.img=x;renderPending();});}});renderPending();ed.focus();}
  on('[data-ic-rm]',function(t){pending.splice(+t.getAttribute('data-ic-rm'),1);renderPending();});
  var up=q('[data-testid=composer-upload-input]');
  on('[aria-label="Upload attachment"]',function(){up.value='';up.click();});
  up.addEventListener('change',function(){addFiles(up.files);});
  d.addEventListener('dragover',function(e){e.preventDefault();});
  d.addEventListener('drop',function(e){e.preventDefault();if(e.dataTransfer&&e.dataTransfer.files.length)addFiles(e.dataTransfer.files);});

  // emoji picker
  var emoBtn=q('[aria-label="Emoji picker"]'),gifBtn=q('[aria-label="Gif picker"]'),pop=null,popKind=null;
  function popBtn(k){return k==='gif'?gifBtn:emoBtn;}
  function closePop(){if(!pop)return;pop.remove();pop=null;var b=popBtn(popKind);popKind=null;if(b){b.setAttribute('data-state','closed');b.setAttribute('aria-expanded','false');}}
  // the panel is measured while invisible, placed, then shown: it never appears anywhere else first
  function openPop(kind){closePop();popKind=kind;var btn=popBtn(kind);pop=q('#ic-tpl-emoji').content.firstElementChild.cloneNode(true);
    pop.style.visibility='hidden';d.body.appendChild(pop);
    if(btn){btn.setAttribute('data-state','open');btn.setAttribute('aria-expanded','true');}
    var si=q('input[name=emoji]',pop);
    if(kind==='gif')gifSetup(pop,si);
    var br=(btn||emoBtn).getBoundingClientRect(),cr=q('[data-testid=footer-container]').getBoundingClientRect(),h=pop.offsetHeight;
    pop.style.transform='translate(20px,'+Math.max(8,cr.top-h-16)+'px)';var ar=q('[data-testid=popover-arrow]',pop);if(ar)ar.style.left=Math.max(12,br.left+br.width/2-20-8)+'px';
    pop.style.visibility='';pop.classList.add('ic-pop');
    if(kind!=='gif'){si.addEventListener('input',function(){var v=si.value.trim().toLowerCase();
      qa('.efnb6w2',pop).forEach(function(g){var n=0;qa('[role=button]',g).forEach(function(s){var ok=!v||(s.getAttribute('aria-label')||'').indexOf(v)>=0;s.style.display=ok?'':'none';if(ok)n++;});g.style.display=n?'':'none';});});
      pop.addEventListener('click',function(e){var s=e.target.closest('[role=button]');if(!s)return;e.preventDefault();var t=s.textContent;closePop();insert(t);});}
    setTimeout(function(){si.focus();},30);}
  emoBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();popKind==='emoji'?closePop():openPop('emoji');});
  if(gifBtn)gifBtn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();popKind==='gif'?closePop():openPop('gif');});
  d.addEventListener('mousedown',function(e){if(pop&&!pop.contains(e.target)&&!emoBtn.contains(e.target)&&!(gifBtn&&gifBtn.contains(e.target)))closePop();});

  // GIF picker: real GIFs from KLIPY, searched through the app's authenticated server route
  function gifSetup(p,si){var area=q('.intercom-3943t4',p);si.placeholder='Search GIFs…';si.setAttribute('aria-label','Search GIFs');si.name='gif';
    area.innerHTML='<div class=ic-gif-grid></div><div class=ic-gif-by>Powered by KLIPY</div>';var grid=q('.ic-gif-grid',area),seq=0,tm;
    function sk(){var h='';[0,1].forEach(function(c){h+='<div class=ic-gif-col>';[96,132,80,118].forEach(function(x,i){h+='<div class=ic-gif-sk style="height:'+(c?[120,84,140,96][i]:x)+'px"></div>';});h+='</div>';});grid.innerHTML=h;}
    function load(v){var my=++seq;sk();
      P.gifs(v).then(function(list){if(my!==seq||!pop)return;
        if(!list.length){grid.innerHTML='<div class=ic-gif-msg style="grid-column:1/-1">No GIFs found</div>';return;}
        var cols=['',''],hs=[0,0];list.forEach(function(g){var c=hs[0]<=hs[1]?0:1;hs[c]+=g.h/g.w;
          cols[c]+='<button type=button class=ic-gif data-gif="'+esc(g.url)+'" title="'+esc(g.title)+'" style="aspect-ratio:'+g.w+'/'+g.h+'"><img loading=lazy src="'+esc(g.prev)+'" alt="'+esc(g.title)+'"></button>';});
        grid.innerHTML='<div class=ic-gif-col>'+cols[0]+'</div><div class=ic-gif-col>'+cols[1]+'</div>';})
      .catch(function(){if(my===seq&&pop)grid.innerHTML='<div class=ic-gif-msg style="grid-column:1/-1">GIFs are not available right now</div>';});}
    si.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){load(si.value.trim().slice(0,50));},280);});
    p.addEventListener('click',function(e){var g=e.target.closest('[data-gif]');if(!g)return;e.preventDefault();var u=g.getAttribute('data-gif');closePop();P.add('me','',{files:[{n:'GIF',img:u}]});});
    load('');}

  // dictation: the voice is written into the message, nothing is sent until you press send
  var recTpl=q('#ic-tpl-rec'),rec=null,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){var mb=q('[aria-label="Start recording"]');if(mb)mb.style.display='none';}
  function stopStream(r){if(r.stream)r.stream.getTracks().forEach(function(t){t.stop();});if(r.ctx)r.ctx.close();cancelAnimationFrame(r.raf);}
  function endRec(keep){if(!rec)return;var r=rec;rec=null;var done=false;
    var finish=function(){if(done)return;done=true;clearTimeout(r.to);stopStream(r);compRoot.innerHTML='';compRoot.appendChild(compInner);
      var t=(r.fin+(r.it?' '+r.it:'')).replace(/\s+/g,' ').trim();
      if(keep&&t){t=t.charAt(0).toUpperCase()+t.slice(1);var v=txt();sel=null;insert((v&&!/\s$/.test(ed.innerText||'')?' ':'')+t);}else ed.focus();};
    if(r.sr&&keep&&!r.ended){r.sr.onend=finish;try{r.sr.stop();}catch(e){finish();}r.to=setTimeout(finish,1800);}
    else{if(r.sr){r.sr.onend=null;try{r.sr.abort();}catch(e){}}finish();}}
  function draw(r){var c=q('canvas',r.el),g=c.getContext('2d'),W=c.width,H=c.height,data=r.an?new Uint8Array(r.an.frequencyBinCount):null,hist=[];
    (function loop(){r.raf=requestAnimationFrame(loop);var lv=0.08;
      if(data){r.an.getByteTimeDomainData(data);var m=0;for(var i=0;i<data.length;i++)m=Math.max(m,Math.abs(data[i]-128));lv=Math.max(0.06,m/128);}else lv=0.08+Math.random()*0.12;
      hist.push(lv);if(hist.length>66)hist.shift();g.clearRect(0,0,W,H);g.fillStyle='rgb(20,22,26)';
      for(var k=0;k<hist.length;k++){var bh=Math.max(12,hist[k]*H*0.9),x=W-(hist.length-k)*8;g.beginPath();if(g.roundRect)g.roundRect(x,(H-bh)/2,4,bh,2);else g.rect(x,(H-bh)/2,4,bh);g.fill();}})();}
  on('[aria-label="Start recording"]',function(){if(rec)return;closePop();
    if(!SR)return;
    var el=recTpl.content.firstElementChild.cloneNode(true);compRoot.innerHTML='';compRoot.appendChild(el);rec={el:el,fin:'',it:''};var r=rec;
    var stopB=q('[data-testid=voice-recorder-stop-button]',el);stopB.setAttribute('aria-label','Done');
    q('[data-testid=voice-recorder-cancel-button]',el).addEventListener('click',function(e){e.preventDefault();endRec(false);});
    stopB.addEventListener('click',function(e){e.preventDefault();endRec(true);});
    var sr=new SR();r.sr=sr;sr.lang=(parent.ttLangTag||navigator.language||'en-US');sr.continuous=true;sr.interimResults=true;
    sr.onresult=function(e){r.it='';for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)r.fin+=(r.fin?' ':'')+t.trim();else r.it+=t;}};
    sr.onend=function(){if(rec!==r)return;try{sr.start();}catch(e){r.ended=1;endRec(true);}};
    try{sr.start();}catch(x){}
    var gum=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
    if(!gum){draw(r);return;}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){if(rec!==r){s.getTracks().forEach(function(t){t.stop();});return;}r.stream=s;
      try{r.ctx=new (window.AudioContext||window.webkitAudioContext)();r.an=r.ctx.createAnalyser();r.an.fftSize=512;r.ctx.createMediaStreamSource(s).connect(r.an);}catch(x){}
      draw(r);}).catch(function(){if(rec===r)draw(r);});});

  // conversation options menu
  var mt=q('[data-testid=more-menu-trigger]'),mm=q('[data-testid=more-menu-body]'),expLbl=q('#expand-conversation .intercom-yetwdb');
  var mOpen=false;mm.removeAttribute('hidden');mm.style.display='none';
  function setMenu(o){mOpen=o;mm.style.display=o?'':'none';mt.setAttribute('data-state',o?'open':'closed');mt.setAttribute('aria-expanded',o?'true':'false');
    if(o){mm.style.position='fixed';mm.style.zIndex='30';mm.style.transform='none';var tr=mt.getBoundingClientRect(),w=mm.offsetWidth,h=mm.offsetHeight;
      mm.style.left=Math.max(8,Math.min(tr.right-w,innerWidth-w-8))+'px';mm.style.top=Math.max(8,Math.min(tr.bottom+6,innerHeight-h-8))+'px';}}
  mt.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setMenu(!mOpen);});
  d.addEventListener('mousedown',function(e){if(mOpen&&!mm.contains(e.target)&&!mt.contains(e.target))setMenu(false);});
  window.icSyncExpand=function(x){if(expLbl)expLbl.textContent=x?'Collapse window':'Expand window';};
  var searchItem=q('#conversation-search');if(searchItem){var searchLi=searchItem.closest('li');if(searchLi)searchLi.remove();}
  var expandItem=q('#expand-conversation');if(expandItem){var expandLi=expandItem.closest('li');if(expandLi)expandLi.classList.add('ic-expand-li');}
  on('#expand-conversation',function(){setMenu(false);icSyncExpand(P.expand());});
  on('#download-transcript',function(){setMenu(false);
    var lines=qa('[data-testid=conversation-part]').map(function(p){var who=(p.getAttribute('aria-label')||'').replace(' says\u2026','');
      var t=qa('[data-testid=paragraph-block],[role=img].e61srep1,.ic-file,.ic-ubub>div:first-child',p).map(function(x){return x.textContent.trim();}).filter(Boolean).join('\n');return who+': '+t;});
    var a=d.createElement('a');a.href=URL.createObjectURL(new Blob(['UseWok conversation\n\n'+lines.join('\n\n')],{type:'text/plain'}));a.download='UseWok-conversation.txt';d.body.appendChild(a);a.click();a.remove();});
  var cs=null;
  function closeSearch(){if(!cs)return false;cs.remove();cs=null;qa('.ic-hit').forEach(function(x){x.classList.remove('ic-hit');});return true;}
  on('#conversation-search',function(){setMenu(false);if(cs){q('input',cs).focus();return;}
    cs=d.createElement('div');cs.className='ic-csearch ic-fade';cs.innerHTML='<input placeholder="Search conversation" aria-label="Search conversation"><b></b><button aria-label="Close search">\u00d7</button>';
    log.insertBefore(cs,log.firstChild);var i=q('input',cs),b=q('b',cs);
    i.addEventListener('input',function(){var v=i.value.trim().toLowerCase(),hits=[];qa('.ic-hit').forEach(function(x){x.classList.remove('ic-hit');});
      if(v)qa('[data-testid=conversation-comment-container]').forEach(function(c){if(c.textContent.toLowerCase().indexOf(v)>=0){c.classList.add('ic-hit');hits.push(c);}});
      b.textContent=v?hits.length+(hits.length===1?' match':' matches'):'';if(hits[0])hits[0].scrollIntoView({block:'center',behavior:'smooth'});});
    q('button',cs).addEventListener('click',closeSearch);i.focus();});
  window.icEsc=function(){if(pop){closePop();return true;}if(mOpen){setMenu(false);return true;}if(rec){endRec(false);return true;}return closeSearch();};

  on('[data-testid=go-back]',function(){P.go('messages');});
  window.icShow=function(){icRender();icSyncExpand(P.expanded());setTimeout(function(){ed.focus();},80);};
  icRender();upd();icSyncExpand(P.expanded());
}
})();
