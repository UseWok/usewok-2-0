(function(){
// Strategist: the workspace's contents, where they are published and how AI answers cite them, drawn with
// the provided Brandtracker components (public/tt-parts/st.html). Every value comes from the workspace's
// own records (/api/strategist); nothing is invented in the browser.
var d=document,ex=d.getElementById('tt-view-explorer');if(!ex||!window.ttState)return;
var V=ex.cloneNode(false),mc=ex.querySelector('.app-main-content').cloneNode(false),root=d.createElement('div');
V.id='tt-view-strategist';V.style.display=ttState.view==='strategist'?'':'none';mc.removeAttribute('data-scroll-restoration-id');
root.className='tt-st2';mc.appendChild(root);V.appendChild(mc);ex.parentNode.insertBefore(V,ex.nextSibling);

var TPL={},S={data:null,ws:null,tab:'strategy',q:'',busy:false,error:''},TABS=['strategy','activity','library','compare','calendar'];
var TAB_LABEL={strategy:'Strategy',activity:'Activity',library:'Library',compare:'Compare',calendar:'Calendar'};
var ST=window.ttST={tabs:{},S:S};

// ---------- helpers shared by the tabs ----------
var LOC='en-US';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function tpl(name){var t=TPL[name];return t?t.cloneNode(true):null;}
function day(v,opt){if(!v)return '';var t=new Date(v);return isNaN(t)?'':t.toLocaleDateString(LOC,Object.assign({month:'short',day:'numeric',year:'numeric'},opt||{}));}
function dateTime(v){if(!v)return '';var t=new Date(v);return isNaN(t)?'':t.toLocaleString(LOC,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});}
function ago(v){var s=(Date.now()-Date.parse(v))/1000;if(!(s>=0))return '';if(s<3600)return Math.max(1,Math.round(s/60))+'m';if(s<86400)return Math.round(s/3600)+'h';return Math.round(s/86400)+'d';}
function domain(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}}
var PNAME={blog:'Blog',medium:'Medium',substack:'Substack',linkedin:'LinkedIn',hashnode:'Hashnode',quora:'Quora',x:'X',mastodon:'Mastodon',reddit:'Reddit',devto:'DEV',facebook:'Facebook',instagram:'Instagram',youtube:'YouTube',tiktok:'TikTok',threads:'Threads',linkedin_article:'LinkedIn Article',bluesky:'Bluesky',pinterest:'Pinterest'};
var PLOGO={medium:'/models/medium.png',substack:'/models/substack.png',linkedin:'/models/linkedin.svg',linkedin_article:'/models/linkedin.svg',hashnode:'/models/hashnode.png',quora:'/models/quora.svg',x:'/models/x.svg',mastodon:'/models/mastodon.svg'};
var ENAME={chatgpt:'ChatGPT',perplexity:'Perplexity',gemini:'Gemini',claude:'Claude',copilot:'Copilot',grok:'Grok',deepseek:'DeepSeek',google:'Google AI Mode'};
var ELOGO={chatgpt:'/models/chatgpt.png',perplexity:'/models/perplexity.png',gemini:'/models/gemini.png',claude:'/models/claude.png',copilot:'/models/copilot.svg',grok:'/models/grok.png',deepseek:'/models/deepseek.png',google:'/models/google-ai.svg'};
function favicon(host){return host?'/api/logo?domain='+encodeURIComponent(host):'';}
// pictures from other hosts are served through this site, so no page policy can block them
function local(src){var m=/^https:\/\/images\.unsplash\.com\/(photo-[\w-]+)/.exec(src||'');if(m)return '/api/img?id='+m[1];
  m=/^https:\/\/www\.google\.com\/s2\/favicons\?domain=([^&]+)/.exec(src||'');return m?'/api/logo?domain='+m[1]:src;}
function platformLogo(p,url){return PLOGO[p]||favicon(domain(url||''));}
function platformName(p){return PNAME[p]||(p?p.charAt(0).toUpperCase()+p.slice(1):'');}
// a platform's official monochrome mark, painted in the current text colour (grey at rest, ink on hover or when selected)
var PMARK={reddit:1,x:1,facebook:1,linkedin:1,medium:1,substack:1,hashnode:1,mastodon:1,quora:1,devto:1,instagram:1,youtube:1,tiktok:1,threads:1,producthunt:1,g2:1};
function platformMark(p){if(p==='linkedin_article')p='linkedin';if(PMARK[p])return '<span class="tt-pl-ic" aria-hidden="true" style="--ic:url(/assets/usewok/platforms/'+p+'.svg)"></span>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" class="shrink-0"><path fill="currentColor" d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm7.9 9.5h-3.4a16 16 0 0 0-1.6-6.5 8.5 8.5 0 0 1 5 6.5ZM12 3.6c.9 1.1 2.3 3.6 2.5 7.4h-5C9.7 7.2 11.1 4.7 12 3.6Zm-2.9.9A16 16 0 0 0 7.5 11H4.1a8.5 8.5 0 0 1 5-6.5ZM4.1 13h3.4a16 16 0 0 0 1.6 6.5 8.5 8.5 0 0 1-5-6.5Zm7.9 7.4c-.9-1.1-2.3-3.6-2.5-7.4h5c-.2 3.8-1.6 6.3-2.5 7.4Zm2.9-.9a16 16 0 0 0 1.6-6.5h3.4a8.5 8.5 0 0 1-5 6.5Z"/></svg>';}
function engineLogo(e){return ELOGO[e]||'';}
function engineName(e){return ENAME[e]||e||'';}
// an image that is not ready yet: a quiet tile in the theme colours, never a skeleton
function pending(img,label){var tile=d.createElement('span');
  // the tile keeps the picture's size and shape classes, never its background or padding
  tile.className='tt-st2-pending '+(img.getAttribute('class')||'').split(/\s+/).filter(function(c){return c&&!/^(bg-|p-|ring|object-|motion-|group-hover|transition)/.test(c);}).join(' ');tile.setAttribute('role','img');tile.setAttribute('aria-label',label||'Image pending');
  img.replaceWith(tile);return tile;}
function setImg(img,src,alt){if(!img)return;img.removeAttribute('srcset');img.removeAttribute('sizes');if(alt!=null)img.alt=alt;
  if(!src){img.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';img.setAttribute('data-empty','');return;}
  img.removeAttribute('data-empty');img.src=local(src);img.loading='lazy';img.onerror=function(){img.onerror=null;img.setAttribute('data-empty','');img.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';};}
// replaces the text of an element and keeps its icons
function text(el,t){if(!el)return;[].slice.call(el.childNodes).forEach(function(n){if(n.nodeType===3)n.remove();});el.appendChild(d.createTextNode(t));}
// copies the look of one template state (selected, checked…) onto another element
function look(el,from){if(!el||!from)return;el.className=from.className;[].slice.call(from.attributes).forEach(function(a){if(/^(data-(state|active|selected|checked|highlighted|unchecked)|aria-(selected|checked|pressed))$/.test(a.name))el.setAttribute(a.name,a.value);});
  [].slice.call(el.attributes).forEach(function(a){if(/^data-(state|active|selected|checked|highlighted|unchecked)$/.test(a.name)&&!from.hasAttribute(a.name))el.removeAttribute(a.name);});}
// notifications of the provided component: bottom right, check mark, close button; errors get a red cross
var toastBox=null;
function toast(t,kind){if(!t)return;if(window.ttToast)return ttToast(t,{kind:kind});
  if(!toastBox||!toastBox.isConnected){toastBox=d.createElement('div');toastBox.className='tt-st2-toasts';toastBox.setAttribute('role','region');toastBox.setAttribute('aria-live','polite');toastBox.setAttribute('aria-label','Notifications');d.body.appendChild(toastBox);}
  var el=d.createElement('div'),err=kind==='error';el.className='tt-st2-toast'+(err?' is-error':'');el.setAttribute('role',err?'alert':'status');
  el.innerHTML=(err?'<svg viewBox="0 0 12 12" fill="none" aria-hidden="true" class="tt-st2-toast__i"><path d="m3 3 6 6M9 3 3 9" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/></svg>':
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true" class="tt-st2-toast__i"><path d="m1.76 7.004 2.25 3 6.23-8.258" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>')+
    '<p class="tt-st2-toast__t"></p><button type="button" class="tt-st2-toast__x" aria-label="Close"><svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="m14 4-10 10M4 4l10 10" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg></button>';
  el.querySelector('p').textContent=t;while(toastBox.children.length>=3)toastBox.firstElementChild.remove();toastBox.appendChild(el);
  // the agent's greeting bubble sits right above the launcher: notifications then stack on top of it
  var ic=d.querySelector('.tt-ic-toast[data-on]');toastBox.style.bottom=ic?(innerHeight-ic.getBoundingClientRect().top+8)+'px':'';
  var tm=0,gone=function(){clearTimeout(tm);if(el.hasAttribute('data-out'))return;el.setAttribute('data-out','');setTimeout(function(){el.remove();},220);};
  tm=setTimeout(gone,4200);el.addEventListener('pointerenter',function(){clearTimeout(tm);});el.addEventListener('pointerleave',function(){tm=setTimeout(gone,2400);});
  el.querySelector('button').addEventListener('click',gone);}
// swaps a template icon for another line icon of the same size (24-unit paths, like the rest of the workspace)
var ICONS={calendar:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  hash:'<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>',share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',quote:'<path d="M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',zap:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',bars:'<path d="M3 20h18M7 16V10M12 16V5M17 16v-4"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'};
function icon(el,name){if(!el||!ICONS[name])return;var s=qa('svg',el).filter(function(x){return !x.closest('[data-slot=tabs-indicator]')&&!(x.parentNode&&x.parentNode.closest&&x.parentNode.closest('svg'));})[0];if(!s)return;
  var host=s.closest('[data-motion-icon]')||s,cls=(s.getAttribute('class')||'size-4')+' shrink-0',n=d.createElement('span');
  n.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="'+cls+'"'+(/\bsize-/.test(cls)?'':' width="16" height="16"')+'>'+ICONS[name]+'</svg>';
  if(host.hasAttribute&&host.hasAttribute('data-motion-icon')){host.removeAttribute('data-motion-icon');host.innerHTML=n.innerHTML;}else host.replaceWith(n.firstChild);}
// the deepest elements of a template whose own text is exactly the sample text
function byText(r,str){return qa('*',r).filter(function(e){return e.textContent.trim()===str&&![].some.call(e.children,function(c){return c.textContent.trim()===str;});});}
// a template select trigger driven by a native <select> laid over it: keyboard, screen readers and phones work as usual
function selectOver(btn,opts,val,label,change){if(!btn)return;var cur=opts.filter(function(o){return o[0]===val;})[0]||opts[0],sv=q('[data-slot=select-value]',btn);if(sv)sv.textContent=cur[1];else{text(btn,cur[1]);var ch=q('svg',btn);if(ch)btn.appendChild(ch);}btn.tabIndex=-1;btn.setAttribute('aria-hidden','true');
  var hid=btn.nextElementSibling;if(hid&&hid.tagName==='INPUT')hid.remove();
  var wrap=d.createElement('span');wrap.className='tt-st2-sel';btn.parentNode.insertBefore(wrap,btn);wrap.appendChild(btn);
  var s=d.createElement('select');s.className='tt-st2-sel__native';s.setAttribute('aria-label',label);
  opts.forEach(function(o){var op=d.createElement('option');op.value=o[0];op.textContent=o[1];if(o[0]===cur[0])op.selected=true;s.appendChild(op);});
  s.addEventListener('change',function(){change(s.value);});wrap.appendChild(s);}
// small trend line drawn like the template's sparklines
function spark(values,color){var v=(values||[]).filter(function(x){return typeof x==='number'&&isFinite(x);});if(v.length<2)return '';
  var max=Math.max.apply(null,v),min=Math.min.apply(null,v),span=max-min||1,W=64,H=56,top=6,bot=53.5;
  var pts=v.map(function(x,i){return [i*W/(v.length-1),bot-(x-min)/span*(bot-top)];});
  var line=pts.map(function(p,i){return (i?'L ':'M ')+p[0].toFixed(2)+' '+p[1].toFixed(2);}).join(' '),gid='tt-st2-g'+Math.random().toString(36).slice(2,8);
  return '<svg width="100%" height="56" viewBox="0 0 64 56" preserveAspectRatio="none" overflow="visible" fill="none" aria-hidden="true" style="color:var('+(color||'--viz-3')+')"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="currentColor" stop-opacity="0.12"/><stop offset="100%" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+line+' L 64 56 L 0 56 Z" fill="url(#'+gid+')"/><path d="'+line+'" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';}

// ---------- data, always scoped to the current workspace ----------
function ws(){return (window.ttWS&&ttWS.cur&&ttWS.cur())||null;}
function token(){return typeof window.ttToken==='function'?ttToken():null;}
function api(method,body){var w=ws(),t=token();if(!w||!t)return Promise.reject(new Error('Sign in again to see Strategy.'));
  var o={method:method,cache:'no-store',headers:{authorization:'Bearer '+t}};
  if(body){o.headers['content-type']='application/json';o.body=JSON.stringify(Object.assign({ws:w.id},body));}
  return fetch('/api/strategist'+(method==='GET'?'?ws='+encodeURIComponent(w.id):''),o).then(function(r){return r.json().catch(function(){return {};}).then(function(v){if(!r.ok)throw new Error(v.error||'Strategy is unavailable right now.');return v;});});}
function index(v){var by={},pr={},pub={},src={};
  v.contents.forEach(function(c){by[c.id]=c;pr[c.id]=[];pub[c.id]=[];src[c.id]=[];});
  v.prompts.forEach(function(p){if(pr[p.content_id])pr[p.content_id].push(p);});
  v.publications.forEach(function(p){if(pub[p.content_id])pub[p.content_id].push(p);});
  v.sources.forEach(function(s){if(s.content_id&&src[s.content_id]&&s.is_own)src[s.content_id].push(s);});
  v.byId=by;v.promptsOf=pr;v.pubsOf=pub;v.citesOf=src;v.demo=v.contents.some(function(c){return c.is_demo;});return v;}
function load(){var w=ws();if(!w)return;S.ws=w.id;S.busy=true;S.error='';render();
  api('GET').then(function(v){if(S.ws!==w.id)return;S.data=index(v);},function(e){if(S.ws===w.id){S.data=null;S.error=e.message;}}).then(function(){if(S.ws===w.id){S.busy=false;render();}});}
// Home and other views can open the shared detail before Strategy has loaded.
var detailRequest;
ST.ensureContent=function(id){var w=ws();if(!w)return Promise.resolve(false);
  if(S.ws===w.id&&S.data?.byId[id])return Promise.resolve(true);
  if(detailRequest?.ws===w.id)return detailRequest.result.then(function(){return ws()?.id===w.id&&!!S.data?.byId[id];});
  var task={ws:w.id};detailRequest=task;
  task.result=api('GET').then(function(v){if(ws()?.id!==w.id)return;S.ws=w.id;S.data=index(v);}).finally(function(){if(detailRequest===task)detailRequest=null;});
  return task.result.then(function(){return ws()?.id===w.id&&!!S.data?.byId[id];});};
function act(body,done){S.busy=true;paintHead();return api('POST',body).then(function(v){if(body.ws&&body.ws!==ws()?.id)return;S.data=index(v);if(v.notice||done)toast(v.notice||done);},function(e){toast(e.message,'error');}).then(function(){S.busy=false;render();});}
ST.act=act;
// folder changes show at once: the browser applies them, the server saves them and answers with the folders only;
// a refused change reloads the real state
var fq=Promise.resolve(),fpend=0;
ST.folderAct=function(body,change,done){var w=ws();if(!S.data||!w||S.ws!==w.id)return Promise.resolve();
  S.data.folders=change((S.data.folders||[]).map(function(f){return Object.assign({},f,{content_ids:(f.content_ids||[]).slice()});}));
  if(ST.refreshHead)ST.refreshHead();notifyFolders();paintTab();
  // saved one after the other, in the order they were made (a new folder exists before its contents are set)
  fpend++;var run=fq.then(function(){if(!w||ws()?.id!==w.id)throw new Error('Workspace changed.');return api('POST',Object.assign({lite:true},body));});fq=run.catch(function(){});
  run.then(function(){fpend--;},function(){fpend--;});
  // the server's answer replaces the local folders only once every queued change is saved
  return run.then(function(v){if(done&&S.ws===w?.id)toast(done);if(!fpend&&S.data&&S.ws===(w&&w.id)&&v.folders){S.data.folders=v.folders;notifyFolders();if(ST.refreshHead)ST.refreshHead();}},
    function(e){toast(e.message,'error');load();});};ST.h={esc:esc,q:q,qa:qa,tpl:tpl,day:day,dateTime:dateTime,ago:ago,domain:domain,platformLogo:platformLogo,platformName:platformName,platformMark:platformMark,engineLogo:engineLogo,engineName:engineName,favicon:favicon,pending:pending,setImg:setImg,text:text,look:look,spark:spark,toast:toast,selectOver:selectOver,byText:byText,icon:icon};

// ---------- canonical URL of a content: the canonical publication, else the first live one ----------
ST.pubs=function(id){return (S.data&&S.data.pubsOf&&S.data.pubsOf[id])||[];};
ST.canonical=function(c){var p=(S.data.pubsOf[c.id]||[]);return p.filter(function(x){return x.canonical;})[0]||p.filter(function(x){return x.status==='live';})[0]||p[0]||null;};
ST.when=function(c){return c.published_at||c.scheduled_at||c.updated_date;};
ST.STATUS={pending_live:'Awaiting publication',planned:'Planned',in_review:'Awaiting approval',scheduled:'Scheduled',published:'Published'};
// case and accents never matter ("e" finds "é"), and a single letter already filters
function norm(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
// a search matches the start of a word: "m" finds "Marketing" but not "Team", so a letter no word starts with shows no result
// a single letter shows no result yet (the suggestions stay open under the field); the list appears from the second letter
ST.match=function(c){var s=norm(S.q.trim());if(!s)return true;var parts=s.split(/\s+/);
  var words=[c.title,c.slice].concat(c.keywords||[]).concat(((S.data&&S.data.promptsOf[c.id])||[]).map(function(p){return p.prompt;})).map(norm).join(' ').split(/[^a-z0-9]+/).filter(Boolean);
  return parts.every(function(p){var t=p.replace(/[^a-z0-9]+/g,'');return !t||words.some(function(w){return w.indexOf(t)===0;});});};

// ---------- shell: title, tabs and the header row ----------
var shell=null,head=null,panels={},triggers={},onT=null,offT=null;
function build(){root.innerHTML='';shell=tpl('shell');head=tpl('header');if(!shell||!head)return;
  text(q('h1',shell),'Strategy');q('section',shell).appendChild(head);root.appendChild(shell);
  var tl=q('[role=tablist][aria-label="Folder views"]',head),bs=qa('[role=tab]',tl);tl.setAttribute('aria-label','Strategy views');
  onT=bs.filter(function(b){return b.getAttribute('aria-selected')==='true';})[0].cloneNode(false);offT=bs.filter(function(b){return b.getAttribute('aria-selected')!=='true';})[0].cloneNode(false);
  var ps=qa(':scope>[role=tabpanel]',head);
  TABS.forEach(function(k,i){var b=bs[i],p=ps[i];text(b,TAB_LABEL[k]);b.setAttribute('data-st-tab',k);b.id='tt-st2-tab-'+k;p.id='tt-st2-panel-'+k;b.setAttribute('aria-controls',p.id);p.setAttribute('aria-labelledby',b.id);triggers[k]=b;panels[k]=p;});
  // the view tabs are the Explorer's own tabs (Verbatim, Sentiment…): same component, sizes, states and motion
  var exl=d.querySelector('#tt-view-explorer [role=tablist][data-variant=entity]'),TICON={strategy:'target',activity:'zap',library:'grid',compare:'bars',calendar:'calendar'};
  if(exl&&q('[role=tab]',exl)){var nl=exl.cloneNode(true),btpl=q('[role=tab]',nl).cloneNode(true);qa('[role=tab]',nl).forEach(function(b){b.remove();});
    nl.removeAttribute('id');nl.setAttribute('aria-label','Strategy views');
    TABS.forEach(function(k){var b=btpl.cloneNode(true),old=triggers[k];b.removeAttribute('data-tt-extab');b.removeAttribute('aria-current');
      [].slice.call(b.children).forEach(function(c){var s=c.getAttribute('data-slot');if(s!=='tabs-indicator'&&s!=='entity-tab-label')c.remove();});
      // the icon is the provided component's own glyph for this view (bag, activity line, notebooks, podium, calendar)
      var lab=q('[data-slot=entity-tab-label]',b),ic=d.createElement('span'),own=q('svg',old);ic.className='tt-ex-tic';ic.setAttribute('aria-hidden','true');
      if(own){own=own.cloneNode(true);own.setAttribute('class','shrink-0');own.setAttribute('aria-hidden','true');ic.appendChild(own);}
      else ic.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICONS[TICON[k]]+'</svg>';
      if(lab){b.insertBefore(ic,lab);lab.textContent=TAB_LABEL[k];}else{b.appendChild(ic);b.appendChild(d.createTextNode(TAB_LABEL[k]));}
      b.setAttribute('aria-label',TAB_LABEL[k]);b.setAttribute('data-st-tab',k);b.id=old.id;b.setAttribute('aria-controls',old.getAttribute('aria-controls'));nl.appendChild(b);triggers[k]=b;});
    tl.replaceWith(nl);exTabs=true;}

  // a link may open one tab once; the address then drops it so a later visit comes back to the last tab used
  if(/[?&]sttab=(\w+)/.test(location.search)&&TABS.indexOf(RegExp.$1)>=0){S.tab=RegExp.$1;try{localStorage.setItem('tt-st2-tab',S.tab);var u=new URL(location.href);u.searchParams.delete('sttab');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}}
  // folders, Sort by, date range, List / Cards and Submit an idea keep their place and get a job (tt-st-head.js)
  if(ST.headInit)ST.headInit(head);
  var search=q('[data-testid="tracker shop search"]',head);search.setAttribute('aria-label','Search contents, keywords and prompts');search.placeholder='Search contents, keywords and prompts';search.removeAttribute('role');search.value=S.q;
  // every way the field can change (typing, IME, paste, autofill) filters at once, from the very first letter
  // painted at once, then once more on the next frame from the field's settled value (the first keystroke could be
  // read before the field held it, leaving an empty result until the second letter)
  var sync=function(){    var v=search.value;if(v===S.q)return;S.q=v;paintTab();requestAnimationFrame(function(){if(search.value!==S.q){S.q=search.value;}paintTab();});};
  ['input','keyup','compositionend','change'].forEach(function(ev){search.addEventListener(ev,sync);});
  head.addEventListener('click',function(e){var b=e.target.closest('[data-st-tab]');if(b){e.preventDefault();show(b.getAttribute('data-st-tab'));return;}
    var ex=e.target.closest('[data-st-export]');if(ex){e.preventDefault();exportCsv();}});
  head.addEventListener('keydown',function(e){var b=e.target.closest&&e.target.closest('[data-st-tab]');if(!b||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();
    var i=(TABS.indexOf(b.getAttribute('data-st-tab'))+(e.key==='ArrowRight'?1:TABS.length-1))%TABS.length;show(TABS[i]);triggers[TABS[i]].focus();});}
// one row per content shown, with every figure the workspace really has (empty cells stay empty, never 0)
function exportCsv(){var D=S.data;if(!D)return;var rows=ST.order(D.contents.filter(ST.match));if(!rows.length){toast('Nothing to export here.','error');return;}
  var cell=function(v){v=v==null?'':String(v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
  var head=['Title','Format','Status','Published','Scheduled','Platforms live','Keywords','Audience slice','Prompts','AI citations','Presence before (%)','Presence now (%)','Link'];
  var lines=[head.join(',')].concat(rows.map(function(c){var pubs=D.pubsOf[c.id]||[],pub=ST.canonical(c);
    return [c.title,c.kind==='post'?'Post':'Article',ST.STATUS[c.status]||c.status,(c.published_at||'').slice(0,10),(c.scheduled_at||'').slice(0,10),
      pubs.filter(function(p){return p.status==='live';}).map(function(p){return p.platform;}).join(' '),(c.keywords||[]).join(' · '),c.slice||'',(D.promptsOf[c.id]||[]).length,(D.citesOf[c.id]||[]).length,
      typeof c.presence_before==='number'?Math.round(c.presence_before):'',typeof c.presence_after==='number'?Math.round(c.presence_after):'',pub&&pub.status==='live'?pub.url||'':''].map(cell).join(',');}));
  var a=d.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'}));a.download='strategist-contents-'+new Date().toISOString().slice(0,10)+'.csv';
  d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},0);toast(rows.length+(rows.length===1?' content exported':' contents exported'));}
function show(k){S.tab=k;try{localStorage.setItem('tt-st2-tab',k);}catch(e){}if(!head)return;paintTabs();if(ST.headPaint)ST.headPaint(head,S.data);paintTab();if(V.style.display!=='none'&&window.ttResetViewTop)ttResetViewTop('strategist');}
ST.resetEntry=function(){if(S.tab!=='strategy')show('strategy');};
ST.emptyMarkup=function(title,body){return '<section class="tt-st2-state" role="status">'+ILLU+'<h3 class="tt-st2-state__t">'+esc(title)+'</h3>'+(body?'<p class="tt-st2-state__b">'+esc(body)+'</p>':'')+'</section>';};
var exTabs=false;
function paintTabs(){TABS.forEach(function(k){var on=k===S.tab,b=triggers[k];
  if(exTabs){b.toggleAttribute('data-active',on);b.toggleAttribute('data-composite-item-active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}else look(b,on?onT:offT);b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;var p=panels[k];p.hidden=!on;p.classList.remove('sf-hidden');p.toggleAttribute('inert',!on);p.toggleAttribute('data-hidden',!on);p.tabIndex=on?0:-1;});
  var sr=q('[data-testid="tracker shop search row"]',head);if(sr)sr.hidden=S.tab!=='strategy';}
function paintHead(){if(!head)return;var D=S.data,n=D?D.contents.length:0,quota=q('[data-testid="brandtracker quota"]',head),add=q('[data-slot=button][data-variant=primary]',head);
  if(quota){quota.remove();quota=null;}
  if(quota){text(quota,n+(n===1?' content':' contents')+(D&&D.demo?' · Demo':''));quota.setAttribute('aria-label',n+' contents in this workspace');quota.style.pointerEvents='none';quota.classList.remove('text-destructive');quota.classList.add('text-muted-foreground');var ring=q('[data-testid="brandtracker quota ring"]',quota);if(ring)ring.remove();}
  // the header button exports the contents shown (current folder and search) as a spreadsheet file
  if(add){add.removeAttribute('data-st-demo');add.setAttribute('data-st-export','');add.hidden=!n;text(add,'Export CSV');add.disabled=false;add.classList.add('tt-st2-export');
    var ic=q('svg',add);if(ic)ic.outerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/></svg>';}
  if(ST.headPaint)ST.headPaint(head,D);}
// a message inside a panel, in the panel's own spacing
// empty, error and "nothing here" states: the provided state screen (dashed box, stacked-cards illustration, title)
var ILLU='<svg class="tt-st2-state__il" viewBox="0 0 220 180" fill="none" aria-hidden="true">'+
  [[22,1,'<rect x="64" y="34" width="54" height="7" rx="3.5" class="tt-il-bar"/>'],[72,.55,'<circle cx="46" cy="92" r="10" class="tt-il-line" stroke-width="1.5" stroke-dasharray="4 4"/><rect x="64" y="84" width="44" height="7" rx="3.5" class="tt-il-bar"/>'],[122,.4,'<circle cx="46" cy="142" r="10" class="tt-il-line" stroke-width="1.5" stroke-dasharray="4 4"/><rect x="64" y="134" width="44" height="7" rx="3.5" class="tt-il-bar"/>']].map(function(r,i){var y=r[0];
    return '<g class="tt-il-in" style="--d:'+i*80+'ms"><g opacity="'+r[1]+'"><rect x="24" y="'+y+'" width="172" height="40" rx="10" class="tt-il-card" stroke-width="1.5"/>'+r[2]+'<rect x="64" y="'+(y+24)+'" width="30" height="5" rx="2.5" class="tt-il-bar2"/><path d="M138 '+(y+24)+' H182" class="tt-il-line" stroke-width="1.5" stroke-dasharray="3 4" stroke-linecap="round"/></g></g>';}).join('')+
  '<g class="tt-il-pop" style="--d:340ms"><circle cx="46" cy="42" r="10" stroke-width="1.5" class="tt-il-acc"/><path d="M46 37 V47 M41 42 H51" class="tt-il-plus" stroke-width="2" stroke-linecap="round"/></g></svg>';
// loading: the skeleton of the open view, at its final size, so nothing jumps when the data arrives
function skb(w,h,x){return '<span class="tt-sk" style="width:'+w+';height:'+(h||12)+'px'+(x?';'+x:'')+'"></span>';}
function skel(tab){var r=function(n,f){var o='';for(var i=0;i<n;i++)o+=f(i);return o;},box='border:1px solid var(--border);border-radius:12px;';
  if(tab==='library')return '<div style="display:flex;gap:8px;margin-bottom:16px">'+r(5,function(i){return skb([64,72,86,70,60][i]+'px',32,'border-radius:999px');})+'</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px">'+r(6,function(){return '<div style="'+box+'padding:12px;display:flex;flex-direction:column;gap:10px">'+skb('100%',0,'aspect-ratio:16/9;height:auto;border-radius:10px')+skb('80%',14)+skb('55%',12)+'<div style="display:flex;gap:6px;margin-top:4px">'+r(3,function(){return skb('24px',24);})+'</div></div>';})+'</div>';
  if(tab==='calendar')return '<div style="display:flex;justify-content:space-between;margin-bottom:16px">'+skb('140px',20)+skb('180px',32,'border-radius:8px')+'</div>'+
    '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">'+r(35,function(i){return '<div style="'+box+'min-height:96px;padding:8px;display:flex;flex-direction:column;gap:6px">'+skb('18px',10)+(i%3?skb('85%',10)+(i%2?skb('60%',10):''):'')+'</div>';})+'</div>';
  if(tab==='activity')return '<div style="display:flex;gap:8px;margin-bottom:20px">'+r(3,function(){return skb('110px',32,'border-radius:8px');})+'</div>'+r(5,function(){return '<div style="display:flex;gap:12px;margin-bottom:22px">'+skb('28px',28,'border-radius:8px')+'<div style="flex:1;display:flex;flex-direction:column;gap:10px">'+skb('45%',14)+'<div style="'+box+'padding:12px 14px;display:flex;gap:12px;align-items:center">'+skb('56px',56,'border-radius:8px')+'<div style="flex:1;display:flex;flex-direction:column;gap:8px">'+skb('70%',12)+skb('40%',10)+'</div></div></div></div>';});
  if(tab==='compare')return '<div style="display:flex;gap:8px;margin-bottom:16px">'+r(4,function(){return skb('96px',30,'border-radius:999px');})+'</div><div style="'+box+'padding:16px;display:flex;flex-direction:column;gap:16px">'+skb('100%',180,'border-radius:10px')+r(7,function(i){return '<div style="display:flex;align-items:center;gap:12px">'+skb('28px',28,'border-radius:8px')+skb((90-i*9)+'%',22,'border-radius:6px')+'</div>';})+'</div>';
  // Strategy: the real table of the view (tt-st-strategy.js), same columns, widths, row height and cell shapes
  if(ST.strategySkeleton)return ST.strategySkeleton(skb);
  var COLS=[['Content',300],['Keywords & slice',200],['Visuals',180],['Platforms',140],['Prompts',220],['Prompt presence',220],['Status',150],['Latest activity',200]];
  var cell=function(j,i){if(j===0)return '<div style="display:flex;gap:12px;align-items:center">'+skb('80px',44,'border-radius:6px')+'<div style="flex:1;display:flex;flex-direction:column;gap:6px">'+skb((88-i%3*12)+'%',12)+skb('55%',10)+'</div></div>';
    if(j===1)return '<div style="display:flex;flex-direction:column;gap:6px">'+skb('70%',12)+skb('45%',10)+'</div>';
    if(j===2)return '<div style="display:flex;gap:6px">'+skb('56px',56,'border-radius:6px')+skb('56px',56,'border-radius:6px')+'</div>';
    if(j===3)return '<div style="display:flex">'+r(3,function(k){return skb('30px',30,k?'margin-left:-4px;box-shadow:0 0 0 2px var(--background)':'');})+'</div>';
    if(j===4)return '<div style="display:flex;flex-direction:column;gap:7px">'+skb('40px',14)+skb('100%',4)+skb('80%',10)+'</div>';
    if(j===5)return skb('100%',40,'border-radius:6px');
    if(j===6)return skb('84px',20);
    return '<div style="display:flex;flex-direction:column;gap:6px">'+'<div style="display:flex;gap:6px">'+r(3,function(){return skb('24px',24,'border-radius:7px');})+'</div>'+skb('60%',10)+'</div>';};
  return '<div style="'+box+'overflow:hidden"><div style="overflow:hidden"><table style="border-collapse:separate;border-spacing:0;min-width:100%;table-layout:fixed"><thead><tr style="height:36px">'+
    COLS.map(function(c,j){return '<th style="width:'+c[1]+'px;min-width:'+c[1]+'px;padding:0 12px;background:var(--muted);text-align:left;font-size:12px;font-weight:500;color:var(--muted-foreground);white-space:nowrap;border-bottom:1px solid var(--border)'+(j===0?';box-shadow:inset -1px 0 0 var(--border)':'')+'">'+esc(c[0])+'</th>';}).join('')+
    '</tr></thead><tbody>'+r(8,function(i){return '<tr style="height:80px">'+COLS.map(function(c,j){return '<td style="padding:8px 12px;vertical-align:middle'+(i<7?';border-bottom:1px solid var(--border)':'')+(j===0?';box-shadow:inset -1px 0 0 var(--border)':'')+'">'+cell(j,i)+'</td>';}).join('')+'</tr>';})+'</tbody></table></div></div>';}
function note(panel,title,body,busy){
  // the same skeleton is never redrawn: redrawing restarts its shimmer and made it blink
  // Strategy in Cards loads with the cards' skeleton, not the table's
  var sk=S.tab==='strategy'&&S.display==='cards'?'library':S.tab;
  if(busy&&panel.getAttribute('data-sk')===sk&&panel.querySelector('.tt-sk-wrap'))return;panel.setAttribute('data-sk',busy?sk:'');
  panel.innerHTML=busy?'<div class="tt-sk-wrap" role="status" aria-busy="true" aria-label="'+esc(title)+'">'+skel(sk)+'</div>':
  ST.emptyMarkup(title,body);}
ST.note=note;
function paintTab(){if(!head)return;var p=panels[S.tab];
  if(S.error){note(p,'Strategy could not load.',S.error);return;}
  if(!S.data){note(p,'Loading your strategy…','',true);return;}
  if(!S.data.contents.length&&S.tab!=='compare'){note(p,'No content in this workspace yet.','Your strategy appears here as soon as content is planned.');return;}
  var fn=ST.tabs[S.tab];if(!fn)return;
  try{fn(p,S.data);}catch(e){note(p,'This view could not be displayed','Reload the page to try again.');if(window.console)console.error('[Strategist]',S.tab,e);if(/[?&]st=/.test(location.search))p.insertAdjacentHTML('beforeend','<pre style="font-size:11px;white-space:pre-wrap">'+esc(e.stack||e)+'</pre>');}}
function notifyFolders(){d.dispatchEvent(new CustomEvent('tt-folders-ready'));}
ST.repaint=function(){notifyFolders();paintTab();};
function accept(v){if(!v||v.id!==ws()?.id||S.busy||fpend)return;
 if(S.ws===v.id&&S.data&&JSON.stringify([S.data.contents,S.data.publications,S.data.folders,S.data.review,S.data.review_hours])===JSON.stringify([v.raw.contents,v.raw.publications,v.raw.folders,v.raw.review,v.raw.review_hours]))return;
 S.ws=v.id;S.data=index(v.raw);S.error='';if(ready)render();}
d.addEventListener('tt-home-activity',function(e){accept(e.detail);});
function render(){if(!head)build();if(!head)return;paintTabs();paintHead();ST.repaint();}

// ---------- boot: templates and their styles, then the data of the open workspace ----------
var ready=false;
function check(){if(!ready)return;
  if(S.ws&&ws()?.id!==S.ws){S.data=null;S.ws=null;notifyFolders();}
  if(V.style.display==='none'&&d.getElementById('tt-view-boards')?.style.display==='none')return;
  // coming back to the page: the tab stored on leaving (Strategy) is the one shown
  try{var st=localStorage.getItem('tt-st2-tab');if(head&&TABS.indexOf(st)>=0&&st!==S.tab)show(st);}catch(e){}
  var w=ws();if(!w)return;if(w.id!==S.ws){S.data=null;load();}}
new MutationObserver(check).observe(V,{attributes:true,attributeFilter:['style']});
setInterval(check,1500);
try{var saved=localStorage.getItem('tt-st2-tab');if(TABS.indexOf(saved)>=0)S.tab=saved;}catch(e){}
// the page's security policy allows inline styles only, so the stylesheets are injected as <style>
Promise.all([fetch('/tt-parts/st.html?v=2').then(function(r){if(!r.ok)throw new Error('');return r.text();}),
  Promise.all(['/tt-st.css?v=2','/tt-st-theme.css?v=3','/tt-st2.css?v=32'].map(function(u){return fetch(u).then(function(r){return r.ok?r.text():'';});}))]).then(function(res){
  var box=d.createElement('div');box.innerHTML=res[0];
  qa('template[data-st]',box).forEach(function(t){var w=d.createElement('div');w.innerHTML=t.innerHTML;TPL[t.getAttribute('data-st')]=w.firstElementChild;});
  var s=d.createElement('style');s.id='tt-st2-css';s.textContent=res[1].join('\n');d.head.appendChild(s);
  ready=true;accept(window.ttHomeActivity);render();check();
}).catch(function(){root.innerHTML='<div class="tt-st2-empty"><p class="tt-st2-empty__t">Strategy could not load</p><p class="tt-st2-empty__b">Reload the page to try again.</p></div>';});
})();
