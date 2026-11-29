(function(){
var d=document,de=d.documentElement;if(d.getElementById('tt-ai'))return;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function R(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}

// ---------- icons ----------
function S(p,w){return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="'+(w||1.5)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var I={
  spark:S('<path d="M8 2.75l1.2 3.3a1.5 1.5 0 0 0 .9.9l3.3 1.2-3.3 1.2a1.5 1.5 0 0 0-.9.9L8 13.55l-1.2-3.3a1.5 1.5 0 0 0-.9-.9l-3.3-1.2 3.3-1.2a1.5 1.5 0 0 0 .9-.9z"/><path d="M14 11.75v3.5M12.25 13.5h3.5"/>'),
  x:S('<path d="M4.75 4.75l8.5 8.5M13.25 4.75l-8.5 8.5"/>'),
  pen:S('<path d="M15.25 9.5v3.75a2 2 0 0 1-2 2h-8.5a2 2 0 0 1-2-2v-8.5a2 2 0 0 1 2-2H8.5"/><path d="M13.6 2.4a1.41 1.41 0 0 1 2 2L9.75 10.25 7 11l.75-2.75z"/>'),
  hist:S('<path d="M2.75 9a6.25 6.25 0 1 0 1.9-4.5"/><path d="M2.5 2.75v2.5H5"/><path d="M9 5.75V9l2.25 1.5"/>'),
  search:S('<circle cx="8" cy="8" r="5"/><path d="M15.25 15.25l-3.7-3.7"/>'),
  trash:S('<path d="M3.25 4.75h11.5M7.25 4.75V3.5c0-.41.34-.75.75-.75h2c.41 0 .75.34.75.75v1.25M4.75 4.75l.6 9.1a1.5 1.5 0 0 0 1.5 1.4h4.3a1.5 1.5 0 0 0 1.5-1.4l.6-9.1"/>'),
  copy:S('<rect x="6.25" y="6.25" width="9" height="9" rx="2"/><path d="M11.75 6.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V10c0 .97.78 1.75 1.75 1.75h1.75"/>'),
  check:S('<path d="M3.75 9.5l3.25 3.25 7.25-7.5"/>',1.75),
  regen:S('<path d="M15.25 9a6.25 6.25 0 1 1-1.83-4.42"/><path d="M15.25 2.75v3.5h-3.5"/>'),
  up:S('<path d="M9 14.5V3.75M4.5 8.25L9 3.75l4.5 4.5"/>',1.75),
  stop:S('<rect x="5" y="5" width="8" height="8" rx="1.75" fill="currentColor" stroke="none"/>'),
  mic:S('<rect x="6.75" y="2.25" width="4.5" height="8.5" rx="2.25"/><path d="M4 8.5a5 5 0 0 0 10 0M9 13.5v2.25"/>'),
  chev:S('<path d="M5 7l4 4 4-4"/>'),
  globe:S('<circle cx="9" cy="9" r="6.75"/><path d="M2.25 9h13.5M9 2.25c1.8 1.85 2.7 4.1 2.7 6.75S10.8 13.9 9 15.75C7.2 13.9 6.3 11.65 6.3 9S7.2 4.1 9 2.25z"/>'),
  doc:S('<path d="M10.25 2.25H5.5A1.5 1.5 0 0 0 4 3.75v10.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M10.25 2.25V6H14M6.75 9.75h4.5M6.75 12.25h3"/>'),
  chart:S('<path d="M2.75 15.25h12.5M5 12.5V9M9 12.5V5M13 12.5V7.5"/>'),
  code:S('<path d="M6.25 5.5L2.75 9l3.5 3.5M11.75 5.5l3.5 3.5-3.5 3.5"/>'),
  list:S('<path d="M7.75 4.75h7.5M7.75 9h7.5M7.75 13.25h7.5"/><path d="M2.75 4.75l.9.9 1.6-1.65M2.75 9l.9.9 1.6-1.65M2.75 13.25l.9.9 1.6-1.65"/>'),
  bolt:S('<path d="M9.75 2.25L4 10h4.5l-1 5.75L13.25 8h-4.5z"/>'),
  cam:'<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 14V11C21 8.17157 21 6.75736 20.1213 5.87868C19.2426 5 17.8284 5 15 5H9C6.17157 5 4.75736 5 3.87868 5.87868C3 6.75736 3 8.17157 3 11M13 21H9C6.17157 21 4.75736 21 3.87868 20.1213C3 19.2426 3 17.8284 3 15"/><path d="M10 3H14L15 4.5H9L10 3Z"/><circle cx="12" cy="13" r="3"/><circle cx="19" cy="19" r="2"/></svg>',
  chat:S('<path d="M15.25 8.75c0 3.3-2.8 5.75-6.25 5.75-.9 0-1.75-.15-2.5-.45l-3.75 1.2 1.15-3.2a5.4 5.4 0 0 1-1.15-3.3C2.75 5.45 5.55 3 9 3s6.25 2.45 6.25 5.75z"/>')
};

// ---------- i18n (reuses the workspace translator) ----------
var TR={
fr:['Demandez n’importe quoi à UseWok AI…','Appuyez sur Entrée pour demander à UseWok AI','Discussions récentes','Posez une question de suivi…','Nouvelle discussion','Rechercher dans les discussions','Supprimer toutes les discussions','Aucune discussion pour le moment','Réflexion','Aujourd’hui','Hier','7 derniers jours','Plus ancien','Comment puis-je vous aider ?','UseWok AI peut faire des erreurs. Vérifiez les informations importantes.'],
es:['Pregunta lo que quieras a UseWok AI…','Pulsa Intro para preguntar a UseWok AI','Chats recientes','Haz una pregunta de seguimiento…','Nuevo chat','Buscar chats','Eliminar todos los chats','Aún no hay chats','Pensando','Hoy','Ayer','Últimos 7 días','Anteriores','¿En qué puedo ayudarte?','UseWok AI puede cometer errores. Verifica la información importante.'],
pt:['Pergunte qualquer coisa à UseWok AI…','Prima Enter para perguntar à UseWok AI','Conversas recentes','Faça uma pergunta de seguimento…','Nova conversa','Pesquisar conversas','Eliminar todas as conversas','Ainda não há conversas','A pensar','Hoje','Ontem','Últimos 7 dias','Mais antigas','Como posso ajudar?','A UseWok AI pode cometer erros. Verifique informações importantes.'],
de:['Frag UseWok AI alles…','Drücke Enter, um UseWok AI zu fragen','Letzte Chats','Stell eine Folgefrage…','Neuer Chat','Chats durchsuchen','Alle Chats löschen','Noch keine Chats','Denkt nach','Heute','Gestern','Letzte 7 Tage','Älter','Wobei kann ich helfen?','UseWok AI kann Fehler machen. Prüfe wichtige Informationen.'],
nl:['Vraag UseWok AI alles…','Druk op Enter om UseWok AI te vragen','Recente chats','Stel een vervolgvraag…','Nieuwe chat','Chats zoeken','Alle chats verwijderen','Nog geen chats','Aan het denken','Vandaag','Gisteren','Afgelopen 7 dagen','Ouder','Waarmee kan ik helpen?','UseWok AI kan fouten maken. Controleer belangrijke informatie.'],
it:['Chiedi qualsiasi cosa a UseWok AI…','Premi Invio per chiedere a UseWok AI','Chat recenti','Fai una domanda di approfondimento…','Nuova chat','Cerca nelle chat','Elimina tutte le chat','Ancora nessuna chat','Sto pensando','Oggi','Ieri','Ultimi 7 giorni','Meno recenti','Come posso aiutarti?','UseWok AI può commettere errori. Verifica le informazioni importanti.'],
zh:['向 UseWok AI 提问…','按 Enter 向 UseWok AI 提问','最近的对话','继续提问…','新对话','搜索对话','删除所有对话','暂无对话','思考中','今天','昨天','过去 7 天','更早','有什么可以帮你？','UseWok AI 可能会出错，请核实重要信息。']};
var TK=['Ask UseWok AI anything…','Press Enter to ask UseWok AI','Recent chats','Ask a follow-up…','New chat','Search chats','Delete all chats','No chats yet','Thinking','Today','Yesterday','Previous 7 days','Older','What can I help with?','UseWok AI can make mistakes. Check important info.'];
if(window.ttI18n){var X={};Object.keys(TR).forEach(function(l){X[l]={};TK.forEach(function(k,i){X[l][k]=TR[l][i];});});window.ttI18n(X);}

// ---------- storage ----------
var KEY='tt-ai-chats',chats=[],cur=null,busy=null;
try{chats=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(chats))chats=[];}catch(e){chats=[];}
function save(){try{localStorage.setItem(KEY,JSON.stringify(chats.filter(function(c){return c.msgs.length;}).slice(0,60).map(function(c){
  return {id:c.id,title:c.title,ts:c.ts,logo:lg(c),msgs:c.msgs.map(function(m){var o={r:m.r,t:m.t||''};if(m.imgs&&m.imgs.length)o.imgs=m.imgs.filter(function(u){return /^data:/.test(u);});if(m.steps&&m.steps.length)o.steps=m.steps;if(m.secs)o.secs=m.secs;if(m.err)o.err=m.err;return o;})};})));}catch(e){}wsHist();homePills();}
// automatic logo per discussion (picked locally from the first message)
function lg(c){if(!c.logo&&window.ttLogo){var u=c.msgs.filter(function(m){return m.r==='u'&&m.t;})[0];c.logo=ttLogo.pick(u?(u.t==='..'?'AI visibility audit':u.t):c.title);}return c.logo;}
function logo(c,size,rad){return window.ttLogo?ttLogo.html(lg(c),size,rad):'';}

// ---------- Home: latest chats as pills under the AI bar ----------
var pillRow=d.querySelector('#tt-view-home [data-testid="workspace home recent shops data"]'),pillTpl=null;
function homePills(){if(!pillRow||!window.ttLogo)return;
  if(!pillTpl){var b0=pillRow.querySelector(':scope>button:not([data-tt-chatpill])');if(!b0)return;pillTpl=b0.cloneNode(true);}
  qa('[data-tt-chatpill]',pillRow).forEach(function(p){p.remove();});
  var list=chats.filter(function(c){return c.msgs.length;}).slice(0,2),em=q('[data-tt-shops-empty]',pillRow);
  if(!list.length){
    qa(':scope>button:not([data-tt-chatpill])',pillRow).forEach(function(p){p.style.display='none';});
    // no chat yet: a Folders pill, drawn exactly like the History pill next to it
    if(!em){var hp=q('#tt-view-home [data-testid="workspace home history pill"]');if(!hp)return;em=hp.cloneNode(false);em.setAttribute('data-tt-shops-empty','');em.setAttribute('data-testid','workspace home folders pill');
      em.innerHTML='<svg viewBox="0 0 18 18" class=size-3.5 aria-hidden=true fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round><path d="M1.75 4.75c0-1.1.9-2 2-2h2.6c.5 0 .97.23 1.28.63l.92 1.12h5.7c1.1 0 2 .9 2 2v6.75c0 1.1-.9 2-2 2H3.75c-1.1 0-2-.9-2-2z"/><path d="M1.75 7.25h14.5"/></svg>Folders';
      em.addEventListener('click',function(){if(window.ttGo)ttGo({view:'folders',modal:null});});pillRow.appendChild(em);}
    em.style.display='';return;}
  if(em)em.style.display='none';
  list.slice().reverse().forEach(function(c){var p=pillTpl.cloneNode(true);p.setAttribute('data-tt-chatpill',c.id);p.removeAttribute('data-tt-query');p.setAttribute('data-tt-notr','');p.setAttribute('aria-label',c.title||'New chat');
    var fn=q('.flag-notch',p),box=fn&&fn.parentNode&&fn.parentNode.parentNode;if(box)box.innerHTML=logo(c,20,6);
    var t=q('.truncate',p);if(t)t.textContent=c.title||'New chat';pillRow.insertBefore(p,pillRow.firstChild);});
  qa(':scope>*:not([data-tt-chatpill])',pillRow).forEach(function(o,i){o.style.display=i<5-list.length?'':'none';});}

// ---------- cloud: each account's discussions are private and follow it on every device ----------
function tok(){try{return window.ttToken?ttToken():'';}catch(e){return '';}}
var pushT=null,_save=save;
save=function(){_save();clearTimeout(pushT);pushT=setTimeout(function(){var t=tok();if(!t)return;
  fetch('/api/ai-chats',{method:'PUT',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({chats:JSON.parse(localStorage.getItem(KEY)||'[]')}),keepalive:true}).catch(function(){});},800);};
(function(){var t=tok();if(!t)return;fetch('/api/ai-chats',{headers:{authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
  if(!j||!Array.isArray(j.chats))return;var local=chats.filter(function(c){return c.msgs&&c.msgs.length;});
  if(!j.chats.length&&local.length){save();return;}
  chats=j.chats;try{localStorage.setItem(KEY,JSON.stringify(chats));}catch(e){}if(cur&&!cur.msgs.length)cur=cur;wsHist();homePills();}).catch(function(){});})();
// ---------- workspace History window: list AI chats too ----------
function plain(t){return String(t||'').replace(/[#*`>|_]+/g,' ').replace(/\s+/g,' ').trim().slice(0,90);}
function wsHist(){var box=d.querySelector('#tt-portal-history [data-slot=scroll-fade]');if(!box)return;var old=q('[data-tt-ai-hist]',box);if(old)old.remove();
  // the saved page's demo history is not this account's: only its own discussions are listed
  [].forEach.call(box.children,function(ch){if(!ch.hasAttribute('data-tt-ai-hist'))ch.style.display='none';});
  var list=chats.filter(function(c){return c.msgs.length;});if(!list.length)return;
  var sec=d.createElement('section');sec.setAttribute('data-tt-ai-hist','');
  sec.innerHTML='<p class="px-2 pb-1 pt-3 text-caption font-semibold uppercase tracking-wide text-muted-foreground">UseWok AI</p><div>'+list.map(function(c){
    var lm=c.msgs.filter(function(m){return m.r==='a'&&m.t&&!m.err;}).pop(),dt=new Date(c.ts).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    return '<button type=button data-tt-ai-open="'+esc(c.id)+'" data-tt-notr class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring">'+
      (logo(c,32,8)||'<span class="flex size-8 shrink-0 items-center justify-center overflow-hidden text-muted-foreground ring-1 ring-foreground/10 bg-surface-icon-tile rounded-lg">'+I.chat+'</span>')+
      '<span class="min-w-0 flex-1"><strong class="block truncate text-body">'+esc(c.title||'New chat')+'</strong><span class="block truncate text-caption text-muted-foreground">'+esc(dt+(lm?' · '+plain(lm.t):''))+'</span></span></button>';}).join('')+'</div>';
  box.insertBefore(sec,box.firstChild);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}

// ---------- layer ----------
var SUG=[['Audit my AI visibility','How visible is my brand in ChatGPT, Gemini and Perplexity right now?'],['Find content gaps','Which questions should my next articles answer to get cited by AI assistants?'],['Beat a competitor','Why do AI assistants recommend my competitors before me?']];
var L=d.createElement('div');L.id='tt-ai';L.setAttribute('role','region');L.setAttribute('aria-label','UseWok AI');
L.innerHTML='<div class=tt-ai__top><button type=button class=tt-ai__ib data-ai=close aria-label="Back to Home">'+I.x+'</button><div class=tt-ai__title><span>UseWok AI</span></div>'+
  '<div class=tt-ai__acts><button type=button class=tt-ai__ib data-ai=new aria-label="New chat">'+I.pen+'</button><button type=button class=tt-ai__ib data-ai=hist aria-label="Chat history" aria-haspopup=dialog aria-expanded=false>'+I.hist+'</button></div>'+
  '<div class=tt-ai__hist role=dialog aria-label="Chat history" hidden><label class=tt-ai-h__search>'+I.search+'<input type=text placeholder="Search chats" aria-label="Search chats" autocomplete=off></label><div class=tt-ai-h__list></div><div class=tt-ai-h__foot><button type=button class=tt-ai-h__clear>'+I.trash+'<span>Delete all chats</span></button></div></div></div>'+
  '<div class=tt-ai__scroll><div class=tt-ai__col><div class=tt-ai__log aria-live=polite></div></div></div>'+
  '<div class=tt-ai__foot><div class=tt-ai__col><form class=tt-ai__bar novalidate><div class="tt-collapse tt-ai__imgs"><div><div class=tt-imgs-inner></div></div></div><label class="tt-ai__ib tt-ai__pick" data-ai=attach aria-label="Add an image" title="Add an image">'+I.cam+'<input class=tt-ai__file type=file accept="image/*" multiple aria-label="Add an image" tabindex=-1></label><textarea rows=1 placeholder="Ask a follow-up…" aria-label="Message UseWok AI"></textarea>'+
  '<button type=button class=tt-ai__ib data-ai=mic aria-label="Dictate">'+I.mic+'</button><button type=submit class=tt-ai__send aria-label=Send disabled>'+I.up+'</button></form><div class=tt-ai__note>UseWok AI can make mistakes. Check important info.</div></div></div>';
d.body.appendChild(L);
// make sure the chat styles are applied, even if the stylesheet link failed or was served stale
function ensureCss(){if(getComputedStyle(L).position==='fixed'||d.getElementById('tt-ai-css'))return;
  fetch('/tt-ai.css?v=8',{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){if(getComputedStyle(L).position==='fixed'||d.getElementById('tt-ai-css'))return;
    var s=d.createElement('style');s.id='tt-ai-css';s.textContent=t;d.head.appendChild(s);});}
ensureCss();
var sc=q('.tt-ai__scroll',L),log=q('.tt-ai__log',L),bar=q('.tt-ai__bar',L),ta=q('textarea',L),send=q('.tt-ai__send',L),titleEl=q('.tt-ai__title span',L);
var hp=q('.tt-ai__hist',L),hb=q('[data-ai=hist]',L),hs=q('.tt-ai-h__search input',L),hl=q('.tt-ai-h__list',L),hc=q('.tt-ai-h__clear',L),micB=q('[data-ai=mic]',L);

// ---------- image attachments (same thumbnails as the Home bar) ----------
var att=[],imgsRow=q('.tt-ai__imgs',L),imgsIn=q('.tt-imgs-inner',L),fileIn=q('.tt-ai__file',L);
var XS='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
function toData(src){return new Promise(function(res){var im=new Image();im.onload=function(){var k=Math.min(1,640/Math.max(im.naturalWidth,im.naturalHeight)),c=d.createElement('canvas');
  c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);try{res(c.toDataURL('image/jpeg',.82));}catch(e){res(src);}};
  im.onerror=function(){res(src);};im.src=src;});}
function syncAtt(){imgsRow.toggleAttribute('data-on',att.length>0);fileIn.disabled=att.length>=3;setSend();}
function renderAtt(){imgsIn.innerHTML='';att.forEach(function(u,i){var b=d.createElement('button');b.type='button';b.className='tt-thumb';b.setAttribute('aria-label','Remove image');
  b.innerHTML='<img alt="" src="'+u+'"><span class=tt-x>'+XS+'</span>';var ig=q('img',b);
  ig.onload=function(){var k=ig.naturalWidth/ig.naturalHeight||1;k=Math.max(9/16,Math.min(16/9,k));b.style.width=Math.round(76*k)+'px';};
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(b.hasAttribute('data-out'))return;b.setAttribute('data-out','');
    setTimeout(function(){var ix=att.indexOf(u);if(ix>-1)att.splice(ix,1);b.remove();syncAtt();},300);});
  imgsIn.appendChild(b);});syncAtt();}
// the page allows self and data: images only, so a picked file is read straight as a data URL, never a blob:
function readImg(f){return new Promise(function(res){var fr=new FileReader();
  fr.onload=function(){toData(String(fr.result)).then(res);};fr.onerror=function(){res('');};fr.readAsDataURL(f);});}
function addFiles(list){var fs=[].filter.call(list||[],function(f){return /^image\//.test(f.type);}).slice(0,Math.max(0,3-att.length));if(!fs.length)return;
  Promise.all(fs.map(readImg)).then(function(r){att=att.concat(r.filter(function(u){return /^data:image\//.test(u);})).slice(0,3);renderAtt();ta.focus();});}
fileIn.addEventListener('change',function(){addFiles(fileIn.files);fileIn.value='';});
bar.addEventListener('paste',function(e){var f=e.clipboardData&&e.clipboardData.files;if(f&&f.length){e.preventDefault();addFiles(f);}});
bar.addEventListener('dragover',function(e){e.preventDefault();});
bar.addEventListener('drop',function(e){e.preventDefault();if(e.dataTransfer)addFiles(e.dataTransfer.files);});

function homeV(){return d.getElementById('tt-view-home');}
function host(){var v=homeV();return v&&(q('.app-main-content',v)||v);}
function bgOf(){var el=q('main main',homeV())||host();while(el&&el!==de){var c=getComputedStyle(el).backgroundColor;if(c&&c!=='transparent'&&!/,\s*0\)$/.test(c))return c;el=el.parentElement;}return getComputedStyle(d.body).backgroundColor;}
function place(){var h=host();if(!h)return;var r=h.getBoundingClientRect(),cs=getComputedStyle(h),bl=parseFloat(cs.borderLeftWidth)||0,bt=parseFloat(cs.borderTopWidth)||0,vh=window.visualViewport?visualViewport.height:innerHeight;
  var top=Math.max(0,r.top+bt),bot=Math.min(vh,r.bottom-bt);L.style.top=top+'px';L.style.left=(r.left+bl)+'px';L.style.width=(r.width-2*bl)+'px';L.style.height=Math.max(240,bot-top)+'px';
  L.style.borderRadius=cs.borderRadius;var bg=bgOf();L.style.background=bg;L.style.setProperty('--tt-ai-bg',bg);}
var isOpen=false,EASE='cubic-bezier(.22,1,.36,1)';
function show(from){if(isOpen)return;ensureCss();var v=homeV();if(v&&v.style.display==='none'){var n=q('[data-testid="workspace nav home"]');if(n)n.click();}
  if(window.ttPal)ttPal.close();
  isOpen=true;window.scrollTo(0,0);place();L.setAttribute('data-on','');de.setAttribute('data-tt-ai','');
  L.animate([{opacity:0},{opacity:1}],{duration:260,easing:EASE});
  qa('.tt-ai__top>*:not(.tt-ai__hist)',L).forEach(function(el,i){el.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:420,delay:90+i*40,easing:EASE,fill:'backwards'});});
  var to=bar.getBoundingClientRect();
  if(from&&to.width){bar.animate([{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')'},{transform:'none'}],{duration:640,easing:EASE});}
  else bar.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,delay:60,easing:EASE,fill:'backwards'});
  q('.tt-ai__note',L).animate([{opacity:0},{opacity:1}],{duration:400,delay:380,fill:'backwards'});
  if(matchMedia('(pointer:fine)').matches)setTimeout(function(){ta.focus();},420);}
function hide(instant){if(!isOpen)return;isOpen=false;histClose(true);stopMic();de.removeAttribute('data-tt-ai');
  if(instant){L.removeAttribute('data-on');return;}
  L.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.985)'}],{duration:200,easing:'cubic-bezier(.4,0,1,1)'}).onfinish=function(){if(!isOpen)L.removeAttribute('data-on');};}
addEventListener('resize',function(){if(isOpen)place();});
if(window.visualViewport)visualViewport.addEventListener('resize',function(){if(isOpen)place();});
new MutationObserver(function(){if(isOpen)requestAnimationFrame(place);}).observe(de,{attributes:true,attributeFilter:['class','style','data-theme']});

// ---------- markdown ----------
function inl(s){s=esc(s);var cd=[];s=s.replace(/`([^`]+)`/g,function(_,c){cd.push(c);return '\u0000'+(cd.length-1)+'\u0000';});
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g,'$1<em>$2</em>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g,function(_,i){return '<code>'+cd[+i]+'</code>';});}
function md(src){var A=String(src||'').replace(/\r/g,'').split('\n'),o=[],i=0,UL=/^\s*[-*•]\s+/,OL=/^\s*\d+[.)]\s+/;
  function cells(r){return r.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(function(c){return c.trim();});}
  while(i<A.length){var l=A[i];
    if(/^```/.test(l)){var b=[];i++;while(i<A.length&&!/^```/.test(A[i]))b.push(A[i++]);i++;o.push('<pre><code>'+esc(b.join('\n'))+'</code></pre>');continue;}
    if(!l.trim()){i++;continue;}
    var h=l.match(/^(#{1,4})\s+(.*)/);if(h){o.push('<h'+h[1].length+'>'+inl(h[2])+'</h'+h[1].length+'>');i++;continue;}
    if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)){o.push('<hr>');i++;continue;}
    if(/^\s*\|/.test(l)&&i+1<A.length&&/^\s*\|?\s*:?-{2,}/.test(A[i+1])){var rows=[];while(i<A.length&&/^\s*\|/.test(A[i]))rows.push(A[i++]);
      o.push('<div class=tt-ai-tw><table><thead><tr>'+cells(rows[0]).map(function(c){return '<th>'+inl(c)+'</th>';}).join('')+'</tr></thead><tbody>'+rows.slice(2).map(function(r){return '<tr>'+cells(r).map(function(c){return '<td>'+inl(c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>');continue;}
    if(/^>\s?/.test(l)){var qb=[];while(i<A.length&&/^>\s?/.test(A[i]))qb.push(A[i++].replace(/^>\s?/,''));o.push('<blockquote>'+md(qb.join('\n'))+'</blockquote>');continue;}
    if(UL.test(l)||OL.test(l)){var isO=OL.test(l),re=isO?OL:UL,it=[];
      while(i<A.length&&(re.test(A[i])||(!A[i].trim()&&i+1<A.length&&re.test(A[i+1])))){if(!A[i].trim()){i++;continue;}var t=A[i++].replace(re,'');while(i<A.length&&/^\s{2,}\S/.test(A[i])&&!UL.test(A[i])&&!OL.test(A[i]))t+=' '+A[i++].trim();it.push('<li>'+inl(t)+'</li>');}
      o.push((isO?'<ol>':'<ul>')+it.join('')+(isO?'</ol>':'</ul>'));continue;}
    var p=[l];i++;while(i<A.length&&A[i].trim()&&!/^(#{1,4}\s|>|```|\s*[-*•]\s+|\s*\d+[.)]\s+|\s*\|)/.test(A[i]))p.push(A[i++]);o.push('<p>'+p.map(inl).join('<br>')+'</p>');}
  return o.join('');}

// ---------- rendering ----------
var pinned=true;
sc.addEventListener('scroll',function(){pinned=sc.scrollHeight-sc.scrollTop-sc.clientHeight<90;L.toggleAttribute('data-scrolled',sc.scrollTop>4);},{passive:true});
function pin(force){if(force||pinned)sc.scrollTop=sc.scrollHeight;}
function worked(s){s=Math.max(1,s||1);return 'Worked for '+(s<60?s+'s':Math.floor(s/60)+'m '+(s%60)+'s');}
function stepEl(s,live){var e;
  if(s.k==='note'){e=d.createElement('p');e.className='tt-ai-note';e.textContent=s.t;}
  else{e=d.createElement('div');e.className='tt-ai-step'+(s.k==='head'?' h':'');e.innerHTML=(s.k==='head'?'':(I[s.i]||I.spark))+'<span'+(live?' class=tt-ai-shim':'')+'>'+esc(s.t)+'</span>';}
  if(live)e.classList.add('tt-ai-item');return e;}
function userEl(m){var e=d.createElement('div');e.className='tt-ai-u';
  e.innerHTML=(m.imgs&&m.imgs.length?'<div class=tt-ai-u__imgs>'+m.imgs.map(function(u){return '<img alt="" src="'+esc(u)+'">';}).join('')+'</div>':'')+'<div class=tt-ai-u__b></div>';
  q('.tt-ai-u__b',e).textContent=m.t;return e;}
function aiEl(m,live){var r=d.createElement('div');r.className='tt-ai-a';
  r.innerHTML='<button type=button class=tt-ai-disc aria-expanded=false><span class=tt-ai-disc__l></span>'+I.chev+'</button><div class=tt-ai-act><div><div class=tt-ai-act__st></div></div></div><div class=tt-ai-md></div>'+
    '<div class=tt-ai-tools><button type=button class=tt-ai__ib data-ai=copy aria-label=Copy>'+I.copy+'</button><button type=button class=tt-ai__ib data-ai=regen aria-label=Regenerate>'+I.regen+'</button></div>';
  var o={root:r,lab:q('.tt-ai-disc__l',r),disc:q('.tt-ai-disc',r),st:q('.tt-ai-act__st',r),md:q('.tt-ai-md',r)};r.__m=m;
  if(live){r.setAttribute('data-live','');r.setAttribute('data-open','');o.disc.setAttribute('aria-expanded','true');o.disc.disabled=true;o.lab.innerHTML='<span class=tt-ai-shim>Thinking</span>';}
  else{(m.steps||[]).forEach(function(s){o.st.appendChild(stepEl(s));});o.lab.textContent=m.err==='stopped'?'Stopped':worked(m.secs);o.disc.disabled=!(m.steps&&m.steps.length);
    o.md.innerHTML=md(m.t);r.setAttribute('data-done','');noCopy(r,m);}
  return o;}
// an error answer (no credits, connection) has nothing worth copying: only Regenerate stays
function noCopy(r,m){if(m&&m.err&&m.err!=='stopped'){var c=q('[data-ai=copy]',r);if(c)c.remove();}}
function empty(){log.innerHTML='<div class=tt-ai-empty><img class=tt-ai-empty__logo src="/logo.png" alt=""><h2>What can I help with?</h2><div class=tt-ai-empty__chips>'+
  SUG.map(function(s){return '<button type=button class=tt-ai-chip data-ai-q="'+esc(s[1])+'">'+I.spark+'<span>'+esc(s[0])+'</span></button>';}).join('')+'</div></div>';
  qa('.tt-ai-empty>*',log).forEach(function(el,i){el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:460,delay:i*60,easing:EASE,fill:'backwards'});});}
function renderAll(){log.innerHTML='';if(!cur||!cur.msgs.length)empty();else cur.msgs.forEach(function(m){log.appendChild(m.r==='u'?userEl(m):aiEl(m).root);});
  titleEl.textContent=cur&&cur.title||'UseWok AI';pinned=true;requestAnimationFrame(function(){pin(true);});}
function setSend(){if(busy){send.innerHTML=I.stop;send.setAttribute('aria-label','Stop');send.disabled=false;}else{send.innerHTML=I.up;send.setAttribute('aria-label','Send');send.disabled=!ta.value.trim()&&!att.length;}}

// ---------- word-by-word reveal ----------
function reveal(j,box,text,cb){box.innerHTML=md(text);var items=[],nodes=[],w=d.createTreeWalker(box,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT),n;
  while((n=w.nextNode()))nodes.push(n);
  nodes.forEach(function(n){if(n.nodeType===1){if(n.tagName==='HR')items.push(n);return;}if(!n.nodeValue.trim())return;var f=d.createDocumentFragment();
    n.nodeValue.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(p));return;}var s=d.createElement('span');s.className='tt-w';s.textContent=p;f.appendChild(s);items.push(s);});n.parentNode.replaceChild(f,n);});
  qa('p,li,h1,h2,h3,h4,blockquote,tr,hr,pre,ul,ol,.tt-ai-tw',box).forEach(function(e){e.setAttribute('data-pend','');});
  var i=0,per=Math.max(1,Math.ceil(items.length/150)),iv;
  j.revealDone=function(){clearInterval(iv);j.revealDone=null;box.innerHTML=md(text);cb();};
  iv=setInterval(function(){var batch=[];for(var k=0;k<per&&i<items.length;k++){var it=items[i++];for(var p=it;p&&p!==box;p=p.parentNode)if(p.removeAttribute)p.removeAttribute('data-pend');if(it.tagName==='SPAN')batch.push(it);}
    requestAnimationFrame(function(){batch.forEach(function(s){s.classList.add('on');});});pin();if(i>=items.length){clearInterval(iv);setTimeout(function(){if(j.revealDone)j.revealDone();},420);}},26);}

// ---------- engine ----------
function complete(j){var o=j.el;noCopy(o.root,j.am);o.root.setAttribute('data-done','');if(busy===j)busy=null;setSend();save();pin();}
function stop(){var j=busy;if(!j)return;j.stopped=true;j.timers.forEach(clearTimeout);if(j.ctl)try{j.ctl.abort();}catch(e){}
  if(j.revealing){if(j.revealDone)j.revealDone();else{j.el.md.innerHTML=md(j.am.t);complete(j);}return;}
  var o=j.el;o.root.removeAttribute('data-live');o.root.removeAttribute('data-open');o.disc.setAttribute('aria-expanded','false');qa('.tt-ai-shim',o.st).forEach(function(x){x.classList.remove('tt-ai-shim');});
  o.lab.textContent='Stopped';o.disc.disabled=!j.am.steps.length;j.am.err='stopped';j.am.t='';complete(j);}
function finish(j,text,t0){if(j.stopped)return;var o=j.el,am=j.am;am.secs=Math.max(1,Math.round((Date.now()-t0)/1000));am.t=text;j.revealing=true;
  o.root.removeAttribute('data-live');qa('.tt-ai-shim',o.st).forEach(function(x){x.classList.remove('tt-ai-shim');});
  o.lab.textContent=worked(am.secs);o.lab.classList.remove('tt-ai-swap');void o.lab.offsetWidth;o.lab.classList.add('tt-ai-swap');o.disc.disabled=!am.steps.length;
  j.timers.push(setTimeout(function(){o.root.removeAttribute('data-open');o.disc.setAttribute('aria-expanded','false');},260));
  j.timers.push(setTimeout(function(){reveal(j,o.md,text,function(){complete(j);});},440));}
function playSteps(j,steps,done,fast){var i=0;(function next(){if(j.stopped)return;
  if(i>=steps.length){j.timers.push(setTimeout(done,fast?280:700));return;}
  var s=steps[i++];j.am.steps.push(s);qa('.tt-ai-shim',j.el.st).forEach(function(x){x.classList.remove('tt-ai-shim');});j.el.st.appendChild(stepEl(s,s.k!=='note'));pin();
  j.timers.push(setTimeout(next,fast?R(260,440):(s.k==='note'?R(1500,2300):R(800,1400))));})();}
var ERR={free_limit:'**You’ve used your 3 free questions for today.**\n\nChoose a pack to keep chatting with UseWok AI without limits. [Choose a pack](?modal=upgrade)',credits:'**UseWok AI is out of credits right now.**\n\nThis workspace has used all of its AI credits, so I can’t write a real answer at the moment. Credits refill automatically at the start of the next cycle, or you can upgrade your plan to keep going.\n\nWant to see what an answer looks like? Send `..` to preview a sample response.',
  other:'**I couldn’t reach UseWok AI.**\n\nSomething went wrong on our side. Please try again in a moment, or send `..` to preview a sample response.'};
function run(chat){var am={r:'a',t:'',steps:[],secs:0},el=aiEl(am,true),t0=Date.now(),j={chat:chat,am:am,el:el,timers:[]};
  el.root.classList.add('tt-ai-in');log.appendChild(el.root);busy=j;setSend();pin(true);
  var last=chat.msgs[chat.msgs.length-1].t.trim();
  var hist=chat.msgs.filter(function(m){return !m.err&&(m.t||(m.imgs&&m.imgs.length));}).slice(-12).map(function(m){return {role:m.r==='u'?'user':'assistant',content:String(m.t||'').slice(0,4000)||'[The user attached an image]'};});
  chat.msgs.push(am);
  if(last==='..'){var plan=fakePlan();j.timers.push(setTimeout(function(){playSteps(j,plan.steps,function(){finish(j,plan.answer,t0);});},900));return;}
  while(hist.length&&hist[0].role!=='user')hist.shift();
  j.ctl=window.AbortController?new AbortController():null;
   fetch('/api/ai-chat',{method:'POST',headers:{'Content-Type':'application/json',...(window.ttToken?{Authorization:'Bearer '+(window.ttToken()||'')}:{})},body:JSON.stringify({messages:hist}),signal:j.ctl&&j.ctl.signal})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(x){return {ok:r.ok,j:x};});})
    .then(function(res){if(j.stopped)return;
      if(res.ok&&res.j.answer){var st=(res.j.reasoning||[]).map(function(x){return {k:x.kind==='step'?'step':'note',t:String(x.text||'').slice(0,400),i:pick(['globe','doc','chart','spark','list'])};}).filter(function(x){return x.t;});
        playSteps(j,st,function(){finish(j,String(res.j.answer),t0);},true);}
      else fail(j,res.j&&res.j.error,t0);})
    .catch(function(){if(!j.stopped)fail(j,'other',t0);});}
function fail(j,err,t0){if(err==='free_limit'){j.am.err='credits';finish(j,ERR.free_limit,t0);return;}var c=err==='credits';j.am.err=c?'credits':'other';
  playSteps(j,[{k:'step',i:'bolt',t:c?'Checking AI credits':'Connecting to UseWok AI'}],function(){finish(j,c?ERR.credits:ERR.other,t0);},true);}
function newChat(){if(busy)stop();cur={id:uid(),title:'',ts:Date.now(),msgs:[]};renderAll();}
function openChat(id){var c=chats.filter(function(x){return x.id===id;})[0];if(!c)return;if(busy)stop();cur=c;renderAll();}
function ask(text,o){o=o||{};text=String(text||'').trim();if(!text&&!(o.imgs&&o.imgs.length))return;if(!cur||!isOpen||o.fresh)newChat();if(busy)stop();
  if(!cur.msgs.length){log.innerHTML='';cur.title=text==='..'?'Sample AI visibility audit':(text.replace(/\s+/g,' ').slice(0,72)||'Image');
    if(window.ttLogo)cur.logo=ttLogo.pick(text==='..'?'AI visibility audit':text||'image');}
  var ix=chats.indexOf(cur);if(ix>-1)chats.splice(ix,1);chats.unshift(cur);cur.ts=Date.now();titleEl.textContent=cur.title;
  var um={r:'u',t:text};if(o.imgs&&o.imgs.length){um.imgs=o.imgs.slice();
    if(um.imgs.some(function(u){return !/^data:/.test(u);}))Promise.all(um.imgs.map(toData)).then(function(r){um.imgs=r;save();});}
  cur.msgs.push(um);
  var ue=userEl(um);ue.classList.add('tt-ai-in');if(o.from)ue.style.animationDelay='180ms';log.appendChild(ue);show(o.from);save();run(cur);}

// ---------- sample answer for ".." ----------
function fakePlan(){
  var comp=R(3,6),src=R(18,46),pr=R(24,60),pages=R(9,23),names=shuf(['Lumora','Brightpath','Nordly','Kaizo','Fernhill','Oakline']);
  var N1=['First pass is in. ChatGPT and Perplexity mention you, but mostly inside comparison lists rather than as a direct recommendation. Checking which sources they cite, since that usually explains the gap.',
    'Early signal: you show up for branded prompts, but almost never for the problem-led ones people actually type, like “best tool to…”. That is where most of the traffic sits.',
    'Gemini behaves differently from the others here. It leans on structured data and recent pages much more than on third-party reviews.'];
  var N2=['The citations lean heavily on two older review pages and one Reddit thread. Your own blog is barely referenced, which suggests the articles are not structured in a way models can quote.',
    'Most of the pages the models quote were updated in the last 90 days. Several of your strongest pages are older than that, so they are quietly losing weight.',
    names[0]+' wins most of the head-to-head prompts. Their pages are shorter, answer-first, and every one of them ends with a clear comparison and an FAQ block.'];
  var N3=['I have enough signal now. Ranking actions by how fast they should move AI mentions in the next 30 days, not by effort.',
    'Cross-checking the plan against your quotas so every action fits what is already included in your workspace.'];
  var mid=shuf([{k:'step',i:'globe',t:'Searched the web and checked '+src+' sources'},{k:'step',i:'doc',t:'Read '+pages+' pages cited in AI answers'},{k:'step',i:'chart',t:'Compared share of voice across '+comp+' competitors'},
    {k:'step',i:'code',t:'Checked schema markup on '+R(6,14)+' of your pages'},{k:'step',i:'search',t:'Scanned Reddit and niche forums for brand mentions'}]).slice(0,R(3,5));
  var steps=[{k:'note',t:'I’ll map how the main AI assistants describe your brand today, compare that with your closest competitors, then turn the gaps into a short action plan.'},
    {k:'head',t:pick(['Planning AI visibility audit','Mapping brand presence in AI answers','Auditing citations and sources'])},
    {k:'step',i:'spark',t:'Asked ChatGPT, Perplexity and Gemini '+pr+' tracked prompts'},{k:'note',t:pick(N1)}].concat(mid.slice(0,2),[{k:'note',t:pick(N2)}],mid.slice(2),[{k:'note',t:pick(N3)},{k:'step',i:'list',t:'Ranking actions by expected impact'}]);
  var M=['ChatGPT','Perplexity','Gemini','Claude'].map(function(n){var m=R(22,74);return [n,m,R(4,Math.max(6,Math.round(m/2.4))),pick(['Reddit thread','G2 review page','Comparison listicle','Your pricing page','Product Hunt page','YouTube review'])];});
  var avg=Math.round(M.reduce(function(a,x){return a+x[1];},0)/M.length),gap=R(9,24);
  var why=shuf(['**Your pages are hard to quote.** Answers are buried under long intros. Models pick pages that state the answer in the first two sentences, then back it up.',
    '**Thin third-party coverage.** You are mentioned on '+R(4,11)+' external pages versus '+R(18,40)+' for '+names[0]+'. AI assistants trust what others say about you more than what you say about yourself.',
    '**Freshness.** '+R(40,70)+'% of your cited pages are older than six months. Recently updated pages are cited about twice as often in this category.',
    '**Missing structured data.** No FAQ or Product schema on your key pages, so Gemini and Perplexity struggle to extract clean facts about you.',
    '**No comparison content.** People ask “'+names[0]+' vs you” every day, and right now the only answers come from your competitors’ own pages.']).slice(0,3);
  var plan=['**Week 1:** Rewrite your 3 most visited pages answer-first, add FAQ and Product schema, and refresh their dates.',
    '**Week 2:** Publish 2 comparison articles (you vs '+names[0]+', you vs '+names[1]+') with an honest table and clear “best for” verdicts.',
    '**Week 3:** Use '+R(6,12)+' brand mentions on Reddit threads and roundups the models already cite.',
    '**Week 4:** Syndicate the new articles to Medium, Substack and Hashnode, then re-run the tracked prompts to measure the lift.'];
  var a=pick(['Here is where your brand stands in AI answers right now, and what will move the needle fastest.','Short version: you are visible, but rarely recommended first. The good news is that the gap is mostly structural and quick to fix.','I ran a full pass across the main assistants. Below is the snapshot, what is holding you back, and a 30-day plan that fits your current plan.'])+'\n\n'+
    '### Snapshot\n\n| Assistant | Mentioned | Recommended first | Most cited source |\n|---|---|---|---|\n'+M.map(function(x){return '| '+x[0]+' | '+x[1]+'% | '+x[2]+'% | '+x[3]+' |';}).join('\n')+'\n\n'+
    'On average you appear in **'+avg+'%** of tracked answers, '+gap+' points behind **'+names[0]+'**, the brand that wins most head-to-head prompts in your category.\n\n'+
    '### What is holding you back\n\n'+why.map(function(w,i){return (i+1)+'. '+w;}).join('\n')+'\n\n'+
    '### Your 30-day plan\n\n'+plan.map(function(p){return '- '+p;}).join('\n')+'\n\n'+
    '> **Quick win:** '+pick(['add a two-sentence summary at the top of your best page that answers “what is it and who is it for”. It is the single change most likely to get you quoted this week.','turn your pricing page FAQ into real FAQ schema. Perplexity often pulls pricing answers straight from it.','reply to the '+R(2,5)+' Reddit threads already cited by ChatGPT for your main keyword, with a genuinely useful answer.'])+'\n\n'+
    '### Expected impact\n\n- Mentions in AI answers: **+'+R(12,28)+'%** within 30 days\n- Recommended first: **+'+R(5,14)+' points** on problem-led prompts\n- Organic clicks from Google: **+'+R(8,22)+'%** as a side effect of the rewrites\n\n---\n\n'+
    pick(['Want me to draft the first comparison article now?','Should I start with the page rewrites, or with the brand mentions?','I can turn week 1 into a ready-to-publish brief. Want that?']);
  return {steps:steps,answer:a};}

// ---------- history ----------
function rel(ts){var m=Math.max(1,Math.round((Date.now()-ts)/60000));return m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d';}
function grp(ts){var a=new Date();a.setHours(0,0,0,0);var t=a.getTime();return ts>=t?'Today':ts>=t-864e5?'Yesterday':ts>=t-6*864e5?'Previous 7 days':'Older';}
function renderHist(){var v=hs.value.trim().toLowerCase(),all=chats.filter(function(c){return c.msgs.length;}),list=all.filter(function(c){return !v||(c.title+' '+c.msgs.map(function(m){return m.t;}).join(' ')).toLowerCase().indexOf(v)>=0;});
  q('.tt-ai-h__foot',hp).hidden=!all.length;
  if(!list.length){hl.innerHTML='<div class=tt-ai-h__empty>'+(v?'No chats found':'No chats yet')+'</div>';return;}
  var g='',h='';list.forEach(function(c){var x=grp(c.ts);if(x!==g){g=x;h+='<div class=tt-ai-h__g>'+g+'</div>';}
    h+='<div class=tt-ai-h__row data-id="'+esc(c.id)+'"'+(cur&&cur.id===c.id?' data-cur':'')+'><button type=button class=tt-ai-h__open>'+logo(c,22,6)+'<span class=t>'+esc(c.title||'New chat')+'</span><span class=m>'+rel(c.ts)+'</span></button><button type=button class=tt-ai-h__del aria-label="Delete chat">'+I.trash+'</button></div>';});
  hl.innerHTML=h;}
var hT;
function histOpen(){clearTimeout(hT);hs.value='';renderHist();hp.hidden=false;hp.removeAttribute('data-out');hp.setAttribute('data-in','');hb.setAttribute('aria-expanded','true');if(matchMedia('(pointer:fine)').matches)setTimeout(function(){hs.focus();},30);}
function histClose(instant){if(hp.hidden)return;hb.setAttribute('aria-expanded','false');hc.removeAttribute('data-armed');q('span',hc).textContent='Delete all chats';
  if(instant){hp.hidden=true;return;}hp.removeAttribute('data-in');hp.setAttribute('data-out','');clearTimeout(hT);hT=setTimeout(function(){hp.hidden=true;hp.removeAttribute('data-out');},140);}
function delChat(id,row){var c=chats.filter(function(x){return x.id===id;})[0];if(!c)return;
  var done=function(){chats.splice(chats.indexOf(c),1);save();if(cur===c){if(busy&&busy.chat===c)stop();cur=null;newChat();}renderHist();};
  if(!row)return done();row.style.overflow='hidden';row.animate([{height:row.offsetHeight+'px',opacity:1},{height:'0px',opacity:0,transform:'translateX(8px)'}],{duration:220,easing:EASE}).onfinish=done;}
hs.addEventListener('input',renderHist);
hc.addEventListener('click',function(e){e.stopPropagation();if(!hc.hasAttribute('data-armed')){hc.setAttribute('data-armed','');q('span',hc).textContent='Click again to delete all';clearTimeout(hc._t);hc._t=setTimeout(function(){hc.removeAttribute('data-armed');q('span',hc).textContent='Delete all chats';},3000);return;}
  if(busy)stop();chats=[];save();cur=null;newChat();histClose();});
d.addEventListener('mousedown',function(e){if(!hp.hidden&&!hp.contains(e.target)&&!hb.contains(e.target))histClose();});

// ---------- interactions ----------
L.addEventListener('click',function(e){var t=e.target;
  var a=t.closest('[data-ai]');var k=a&&a.getAttribute('data-ai');
  if(k==='close'){hide();return;}
  if(k==='new'){histClose();newChat();if(matchMedia('(pointer:fine)').matches)ta.focus();return;}
  if(k==='hist'){hp.hidden?histOpen():histClose();return;}
  if(k==='mic'){rec?stopMic():startMic();return;}
  if(k==='attach')return;
  if(k==='copy'){var m=a.closest('.tt-ai-a').__m;if(navigator.clipboard)navigator.clipboard.writeText(m&&m.t||'');a.innerHTML=I.check;clearTimeout(a._t);a._t=setTimeout(function(){a.innerHTML=I.copy;},1400);return;}
  if(k==='regen'){if(busy||!cur)return;var row=a.closest('.tt-ai-a'),m2=row.__m,ix=cur.msgs.indexOf(m2);if(ix<0)return;cur.msgs.splice(ix,1);row.remove();run(cur);return;}
  var chip=t.closest('[data-ai-q]');if(chip){ask(chip.getAttribute('data-ai-q'));return;}
  var disc=t.closest('.tt-ai-disc');if(disc&&!disc.disabled){var r=disc.closest('.tt-ai-a'),o=!r.hasAttribute('data-open');r.toggleAttribute('data-open',o);disc.setAttribute('aria-expanded',o?'true':'false');return;}
  var del=t.closest('.tt-ai-h__del');if(del){var rw=del.closest('.tt-ai-h__row');delChat(rw.getAttribute('data-id'),rw);return;}
  var op=t.closest('.tt-ai-h__open');if(op){openChat(op.closest('.tt-ai-h__row').getAttribute('data-id'));histClose();}
});
function grow(){ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,200)+'px';}
ta.addEventListener('input',function(){grow();setSend();});
ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}});
bar.addEventListener('submit',function(e){e.preventDefault();if(busy){stop();return;}submit();});
bar.addEventListener('click',function(e){if(!e.target.closest('button'))ta.focus();});
function submit(){if(busy)return;var v=ta.value.trim();if(!v&&!att.length)return;stopMic();var ims=att.slice();att=[];renderAtt();ta.value='';grow();setSend();ask(v,{imgs:ims});}

// dictation
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null;
function startMic(){if(!SR||rec)return;var before=ta.value,fin='';rec=new SR();rec.lang=window.ttLangTag||navigator.language||'en-US';rec.continuous=true;rec.interimResults=true;
  rec.onresult=function(e){var it='';for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=(fin?' ':'')+t.trim();else it+=t;}ta.value=((before?before+' ':'')+fin+(it?' '+it:'')).replace(/\s+/g,' ').trim();grow();setSend();};
  rec.onend=function(){rec=null;micB.removeAttribute('data-on');};try{rec.start();micB.setAttribute('data-on','');}catch(e){rec=null;}}
function stopMic(){if(rec){try{rec.stop();}catch(e){}rec=null;micB.removeAttribute('data-on');}}
if(!SR)micB.style.display='none';

// leaving Home closes the chat
addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  if(isOpen&&t.closest('[data-testid^="workspace nav "]'))hide(true);
  var rc=t.closest('#explorer-search-palette [data-tt-chat]');
  if(rc){e.preventDefault();e.stopPropagation();var kb=q('#explorer-search-palette [data-keyword-bar]'),from=kb&&kb.getBoundingClientRect();if(window.ttPal)ttPal.close();openChat(rc.getAttribute('data-tt-chat'));show(from);}},true);
addEventListener('keydown',function(e){if(e.key!=='Escape'||!isOpen||de.hasAttribute('data-modal-open'))return;e.stopPropagation();if(!hp.hidden)histClose();else if(rec)stopMic();else hide();},true);

// Home search bar: AI icon
var hs0=q('#tt-view-home [data-slot=search-bar-search]');if(hs0)hs0.innerHTML=I.spark.replace('width="18" height="18"','width="16" height="16"');

addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tt-ai-open]');if(!b)return;e.preventDefault();e.stopPropagation();
  if(window.ttGo)ttGo({modal:null});openChat(b.getAttribute('data-tt-ai-open'));show();},true);
addEventListener('click',function(e){var p=e.target.closest&&e.target.closest('[data-tt-chatpill]');if(!p)return;e.preventDefault();e.stopPropagation();
  openChat(p.getAttribute('data-tt-chatpill'));show();},true);
homePills();
var hwP=d.getElementById('tt-portal-history');if(hwP)new MutationObserver(function(){if(hwP.style.display!=='none')wsHist();}).observe(hwP,{attributes:true,attributeFilter:['style']});
wsHist();

window.ttAI={ask:ask,md:md,icons:I,worked:worked,open:function(){if(!cur||cur.msgs.length)newChat();show();},
  palette:function(pal,ai){var lead=q('[data-keyword-bar]>span[aria-hidden]',pal);if(lead){if(lead.__o==null)lead.__o=lead.innerHTML;lead.innerHTML=ai?I.spark:lead.__o;}
    var old=q('[data-tt-recent-chats]',pal);if(old)old.remove();if(!ai)return;
    var list=chats.filter(function(c){return c.msgs.length;}).slice(0,3),sg=q('[data-tt-suggest]',pal),box=sg&&sg.parentNode,g=box&&box.parentNode;if(!list.length||!g)return;
    var ng=g.cloneNode(false),lab=q('span',g).cloneNode(true),nb=box.cloneNode(false);ng.setAttribute('data-tt-recent-chats','');lab.textContent='Recent chats';
    list.forEach(function(c){var b=sg.cloneNode(true);b.removeAttribute('data-tt-suggest');b.setAttribute('data-tt-chat',c.id);b.setAttribute('data-tt-notr','');var sp=qa(':scope>span',b);if(sp[0]){if(window.ttLogo)sp[0].outerHTML=logo(c,24,6);else sp[0].innerHTML=I.chat;}sp=qa(':scope>span',b);if(sp[1])sp[1].textContent=c.title||'New chat';nb.appendChild(b);});
    ng.appendChild(lab);ng.appendChild(nb);g.parentNode.insertBefore(ng,g);}};
})();
