(function(){
var d=document;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p,w){return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="'+(w||1.5)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var I={
  eye:S('<path d="M1.75 9S4.5 3.75 9 3.75 16.25 9 16.25 9 13.5 14.25 9 14.25 1.75 9 1.75 9z"/><circle cx="9" cy="9" r="2.25"/>'),
  file:S('<path d="M10.25 2.25H5.5A1.5 1.5 0 0 0 4 3.75v10.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M10.25 2.25V6H14M6.75 9.75h4.5M6.75 12.25h3"/>'),
  shield:S('<path d="M9 1.75l5.75 2.25v4.5c0 3.6-2.45 6.6-5.75 7.75C5.7 15.1 3.25 12.1 3.25 8.5V4z"/><path d="M6.5 9l1.75 1.75L11.75 7"/>'),
  spark:S('<path d="M8 2.75l1.2 3.3a1.5 1.5 0 0 0 .9.9l3.3 1.2-3.3 1.2a1.5 1.5 0 0 0-.9.9L8 13.55l-1.2-3.3a1.5 1.5 0 0 0-.9-.9l-3.3-1.2 3.3-1.2a1.5 1.5 0 0 0 .9-.9z"/><path d="M14 11.75v3.5M12.25 13.5h3.5"/>'),
  arrow:S('<path d="M3.75 9h10.5M10 4.75L14.25 9 10 13.25"/>'),back:S('<path d="M14.25 9H3.75M8 4.75L3.75 9 8 13.25"/>'),
  copy:S('<rect x="6.25" y="6.25" width="9" height="9" rx="2"/><path d="M11.75 6.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V10c0 .97.78 1.75 1.75 1.75h1.75"/>'),
  dl:S('<path d="M9 2.75v8.5M5.25 7.75L9 11.5l3.75-3.75M3 14.75h12"/>'),
  ok:S('<path d="M3.75 9.5l3.25 3.25 7.25-7.5"/>',2),no:S('<path d="M4.75 4.75l8.5 8.5M13.25 4.75l-8.5 8.5"/>',2),warn:S('<path d="M9 5v4.5M9 12.75v.01"/>',2.2),
  plus:S('<path d="M9 3.75v10.5M3.75 9h10.5"/>'),trash:S('<path d="M3.25 4.75h11.5M7.25 4.75V3.5c0-.41.34-.75.75-.75h2c.41 0 .75.34.75.75v1.25M4.75 4.75l.6 9.1a1.5 1.5 0 0 0 1.5 1.4h4.3a1.5 1.5 0 0 0 1.5-1.4l.6-9.1"/>'),
  globe:S('<circle cx="9" cy="9" r="6.75"/><path d="M2.25 9h13.5M9 2.25c1.8 1.85 2.7 4.1 2.7 6.75S10.8 13.9 9 15.75C7.2 13.9 6.3 11.65 6.3 9S7.2 4.1 9 2.25z"/>'),
  wand:S('<path d="M3 15l8.5-8.5M10 3.25v1.5M14.75 8h-1.5M13.25 4.75l-1 1M4.75 3.25v1M3.25 4.75h1"/>')
};

// ---------- shared helpers ----------
function normUrl(v){v=String(v||'').trim();if(!v)return '';if(!/^https?:\/\//i.test(v))v='https://'+v;try{var u=new URL(v);return /\./.test(u.hostname)?u.href:'';}catch(e){return '';}}
function grab(url,ua){return fetch('/api/tools-fetch?url='+encodeURIComponent(url)+'&ua='+(ua||'browser')).then(function(r){return r.json();}).catch(function(){return {ok:false,error:'unreachable'};});}
var ERR={invalid_url:'That doesn’t look like a valid public URL. Try something like yourbrand.com.',timeout:'The site took more than 9 seconds to answer. Try again in a moment.',unreachable:'We couldn’t reach this site. Check the address and try again.',blocked_redirect:'This address redirects somewhere we can’t follow.'};
function errMsg(r){return ERR[r&&r.error]||ERR.unreachable;}
// while a tool works, its result area shows a skeleton the size of a real result; the page stays scrollable
function skel(){return '<div class="tw-out tt-sk-wrap" data-tw-skel aria-busy=true aria-label="Loading"><div class=tw-box><div class=tw-verdict><span class="tt-sk" style="width:88px;height:88px;border-radius:50%"></span><div style="flex:1;display:flex;flex-direction:column;gap:10px"><span class=tt-sk style="width:38%;height:18px"></span><span class=tt-sk style="width:82%;height:12px"></span><span class=tt-sk style="width:64%;height:12px"></span></div></div></div>'+
  '<div class=tw-stats>'+[0,1,2,3].map(function(){return '<div class=tw-stat><span class=tt-sk style="width:44%;height:20px"></span><span class=tt-sk style="width:70%;height:10px;margin-top:8px"></span></div>';}).join('')+'</div>'+
  '<div class=tw-box>'+[78,92,60,86,70].map(function(w){return '<div style="display:flex;gap:10px;padding:10px 0"><span class=tt-sk style="width:20px;height:20px;border-radius:50%;flex:none"></span><div style="flex:1;display:flex;flex-direction:column;gap:7px"><span class=tt-sk style="width:'+(w-30)+'%;height:12px"></span><span class=tt-sk style="width:'+w+'%;height:10px"></span></div></div>';}).join('')+'</div></div>';}
function busy(b,on,label){var body=b.closest&&b.closest('.tw-body'),res=body&&q('.tw-res',body);
  if(on){b._l=b.innerHTML;b.disabled=true;b.innerHTML='<span class=tw-spin></span>'+esc(label);if(res&&!res.firstElementChild)res.innerHTML=skel();}
  else if(b._l!=null){b.disabled=false;b.innerHTML=b._l;if(res){var s=q('[data-tw-skel]',res);if(s)s.remove();}}}
function codeBox(name,text,dl){return '<div class=tw-code><div class=tw-code__h><span class=n>'+esc(name)+'</span><button type=button class="tw-btn s sm" data-copy>'+I.copy+'<span>Copy</span></button>'+(dl?'<button type=button class="tw-btn s sm" data-dl="'+esc(name)+'">'+I.dl+'Download</button>':'')+'</div><pre>'+esc(text)+'</pre></div>';}
function ring(s){var c=s>=75?'var(--tw-ok)':s>=45?'var(--tw-warn)':'var(--tw-bad)',L=238.76;
  return '<div class=tw-ring><svg viewBox="0 0 88 88"><circle class=bg cx=44 cy=44 r=38 /><circle class=fg cx=44 cy=44 r=38 stroke="'+c+'" stroke-dasharray="'+L+'" stroke-dashoffset="'+L+'" data-off="'+(L*(1-s/100)).toFixed(2)+'"/></svg><b>'+s+'<small>/ 100</small></b></div>';}
function animRings(el){requestAnimationFrame(function(){requestAnimationFrame(function(){qa('.tw-ring .fg',el).forEach(function(c){c.style.strokeDashoffset=c.getAttribute('data-off');});});});}
function checks(list){return '<ul class=tw-checks>'+list.map(function(c){return '<li data-s='+c.s+'><i>'+(c.s==='ok'?I.ok:c.s==='bad'?I.no:I.warn)+'</i><div><b>'+c.t+'</b><span>'+c.d+'</span></div></li>';}).join('')+'</ul>';}
function pill(s,t){return '<span class="tw-pill '+s+'">'+(s==='ok'?I.ok:s==='bad'?I.no:I.warn)+esc(t)+'</span>';}
function num(n){return Number(n).toLocaleString('en-US');}

// HTML -> Markdown, the way a crawler that does not run JavaScript reads the page
var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEMPLATE:1,SVG:1,IFRAME:1,CANVAS:1,HEAD:1,LINK:1,META:1,INPUT:1,SELECT:1,TEXTAREA:1,OBJECT:1,VIDEO:1,AUDIO:1};
var BLOCKSEL='h1,h2,h3,h4,h5,h6,p,ul,ol,table,pre,blockquote,div,section,article,li,header,footer,nav,main,aside,figure,form,dl';
function toMd(root,base){var out=[],buf='';
  function abs(h){try{return new URL(h,base).href;}catch(e){return h;}}
  function inl(n){var s='';[].forEach.call(n.childNodes,function(c){if(c.nodeType===3){s+=c.nodeValue.replace(/\s+/g,' ');return;}if(c.nodeType!==1||SKIP[c.tagName])return;var t=c.tagName,i=inl(c),v=i.trim();
    if(t==='A'){var h=c.getAttribute('href')||'';s+=v?(/^(#|javascript:)/i.test(h)||!h?v:'['+v+']('+abs(h)+')')+' ':'';}
    else if(t==='STRONG'||t==='B')s+=v?'**'+v+'** ':'';else if(t==='EM'||t==='I')s+=v?'*'+v+'* ':'';
    else if(t==='CODE')s+=v?'`'+v+'`':'';else if(t==='BR')s+='\n';else if(t==='IMG'){var a=(c.getAttribute('alt')||'').trim();if(a)s+='![' +a+'] ';}
    else s+=i;});return s;}
  function flush(){var v=buf.replace(/[ \t]+/g,' ').trim();if(v)out.push(v);buf='';}
  function walk(n){[].forEach.call(n.childNodes,function(c){
    if(c.nodeType===3){buf+=c.nodeValue.replace(/\s+/g,' ');return;}if(c.nodeType!==1||SKIP[c.tagName])return;var t=c.tagName;
    if(/^H[1-6]$/.test(t)){flush();var h=inl(c).trim();if(h)out.push('#'.repeat(+t[1])+' '+h);}
    else if(t==='P'){flush();var p=inl(c).trim();if(p)out.push(p);}
    else if(t==='UL'||t==='OL'){flush();var k=0,it=qa(':scope>li',c).map(function(li){var v=inl(li).trim();return v?(t==='OL'?(++k)+'. ':'- ')+v:'';}).filter(Boolean);if(it.length)out.push(it.join('\n'));}
    else if(t==='TABLE'){flush();var rows=qa('tr',c).map(function(tr){return '| '+qa('th,td',tr).map(function(x){return inl(x).trim().replace(/\|/g,'/');}).join(' | ')+' |';});if(rows.length){var n=(rows[0].match(/\|/g)||[]).length-1;rows.splice(1,0,'|'+' --- |'.repeat(Math.max(1,n)));out.push(rows.join('\n'));}}
    else if(t==='PRE'){flush();out.push('```\n'+c.textContent.trim()+'\n```');}
    else if(t==='BLOCKQUOTE'){flush();var bq=inl(c).trim();if(bq)out.push('> '+bq);}
    else if(c.querySelector(BLOCKSEL)){flush();walk(c);flush();}
    else if(/^(DIV|SECTION|ARTICLE|LI|HEADER|FOOTER|NAV|MAIN|ASIDE|FIGURE|FIGCAPTION|DT|DD|LABEL|BUTTON|FORM|DL)$/.test(t)){flush();buf=inl(c);flush();}
    else buf+=inl(c);});}
  walk(root);flush();return out.join('\n\n').replace(/\n{3,}/g,'\n\n');}
function plain(md){return md.replace(/```[\s\S]*?```/g,' ').replace(/!\[[^\]]*\]/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[#>*`|_-]+/g,' ');}
function words(s){return (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)||[]).length;}
function mdHtml(md){var h=[];md.split(/\n{2,}/).forEach(function(b){b=b.trim();if(!b)return;var m=b.match(/^(#{1,6}) (.*)/);
  function il(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target=_blank rel=noopener>$1</a>');}
  if(m){var l=Math.min(4,m[1].length);h.push('<h'+l+'><span class=hx>H'+m[1].length+'</span>'+il(m[2])+'</h'+l+'>');}
  else if(/^(- |\d+\. )/.test(b))h.push('<ul>'+b.split('\n').map(function(x){return '<li>'+il(x.replace(/^(- |\d+\. )/,''))+'</li>';}).join('')+'</ul>');
  else h.push('<p>'+il(b).replace(/\n/g,'<br>')+'</p>');});return h.join('');}
function parseDoc(html){return new DOMParser().parseFromString(html,'text/html');}

// ---------- catalog ----------
var CATS=[['all','All tools'],['sees','What AI sees'],['files','AI-ready files'],['answers','AI answers'],['edit','Editorial'],['dist','Distribution'],['schema','Authority & schema']];
var redraw=null;
var TOOLS=[
  {id:'vision',cat:'sees',k:'What AI sees',icon:I.eye,t:'LLM Vision Simulator',badge:'Most popular',hot:1,m:'Results in 10 seconds',
   d:'See your page exactly the way GPTBot, ClaudeBot and PerplexityBot read it: raw text, headings and data, no JavaScript. Find out in one scan if your site is a ghost to AI.',
   sub:'Most modern sites look stunning to humans and almost empty to AI crawlers, because they never run your JavaScript. Paste a URL and read your page through the eyes of ChatGPT.'},
  {id:'robots',cat:'sees',k:'What AI sees',icon:I.shield,t:'AI Crawler Firewall Scanner',badge:'12 AI bots',m:'Live robots.txt check',
   d:'Instantly check if GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and 7 more can reach your site. Get a ready-to-paste robots.txt policy.',
   sub:'One forgotten line in robots.txt can erase you from ChatGPT search. We replay the exact rules each AI crawler follows and show who gets in, who is blocked, and why.'},
  {id:'llms',cat:'files',k:'AI-ready files',icon:I.file,t:'llms.txt Generator & Validator',badge:'New standard',hot:1,m:'Ready in 2 minutes',
   d:'Build a clean llms.txt and llms-full.txt that feed AI assistants your brand, key pages and summary in pure Markdown. Validate any live file in one click.',
   sub:'llms.txt is the new file at the root of your site that tells AI models who you are and which pages matter. Auto-fill it from your site, polish it, download it.'},
  {id:'answer',cat:'answers',k:'AI answers',icon:I.spark,t:'AI Answer Block Simulator',badge:'42 words',m:'Instant preview',
   d:'AI Overviews and Perplexity quote 40 to 50 factual words, never your long intro. Score your paragraph, trim it to the citation sweet spot and get the schema-ready HTML.',
   sub:'Write the paragraph you want AI assistants to quote. We measure concision, directness and facts, preview it as an AI answer, and generate the semantic HTML block.'}];

// the tool styles must apply even if a browser kept an old copy of the stylesheet
function ensureCss(){var p=d.createElement('div');p.className='tw-grid';p.style.position='absolute';p.style.visibility='hidden';d.body.appendChild(p);var ok=getComputedStyle(p).display==='grid';p.remove();if(ok)return;
  ['/tt-tools.css','/tt-tools2.css'].forEach(function(u){fetch(u+'?r='+Date.now(),{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);});});}
function boot(){var v=d.getElementById('tt-view-freetools');if(!v||v._tw)return;v._tw=1;ensureCss();
  var body=q('[data-slot=page-body]',v),chips=q('[role=group]',body),gw=q('[data-tt-ft-grid]',body),grid=gw.firstElementChild,cat='all';
  grid.className='tw-grid';
  var cb=qa('button',chips),ON=cb[0].className,OFF=cb[1].className;
  while(cb.length<CATS.length){var nb=cb[1].cloneNode(true);chips.appendChild(nb);cb.push(nb);}
  cb.forEach(function(b,i){if(i<CATS.length){b.textContent=CATS[i][1];b.setAttribute('data-cat',CATS[i][0]);b.setAttribute('data-testid','free tools filter '+CATS[i][0]);}else b.remove();});
  cb=cb.slice(0,CATS.length);
  var shell=(window.ttFtCard||'<div class="rounded-card border bg-card">').replace(/<\/div>\s*$/,'');
  function cards(){grid.innerHTML=TOOLS.filter(function(t){return cat==='all'||t.cat===cat;}).map(function(t){
    return shell.replace(/data-testid="[^"]*"/,'data-testid="free tool '+t.id+'"')+'<button type=button class=tw-card data-tool="'+t.id+'"><div class=tw-card__top><span class=tw-ico>'+t.icon+'</span><span class=tw-badge'+(t.hot?' data-hot':'')+'>'+esc(t.badge)+'</span></div>'+
      '<span class=tw-card__k>'+esc(t.k)+'</span><span class=tw-card__t>'+esc(t.t)+'</span><span class=tw-card__d>'+esc(t.d)+'</span>'+
      '<span class=tw-card__f><span class=m>Free · '+esc(t.m)+'</span><span class=g>Open tool'+I.arrow+'</span></span></button></div>';}).join('');}
  cards();redraw=cards;
  var host=d.createElement('div');host.className='tw-tool';host.hidden=true;body.appendChild(host);
  function top(){var sc=v.querySelector('[data-scroll-restoration-id]');if(sc&&sc.scrollTo)sc.scrollTo(0,0);v.scrollTop=0;window.scrollTo(0,0);}
  function open(id){var t=TOOLS.filter(function(x){return x.id===id;})[0];if(!t)return;chips.hidden=true;gw.hidden=true;host.hidden=false;
    host.innerHTML='<button type=button class=tw-back data-back>'+I.back+'All tools</button><div class=tw-head><span class=tw-ico>'+t.icon+'</span><div><h2>'+esc(t.t)+'</h2><p>'+esc(t.sub)+'</p></div></div><div class=tw-body></div>';
    MOUNT[id](q('.tw-body',host));top();}
  function back(){host.hidden=true;host.innerHTML='';chips.hidden=false;gw.hidden=false;top();}
  v.addEventListener('click',function(e){var t=e.target;
    var c=t.closest('[data-cat]');if(c&&chips.contains(c)){cat=c.getAttribute('data-cat');cb.forEach(function(b){var on=b===c;b.className=on?ON:OFF;b.setAttribute('data-variant',on?'primary':'secondary');b.setAttribute('aria-pressed',on?'true':'false');});cards();return;}
    var tl=t.closest('[data-tool]');if(tl){open(tl.getAttribute('data-tool'));return;}
    if(t.closest('[data-back]')){back();return;}
    if(t.closest('[data-testid="free tools suggest cta"]')){if(window.ttGo)ttGo({modal:'idea'});return;}
    var cv=t.closest('[data-copyv]');if(cv){if(navigator.clipboard)navigator.clipboard.writeText(cv.getAttribute('data-copyv'));cv.setAttribute('data-done','');clearTimeout(cv._t);cv._t=setTimeout(function(){cv.removeAttribute('data-done');},1400);return;}
    var cp=t.closest('[data-copy]');if(cp){var pre=q('pre',cp.closest('.tw-code'));if(navigator.clipboard)navigator.clipboard.writeText(pre.textContent);var sp=q('span',cp);sp.textContent='Copied';cp.firstElementChild.outerHTML=I.ok;clearTimeout(cp._t);cp._t=setTimeout(function(){sp.textContent='Copy';cp.firstElementChild.outerHTML=I.copy;},1500);return;}
    var dl=t.closest('[data-dl]');if(dl){var txt=q('pre',dl.closest('.tw-code')).textContent,a=d.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download=dl.getAttribute('data-dl');d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}
  });
  // leaving and coming back shows the catalog again
  new MutationObserver(function(){if(v.style.display==='none'&&!host.hidden)back();}).observe(v,{attributes:true,attributeFilter:['style']});
}

var MOUNT={};

// ---------- 1. LLM Vision Simulator ----------
MOUNT.vision=function(el){
  el.innerHTML='<div class=tw-box><div class=tw-row style="justify-content:space-between;align-items:center;margin-bottom:12px"><div class=tw-seg role=group aria-label="Input"><button type=button aria-pressed=true data-m=url>Scan a URL</button><button type=button aria-pressed=false data-m=html>Paste HTML or text</button></div><span class=tw-hint style=margin:0>Fetched as GPTBot · zero JavaScript executed</span></div>'+
    '<form class=tw-row data-f=url novalidate><input class=tw-in name=u type=url inputmode=url autocomplete=off spellcheck=false placeholder="https://yourbrand.com/pricing" aria-label="Page URL"><button class=tw-btn type=submit>'+I.eye+'See what AI sees</button></form>'+
    '<form data-f=html hidden novalidate><textarea class="tw-ta mono" name=h placeholder="Paste your page source (right click → View page source → copy all) or any text…" aria-label="HTML or text"></textarea><div class=tw-row style="margin-top:8px;justify-content:flex-end"><button class=tw-btn type=submit>'+I.eye+'Analyze</button></div></form><div class=tw-msg></div></div><div class=tw-res></div>';
  var msg=q('.tw-msg',el),res=q('.tw-res',el),fu=q('[data-f=url]',el),fh=q('[data-f=html]',el);
  qa('[data-m]',el).forEach(function(b){b.addEventListener('click',function(){var h=b.getAttribute('data-m')==='html';qa('[data-m]',el).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});fu.hidden=h;fh.hidden=!h;msg.innerHTML='';});});
  fu.addEventListener('submit',function(e){e.preventDefault();var u=normUrl(fu.u.value),b=q('button',fu);msg.innerHTML='';
    if(!u){msg.innerHTML='<div class=tw-err>'+ERR.invalid_url+'</div>';return;}fu.u.value=u;res.innerHTML='';busy(b,true,'Crawling as GPTBot…');
    grab(u,'gptbot').then(function(r){if(!r.ok){busy(b,false);msg.innerHTML='<div class=tw-err>'+errMsg(r)+'</div>';return;}
      if(r.status>=400)return grab(u,'browser').then(function(h){busy(b,false);if(h.ok&&h.status<400)show(h.body,h.url,{bot:r,human:h,blocked:true});else msg.innerHTML='<div class=tw-err>The page answered with HTTP '+r.status+'. Check the URL and try again.</div>';});
      busy(b,false);show(r.body,r.url,{bot:r});});});
  fh.addEventListener('submit',function(e){e.preventDefault();var h=fh.h.value.trim();msg.innerHTML='';if(!h){msg.innerHTML='<div class=tw-err>Paste some HTML or text first.</div>';return;}
    show(/<[a-z!][\s\S]*>/i.test(h)?h:'<p>'+esc(h).replace(/\n{2,}/g,'</p><p>')+'</p>','https://example.com/',{});});
  function show(html,url,meta){
    var doc=parseDoc(html),bodyEl=doc.body||doc.documentElement,title=(doc.title||'').trim(),dm=q('meta[name="description" i]',doc),desc=dm?(dm.getAttribute('content')||'').trim():'';
    var rm=q('meta[name="robots" i]',doc),robots=((rm&&rm.getAttribute('content'))||'')+' '+((meta.bot&&meta.bot.robots)||''),noindex=/noindex/i.test(robots),lang=(doc.documentElement.getAttribute('lang')||'').trim();
    var types=[];qa('script[type="application/ld+json"]',doc).forEach(function(s){try{var j=JSON.parse(s.textContent);(function walk(o){if(Array.isArray(o))return o.forEach(walk);if(o&&typeof o==='object'){if(o['@type'])[].concat(o['@type']).forEach(function(t){if(types.indexOf(t)<0)types.push(t);});if(o['@graph'])walk(o['@graph']);}})(j);}catch(e){}});
    var scripts=qa('script',doc),jsBytes=scripts.reduce(function(n,s){return n+s.textContent.length;},0),ext=scripts.filter(function(s){return s.src;}).length;
    var shellEl=q('#root,#__next,#app,#__nuxt,#___gatsby,[data-reactroot]',doc),noAlt=qa('img',doc).filter(function(i){return !(i.getAttribute('alt')||'').trim();}).length;
    var heads=qa('h1,h2,h3,h4,h5,h6',doc).map(function(h){return [h.tagName,h.textContent.replace(/\s+/g,' ').trim()];}).filter(function(h){return h[1];}),h1=heads.filter(function(h){return h[0]==='H1';}).length;
    var md=toMd(bodyEl,url),txt=plain(md),wc=words(txt),ratio=html.length?txt.replace(/\s+/g,' ').length/html.length:0,shell=!!shellEl&&words(shellEl.textContent)<40&&wc<150;
    var sc=Math.min(30,Math.round(wc/400*30))+(h1===1?10:h1>1?6:0)+(heads.length>=3?10:heads.length?5:0)+(title?8:0)+(desc?8:0)+Math.min(14,Math.round(ratio/.15*14))+(types.length?10:0)+(noindex?0:5)+(lang?5:0);
    if(shell)sc=Math.min(sc,22);if(noindex)sc=Math.min(sc,30);if(meta.blocked)sc=Math.min(sc,8);sc=Math.max(0,Math.min(100,sc));
    var V=meta.blocked?['Blocked at the door','Your server answers GPTBot with HTTP '+meta.bot.status+' while humans get the page. ChatGPT can’t read, learn from or cite this URL.']:
      sc>=75?['Crystal clear to AI','AI crawlers can read your content, structure and key facts without running a single line of JavaScript. This page is ready to be quoted.']:
      sc>=45?['Partially visible','AI crawlers get the gist, but important content or signals are missing from the raw HTML. A few fixes will make this page quotable.']:
      ['Ghost site','To ChatGPT, Claude and Perplexity this page is almost empty. Your content only appears after JavaScript runs, and AI crawlers don’t run it.'];
    var C=[];
    if(meta.blocked)C.push({s:'bad',t:'GPTBot is refused with HTTP '+meta.bot.status,d:'Your CDN or firewall (often Cloudflare “Block AI bots”) rejects AI crawlers. Allow GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot in your bot settings.'});
    C.push(wc>=300?{s:'ok',t:num(wc)+' words readable without JavaScript',d:'Enough substance for AI models to understand and quote this page.'}:wc>=80?{s:'warn',t:'Only '+num(wc)+' words in the raw HTML',d:'AI assistants favor pages with 300+ words of real, server-rendered content.'}:{s:'bad',t:'Only '+num(wc)+' readable words',d:'Your content is invisible to crawlers that don’t execute JavaScript.'});
    if(shell)C.push({s:'bad',t:'Your app mounts into an empty container',d:'The HTML ships an empty root element and fills it with JavaScript. Turn on server-side rendering or static pre-rendering for public pages (Next.js SSR/SSG, Astro, Remix, Nuxt).'});
    C.push(h1===1?{s:'ok',t:'One clear H1',d:esc((heads.filter(function(h){return h[0]==='H1';})[0]||['',''])[1]).slice(0,120)}:h1>1?{s:'warn',t:h1+' H1 headings',d:'Keep a single H1 that names the page topic, so models know what the page is about.'}:{s:'bad',t:'No H1 heading',d:'Add one H1 stating the topic in plain words. It is the first thing models use to label a page.'});
    C.push(heads.length>=3?{s:'ok',t:heads.length+' headings structure the page',d:'Clear sections help AI extract the right passage for each question.'}:{s:'warn',t:'Weak heading structure',d:'Break content into H2 sections that mirror the questions people ask.'});
    C.push(title&&desc?{s:'ok',t:'Title and meta description present',d:esc(title).slice(0,90)}:{s:title||desc?'warn':'bad',t:(title?'':'No title tag')+(title||desc?'':' · ')+(desc?'':'No meta description'),d:'Models use these to summarize your page in one line. Write them like an answer.'});
    C.push(types.length?{s:'ok',t:'Structured data: '+esc(types.slice(0,4).join(', ')),d:'JSON-LD gives AI clean, unambiguous facts about you.'}:{s:'warn',t:'No structured data',d:'Add Organization, Product and FAQPage JSON-LD so AI can extract facts without guessing.'});
    C.push(ratio>=.1?{s:'ok',t:Math.round(ratio*100)+'% text-to-code ratio',d:'Lean markup, content is easy to find.'}:{s:ratio>=.03?'warn':'bad',t:(ratio*100).toFixed(1)+'% text-to-code ratio',d:num(Math.round(jsBytes/1024))+' KB of inline scripts and '+ext+' external scripts bury your content.'});
    if(noindex)C.push({s:'bad',t:'This page is set to noindex',d:'A noindex directive tells search and answer engines to drop it entirely.'});
    if(noAlt)C.push({s:'warn',t:noAlt+' image'+(noAlt>1?'s':'')+' without alt text',d:'Alt text is the only way AI understands what your visuals show.'});
    var kb=Math.max(1,Math.round(html.length/1024));
    res.innerHTML='<div class=tw-out><div class=tw-box><div class=tw-verdict>'+ring(sc)+'<div><h4>'+V[0]+'</h4><p>'+V[1]+'</p><div class=tw-row style="margin-top:10px;gap:6px">'+
      (meta.bot?pill(meta.blocked?'bad':'ok','HTTP '+meta.bot.status+' for GPTBot')+pill('ok',num(meta.bot.ms)+' ms'):'')+pill(kb>500?'warn':'ok',kb+' KB HTML')+(shell?pill('bad','JavaScript-only content'):'')+'</div></div></div></div>'+
      '<div class=tw-stats><div class=tw-stat><b>'+num(wc)+'</b><span>Words AI can read</span></div><div class=tw-stat><b>'+(ratio*100).toFixed(1)+'%</b><span>Text-to-code ratio</span></div><div class=tw-stat><b>'+heads.length+'</b><span>Headings found</span></div><div class=tw-stat><b>'+types.length+'</b><span>Structured data types</span></div></div>'+
      '<div class=tw-2><div class=tw-box><div class=tw-h><span>What GPTBot reads</span><div class=tw-seg><button type=button aria-pressed=true data-v=r>Reader</button><button type=button aria-pressed=false data-v=m>Markdown</button></div></div><div data-p=r>'+
      (wc?'<div class=tw-reader>'+mdHtml(md.slice(0,60000))+'</div>':'<div class=tw-ghost><b>Nothing to read here</b>This is the whole page as AI crawlers receive it: an empty shell.</div>')+'</div><div data-p=m hidden>'+codeBox('page-as-seen-by-ai.md',md||'(empty)',1)+'</div></div>'+
      '<div class=tw-sticky style="display:flex;flex-direction:column;gap:16px"><div class=tw-box><h3>Diagnosis & fixes</h3>'+checks(C)+'</div><div class=tw-box><h3>Heading outline</h3>'+(heads.length?'<ul class=tw-outline>'+heads.slice(0,24).map(function(h){return '<li style="padding-left:'+((+h[0][1]-1)*12)+'px"><em>'+h[0]+'</em>'+esc(h[1])+'</li>';}).join('')+'</ul>':'<div class=tw-hint style=margin:0>No headings in the raw HTML.</div>')+'</div></div></div></div>';
    qa('[data-v]',res).forEach(function(b){b.addEventListener('click',function(){var m=b.getAttribute('data-v');qa('[data-v]',res).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});q('[data-p=r]',res).hidden=m!=='r';q('[data-p=m]',res).hidden=m!=='m';});});
    animRings(res);}
};

// ---------- 2. AI Crawler Firewall Scanner ----------
var BOTS=[['GPTBot','OpenAI','Trains ChatGPT models',0],['OAI-SearchBot','OpenAI','Powers ChatGPT search results',1],['ChatGPT-User','OpenAI','Opens pages live for ChatGPT users',1],['ClaudeBot','Anthropic','Trains Claude models',0],['Claude-SearchBot','Anthropic','Powers Claude search answers',1],['PerplexityBot','Perplexity','Builds the Perplexity answer index',1],
  ['Google-Extended','Google','Gemini training and grounding',0],['Applebot-Extended','Apple','Apple Intelligence training',0],['Meta-ExternalAgent','Meta','Meta AI and Llama training',0],['Amazonbot','Amazon','Alexa and Rufus answers',1],['CCBot','Common Crawl','Open dataset behind most LLMs',0],['Bytespider','ByteDance','Doubao and TikTok AI',0]];
function parseRobots(t){var g=[],cur=null,last='';String(t||'').split(/\r?\n/).forEach(function(line,i){var l=line.replace(/#.*/,'').trim(),m=l.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);if(!m)return;var k=m[1].toLowerCase(),v=m[2].trim();
  if(k==='user-agent'){if(!cur||last!=='ua'){cur={ua:[],rules:[]};g.push(cur);}cur.ua.push(v.toLowerCase());last='ua';}
  else if((k==='allow'||k==='disallow')&&cur){cur.rules.push({allow:k==='allow',path:v,line:i+1,raw:m[1]+': '+v});last='rule';}else last='x';});return g;}
function ruleLen(path,r){if(!r.path)return -1;var p=r.path,end=/\$$/.test(p);if(end)p=p.slice(0,-1);var re=new RegExp('^'+p.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+(end?'$':''));return re.test(path)?r.path.length:-1;}
function verdict(groups,bot,path){var tok=bot.toLowerCase(),gs=groups.filter(function(g){return g.ua.indexOf(tok)>-1;}),spec=gs.length>0;if(!spec)gs=groups.filter(function(g){return g.ua.indexOf('*')>-1;});
  var best=null,bl=-1;gs.forEach(function(g){g.rules.forEach(function(r){var l=ruleLen(path,r);if(l>bl||(l===bl&&l>-1&&r.allow&&best&&!best.allow)){bl=l;best=r;}});});
  return {allow:!best||best.allow,rule:best,spec:spec,group:gs.length>0};}
MOUNT.robots=function(el){
  el.innerHTML='<div class=tw-box><form class=tw-row novalidate><input class=tw-in name=u autocomplete=off spellcheck=false placeholder="yourbrand.com" aria-label="Domain"><input class=tw-in name=p style="flex:0 1 170px" value="/" aria-label="Path to test" placeholder="/blog/"><button class=tw-btn type=submit>'+I.shield+'Scan AI access</button></form><p class=tw-hint>We read your robots.txt live and replay the exact rule each AI crawler obeys (RFC 9309: most specific group, longest match, Allow wins ties).</p><div class=tw-msg></div></div><div class=tw-res></div>';
  var f=q('form',el),msg=q('.tw-msg',el),res=q('.tw-res',el);
  f.addEventListener('submit',function(e){e.preventDefault();var u=normUrl(f.u.value),b=q('button',f);msg.innerHTML='';if(!u){msg.innerHTML='<div class=tw-err>'+ERR.invalid_url+'</div>';return;}
    var o=new URL(u),path=(f.p.value.trim()||'/');if(path[0]!=='/')path='/'+path;f.u.value=o.hostname;f.p.value=path;busy(b,true,'Reading robots.txt…');
    grab(o.origin+'/robots.txt','browser').then(function(r){busy(b,false);if(!r.ok){msg.innerHTML='<div class=tw-err>'+errMsg(r)+'</div>';return;}
      var found=r.status<400&&!/text\/html/i.test(r.type)&&!/<html/i.test(r.body.slice(0,500));show(o.hostname,path,found?r.body:'',found,r.status);});});
  function show(host,path,txt,found,status){var g=parseRobots(txt),R=BOTS.map(function(b){return [b,verdict(g,b[0],path)];}),ok=R.filter(function(x){return x[1].allow;}).length,
    sb=R.filter(function(x){return x[0][3]&&!x[1].allow;}),st=sb.length?'bad':ok===BOTS.length?'ok':'warn';
    var head=!found?['No robots.txt found','Your server returns '+(status||'nothing')+' for /robots.txt, so every AI crawler can read your whole site. Add an explicit policy to stay in control.']:
      sb.length?['You’re hidden from AI search',sb.map(function(x){return x[0][0];}).join(', ')+' '+(sb.length>1?'are':'is')+' blocked: '+(sb.length>1?'they are':'it is')+' not allowed to read your pages.']:
      ok===BOTS.length?['Wide open to AI','All 12 major AI crawlers are allowed to read '+esc(path)+'.']:['Open to AI search','Every answer engine can reach you. '+(BOTS.length-ok)+' training crawler'+(BOTS.length-ok>1?'s are':' is')+' blocked, which only affects model training.'];
    var policy={};R.forEach(function(x){policy[x[0][0]]=x[1].allow;});
    res.innerHTML='<div class=tw-out><div class=tw-box><div class=tw-verdict>'+ring(Math.round(ok/BOTS.length*100)).replace(/<b>\d+<small>\/ 100<\/small><\/b>/,'<b>'+ok+'<small>of 12</small></b>')+'<div><h4>'+head[0]+'</h4><p>'+head[1]+'</p><div class=tw-row style="margin-top:10px;gap:6px">'+pill(found?'ok':'warn',found?'robots.txt found':'No robots.txt')+pill(st,ok+' / 12 bots allowed')+'<span class="tw-pill" style="box-shadow:inset 0 0 0 1px var(--border);color:var(--muted-foreground)">Path '+esc(path)+'</span></div></div></div></div>'+
      '<div class=tw-box><h3>AI crawlers on '+esc(host)+'</h3><div class=tw-bots>'+R.map(function(x){var b=x[0],v=x[1];return '<div class=tw-bot data-s='+(v.allow?'ok':'bad')+'><div class=i><b>'+b[0]+'</b><span>'+b[1]+' · '+b[2]+'</span><span>'+(v.rule?esc(v.rule.raw)+' · line '+v.rule.line:v.group?'No matching rule':'No rule, allowed by default')+(v.spec?'':' · via *')+'</span></div>'+pill(v.allow?'ok':'bad',v.allow?'Allowed':'Blocked')+'</div>';}).join('')+'</div></div>'+
      '<div class=tw-2><div class=tw-box><div class=tw-h><span>Build your AI policy</span><div class=tw-seg><button type=button data-pre=rec aria-pressed=false>Recommended</button><button type=button data-pre=all aria-pressed=false>Allow all</button><button type=button data-pre=train aria-pressed=false>Block training</button><button type=button data-pre=cur aria-pressed=true>Current</button></div></div><div class=tw-bots data-pol></div><p class=tw-hint data-pnote>Toggle each crawler. The snippet updates instantly.</p></div>'+
      '<div class=tw-sticky style="display:flex;flex-direction:column;gap:16px"><div data-snip></div>'+(found?'<details class=tw-box><summary style="cursor:pointer;font-size:13px;font-weight:600">Your current robots.txt</summary><div style="margin-top:12px">'+codeBox('robots.txt',txt.slice(0,12000))+'</div></details>':'')+'</div></div></div>';
    var pol=q('[data-pol]',res),snip=q('[data-snip]',res),note=q('[data-pnote]',res);
    var NOTE={rec:'Maximum AI visibility: every assistant can learn about you and cite you. Bytespider is blocked because it crawls aggressively and sends almost no traffic.',all:'Every AI crawler can read and learn from your whole site.',train:'You stay visible in ChatGPT, Claude and Perplexity answers while opting out of model training.',cur:'This mirrors what your live robots.txt allows today.'};
    function draw(){pol.innerHTML=BOTS.map(function(b){return '<div class=tw-bot data-s='+(policy[b[0]]?'ok':'bad')+'><div class=i><b>'+b[0]+'</b><span>'+b[1]+' · '+(b[3]?'AI search':'Training')+'</span></div><button type=button class=tw-sw role=switch aria-checked='+(!!policy[b[0]])+' aria-label="Allow '+b[0]+'" data-bot="'+b[0]+'"></button></div>';}).join('');
      var al=BOTS.filter(function(b){return policy[b[0]];}),bl=BOTS.filter(function(b){return !policy[b[0]];}),s='# AI crawler policy, generated with UseWok Free Tools\n# Paste this above your existing rules in /robots.txt\n';
      if(al.length)s+='\n'+al.map(function(b){return 'User-agent: '+b[0];}).join('\n')+'\nAllow: /\n';if(bl.length)s+='\n'+bl.map(function(b){return 'User-agent: '+b[0];}).join('\n')+'\nDisallow: /\n';
      snip.innerHTML=codeBox('robots.txt',s,1);}
    function preset(k){qa('[data-pre]',res).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pre')===k?'true':'false');});note.textContent=NOTE[k];
      BOTS.forEach(function(b){policy[b[0]]=k==='all'?true:k==='rec'?b[0]!=='Bytespider':k==='train'?!!b[3]:R.filter(function(x){return x[0]===b;})[0][1].allow;});draw();}
    qa('[data-pre]',res).forEach(function(b){b.addEventListener('click',function(){preset(b.getAttribute('data-pre'));});});
    pol.addEventListener('click',function(e){var s=e.target.closest('[data-bot]');if(!s)return;var k=s.getAttribute('data-bot');policy[k]=!policy[k];qa('[data-pre]',res).forEach(function(b){b.setAttribute('aria-pressed','false');});note.textContent='Custom policy.';draw();});
    preset('cur');animRings(res);firewall(host,path,res.firstElementChild);}
  // robots.txt is only a request: this opens the page as each crawler to see whether the server really answers it
  function firewall(host,path,out){var box=d.createElement('div');box.className='tw-box';box.innerHTML='<h3>What your server really answers</h3><p class=tw-hint>Opening the page as each crawler…</p>';out.insertBefore(box,out.children[1]);
    var U=[['GPTBot','gptbot'],['OAI-SearchBot','Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)'],['ClaudeBot','claudebot'],['PerplexityBot','perplexitybot']],page='https://'+host+path;
    Promise.all([grab(page,'browser')].concat(U.map(function(x){return grab(page,x[1]);}))).then(function(r){var h=r.shift();
      if(!h.ok||h.status>=400){q('p',box).textContent='The page does not answer a normal browser from our servers either, so its firewall cannot be judged.';return;}
      box.innerHTML='<h3>What your server really answers</h3>'+checks(r.map(function(x,i){var n=U[i][0],thin=x.ok&&x.status<400&&x.body.length<h.body.length*.2;
        return !x.ok||x.status>=400?{s:'bad',t:n+' is refused'+(x.ok?' (HTTP '+x.status+')':''),d:'A browser gets the page, this crawler does not. Look at your CDN or firewall bot rules.'}:thin?{s:'warn',t:n+' gets a much lighter page',d:'It receives less than a fifth of what a browser gets. It may be a challenge page.'}:{s:'ok',t:n+' gets the page',d:'HTTP '+x.status+' in '+(x.ms/1000).toFixed(1)+' s.'};}))+'<p class=tw-hint>Sent from our servers with each crawler’s name. A firewall that checks IP addresses can treat the real crawler differently.</p>';});}
};

// ---------- 3. llms.txt Generator & Validator ----------
function validateLlms(t){var L=String(t||'').replace(/\r/g,'').split('\n'),ne=L.filter(function(l){return l.trim();}),C=[];
  var h1=L.filter(function(l){return /^# \S/.test(l);}).length,first=ne[0]||'',bq=L.filter(function(l){return /^> \S/.test(l);}),h2=L.filter(function(l){return /^## \S/.test(l);}).length;
  var items=L.filter(function(l){return /^\s*[-*] /.test(l);}),good=items.filter(function(l){return /^\s*[-*] \[[^\]]+\]\(https?:\/\/[^)\s]+\)(:\s*\S.*)?\s*$/.test(l);}),bad=items.length-good.length;
  C.push(/^# \S/.test(first)?{s:'ok',t:'Starts with an H1 title',d:esc(first.slice(2,80))}:{s:'bad',t:'Missing the H1 title',d:'The very first line must be “# Your brand or project name”.'});
  if(h1>1)C.push({s:'warn',t:h1+' H1 titles',d:'The spec expects exactly one H1.'});
  C.push(bq.length?(bq[0].length<=320?{s:'ok',t:'Summary blockquote',d:'A short “> summary” tells models who you are in one breath.'}:{s:'warn',t:'Summary is long ('+(bq[0].length-2)+' chars)',d:'Keep the blockquote under 300 characters, the essentials only.'}):{s:'bad',t:'No summary blockquote',d:'Add a line starting with “> ” right after the title.'});
  C.push(h2?{s:'ok',t:h2+' section'+(h2>1?'s':''),d:'H2 sections group your key pages.'}:{s:'bad',t:'No H2 sections',d:'Group your links under “## Docs”, “## Product”… sections.'});
  C.push(!items.length?{s:'bad',t:'No links listed',d:'List your key pages as “- [Title](https://…): what it covers”.'}:bad?{s:'warn',t:bad+' malformed link line'+(bad>1?'s':''),d:'Use the exact format “- [Title](https://url): note” with absolute URLs.'}:{s:'ok',t:good.length+' well-formed links',d:'Every link uses an absolute URL and the Markdown list format.'});
  return C;}
MOUNT.llms=function(el){
  var st={site:'',name:'',summary:'',details:'',secs:[{n:'Product',l:[{t:'',u:'',d:''}]},{n:'Docs',l:[{t:'',u:'',d:''}]}],full:'',tab:'llms'};
  el.innerHTML='<div class=tw-2><div style="display:flex;flex-direction:column;gap:16px"><div class=tw-box><div class=tw-f><label class=tw-lbl>Your website</label><div class=tw-row><input class=tw-in data-k=site autocomplete=off spellcheck=false placeholder="yourbrand.com"><button type=button class="tw-btn s" data-auto>'+I.wand+'Auto-fill from my site</button></div><div class=tw-msg></div></div>'+
    '<div class=tw-f><label class=tw-lbl>Brand or project name</label><input class=tw-in data-k=name placeholder="UseWok"></div>'+
    '<div class=tw-f><label class=tw-lbl>Summary <span data-cnt>0 / 300</span></label><textarea class=tw-ta data-k=summary style=min-height:76px placeholder="UseWok helps brands get recommended by ChatGPT, Gemini and Perplexity with AI-optimized articles and brand mentions."></textarea></div>'+
    '<div class=tw-f><label class=tw-lbl>Details <span>optional</span></label><textarea class=tw-ta data-k=details style=min-height:76px placeholder="Who it is for, what makes it different, key facts and numbers…"></textarea></div></div>'+
    '<div class=tw-box><h3>Key pages</h3><div data-secs></div><button type=button class=tw-add data-addsec>'+I.plus+'Add section</button></div>'+
    '<div class=tw-box><h3>Validate a live file</h3><form class=tw-row data-live novalidate><input class=tw-in name=u autocomplete=off spellcheck=false placeholder="yourbrand.com"><button class="tw-btn s" type=submit>'+I.globe+'Check /llms.txt</button></form><div data-lres></div></div></div>'+
    '<div class=tw-sticky style="display:flex;flex-direction:column;gap:16px"><div class=tw-box><div class=tw-h><span>Preview</span><div class=tw-seg><button type=button data-tab=llms aria-pressed=true>llms.txt</button><button type=button data-tab=full aria-pressed=false>llms-full.txt</button></div></div><div data-prev></div></div><div class=tw-box><h3>Validation</h3><div data-val></div></div></div></div>';
  var secs=q('[data-secs]',el),prev=q('[data-prev]',el),val=q('[data-val]',el),msg=q('.tw-msg',el);
  function gen(){var s='# '+(st.name.trim()||'Your brand')+'\n\n'+(st.summary.trim()?'> '+st.summary.trim().replace(/\s*\n+\s*/g,' ')+'\n\n':'')+(st.details.trim()?st.details.trim()+'\n\n':'');
    st.secs.forEach(function(x){var ls=x.l.filter(function(l){return normUrl(l.u);});if(!x.n.trim()&&!ls.length)return;s+='## '+(x.n.trim()||'Pages')+'\n\n'+ls.map(function(l){return '- ['+(l.t.trim()||new URL(normUrl(l.u)).pathname)+']('+normUrl(l.u)+')'+(l.d.trim()?': '+l.d.trim():'');}).join('\n')+'\n\n';});return s.trim()+'\n';}
  function draw(){var t=gen();q('[data-cnt]',el).textContent=st.summary.trim().length+' / 300';
    qa('[data-tab]',el).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-tab')===st.tab?'true':'false');});
    if(st.tab==='llms')prev.innerHTML=codeBox('llms.txt',t,1);
    else prev.innerHTML=st.full?codeBox('llms-full.txt',st.full,1):'<div class=tw-ghost><b>Your full knowledge file</b>We fetch each key page, convert it to clean Markdown and stitch everything into llms-full.txt.<div style="margin-top:14px"><button type=button class=tw-btn data-full>'+I.file+'Build llms-full.txt</button></div></div>';
    val.innerHTML=checks(validateLlms(t));}
  function drawSecs(){secs.innerHTML=st.secs.map(function(x,i){return '<div class=tw-sec><div class=tw-sec__h><input class=tw-in style="height:34px;font-size:13px;font-weight:600" data-s='+i+' data-f=n value="'+esc(x.n)+'" placeholder="Section name"><button type=button class=tw-x data-delsec='+i+' aria-label="Remove section">'+I.trash+'</button></div>'+
    x.l.map(function(l,j){return '<div class=tw-link><input class=tw-in data-s='+i+' data-l='+j+' data-f=t value="'+esc(l.t)+'" placeholder="Page title"><input class="tw-in u" data-s='+i+' data-l='+j+' data-f=u value="'+esc(l.u)+'" placeholder="https://yourbrand.com/page"><button type=button class=tw-x data-del="'+i+','+j+'" aria-label="Remove link">'+I.no+'</button><input class="tw-in note" data-s='+i+' data-l='+j+' data-f=d value="'+esc(l.d)+'" placeholder="What this page covers (optional)"></div>';}).join('')+
    '<button type=button class=tw-add data-addl='+i+'>'+I.plus+'Add link</button></div>';}).join('');}
  el.addEventListener('input',function(e){var t=e.target,k=t.getAttribute('data-k');if(k){st[k]=t.value;if(k!=='site')st.full='';draw();return;}
    var s=t.getAttribute('data-s');if(s==null)return;var f=t.getAttribute('data-f'),l=t.getAttribute('data-l');if(l==null)st.secs[s].n=t.value;else st.secs[s].l[l][f]=t.value;st.full='';draw();});
  el.addEventListener('click',function(e){var t=e.target,b;
    if((b=t.closest('[data-tab]'))){st.tab=b.getAttribute('data-tab');draw();return;}
    if((b=t.closest('[data-addsec]'))){st.secs.push({n:'',l:[{t:'',u:'',d:''}]});drawSecs();draw();return;}
    if((b=t.closest('[data-addl]'))){st.secs[b.getAttribute('data-addl')].l.push({t:'',u:'',d:''});drawSecs();return;}
    if((b=t.closest('[data-delsec]'))){st.secs.splice(+b.getAttribute('data-delsec'),1);drawSecs();draw();return;}
    if((b=t.closest('[data-del]'))){var p=b.getAttribute('data-del').split(',');st.secs[p[0]].l.splice(+p[1],1);drawSecs();draw();return;}
    if((b=t.closest('[data-auto]'))){auto(b);return;}
    if((b=t.closest('[data-full]'))){full(b);}});
  function auto(b){var u=normUrl(st.site);msg.innerHTML='';if(!u){msg.innerHTML='<div class=tw-err>'+ERR.invalid_url+'</div>';return;}busy(b,true,'Reading your site…');
    grab(u,'browser').then(function(r){busy(b,false);if(!r.ok||r.status>=400){msg.innerHTML='<div class=tw-err>'+(r.ok?'Your homepage answered with HTTP '+r.status+'.':errMsg(r))+'</div>';return;}
      var doc=parseDoc(r.body),base=new URL(r.url),og=q('meta[property="og:site_name"]',doc),dm=q('meta[name="description" i]',doc);
      st.name=(og&&og.getAttribute('content'))||(doc.title||base.hostname).split(/\s[|–—·-]\s/)[0].trim();st.summary=((dm&&dm.getAttribute('content'))||'').trim();
      var seen={},groups={};qa('a[href]',doc).forEach(function(a){var h;try{h=new URL(a.getAttribute('href'),base);}catch(e){return;}if(h.hostname!==base.hostname||h.hash&&h.pathname===base.pathname)return;
        var p=h.pathname.replace(/\/$/,'')||'/',tx=a.textContent.replace(/\s+/g,' ').trim();if(seen[p]||p==='/'||tx.length<2||tx.length>60||/\.(png|jpe?g|svg|pdf|zip)$/i.test(p))return;seen[p]=1;
        var seg=p.split('/')[1]||'',g=/^(blog|articles?|news|guides?|resources)$/i.test(seg)?'Blog':/^(docs?|help|support|faq|api)$/i.test(seg)?'Docs':/^(pricing|plans|features?|product|solutions?|integrations?)$/i.test(seg)?'Product':/^(about|company|careers|contact|team|press)$/i.test(seg)?'Company':'Pages';
        (groups[g]=groups[g]||[]).push({t:tx,u:h.origin+h.pathname,d:''});});
      var order=['Product','Docs','Blog','Pages','Company'],ss=order.filter(function(g){return groups[g];}).map(function(g){return {n:g,l:groups[g].slice(0,6)};}).slice(0,4);
      if(ss.length)st.secs=ss;st.full='';q('[data-k=name]',el).value=st.name;q('[data-k=summary]',el).value=st.summary;q('[data-live] input',el).value=base.hostname;drawSecs();draw();});}
  function full(b){var links=[];st.secs.forEach(function(x){x.l.forEach(function(l){var u=normUrl(l.u);if(u)links.push({t:l.t,u:u});});});links=links.slice(0,12);
    if(!links.length){prev.insertAdjacentHTML('beforeend','<div class=tw-err>Add at least one page link first.</div>');return;}
    var done=0,parts=new Array(links.length);busy(b,true,'Fetching 0 / '+links.length+'…');
    function one(i){var l=links[i];return grab(l.u,'browser').then(function(r){var md='';if(r.ok&&r.status<400){var doc=parseDoc(r.body);qa('nav,header,footer,aside,form,[role=navigation]',doc).forEach(function(n){n.remove();});md=toMd(q('main',doc)||doc.body,r.url);}
      parts[i]='## '+(l.t||(doc&&doc.title)||l.u)+'\n\nSource: '+l.u+'\n\n'+(md.trim()||'_This page returned no readable content._');done++;b.lastChild.nodeValue='Fetching '+done+' / '+links.length+'…';});}
    var i=0;function worker(){if(i>=links.length)return Promise.resolve();var k=i++;return one(k).then(worker);}
    Promise.all([worker(),worker(),worker()]).then(function(){st.full='# '+(st.name.trim()||'Your brand')+'\n\n'+(st.summary.trim()?'> '+st.summary.trim()+'\n\n':'')+parts.join('\n\n---\n\n')+'\n';draw();});}
  q('[data-live]',el).addEventListener('submit',function(e){e.preventDefault();var f=e.target,u=normUrl(f.u.value),b=q('button',f),out=q('[data-lres]',el);if(!u){out.innerHTML='<div class=tw-err>'+ERR.invalid_url+'</div>';return;}
    var o=new URL(u).origin;f.u.value=new URL(u).hostname;busy(b,true,'Checking…');
    Promise.all([grab(o+'/llms.txt'),grab(o+'/llms-full.txt')]).then(function(r){busy(b,false);
      function ok(x){return x.ok&&x.status<400&&!/text\/html/i.test(x.type)&&!/^\s*<(!doctype|html)/i.test(x.body);}
      var a=r[0],c=r[1],h='<div class=tw-row style="gap:6px;margin:12px 0">'+pill(ok(a)?'ok':'bad','/llms.txt '+(ok(a)?'found':a.ok?(a.status<400?'serves HTML':'HTTP '+a.status):'unreachable'))+pill(ok(c)?'ok':'warn','/llms-full.txt '+(ok(c)?'found':'missing'))+'</div>';
      if(a.ok&&a.status<400&&!ok(a))h+='<div class=tw-err style=margin-bottom:12px>Your server returns an HTML page at /llms.txt (a common single-page app fallback). AI crawlers expect a plain Markdown file.</div>';
      if(ok(a))h+=checks(validateLlms(a.body))+'<div style="margin-top:12px">'+codeBox('llms.txt (live)',a.body.slice(0,20000))+'</div>';
      else h+='<p class=tw-hint style=margin:0>Generate yours on this page, then upload it to the root of your site so it lives at '+esc(o)+'/llms.txt.</p>';
      out.innerHTML=h;});});
  drawSecs();draw();
};

// ---------- 4. AI Answer Block Simulator ----------
var FILL=['very','really','basically','actually','simply','just','literally','truly','extremely','incredibly','in today’s world','in today\'s world','it is important to note','needless to say','at the end of the day','in order to','world-class','cutting-edge','revolutionary','best-in-class','game-changing','seamless'];
var STOP='what,which,when,where,who,whom,whose,why,how,does,do,is,are,was,were,the,a,an,of,to,in,on,for,and,or,with,your,my,best,can,should,vs,versus,than,that,this,it,be,from,about'.split(',');
// a dot inside a number or an address (2.4x, usewok.com) does not end a sentence
function sentences(t){return (t.match(/(?:[^.!?]|[.!?](?!["”’).!?]*(?:\s|$)))+(?:[.!?]+["”’)]*(?:\s+|$)|$)/g)||[]).map(function(s){return s.trim();}).filter(Boolean);}
MOUNT.answer=function(el){
  var st={type:'faq'};
  el.innerHTML='<div class=tw-2><div style="display:flex;flex-direction:column;gap:16px"><div class=tw-box><div class=tw-f><label class=tw-lbl>Question people ask AI</label><input class=tw-in data-q placeholder="What is generative engine optimization?"></div>'+
    '<div class=tw-f><label class=tw-lbl>Your answer paragraph <span data-wc>0 words</span></label><textarea class=tw-ta data-a style=min-height:170px placeholder="Generative engine optimization (GEO) is the practice of structuring content so AI assistants like ChatGPT, Gemini and Perplexity understand, trust and cite it in their answers…"></textarea><div class=tw-meter><i data-m></i></div><p class=tw-hint>The marker shows the 42-word sweet spot. AI answer blocks rarely quote more than 50 words.</p></div>'+
    '<div class=tw-row><div class=tw-f style="flex:1;min-width:180px"><label class=tw-lbl>Your site <span>optional</span></label><input class=tw-in data-site placeholder="yourbrand.com"></div><div class=tw-f><label class=tw-lbl>Schema type</label><div class=tw-seg><button type=button data-t=faq aria-pressed=true>FAQ answer</button><button type=button data-t=def aria-pressed=false>Definition</button></div></div></div></div>'+
    '<div class=tw-box><h3>Citation readiness</h3><div data-score></div></div></div>'+
    '<div class=tw-sticky style="display:flex;flex-direction:column;gap:16px"><div data-aio></div><div data-code></div></div></div>';
  var qi=q('[data-q]',el),ai=q('[data-a]',el),si=q('[data-site]',el);
  function eh(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function run(){var qs=qi.value.trim(),a=ai.value.trim().replace(/\s+/g,' '),W=a?a.split(' '):[],n=W.length,ss=sentences(a);
    q('[data-wc]',el).textContent=n+' word'+(n===1?'':'s');var m=q('[data-m]',el);m.style.width=Math.min(100,n/70*100)+'%';m.style.backgroundColor=n>=40&&n<=50?'var(--tw-ok)':n>=30&&n<=60?'var(--tw-warn)':n?'var(--tw-bad)':'transparent';
    // extracted block: whole sentences up to 50 words
    var blk=[],cnt=0;ss.forEach(function(s){var w=s.split(/\s+/).length;if(cnt+w<=50&&blk.length===ss.indexOf(s)){blk.push(s);cnt+=w;}});
    var block=blk.length?blk.join(' '):W.slice(0,50).join(' ')+(n>50?'…':''),rest=n>words(block)?a.slice(blk.length?blk.join(' ').length:W.slice(0,50).join(' ').length).trim():'';
    var host='';try{host=normUrl(si.value)?new URL(normUrl(si.value)).hostname:'';}catch(e){}
    q('[data-aio]',el).innerHTML='<div class=tw-aio><div class=tw-aio__h>'+I.spark+'AI Overview</div>'+(qs?'<div style="font-size:13px;color:var(--muted-foreground);margin-bottom:8px">'+esc(qs)+'</div>':'')+
      '<p>'+(a?esc(block):'<span style="color:var(--muted-foreground)">Your answer will be previewed here, exactly as an AI assistant would quote it.</span>')+'</p>'+(rest?'<p class=tw-cut style="margin-top:8px;font-size:13px">'+esc(rest)+'</p>':'')+
      '<span class=tw-aio__src>'+I.globe+esc(host||'yourbrand.com')+'</span></div>';
    // scoring
    var C=[],sc=0,first=ss[0]||'',fw=first.split(/\s+/).slice(0,16).join(' ');
    if(n>=40&&n<=50){sc+=30;C.push({s:'ok',t:n+' words, right in the sweet spot',d:'AI answer blocks quote 40 to 50 words. Yours fits without being cut.'});}
    else if(n>=30&&n<=60){sc+=18;C.push({s:'warn',t:n+' words, close to the sweet spot',d:n>50?'Trim '+(n-50)+' word'+(n-50>1?'s':'')+' so nothing important gets cut off.':'Add '+(40-n)+' word'+(40-n>1?'s':'')+' of concrete detail.'});}
    else{sc+=n?5:0;C.push({s:'bad',t:n?n+' words':'No answer yet',d:n>60?'Too long to be quoted whole. Lead with a 42-word answer, keep the rest for the next paragraph.':'Write a 40 to 50 word answer that stands on its own.'});}
    if(/\b(is|are|means|refers to|stands for|lets|helps|allows|is a|consists of|works by)\b/i.test(fw)){sc+=20;C.push({s:'ok',t:'Opens with a direct answer',d:'The first sentence defines or answers right away, the way AI likes to quote.'});}
    else{sc+=a?8:0;C.push({s:'warn',t:'No direct answer up front',d:'Start with “X is…” or “X helps…”. Models skip warm-up sentences.'});}
    var keys=qs.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,' ').split(/\s+/).filter(function(w){return w.length>2&&STOP.indexOf(w)<0;}),hit=keys.filter(function(k){return first.toLowerCase().indexOf(k)>-1;}).length;
    if(!keys.length){sc+=a?8:0;C.push({s:'warn',t:'Add the target question',d:'We check that your answer repeats the subject people actually search for.'});}
    else if(hit/keys.length>=.6){sc+=15;C.push({s:'ok',t:'Names the subject of the question',d:'Your first sentence mirrors the query, which makes the match obvious to AI.'});}
    else{sc+=hit?8:0;C.push({s:hit?'warn':'bad',t:'Subject missing from the first sentence',d:'Repeat “'+esc(keys.slice(0,3).join(' '))+'” in your opening line.'});}
    if(/\d/.test(a)){sc+=10;C.push({s:'ok',t:'Contains concrete facts',d:'Numbers, dates and percentages make a passage citable.'});}else{sc+=a?3:0;C.push({s:'warn',t:'No numbers or hard facts',d:'Add one figure (a price, a %, a year, a duration). AI favors verifiable claims.'});}
    var avg=ss.length?n/ss.length:0;
    if(avg&&avg<=22){sc+=10;C.push({s:'ok',t:'Short, quotable sentences',d:'Average of '+Math.round(avg)+' words per sentence.'});}else if(avg<=30){sc+=a?5:0;C.push({s:'warn',t:'Long sentences',d:'Average of '+Math.round(avg)+' words. Aim for 22 or fewer.'});}else{C.push({s:'bad',t:'Very long sentences',d:'Average of '+Math.round(avg)+' words. Split them up.'});}
    var lo=' '+a.toLowerCase()+' ',fl=FILL.filter(function(f){return lo.indexOf(' '+f+' ')>-1||lo.indexOf(' '+f+',')>-1;});
    if(!fl.length){sc+=a?10:0;C.push({s:'ok',t:'No filler or hype',d:'Neutral and factual, the tone AI assistants trust.'});}else{sc+=Math.max(0,10-3*fl.length);C.push({s:'warn',t:'Filler words: '+esc(fl.slice(0,4).join(', ')),d:'Cut them. They cost words and credibility.'});}
    if(/\b(we|our|us|I)\b/.test(a)){sc+=2;C.push({s:'warn',t:'Written in first person',d:'Use the brand name instead of “we”. AI quotes neutral, third-person statements.'});}else sc+=a?5:0;
    sc=Math.min(100,sc);var ratio=n?Math.round(n>42?42/n*100:n/42*100):0;
    q('[data-score]',el).innerHTML='<div class=tw-verdict style="margin-bottom:14px">'+ring(sc)+'<div><h4>'+(sc>=80?'Ready to be quoted':sc>=55?'Almost quotable':'Not quotable yet')+'</h4><p>Concision ratio '+ratio+'% · '+ss.length+' sentence'+(ss.length===1?'':'s')+' · '+n+' words</p></div></div>'+checks(C);animRings(el);
    // semantic block
    var term=qs.replace(/^(what|who)\s+(is|are)\s+(an?\s+|the\s+)?/i,'').replace(/[?.!]+$/,'').trim()||'Your term',bl=eh(block||'Your 42-word answer.'),code;
    if(st.type==='faq')code='<!-- UseWok answer block · '+words(block)+' words -->\n<div itemscope itemtype="https://schema.org/FAQPage">\n  <div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">\n    <h2 itemprop="name">'+eh(qs||'Your question?')+'</h2>\n    <div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">\n      <p itemprop="text">'+bl+'</p>\n    </div>\n  </div>\n</div>';
    else code='<!-- UseWok answer block · '+words(block)+' words -->\n<div itemscope itemtype="https://schema.org/DefinedTerm">\n  <h2 itemprop="name">'+eh(term.charAt(0).toUpperCase()+term.slice(1))+'</h2>\n  <p itemprop="description">'+bl+'</p>\n'+(host?'  <link itemprop="url" href="https://'+eh(host)+'/">\n':'')+'</div>';
    q('[data-code]',el).innerHTML=codeBox('answer-block.html',code,1);}
  el.addEventListener('input',run);
  qa('[data-t]',el).forEach(function(b){b.addEventListener('click',function(){st.type=b.getAttribute('data-t');qa('[data-t]',el).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});run();});});
  run();
};

// shared kit for the extra tool packs (tt-tools-edit.js, tt-tools-dist.js, tt-tools-schema.js)
function copyV(text,label){return '<button type=button class="tw-cv'+(label?' l':'')+'" data-copyv="'+esc(text)+'" aria-label="Copy"><span class=c>'+I.copy+'</span><span class=k>'+I.ok+'</span>'+(label?'<b>'+esc(label)+'</b>':'')+'</button>';}
function debounce(fn,ms){var t;return function(){clearTimeout(t);t=setTimeout(fn,ms||120);};}
window.ttTW={I:I,S:S,q:q,qa:qa,esc:esc,normUrl:normUrl,grab:grab,ERR:ERR,errMsg:errMsg,busy:busy,codeBox:codeBox,ring:ring,animRings:animRings,checks:checks,pill:pill,num:num,words:words,sentences:sentences,parseDoc:parseDoc,toMd:toMd,copyV:copyV,debounce:debounce,
  tools:TOOLS,mounts:MOUNT,plain:plain,parseRobots:parseRobots,verdict:verdict,redraw:function(){if(redraw)redraw();},
  add:function(tools,mounts){[].push.apply(TOOLS,tools);Object.keys(mounts).forEach(function(k){MOUNT[k]=mounts[k];});if(redraw)redraw();}};
if(window.ttPartsReady)boot();else d.addEventListener('tt-parts',boot);
})();
