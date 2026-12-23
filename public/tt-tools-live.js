(function(){
// Free tools with a design of their own: AI visibility, GEO score, citations, SERP snippet and ROI.
// The two that read live answers share one search form, which is also the form that asks for an email.
var T=window.ttTW;if(!T||T.mounts.geo)return;
var q=T.q,qa=T.qa,esc=T.esc,S=T.S,I=T.I;
var IC={search:S('<circle cx="8" cy="8" r="5.25"/><path d="M12 12l3.25 3.25"/>'),lock:S('<rect x="3.75" y="8" width="10.5" height="7.25" rx="2"/><path d="M6 8V5.75a3 3 0 0 1 6 0V8"/>'),mail:S('<rect x="2.25" y="3.75" width="13.5" height="10.5" rx="2"/><path d="M2.75 5l6.25 4.75L15.25 5"/>'),chev:S('<path d="M5 7l4 4 4-4"/>',1.75)};
var COUNTRIES=[['us','United States'],['gb','United Kingdom'],['fr','France'],['de','Germany'],['es','Spain'],['it','Italy'],['nl','Netherlands'],['ca','Canada'],['au','Australia'],['in','India'],['br','Brazil']];

function device(){var k='uw-tools-device',v='';try{v=localStorage.getItem(k)||'';if(!v){v=crypto.randomUUID();localStorage.setItem(k,v);}}catch(e){v=window.uwDev||(window.uwDev='nostore-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));}return v;}
function token(){try{return (window.ttToken&&window.ttToken())||localStorage.getItem('base44_access_token')||'';}catch(e){return '';}}
function post(path,body){var h={'content-type':'application/json'},t=token();if(t)h.authorization='Bearer '+t;
  return fetch('/api/free-tools/'+path,{method:'POST',headers:h,body:JSON.stringify(body)}).then(function(r){return r.json();}).catch(function(){return {error:'The connection was lost. Please try again.'};});}
function fav(d){return '<img class=ft-fav alt="" loading=lazy src="https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(d)+'">';}
function field(o){return '<div class=ft-row><label class=ft-field>'+(o.icon||'')+'<input class=tw-in name="'+o.name+'" type="'+(o.type||'text')+'" autocomplete="'+(o.auto||'off')+'" spellcheck=false maxlength="'+(o.max||200)+'" placeholder="'+esc(o.ph)+'" aria-label="'+esc(o.label)+'"></label><button class="tw-btn ft-go" type=submit>'+(o.bicon||IC.search)+'<span>'+esc(o.btn)+'</span></button></div>';}
function country(){return '<label class=ft-mini><span>Country</span><select class=tw-sel name=country>'+COUNTRIES.map(function(c){return '<option value='+c[0]+'>'+c[1]+'</option>';}).join('')+'</select></label>';}
function err(m){return '<div class=tw-err role=alert>'+esc(m)+'</div>';}
function working(form,on){var b=q('.ft-go',form);form.toggleAttribute('data-busy',on);qa('input,select,button',form).forEach(function(x){x.disabled=on;});
  if(on){b._h=b.innerHTML;b.innerHTML='<span class=tw-spin></span>';}else if(b._h){b.innerHTML=b._h;b._h=null;}}

// the steps card: each line gets its tick as the check moves on; the last one waits for the real answer
function steps(box,title,list){var k=0,t;
  function draw(){box.innerHTML='<div class="ft-card ft-steps" role=status><p>'+title+'</p><ol>'+list.map(function(s,i){return '<li data-s='+(i<k?'done':i===k?'on':'off')+'><i>'+(i<k?I.ok:i===k?'<span class=tw-spin></span>':'')+'</i>'+esc(s)+'</li>';}).join('')+'</ol></div>';}
  draw();t=setInterval(function(){if(k<list.length-1){k++;draw();}},4200);return function(){clearInterval(t);box.innerHTML='';};}

// what is shown once the free check is used: the same form asks for an email, then an account
var GATE={account:['Create a free account to continue','You have used every check available without an account.','Create a free account','/signup#access-signup-form'],
  plan:['You have used today’s checks','They come back tomorrow. A plan tracks your questions every day, automatically.','See the plans','/pricing'],
  busy:['Free checks are full for today','Every visitor shares a daily capacity and it has been reached. Come back tomorrow, or start tracking now.','See the plans','/pricing']};
function gate(box,kind,o){
  if(kind!=='email'){var g=GATE[kind]||GATE.busy;box.innerHTML='<div class="ft-card ft-gate"><span class=ft-lock>'+IC.lock+'</span><div><h3>'+g[0]+'</h3><p>'+g[1]+'</p></div><a class="tw-btn ft-go" href="'+g[3]+'">'+g[2]+I.arrow+'</a></div>';return;}
  box.innerHTML='<form class="ft-card ft-search ft-mail" novalidate><div class=ft-mailhd><span class=ft-lock>'+IC.lock+'</span><div><h3>Want to check more?</h3><p>Leave your email and more free checks open right away.</p></div></div>'+
    field({name:'email',type:'email',auto:'email',ph:'you@company.com',label:'Your email',btn:'Unlock more',bicon:IC.mail})+'<div class=ft-under><span>No password, no card.</span><a href="/privacy" target=_blank rel=noopener>How we use your email</a></div><div class=tw-msg></div></form>';
  var f=q('form',box);f.email.focus({preventScroll:true});
  f.addEventListener('submit',function(e){e.preventDefault();var m=q('.tw-msg',f),v=f.email.value.trim();m.innerHTML='';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.innerHTML=err('Enter a valid email address.');f.email.focus();return;}
    working(f,true);post('unlock',{email:v,device:device(),tool:o.tool,searched:o.searched}).then(function(r){working(f,false);
      if(r.gate){gate(box,r.gate,o);return;}if(r.error){m.innerHTML=err(r.error);return;}box.innerHTML='';o.retry();});});}

function live(el,o){
  el.innerHTML='<form class="ft-card ft-search" novalidate>'+field(o.field)+'<div class=ft-under><span>Try <button type=button class=ft-try>'+esc(o.example)+'</button></span><span>'+esc(o.note)+'</span></div><div class=ft-opts>'+(o.opts||'')+country()+'</div><div class=tw-msg></div></form><div data-gate></div><div class=ft-res data-out></div>';
  var f=q('form',el),msg=q('.tw-msg',f),g=q('[data-gate]',el),out=q('[data-out]',el),input=f[o.field.name];
  function run(){msg.innerHTML='';g.innerHTML='';var b=o.body(f);if(b.error){msg.innerHTML=err(b.error);input.focus();return;}
    b.tool=o.tool;b.device=device();b.country=f.country.value;working(f,true);var old=out.innerHTML,stop=steps(g,o.title(b),o.steps);
    post('run',b).then(function(r){stop();working(f,false);
      if(r.gate){gate(g,r.gate,{tool:o.tool,searched:input.value.slice(0,300),retry:run});out.innerHTML=old;return;}
      if(r.error){msg.innerHTML=err(r.error);return;}
      out.innerHTML=o.render(r.result);T.animRings(out);});}
  f.addEventListener('submit',function(e){e.preventDefault();run();});
  q('.ft-try',f).addEventListener('click',function(){input.value=o.example;run();});
  out.addEventListener('click',function(e){var b=e.target.closest('.ft-q>button');if(!b)return;var on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on);});}
function blocks(bs,mark){function x(s){s=esc(s);return mark?s.replace(new RegExp('('+esc(mark).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>'):s;}
  return bs.map(function(b){return b.h?'<h5>'+x(b.h)+'</h5>':b.p?'<p>'+x(b.p)+'</p>':b.table?'<p><em>Google shows a comparison table here.</em></p>':'<ul>'+b.items.map(function(i){return '<li>'+x(i)+'</li>';}).join('')+'</ul>';}).join('');}
function banner(t,p){var ws=!!document.querySelector('.ws2');return '<div class="ft-card ft-hot ft-banner"><div><h3>'+esc(t)+'</h3><p>'+esc(p)+'</p></div><a class=ft-dark href="'+(ws?'/workspace/market':'/signup#access-signup-form')+'">'+(ws?'Open Market':'Start tracking')+I.arrow+'</a></div>';}

// ---------- AI Visibility Checker ----------
function recommend(el){live(el,{tool:'recommend',example:'notion.so',note:'Live answers, about a minute',
  field:{name:'url',ph:'yourbrand.com',label:'Your website',btn:'Check my brand',icon:I.globe},
  opts:'<label class=ft-mini><span>What you sell <em>optional, sharper questions</em></span><input class=tw-in name=topic maxlength=80 placeholder="project management software"></label>',
  steps:['Reading your website','Writing the questions your buyers ask','Asking Google and reading its AI answers','Looking for your brand and who is cited instead'],
  title:function(b){return 'Checking <b>'+esc(b.url.replace(/^https?:\/\//,'').replace(/\/$/,''))+'</b>';},
  body:function(f){var u=T.normUrl(f.url.value);return u?{url:u,topic:f.topic.value.trim()}:{error:T.ERR.invalid_url};},
  render:function(r){var best=r.answers.map(function(a){return a.rank;}).filter(Boolean).sort(function(a,b){return a-b;})[0],top=r.sources[0];
    var h='<div class="ft-card ft-id">'+fav(r.domain)+'<div><h3>'+esc(r.brand)+'</h3><p>'+esc(r.domain)+'</p></div></div>'+
    '<div class=ft-metrics><div class="ft-card ft-hot"><span>AI answers that include you</span><b>'+(r.judged?r.present+' of '+r.judged:r.answered?'Unclear':'None yet')+'</b><small>'+(r.judged?(r.present?'Named in the text or cited as a source':'Not named, not cited'):r.answered?'The answers could only be read in part':'Google showed no AI answer for these questions')+'</small></div>'+
      '<div class=ft-card><span>Best Google position</span><b>'+(best?'#'+best:'Not in top 8')+'</b><small>'+(r.asked>1?'Across the same '+r.asked+' questions':'For the same question')+'</small></div>'+
      '<div class=ft-card><span>Most cited site</span><b class=ft-t>'+(top?fav(top.domain)+esc(top.domain):'No source')+'</b><small>'+(top?'In '+top.n+' of '+r.answered+' answers':'')+'</small></div>'+
      '<div class=ft-card><span>Sites cited instead</span><b>'+r.sources.length+(r.sources.length===8?'+':'')+'</b><small>Places worth being mentioned on</small></div></div>'+
    '<div class="ft-card ft-list"><h4>What your buyers ask</h4>'+r.answers.map(function(a,i){var p=!a.answered?['warn','No AI answer']:a.named?['ok','Named']:a.cited?['ok','Cited']:a.partial?['warn','Unclear']:['bad','Absent'];
      return '<div class=ft-q><button type=button aria-expanded='+(i===0)+'><span>'+esc(a.q)+'</span>'+T.pill(p[0],p[1])+IC.chev+'</button><div class=ft-ans>'+(a.answered?blocks(a.blocks,r.brand):'<p>Google answered this one with classic results only.</p>')+(a.refs.length?'<div class=ft-chips>'+a.refs.map(function(x){return '<span title="'+esc(x.title)+'">'+fav(x.domain)+esc(x.domain)+'</span>';}).join('')+'</div>':'')+'</div></div>';}).join('')+'</div>';
    if(r.sources.length)h+='<div class="ft-card ft-bars"><h4>Cited instead of you</h4>'+r.sources.map(function(s){return '<div><i style="width:'+Math.max(8,s.n/r.answered*100)+'%"></i>'+fav(s.domain)+'<span>'+esc(s.domain)+'</span><b>'+s.n+' of '+r.answered+'</b></div>';}).join('')+'</div>';
    return h+'<p class=ft-foot>A snapshot of '+r.asked+' question'+(r.asked>1?'s':'')+', read live.'+(r.tried>r.asked?' Google did not answer the other '+(r.tried-r.asked)+' in time.':'')+' Answers change from one search to the next. “Unclear” means part of the answer could not be read.</p>'+banner('Track '+r.domain+' every day','Your real questions, on every assistant, with the alerts and the fixes.');}});}

// ---------- AI Citation Finder ----------
var KIND=[[/youtube|vimeo|tiktok/,'Video'],[/reddit|quora|stackoverflow|stackexchange|producthunt|news\.ycombinator/,'Community'],[/g2\.com|capterra|trustpilot|getapp|softwareadvice|trustradius|gartner/,'Reviews'],[/wikipedia|wikidata/,'Encyclopedia'],[/forbes|pcmag|techradar|zdnet|cnet|nytimes|theverge|techcrunch|wired|businessinsider|reuters/,'Press'],[/linkedin|facebook|instagram|medium\.com|substack/,'Social']];
function kind(d){for(var i=0;i<KIND.length;i++)if(KIND[i][0].test(d))return KIND[i][1];return 'Website';}
function citations(el){live(el,{tool:'citations',example:'What is the best CRM for a small agency?',note:'Read live on Google',
  field:{name:'question',ph:'Ask what your buyers ask…',label:'A question',btn:'Find the sources',max:180},
  steps:['Asking Google your question','Opening its AI answer','Reading every cited source'],
  title:function(b){return 'Reading the answer to <b>'+esc(b.question)+'</b>';},
  body:function(f){var v=f.question.value.trim();return v.length<6?{error:'Type a full question, for example: what is the best CRM for a small agency?'}:{question:v};},
  render:function(r){if(!r.blocks.length)return '<div class="ft-card ft-id"><div><h3>No AI answer for this question today</h3><p>Google replied with classic results only. Questions starting with “best”, “how” or “which” trigger AI answers more often.</p></div></div>'+rank(r);
    var top=r.organic.map(function(x){return x.domain;}),both=r.refs.filter(function(x){return top.indexOf(x.domain)>-1;}).length,ks={};r.refs.forEach(function(x){var k=kind(x.domain);ks[k]=(ks[k]||0)+1;});
    return '<div class=ft-paper><article class=ft-card><span class=ft-eyebrow>'+I.spark+'AI answer, live</span><h3>'+esc(r.q)+'</h3><div class=ft-ans>'+blocks(r.blocks)+'</div></article>'+
      '<aside class=ft-card><h4>'+r.refs.length+' site'+(r.refs.length===1?'':'s')+' cited</h4><ol class=ft-refs>'+r.refs.map(function(x){return '<li>'+fav(x.domain)+'<div><b>'+esc(x.domain)+'</b><span>'+esc(x.title)+'</span></div><em>'+kind(x.domain)+'</em></li>';}).join('')+'</ol></aside></div>'+
      '<div class="ft-card ft-hot ft-insight"><b>'+both+' of '+r.refs.length+'</b><p>cited sites also rank in Google’s first results. '+(both<r.refs.length/2?'Ranking is not enough here: '+Object.keys(ks).sort(function(a,b){return ks[b]-ks[a];})[0].toLowerCase()+' pages carry the most weight.':'Ranking on Google is still the fastest way into this answer.')+'</p></div>'+rank(r)+banner('Get cited in answers like this one','UseWok finds the pages to be on, writes the content and tracks every citation.');}});}
function rank(r){return r.organic.length?'<div class="ft-card ft-list"><h4>First results on Google</h4><ol class=ft-refs>'+r.organic.map(function(x){return '<li>'+fav(x.domain)+'<div><b>'+esc(x.domain)+'</b><span>'+esc(x.title)+'</span></div><a href="'+esc(/^https?:/i.test(x.url)?x.url:'#')+'" target=_blank rel=noopener>Open</a></li>';}).join('')+'</ol></div>':'';}

// ---------- GEO Score Checker ----------
var ANSWER_BOTS=['OAI-SearchBot','ChatGPT-User','PerplexityBot','GPTBot','ClaudeBot'];
function audit(u){var o=new URL(u).origin;
  return Promise.all([T.grab(u,'gptbot'),T.grab(u,'browser'),T.grab(o+'/robots.txt'),T.grab(o+'/llms.txt'),T.grab(o+'/sitemap.xml')]).then(function(R){
    var bot=R[0],hum=R[1],page=bot.ok&&bot.status<400?bot:hum;if(!page.ok||page.status>=400)return {error:page.ok?'This page answered with HTTP '+page.status+'.':T.errMsg(page)};
    var txt=function(r){return r.ok&&r.status<400&&!/text\/html/i.test(r.type)&&!/^\s*<(!doctype|html)/i.test(r.body);};
    var doc=T.parseDoc(page.body),m=function(n){var e=q('meta[name="'+n+'" i],meta[property="'+n+'" i]',doc);return e?(e.getAttribute('content')||'').trim():'';};
    var ld=[],bad=0;qa('script[type="application/ld+json"]',doc).forEach(function(s){try{ld.push(JSON.parse(s.textContent));}catch(e){bad++;}});var L=JSON.stringify(ld),types=(L.match(/"@type":"([^"]+)"/g)||[]).map(function(x){return x.slice(9,-1);});
    var main=q('main,article',doc)||doc.body,md=T.toMd(main,page.url),text=T.plain(md),n=T.words(text),h2=qa('h2',doc).map(function(x){return x.textContent.trim();}),h1=qa('h1',doc).length;
    var paras=qa('p',main).map(function(p){return T.words(p.textContent);}),nums=(text.match(/\d[\d.,%]*/g)||[]).length,host=new URL(page.url).hostname.replace(/^www\./,'');
    var ext={};qa('a[href]',main).forEach(function(a){try{var h=new URL(a.getAttribute('href'),page.url);if(/^http/.test(h.protocol)&&h.hostname.replace(/^www\./,'').indexOf(host)<0)ext[h.hostname]=1;}catch(e){}});
    var qh=qa('h2,h3',doc).filter(function(h){return /\?$|^(how|what|why|when|which|who|can|is|are|does|do|should|comment|pourquoi|quel)/i.test(h.textContent.trim());}).length,title=(q('title',doc)||{textContent:''}).textContent.trim(),desc=m('description');
    var g=T.parseRobots(txt(R[2])?R[2].body:''),path=new URL(page.url).pathname,blocked=ANSWER_BOTS.filter(function(b){return !T.verdict(g,b,path).allow;}),noidx=/noindex/i.test(m('robots')+' '+(page.robots||''));
    var G=[['Access',[[bot.ok&&bot.status<400,8,'AI crawlers can open the page',bot.ok?'The server answers GPTBot with HTTP '+bot.status+'. Allow it in your firewall or CDN.':'The server does not answer GPTBot. Check your firewall.'],[!blocked.length,8,'robots.txt lets AI in','Blocked: '+blocked.join(', ')+'. Remove these rules from robots.txt.'],[!noidx,6,'The page can be indexed','A noindex tag hides this page. Remove it if the page should be found.'],[R[4].ok&&R[4].status<400&&/<(urlset|sitemapindex)/i.test(R[4].body)||/^sitemap:/im.test(txt(R[2])?R[2].body:''),3,'A sitemap is available','Publish /sitemap.xml or declare it in robots.txt.'],[txt(R[3]),2,'llms.txt is available','A low-priority extra: add an llms.txt file at the root of the site.']]],
      ['Content',[[n>=300,9,'Enough text without JavaScript',n+' words are readable without JavaScript. Aim for 300 or more in the raw HTML.'],[h1===1,4,'One clear main title',h1+' H1 found. Keep exactly one.'],[h2.length>=3,5,'Structured with subtitles',h2.length+' H2 found. Split the page into at least three titled sections.'],[qh>=2,6,'Subtitles that match questions',qh+' subtitle reads like a question. Rephrase two of them the way buyers ask.'],[paras.slice(0,4).some(function(w){return w>=25&&w<=75;}),7,'A direct answer near the top','Open with one paragraph of 25 to 75 words that answers the main question.'],[qa('ul li,ol li,table tr',main).length>=4,5,'Lists or tables','Turn a dense paragraph into a list or a comparison table.'],[nums/Math.max(n,1)*1000>=5,7,'Concrete figures',nums+' figures for '+n+' words. Add prices, dates, percentages.']]],
      ['Trust',[[/"author"/.test(L)||!!m('author')||!!q('[rel=author],[itemprop=author],.author',doc),6,'The author is named','Show who wrote the page, with a link to their profile.'],[/"date(Modified|Published)"/.test(L)||!!m('article:modified_time')||!!m('article:published_time')||!!q('time',doc),5,'The page is dated','Show a publication or update date in a <time> tag.'],[Object.keys(ext).length>=2,5,'Sources are linked',Object.keys(ext).length+' external site linked. Cite at least two sources.']]],
      ['Data',[[ld.length>0&&!bad,6,'Valid structured data',bad?bad+' JSON-LD block cannot be read. Fix its syntax.':'No JSON-LD found. Add one block that describes the page.'],[types.some(function(t){return /Organization|Article|Posting|Product|SoftwareApplication|FAQPage|LocalBusiness|WebSite/.test(t);}),4,'The entity is described','Add an Organization, Article or Product type.'],[title.length>=15&&title.length<=65&&desc.length>=70&&desc.length<=170,4,'Title and description fit','Title: '+title.length+' characters (15 to 65). Description: '+desc.length+' (70 to 170).']]]];
    var got=0,max=0;G=G.map(function(x){var a=0,b=0;x[1].forEach(function(c){b+=c[1];if(c[0])a+=c[1];});got+=a;max+=b;return {n:x[0],s:Math.round(a/b*100),c:x[1]};});
    return {url:page.url,host:host,score:Math.round(got/max*100),G:G};});}
function dial(s){return '<svg class=ft-dial viewBox="0 0 200 112" role=img aria-label="Score '+s+' out of 100"><path class=b d="M16 100a84 84 0 0 1 168 0" pathLength=100 /><path class=v d="M16 100a84 84 0 0 1 168 0" pathLength=100 style="stroke-dasharray:'+s+' 100"/><text x=100 y=92 text-anchor=middle>'+s+'</text></svg>';}
function geo(el){
  el.innerHTML='<form class="ft-card ft-search" novalidate>'+field({name:'url',ph:'yourbrand.com/page',label:'Page to grade',btn:'Grade this page',icon:I.globe,max:600})+'<div class=ft-under><span>Try <button type=button class=ft-try>stripe.com/payments</button></span><span>Works on any public page</span></div><div class=ft-opts><label class=ft-mini><span>Compare with <em>optional</em></span><input class=tw-in name=rival maxlength=600 placeholder="competitor.com/page" spellcheck=false></label></div><div class=tw-msg></div></form><div data-gate></div><div class=ft-res data-out></div>';
  var f=q('form',el),msg=q('.tw-msg',f),out=q('[data-out]',el),st=q('[data-gate]',el);
  f.addEventListener('submit',function(e){e.preventDefault();var u=T.normUrl(f.url.value),v=T.normUrl(f.rival.value);msg.innerHTML='';if(!u||(f.rival.value.trim()&&!v)){msg.innerHTML=err(T.ERR.invalid_url);return;}
    working(f,true);out.innerHTML='';var stop=steps(st,'Grading <b>'+esc(new URL(u).hostname)+'</b>',['Opening the page as GPTBot','Reading robots.txt, sitemap and llms.txt','Grading 18 signals']);
    Promise.all([audit(u),v?audit(v):null]).then(function(r){stop();working(f,false);if(r[0].error){msg.innerHTML=err(r[0].error);return;}if(r[1]&&r[1].error)msg.innerHTML=err('The compared page could not be read: '+r[1].error);out.innerHTML=show(r[0],r[1]&&!r[1].error?r[1]:null);},function(){stop();working(f,false);msg.innerHTML=err('This page could not be analysed.');});});
  q('.ft-try',f).addEventListener('click',function(){f.url.value='stripe.com/payments';f.requestSubmit();});
  function show(a,b){var miss=[];a.G.forEach(function(g){g.c.forEach(function(c){if(!c[0])miss.push(c);});});miss.sort(function(x,y){return y[1]-x[1];});var ok=18-miss.length;
    return '<div class="ft-geo'+(b?' is-vs':'')+'"><div class="ft-card ft-hot ft-score">'+dial(a.score)+'<h3>'+esc(a.host)+'</h3><p>'+ok+' of 18 signals passed</p></div>'+(b?'<div class="ft-card ft-score">'+dial(b.score)+'<h3>'+esc(b.host)+'</h3><p>'+(a.score===b.score?'Same score':a.score>b.score?'You are '+(a.score-b.score)+' points ahead':(b.score-a.score)+' points ahead of you')+'</p></div>':'')+
      '<div class="ft-card ft-cats">'+a.G.map(function(g,i){return '<div><span>'+g.n+'</span><b>'+g.s+'%'+(b?' <em>vs '+b.G[i].s+'%</em>':'')+'</b><i><u style="width:'+g.s+'%"></u></i></div>';}).join('')+'</div></div>'+
      (miss.length?'<div class="ft-card ft-list"><h4>Fix these first</h4><ol class=ft-fix>'+miss.slice(0,3).map(function(c){return '<li><b>'+esc(c[2])+'</b><span>'+esc(c[3])+'</span></li>';}).join('')+'</ol></div>':'')+
      '<div class=ft-metrics>'+a.G.map(function(g,gi){return '<div class="ft-card ft-list"><h4>'+g.n+'</h4><ul class=ft-sig>'+g.c.map(function(c,ci){var r=b&&b.G[gi].c[ci][0];return '<li data-s='+(c[0]?'ok':'bad')+'><i>'+(c[0]?I.ok:I.no)+'</i><div><b>'+esc(c[2])+'</b>'+(c[0]?'':'<span>'+esc(c[3])+'</span>')+'</div>'+(b?'<em>'+(r?'They pass':'They fail')+'</em>':'')+'</li>';}).join('')+'</ul></div>';}).join('')+'</div><p class=ft-foot>These are readable signals on the page, not a promise to be cited. The weights are our own.</p>'+banner('Fix it once, watch it work','UseWok checks these signals every day and tells you when an AI starts citing you.');}
}

// ---------- SERP Snippet Preview ----------
var ctx;function px(s,font){ctx=ctx||document.createElement('canvas').getContext('2d');ctx.font=font;return ctx.measureText(s).width;}
function cut(s,font,max){if(px(s,font)<=max)return s;while(s&&px(s+' ...',font)>max)s=s.slice(0,-1);return s.replace(/\s+\S*$/,'')+' ...';}
function serp(el){var mode='desktop';
  el.innerHTML='<div class=ft-serp><div class="ft-card ft-list"><h4>Your snippet</h4><form data-imp novalidate><div class=ft-row><input class=tw-in name=u placeholder="Import from a live page" aria-label="Page to import"><button class="tw-btn s" type=submit>Import</button></div><div class=tw-msg></div></form>'+
    '<div class=tw-f><label class=tw-lbl>Title <span data-ct></span></label><input class=tw-in data-k=t maxlength=200><div class=ft-meter><u data-mt></u></div></div><div class=tw-f><label class=tw-lbl>Description <span data-cd></span></label><textarea class=tw-ta data-k=d maxlength=500></textarea><div class=ft-meter><u data-md></u></div></div>'+
    '<div class=tw-f><label class=tw-lbl>Page address</label><input class=tw-in data-k=u></div><div class=tw-f><label class=tw-lbl>Keyword to highlight <span>optional</span></label><input class=tw-in data-k=k></div></div>'+
    '<div><div class=ft-tabs><button type=button data-m=desktop aria-pressed=true>Desktop</button><button type=button data-m=mobile aria-pressed=false>Mobile</button></div><div data-g></div><div class="ft-card ft-list"><h4>Checks</h4><div data-c></div></div><div data-code></div></div></div>';
  var D={t:'AI Visibility Checker: See if AI Recommends You',d:'Ask real buyer questions and see whether AI answers name your brand, or who they cite instead. Free check, live answers, no account needed.',u:'https://usewok.com/tools/ai-visibility-checker',k:'AI visibility'};
  qa('[data-k]',el).forEach(function(x){x.value=D[x.getAttribute('data-k')];});
  function v(k){return q('[data-k='+k+']',el).value.trim();}
  function draw(){var mob=mode==='mobile',tf='20px Arial, sans-serif',df='14px Arial, sans-serif',tm=mob?640:580,dm=mob?680:920,t=v('t')||'Your page title',ds=v('d')||'Your description appears here.',tw=Math.round(px(v('t'),tf)),dw=Math.round(px(v('d'),df)),u=T.normUrl(v('u'))||'https://yourbrand.com/',U=new URL(u),k=v('k');
    function hl(s){s=esc(s);return k?s.replace(new RegExp('('+esc(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<b>$1</b>'):s;}
    q('[data-ct]',el).textContent=tw+' / '+tm+' px';q('[data-cd]',el).textContent=dw+' / '+dm+' px';
    [['mt',tw/tm],['md',dw/dm]].forEach(function(x){var b=q('[data-'+x[0]+']',el);b.style.width=Math.min(100,x[1]*100)+'%';b.toggleAttribute('data-over',x[1]>1);});
    q('[data-g]',el).innerHTML='<div class=ft-google data-m='+mode+' data-tt-notr><div class=s>'+fav(U.hostname)+'<div><span>'+esc(U.hostname.replace(/^www\./,''))+'</span><small>'+esc(U.origin+(U.pathname==='/'?'':U.pathname.replace(/\/$/,'').replace(/\//g,' › ')))+'</small></div></div><h3>'+esc(cut(t,tf,tm))+'</h3><p>'+hl(cut(ds,df,dm))+'</p></div>';
    var has=!k||v('t').toLowerCase().indexOf(k.toLowerCase())>-1;
    q('[data-c]',el).innerHTML=T.checks([{s:tw>tm?'bad':tw<200?'warn':'ok',t:tw>tm?'The title is cut':tw<200?'The title is short':'The title fits',d:tw>tm?'Remove about '+Math.ceil((tw-tm)/9)+' characters.':tw<200?'You still have room to say what the page offers.':'It shows in full on '+mode+'.'},{s:dw>dm?'warn':dw<400?'warn':'ok',t:dw>dm?'The description is cut':dw<400?'The description is short':'The description fits',d:dw>dm?'Keep the useful part in the first '+Math.floor(dm/6.6)+' characters.':dw<400?'Add a benefit or a figure.':'It shows in full on '+mode+'.'},{s:has?'ok':'warn',t:has?'The keyword is in the title':'The keyword is missing from the title',d:'Google can rewrite any title or description. A clear, accurate one is kept more often.'}]);
    q('[data-code]',el).innerHTML=T.codeBox('meta.html','<title>'+esc(v('t'))+'</title>\n<meta name="description" content="'+esc(v('d'))+'">',1);}
  el.addEventListener('input',function(e){if(e.target.hasAttribute('data-k'))draw();});
  qa('.ft-tabs [data-m]',el).forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-m');qa('.ft-tabs [data-m]',el).forEach(function(x){x.setAttribute('aria-pressed',x===b);});draw();});});
  var f=q('[data-imp]',el);f.addEventListener('submit',function(e){e.preventDefault();var u=T.normUrl(f.u.value),m=q('.tw-msg',f),b=q('button',f);m.innerHTML='';if(!u){m.innerHTML=err(T.ERR.invalid_url);return;}b.disabled=true;
    T.grab(u).then(function(r){b.disabled=false;if(!r.ok||r.status>=400){m.innerHTML=err(r.ok?'This page answered with HTTP '+r.status+'.':T.errMsg(r));return;}var doc=T.parseDoc(r.body),d=q('meta[name=description i]',doc);q('[data-k=t]',el).value=(q('title',doc)||{textContent:''}).textContent.replace(/\s+/g,' ').trim();q('[data-k=d]',el).value=d?d.getAttribute('content')||'':'';q('[data-k=u]',el).value=r.url;draw();});});
  draw();}

// ---------- AI Search ROI Calculator ----------
function roi(el){var CUR={USD:'$',EUR:'€',GBP:'£'},c='USD';
  var F=[['Demand',[['q','Buyer questions asked to AI per month',20000,'n'],['now','Answers naming you today',5,'%'],['goal','Answers naming you, target',25,'%']]],['Conversion',[['ctr','Readers who visit your site',4,'%'],['cv','Visitors who become customers',2,'%'],['val','Revenue per customer',900,'c'],['cost','Monthly budget',169,'c']]]];
  el.innerHTML='<div class=ft-calc><div class="ft-card ft-list"><div class=tw-f><label class=tw-lbl>Currency</label><select class=tw-sel data-cur>'+Object.keys(CUR).map(function(k){return '<option value='+k+'>'+CUR[k]+' '+k+'</option>';}).join('')+'</select></div>'+F.map(function(g){return '<fieldset><legend>'+g[0]+'</legend><div class=ft-two>'+g[1].map(function(x){return '<div class=tw-f><label class=tw-lbl for="roi-'+x[0]+'">'+x[1]+'</label><span class=ft-unit data-u='+x[3]+'><input class=tw-in id="roi-'+x[0]+'" data-k='+x[0]+' type=number inputmode=decimal min=0 value='+x[2]+'></span></div>';}).join('')+'</div></fieldset>';}).join('')+'<div class=ft-sum data-sum></div></div><div class=ft-tot data-tot></div></div><p class=ft-foot>An estimate from your own numbers, not a forecast. The starting values are examples, replace them with yours.</p>';
  function n(k){var i=q('[data-k='+k+']',el),v=Math.max(0,+i.value||0);return i.parentNode.getAttribute('data-u')==='%'?Math.min(100,v)/100:v;}
  function f(v,d){return v.toLocaleString('en-US',{maximumFractionDigits:d||0});}
  function draw(){qa('.ft-unit',el).forEach(function(u){var k=u.getAttribute('data-u');u.setAttribute('data-s',k==='c'?CUR[c]:k==='%'?'%':'');});
    var vis=n('q')*Math.max(0,n('goal')-n('now'))*n('ctr'),cust=vis*n('cv'),rev=cust*n('val'),cost=n('cost'),net=rev-cost,be=n('cv')*n('val')*n('ctr')*n('q'),need=be?cost/be*100:0,M=function(v){return (v<0?'-':'')+CUR[c]+f(Math.abs(v));};
    q('[data-tot]',el).innerHTML=[['Extra revenue',M(rev),'Per month, at your target'],['Return on investment',cost?f(net/cost*100)+'%':'No budget','Net gain divided by budget'],['New customers',f(cust,1),'Per month'],['Extra visits',f(vis),'Per month from AI answers']].map(function(x){return '<div class="ft-card ft-hot"><span>'+x[0]+'</span><b>'+x[1]+'</b><small>'+x[2]+'</small></div>';}).join('');
    q('[data-sum]',el).innerHTML='<h4>Summary</h4><div><span>Extra revenue</span><b>'+M(rev)+'</b></div><div><span>Budget</span><b>'+M(cost)+'</b></div><div><span>Break-even</span><b>'+(be?'+'+f(need,1)+' points of visibility':'Not reachable')+'</b></div><div class=t><span>Net gain</span><b>'+M(net)+'</b></div>';}
  el.addEventListener('input',draw);q('[data-cur]',el).addEventListener('change',function(e){c=e.target.value;draw();});draw();}

T.add([],{recommend:recommend,geo:geo,citations:citations,serp:serp,roi:roi});
})();
