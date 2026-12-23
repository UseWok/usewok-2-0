(function(){
// Free Tools, category 4: technical authority signals & structured data (tools 16 to 20).
var T=window.ttTW;if(!T)return;
var d=document,q=T.q,qa=T.qa,esc=T.esc,S=T.S,I=T.I;
var IC={
  braces:S('<path d="M6.25 2.75c-1.5 0-2 .75-2 2v2c0 1-.5 1.75-1.5 2.25 1 .5 1.5 1.25 1.5 2.25v2c0 1.25.5 2 2 2M11.75 2.75c1.5 0 2 .75 2 2v2c0 1 .5 1.75 1.5 2.25-1 .5-1.5 1.25-1.5 2.25v2c0 1.25-.5 2-2 2"/>'),
  faq:S('<rect x="2.25" y="2.75" width="13.5" height="4.5" rx="1.5"/><rect x="2.25" y="10.75" width="13.5" height="4.5" rx="1.5"/><path d="M12 4.25l1 1 1-1M12 12.25l1 1 1-1"/>'),
  link:S('<path d="M7.5 10.5a3 3 0 0 0 4.24 0l2.5-2.5a3 3 0 0 0-4.24-4.24l-.75.75"/><path d="M10.5 7.5a3 3 0 0 0-4.24 0l-2.5 2.5a3 3 0 0 0 4.24 4.24l.75-.75"/><path d="M14.5 14.5l1.5 1.5"/>'),
  card:S('<rect x="2.25" y="3.25" width="13.5" height="11.5" rx="2"/><path d="M2.25 10.25l3.5-3 3 2.5 2.5-2 4.5 3.5"/><circle cx="11.75" cy="6.5" r="1"/>'),
  clock:S('<circle cx="9" cy="9" r="6.75"/><path d="M9 5.25V9l2.5 1.5"/>'),
  up:S('<path d="M5 11l4-4 4 4"/>',1.75),down:S('<path d="M5 7l4 4 4-4"/>',1.75)
};
function seg(name,opts,on){return '<div class=tw-seg role=group aria-label="'+esc(name)+'">'+opts.map(function(o){return '<button type=button data-'+name+'="'+o[0]+'" aria-pressed='+(o[0]===on)+'>'+esc(o[1])+'</button>';}).join('')+'</div>';}
function segOn(el,name,v){qa('[data-'+name+']',el).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-'+name)===v?'true':'false');});}
function absOk(u){return /^https:\/\/[^\s/]+\.[^\s/]+/i.test(u||'');}
function host(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}}
function meta(doc,k){var m=q('meta[property="'+k+'"],meta[name="'+k+'" i]',doc);return m?(m.getAttribute('content')||'').trim():'';}
function absU(u,base){try{return u?new URL(u,base).href:'';}catch(e){return u;}}
function jsonPos(err,src){var m=String(err.message).match(/line (\d+) column (\d+)/i);if(m)return {l:+m[1],c:+m[2]};m=String(err.message).match(/position (\d+)/i);if(!m)return null;var p=+m[1],pre=src.slice(0,p).split('\n');return {l:pre.length,c:pre[pre.length-1].length+1};}

// ---------- 16. JSON-LD TechArticle & mentions generator ----------
function mountJsonld(el){
  var st={type:'TechArticle',f:{},about:[{n:'',u:''}],mentions:[{n:'',u:''}],cites:[{n:'',u:''}]};
  var F=[['headline','Headline','How we got cited by ChatGPT in 30 days'],['description','Description','What we changed on 40 articles to be quoted by AI assistants.'],['url','Article URL','https://yourbrand.com/blog/cited-by-chatgpt'],['image','Image URL (1200 × 630+)','https://yourbrand.com/og/cited.png'],
    ['datePublished','Published','',1],['dateModified','Last updated','',1],['author','Author name','Antoine Valton'],['authorUrl','Author profile URL','https://www.linkedin.com/in/…'],['org','Publisher','UseWok'],['orgUrl','Publisher URL','https://usewok.io'],['logo','Publisher logo URL','https://usewok.io/logo.png'],['keywords','Keywords','AI visibility, GEO, ChatGPT'],['lang','Language','en']];
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-f><label class=tw-lbl>Start from a live page <span>optional</span></label><div class=tw-row><input class=tw-in data-src placeholder="yourbrand.com/blog/post" spellcheck=false><button type=button class="tw-btn s" data-auto>'+I.wand+'Auto-fill</button></div><div class=tw-msg></div></div>'+
    '<div class=tw-f><label class=tw-lbl>Schema type</label>'+seg('ty',[['TechArticle','TechArticle'],['BlogPosting','BlogPosting'],['Article','Article']],'TechArticle')+'</div>'+
    '<div class=tw-fg>'+F.map(function(x){return '<div class=tw-f'+(x[0]==='headline'||x[0]==='description'?' style="grid-column:1/-1"':'')+'><label class=tw-lbl>'+x[1]+(x[0]==='headline'?' <span data-hl>0 / 110</span>':'')+'</label><input class=tw-in data-f="'+x[0]+'"'+(x[3]?' type=date':'')+' placeholder="'+esc(x[2])+'" spellcheck=false></div>';}).join('')+
    '<div class=tw-f data-lvl><label class=tw-lbl>Proficiency level</label>'+seg('lv',[['Beginner','Beginner'],['Expert','Expert']],'Beginner')+'</div></div></div>'+
    ['about','mentions','cites'].map(function(k){var L={about:['About','The main entities the article is about. Link each one to Wikipedia or Wikidata.','Generative engine optimization','https://en.wikipedia.org/wiki/…'],mentions:['Mentions','Brands, tools and people named in the article. This is how AI links them to you.','ChatGPT','https://en.wikipedia.org/wiki/ChatGPT'],cites:['Citations','Studies and sources you quote.','Ahrefs study on AI Overviews','https://ahrefs.com/blog/…']}[k];
      return '<div class=tw-box><h3>'+L[0]+'</h3><p class=tw-hint style="margin:-6px 0 10px">'+L[1]+'</p><div data-list="'+k+'"></div><button type=button class=tw-add data-addr="'+k+'" data-ph="'+esc(L[2])+'|'+esc(L[3])+'">'+I.plus+'Add</button></div>';}).join('')+
    '</div><div class="tw-sticky tw-col"><div data-code></div><div class=tw-box><h3>Live validation</h3><div data-val></div></div><details class=tw-box><summary style="cursor:pointer;font-size:13px;font-weight:600">Validate any JSON-LD</summary><textarea class="tw-ta mono" data-chk style="margin-top:12px;min-height:140px" placeholder="Paste a <script type=&quot;application/ld+json&quot;> block or raw JSON…"></textarea><div data-chkres style=margin-top:10px></div></details></div></div>';
  function rows(k){var ph=q('[data-addr='+k+']',el).getAttribute('data-ph').split('|');q('[data-list='+k+']',el).innerHTML=st[k].map(function(r,i){return '<div class=tw-ent><input class=tw-in data-r="'+k+'" data-i='+i+' data-p=n value="'+esc(r.n)+'" placeholder="'+esc(ph[0])+'"><input class=tw-in data-r="'+k+'" data-i='+i+' data-p=u value="'+esc(r.u)+'" placeholder="'+esc(ph[1])+'" spellcheck=false><button type=button class=tw-x data-rm="'+k+','+i+'" aria-label=Remove>'+I.no+'</button></div>';}).join('');}
  function obj(){var f=st.f,o={'@context':'https://schema.org','@type':st.type};
    if(f.headline)o.headline=f.headline;if(f.description)o.description=f.description;if(f.image)o.image=[f.image];
    if(f.datePublished)o.datePublished=f.datePublished;if(f.dateModified||f.datePublished)o.dateModified=f.dateModified||f.datePublished;
    if(f.url){o.mainEntityOfPage={'@type':'WebPage','@id':f.url};o.url=f.url;}
    if(f.author){o.author={'@type':'Person',name:f.author};if(f.authorUrl){o.author.url=f.authorUrl;o.author.sameAs=[f.authorUrl];}}
    if(f.org){o.publisher={'@type':'Organization',name:f.org};if(f.orgUrl)o.publisher.url=f.orgUrl;if(f.logo)o.publisher.logo={'@type':'ImageObject',url:f.logo};}
    if(st.type==='TechArticle')o.proficiencyLevel=st.lv||'Beginner';
    var ent=function(r,ty){var x={'@type':ty,name:r.n.trim()};if(r.u.trim())x.sameAs=r.u.trim();return x;};
    var ab=st.about.filter(function(r){return r.n.trim();}).map(function(r){return ent(r,'Thing');}),mn=st.mentions.filter(function(r){return r.n.trim();}).map(function(r){return ent(r,'Thing');}),ci=st.cites.filter(function(r){return r.n.trim()||r.u.trim();}).map(function(r){var x={'@type':'CreativeWork'};if(r.n.trim())x.name=r.n.trim();if(r.u.trim())x.url=r.u.trim();return x;});
    if(ab.length)o.about=ab;if(mn.length)o.mentions=mn;if(ci.length)o.citation=ci;
    if(f.keywords)o.keywords=f.keywords.split(/\s*,\s*/).filter(Boolean).join(', ');if(f.lang)o.inLanguage=f.lang;return o;}
  function checks(o){var C=[],h=o.headline||'';
    C.push(!h?{s:'bad',t:'Missing headline',d:'Required for every Article type.'}:h.length>110?{s:'warn',t:'Headline is '+h.length+' characters',d:'Keep it under 110, Google truncates longer ones.'}:{s:'ok',t:'Headline',d:h.length+' characters'});
    C.push(!o.image?{s:'bad',t:'No image',d:'Add a 1200 × 630 or larger image. Required for rich results.'}:absOk(o.image[0])?{s:'ok',t:'Image URL is absolute',d:'Served over HTTPS.'}:{s:'bad',t:'Image URL must be absolute HTTPS',d:'Start it with https://'});
    C.push(o.datePublished?{s:'ok',t:'Dates in ISO 8601',d:'Published '+o.datePublished+(o.dateModified!==o.datePublished?' · updated '+o.dateModified:'')}:{s:'warn',t:'No publication date',d:'AI engines weigh freshness. Add datePublished and dateModified.'});
    C.push(o.author?{s:o.author.url?'ok':'warn',t:'Author: '+o.author.name,d:o.author.url?'Linked to a profile, a strong E-E-A-T signal.':'Add a profile URL so the author becomes a known entity.'}:{s:'bad',t:'No author',d:'Name a real person. Anonymous articles are cited less.'});
    C.push(o.publisher?{s:o.publisher.logo?'ok':'warn',t:'Publisher: '+o.publisher.name,d:o.publisher.logo?'Logo included.':'Add the publisher logo.'}:{s:'warn',t:'No publisher',d:'Tie the article to your Organization entity.'});
    C.push(o.about?{s:o.about.every(function(x){return x.sameAs;})?'ok':'warn',t:o.about.length+' “about” entit'+(o.about.length>1?'ies':'y'),d:o.about.every(function(x){return x.sameAs;})?'Each one is linked with sameAs.':'Add a Wikipedia or Wikidata sameAs to each entity.'}:{s:'bad',t:'No “about” property',d:'The property AEO crawlers read first to know the article’s topic.'});
    C.push(o.mentions?{s:'ok',t:o.mentions.length+' mention'+(o.mentions.length>1?'s':''),d:'Named entities that AI can connect to your brand.'}:{s:'warn',t:'No “mentions”',d:'List the brands, tools and people you name in the text.'});
    C.push(o.citation?{s:'ok',t:o.citation.length+' citation'+(o.citation.length>1?'s':''),d:'Sources make your claims verifiable.'}:{s:'warn',t:'No “citation”',d:'Reference the studies you quote.'});
    var bad=[].concat(o.about||[],o.mentions||[]).filter(function(x){return x.sameAs&&!/^https?:\/\//.test(x.sameAs);}).length;if(bad)C.push({s:'bad',t:bad+' invalid sameAs URL'+(bad>1?'s':''),d:'sameAs must be a full URL.'});
    return C;}
  function draw(){var o=obj(),code='<script type="application/ld+json">\n'+JSON.stringify(o,null,2)+'\n</script>';
    q('[data-hl]',el).textContent=(st.f.headline||'').length+' / 110';q('[data-lvl]',el).hidden=st.type!=='TechArticle';
    var ok=true;try{JSON.parse(JSON.stringify(o));}catch(e){ok=false;}
    q('[data-code]',el).innerHTML='<div class=tw-box><div class=tw-h><span>Paste in your &lt;head&gt;</span>'+T.pill(ok?'ok':'bad',ok?'Valid JSON':'Syntax error')+'</div>'+T.codeBox('article-schema.html',code,1)+'</div>';
    q('[data-val]',el).innerHTML=T.checks(checks(o));}
  function chk(){var v=q('[data-chk]',el).value.trim(),out=q('[data-chkres]',el);if(!v){out.innerHTML='';return;}
    var raw=v.replace(/^\s*<script[^>]*>/i,'').replace(/<\/script>\s*$/i,'').trim(),o;
    try{o=JSON.parse(raw);}catch(e){var p=jsonPos(e,raw);out.innerHTML=T.checks([{s:'bad',t:'Syntax error'+(p?' at line '+p.l+', column '+p.c:''),d:esc(String(e.message).replace(/^JSON\.parse:\s*/,''))}]);return;}
    var list=[].concat(o['@graph']||o),C=[{s:'ok',t:'Valid JSON',d:list.length+' object'+(list.length>1?'s':'')}];
    list.forEach(function(x){if(!x||typeof x!=='object')return;var ty=[].concat(x['@type']||'?').join(', ');
      if(!o['@context']&&!x['@context'])C.push({s:'bad',t:ty+': missing @context',d:'Add "@context": "https://schema.org".'});
      if(/Article|BlogPosting|NewsArticle/.test(ty))[].push.apply(C,checks(x).filter(function(c){return c.s!=='ok';}).map(function(c){c.t=ty+': '+c.t;return c;}));
      if(/FAQPage/.test(ty)){var me=[].concat(x.mainEntity||[]);C.push(me.length&&me.every(function(m){return m['@type']==='Question'&&m.acceptedAnswer&&m.acceptedAnswer.text;})?{s:'ok',t:'FAQPage: '+me.length+' questions',d:'Every question has an accepted answer.'}:{s:'bad',t:'FAQPage structure',d:'Each mainEntity must be a Question with acceptedAnswer.text.'});}});
    out.innerHTML=T.checks(C);}
  el.addEventListener('input',function(e){var t=e.target,k;
    if((k=t.getAttribute('data-f'))){st.f[k]=t.value.trim();draw();return;}
    if((k=t.getAttribute('data-r'))){st[k][+t.getAttribute('data-i')][t.getAttribute('data-p')]=t.value;draw();return;}
    if(t.hasAttribute('data-chk'))chk();});
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-ty]'))){st.type=b.getAttribute('data-ty');segOn(el,'ty',st.type);draw();return;}
    if((b=e.target.closest('[data-lv]'))){st.lv=b.getAttribute('data-lv');segOn(el,'lv',st.lv);draw();return;}
    if((b=e.target.closest('[data-addr]'))){var k=b.getAttribute('data-addr');if(st[k].length<15){st[k].push({n:'',u:''});rows(k);}return;}
    if((b=e.target.closest('[data-rm]'))){var p=b.getAttribute('data-rm').split(',');st[p[0]].splice(+p[1],1);if(!st[p[0]].length)st[p[0]].push({n:'',u:''});rows(p[0]);draw();return;}
    if((b=e.target.closest('[data-auto]')))auto(b);});
  function auto(b){var u=T.normUrl(q('[data-src]',el).value),msg=q('.tw-msg',el);msg.innerHTML='';if(!u){msg.innerHTML='<div class=tw-err>'+T.ERR.invalid_url+'</div>';return;}T.busy(b,true,'Reading the page…');
    T.grab(u,'browser').then(function(r){T.busy(b,false);if(!r.ok||r.status>=400){msg.innerHTML='<div class=tw-err>'+(r.ok?'The page answered with HTTP '+r.status+'.':T.errMsg(r))+'</div>';return;}
      var doc=T.parseDoc(r.body),base=r.url,set=function(k,v){if(!v)return;st.f[k]=v;q('[data-f='+k+']',el).value=v;};
      set('headline',meta(doc,'og:title')||(doc.title||'').trim());set('description',meta(doc,'og:description')||meta(doc,'description'));set('url',meta(doc,'og:url')||base);set('image',absU(meta(doc,'og:image'),base));
      var dp=(meta(doc,'article:published_time')||'').slice(0,10),dm=(meta(doc,'article:modified_time')||meta(doc,'og:updated_time')||'').slice(0,10);set('datePublished',dp);set('dateModified',dm);
      set('author',meta(doc,'author')||meta(doc,'article:author'));set('org',meta(doc,'og:site_name'));set('orgUrl',new URL(base).origin);set('lang',(doc.documentElement.getAttribute('lang')||'').slice(0,5));
      var ic=q('link[rel~="apple-touch-icon"],link[rel~="icon"]',doc);if(ic)set('logo',absU(ic.getAttribute('href'),base));set('keywords',meta(doc,'keywords'));
      var wk=[],seen={};qa('a[href*="wikipedia.org/wiki/"]',doc).forEach(function(a){var h=absU(a.getAttribute('href'),base),n=a.textContent.replace(/\s+/g,' ').trim();if(!n||seen[h]||n.length>60)return;seen[h]=1;wk.push({n:n,u:h});});
      if(wk.length){st.mentions=wk.slice(0,10);rows('mentions');}draw();
      msg.innerHTML='<p class=tw-hint>Filled from the page'+(wk.length?', with '+wk.length+' Wikipedia link'+(wk.length>1?'s':'')+' as mentions':'')+'. Add the “about” entities yourself: they are the heart of the markup.</p>';});}
  ['about','mentions','cites'].forEach(rows);draw();
}

// ---------- 17. AEO FAQ schema accordion builder ----------
function mountFaq(el){
  var st={L:[{q:'What is generative engine optimization?',a:'Generative engine optimization (GEO) is the practice of structuring content so AI assistants like ChatGPT, Gemini and Perplexity understand, trust and cite it in their answers.'},{q:'How long does it take to appear in AI answers?',a:'Most brands see their first AI citations within 30 to 60 days after publishing answer-first pages and earning mentions on sources the models already read.'}],fmt:'json'};
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-h><span>Questions & answers <em class=tw-wc data-n></em></span><button type=button class="tw-btn s sm" data-add>'+I.plus+'Add a question</button></div><div data-rows></div></div>'+
    '<details class=tw-box><summary style="cursor:pointer;font-size:13px;font-weight:600">Import from text</summary><textarea class=tw-ta data-imp style="margin-top:12px;min-height:120px" placeholder="Q: What is GEO?&#10;A: Generative engine optimization is…&#10;&#10;Or one question per line ending with ?, followed by its answer."></textarea><div class=tw-row style="margin-top:8px;justify-content:flex-end"><button type=button class="tw-btn s sm" data-doimp>Import</button></div></details>'+
    '<div class=tw-box><h3>Validation</h3><div data-val></div></div></div><div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span>Live preview</span></div><div class=tw-faqp data-prev data-tt-notr></div></div><div class=tw-box><div class=tw-h><span>Code</span>'+seg('fmt',[['json','JSON-LD'],['html','HTML + JSON-LD']],'json')+'</div><div data-code></div></div></div></div>';
  function rows(){q('[data-rows]',el).innerHTML=st.L.map(function(x,i){return '<div class=tw-qa><div class=tw-qa__h><span>'+(i+1)+'</span><div class=tw-row style="gap:2px"><button type=button class=tw-x data-mv="'+i+',-1" aria-label="Move up"'+(i?'':' disabled')+'>'+IC.up+'</button><button type=button class=tw-x data-mv="'+i+',1" aria-label="Move down"'+(i<st.L.length-1?'':' disabled')+'>'+IC.down+'</button><button type=button class=tw-x data-del='+i+' aria-label="Delete">'+I.trash+'</button></div></div>'+
    '<input class=tw-in data-i='+i+' data-k=q value="'+esc(x.q)+'" placeholder="Question people ask"><textarea class=tw-ta data-i='+i+' data-k=a style=min-height:72px placeholder="A direct answer in 40 to 60 words">'+esc(x.a)+'</textarea></div>';}).join('');}
  function L(){return st.L.filter(function(x){return x.q.trim()&&x.a.trim();});}
  function json(){return {'@context':'https://schema.org','@type':'FAQPage',mainEntity:L().map(function(x){return {'@type':'Question',name:x.q.trim(),acceptedAnswer:{'@type':'Answer',text:x.a.trim()}};})};}
  function draw(){var l=L(),js='<script type="application/ld+json">\n'+JSON.stringify(json(),null,2)+'\n</script>';
    q('[data-n]',el).textContent=l.length+' valid';
    var pv=q('[data-prev]',el),open=qa('details[open]',pv).map(function(x){return +x.getAttribute('data-i');});
    pv.innerHTML=l.length?st.L.map(function(x,i){return x.q.trim()&&x.a.trim()?'<details data-i='+i+(open.indexOf(i)>-1?' open':'')+'><summary>'+esc(x.q)+'<i>'+IC.down+'</i></summary><p>'+esc(x.a)+'</p></details>':'';}).join(''):'<div class=tw-ghost><b>Your FAQ appears here</b>Add a question and its answer.</div>';
    var html='<section class="faq">\n  <h2>Frequently asked questions</h2>\n'+l.map(function(x){return '  <details>\n    <summary>'+esc(x.q.trim())+'</summary>\n    <p>'+esc(x.a.trim())+'</p>\n  </details>';}).join('\n')+'\n</section>\n\n'+js;
    q('[data-code]',el).innerHTML=T.codeBox(st.fmt==='json'?'faq-schema.html':'faq-accordion.html',st.fmt==='json'?js:html,1);
    var C=[],qs={},dup=0;st.L.forEach(function(x){var k=x.q.trim().toLowerCase();if(k){if(qs[k])dup++;qs[k]=1;}});
    C.push(l.length>=3&&l.length<=10?{s:'ok',t:l.length+' questions',d:'Between 3 and 10, the range AI answers and rich results handle best.'}:{s:'warn',t:l.length+' question'+(l.length===1?'':'s'),d:l.length<3?'Add at least 3 questions.':'Keep the 10 most asked, split the rest across pages.'});
    var noQ=l.filter(function(x){return !/\?\s*$/.test(x.q.trim());}).length;C.push(noQ?{s:'warn',t:noQ+' question'+(noQ>1?'s':'')+' without “?”',d:'Phrase each one exactly as people type it.'}:{s:'ok',t:'Every question ends with “?”',d:'Matches how people ask AI assistants.'});
    var lw=l.filter(function(x){var n=T.words(x.a);return n<20||n>120;}).length;C.push(lw?{s:'warn',t:lw+' answer'+(lw>1?'s':'')+' off the ideal length',d:'Aim for 40 to 60 words: long enough to be complete, short enough to be quoted whole.'}:{s:'ok',t:'Answers are quotable',d:'Every answer fits the 20 to 120 word range.'});
    if(dup)C.push({s:'bad',t:dup+' duplicate question'+(dup>1?'s':''),d:'Each question must be unique inside one FAQPage.'});
    var empty=st.L.length-l.length;if(empty)C.push({s:'warn',t:empty+' incomplete item'+(empty>1?'s':''),d:'Items without both a question and an answer are left out of the code.'});
    C.push({s:'ok',t:'Strict FAQPage nesting',d:'FAQPage → mainEntity → Question → acceptedAnswer → Answer.text, escaped safely.'});
    q('[data-val]',el).innerHTML=T.checks(C);}
  el.addEventListener('input',function(e){var t=e.target,i=t.getAttribute('data-i');if(i==null||!t.getAttribute('data-k'))return;st.L[+i][t.getAttribute('data-k')]=t.value;draw();});
  el.addEventListener('click',function(e){var b;
    if(e.target.closest('[data-add]')){if(st.L.length<30){st.L.push({q:'',a:''});rows();draw();var ins=qa('[data-k=q]',el);ins[ins.length-1].focus();}return;}
    if((b=e.target.closest('[data-del]'))){st.L.splice(+b.getAttribute('data-del'),1);if(!st.L.length)st.L.push({q:'',a:''});rows();draw();return;}
    if((b=e.target.closest('[data-mv]'))){var p=b.getAttribute('data-mv').split(','),i=+p[0],j=i+(+p[1]);if(j<0||j>=st.L.length)return;var x=st.L[i];st.L[i]=st.L[j];st.L[j]=x;rows();draw();return;}
    if((b=e.target.closest('[data-fmt]'))){st.fmt=b.getAttribute('data-fmt');segOn(el,'fmt',st.fmt);draw();return;}
    if(e.target.closest('[data-doimp]')){var t=q('[data-imp]',el).value,out=[],cur=null;
      t.replace(/\r/g,'').split('\n').forEach(function(l){var s=l.trim();if(!s)return;var mq=s.match(/^(?:Q|Question)\s*[:.)-]\s*(.+)$/i),ma=s.match(/^(?:A|Answer)\s*[:.)-]\s*(.+)$/i);
        if(mq||(!ma&&/\?$/.test(s))){cur={q:(mq?mq[1]:s).replace(/^#+\s*/,''),a:''};out.push(cur);}else if(cur)cur.a=(cur.a?cur.a+' ':'')+(ma?ma[1]:s);});
      out=out.filter(function(x){return x.q;});if(out.length){st.L=st.L.filter(function(x){return x.q.trim()||x.a.trim();}).concat(out).slice(0,30);rows();draw();q('[data-imp]',el).value='';e.target.closest('details').open=false;}}});
  rows();draw();
}

// ---------- 18. Link attribute checker ----------
var AFF=/[?&](ref|aff|affiliate|aff_id|partner|via|coupon|tag)=|amzn\.to|\/go\/|\/recommends\/|\/refer\/|utm_medium=affiliate|shareasale|impact\.com|awin1|partnerstack|clickbank|rstyle\.me|skimlinks/i;
function mountLinks(el){
  var st={m:'url',filter:'all',L:[]};
  el.innerHTML='<div class=tw-box><div class=tw-row style="justify-content:space-between;align-items:center;margin-bottom:12px">'+seg('m',[['url','Scan a URL'],['html','Paste HTML']],'url')+'<input class=tw-in data-mine placeholder="Your domain (optional), e.g. usewok.io" style="flex:0 1 280px;height:34px;font-size:13px" spellcheck=false></div>'+
    '<form class=tw-row data-fu novalidate><input class=tw-in name=u placeholder="https://site.com/page-that-links-to-you" spellcheck=false><button class=tw-btn type=submit>'+IC.link+'Check links</button></form>'+
    '<form data-fh hidden novalidate><textarea class="tw-ta mono" name=h placeholder="Paste HTML containing links…"></textarea><div class=tw-row style="margin-top:8px;justify-content:space-between;align-items:center"><input class=tw-in name=b placeholder="Page domain, for internal links (optional)" style="flex:0 1 300px;height:34px;font-size:13px"><button class=tw-btn type=submit>'+IC.link+'Check links</button></div></form><div class=tw-msg></div></div><div class=tw-res></div>';
  var msg=q('.tw-msg',el),res=q('.tw-res',el),fu=q('[data-fu]',el),fh=q('[data-fh]',el);
  function analyze(html,base,pageNofollow){var doc=T.parseDoc(html),bh=host(base),mn=(q('meta[name="robots" i]',doc)||{getAttribute:function(){return '';}}).getAttribute('content')||'',pnf=pageNofollow||/nofollow/i.test(mn);
    st.L=qa('a[href]',doc).map(function(a){var raw=(a.getAttribute('href')||'').trim(),href=absU(raw,base),h=host(href),rel=(a.getAttribute('rel')||'').toLowerCase().split(/\s+/).filter(Boolean);
      var text=a.textContent.replace(/\s+/g,' ').trim(),img=q('img',a);if(!text&&img)text='[image] '+(img.getAttribute('alt')||'').trim();
      var ext=!!h&&!!bh&&h!==bh&&!h.endsWith('.'+bh)&&!bh.endsWith('.'+h),type=rel.indexOf('sponsored')>-1?'sponsored':rel.indexOf('ugc')>-1?'ugc':rel.indexOf('nofollow')>-1||pnf?'nofollow':'dofollow';
      var risk=[];if(/^(javascript:|#$|$)/i.test(raw))risk.push('Not a real link');
      else{if(ext&&type==='dofollow'&&AFF.test(href))risk.push('Looks paid or affiliate, needs rel="sponsored"');if(!text)risk.push('No anchor text');if(ext&&/^http:\/\//i.test(href))risk.push('Insecure http link');
        if(a.getAttribute('target')==='_blank'&&ext&&rel.indexOf('noopener')<0&&rel.indexOf('noreferrer')<0)risk.push('target=_blank without noopener');}
      return {href:href,raw:raw,h:h,text:text,rel:rel,type:type,ext:ext,risk:risk};}).filter(function(l){return !/^(mailto:|tel:)/i.test(l.raw);});
    st.pnf=pnf;st.base=bh;st.tested='';draw();}
  function draw(){var L=st.L,mine=(q('[data-mine]',el).value||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/.*$/,'');
    if(!L.length){res.innerHTML='<div class=tw-out><div class=tw-box><div class=tw-ghost><b>No links found</b>This page has no &lt;a href&gt; links in its raw HTML.</div></div></div>';return;}
    L.forEach(function(l){l.mine=!!mine&&!!l.h&&(l.h===mine||l.h.endsWith('.'+mine));});
    var ext=L.filter(function(l){return l.ext;}),cnt=function(t,a){return (a||L).filter(function(l){return l.type===t;}).length;},risky=L.filter(function(l){return l.risk.length;}),toMe=L.filter(function(l){return l.mine;});
    var dom={};ext.filter(function(l){return l.type==='dofollow';}).forEach(function(l){dom[l.h]=(dom[l.h]||0)+1;});var heavy=Object.keys(dom).filter(function(h){return dom[h]>3;});
    var C=[];if(st.pnf)C.push({s:'warn',t:'The whole page is nofollow',d:'A meta robots nofollow makes every link on this page pass zero PageRank.'});
    var paid=L.filter(function(l){return l.risk.some(function(r){return /sponsored/.test(r);});}).length;C.push(paid?{s:'bad',t:paid+' possible paid link'+(paid>1?'s':'')+' without rel="sponsored"',d:'Google can penalize undisclosed paid or affiliate links. Add rel="sponsored".'}:{s:'ok',t:'No undisclosed paid links',d:'Affiliate-looking links are correctly qualified.'});
    if(heavy.length)C.push({s:'warn',t:'Many dofollow links to '+heavy.slice(0,2).join(', '),d:'More than 3 dofollow links to the same site can look like a link scheme.'});
    var ins=L.filter(function(l){return l.risk.indexOf('Insecure http link')>-1;}).length;if(ins)C.push({s:'warn',t:ins+' insecure http link'+(ins>1?'s':''),d:'Switch them to https.'});
    if(mine)C.push(toMe.length?(toMe.some(function(l){return l.type==='dofollow';})?{s:'ok',t:toMe.length+' link'+(toMe.length>1?'s':'')+' to '+mine+', passing PageRank',d:'At least one is a plain dofollow backlink.'}:{s:'warn',t:toMe.length+' link'+(toMe.length>1?'s':'')+' to '+mine+', none dofollow',d:'Still useful for traffic and AI mentions, but they pass no PageRank.'}):{s:'bad',t:'No link to '+mine,d:'This page does not link to your domain in its raw HTML.'});
    var F={all:L,ext:ext,int:L.filter(function(l){return !l.ext;}),risk:risky,me:toMe}[st.filter]||L;
    res.innerHTML='<div class=tw-out><div class=tw-stats>'+[[L.length,'Links found'],[ext.length,'External'],[cnt('dofollow',ext),'External dofollow'],[cnt('nofollow'),'nofollow'],[cnt('ugc'),'ugc'],[cnt('sponsored'),'sponsored']].map(function(x){return '<div class=tw-stat><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>'+
      '<div class=tw-box><div class=tw-h><span>Risk report</span><button type=button class="tw-btn s sm" data-alive>'+(st.tested?st.tested:'Find broken links')+'</button></div>'+T.checks(C)+'</div><div class=tw-box><div class=tw-h><span>'+F.length+' link'+(F.length===1?'':'s')+'</span>'+seg('flt',[['all','All'],['ext','External'],['int','Internal'],['risk','Risky ('+risky.length+')']].concat(mine?[['me','To '+mine+' ('+toMe.length+')']]:[]),st.filter)+'</div>'+
      '<div class=tw-lks data-tt-notr>'+F.slice(0,400).map(function(l){var P={dofollow:['ok','Dofollow'],nofollow:['warn','nofollow'],ugc:['warn','ugc'],sponsored:['warn','sponsored']}[l.type];
        return '<div class=tw-lk'+(l.risk.length?' data-risk':'')+(l.mine?' data-mine':'')+'><div class=i><b>'+esc(l.text||'(no anchor text)')+'</b><span><em>'+esc(l.h||'')+'</em>'+esc(l.h?l.href.replace(/^https?:\/\/[^/]+/,''):l.raw)+'</span>'+(l.risk.length?'<span class=r>'+I.warn+esc(l.risk.join(' · '))+'</span>':'')+'</div><div class=p>'+(l.ext?'':'<span class=tw-pill style="box-shadow:inset 0 0 0 1px var(--border);color:var(--muted-foreground)">Internal</span>')+T.pill(P[0],P[1])+'</div></div>';}).join('')+'</div></div></div>';}
  qa('[data-m]',el).forEach(function(b){b.addEventListener('click',function(){st.m=b.getAttribute('data-m');segOn(el,'m',st.m);fu.hidden=st.m!=='url';fh.hidden=st.m!=='html';msg.innerHTML='';});});
  // opens up to 40 links, five at a time; a site that refuses robots (401, 403, 429…) is not called broken
  function alive(btn){var seen={},U=st.L.filter(function(l){return /^https?:/i.test(l.href)&&!seen[l.href.split('#')[0]]&&(seen[l.href.split('#')[0]]=1);}).slice(0,40),L=st.L,i=0,done=0,bad=0;btn.disabled=true;
    function next(){if(i>=U.length)return Promise.resolve();var l=U[i++],u=l.href.split('#')[0];return T.grab(u).then(function(r){done++;btn.textContent='Testing '+done+' of '+U.length;var c=r.ok?r.status:0;
      if(c===404||c===410||c>=500){bad++;L.forEach(function(x){if(x.href.split('#')[0]===u)x.risk.push('Broken link (HTTP '+c+')');});}return next();});}
    Promise.all([1,2,3,4,5].map(next)).then(function(){if(st.L!==L)return;st.tested=bad?bad+' broken of '+U.length+' tested':U.length+' tested, none broken';if(bad)st.filter='risk';draw();});}
  res.addEventListener('click',function(e){var a=e.target.closest('[data-alive]');if(a){if(!st.tested)alive(a);return;}var b=e.target.closest('[data-flt]');if(!b)return;st.filter=b.getAttribute('data-flt');draw();});
  q('[data-mine]',el).addEventListener('input',T.debounce(function(){if(st.L.length)draw();},150));
  fu.addEventListener('submit',function(e){e.preventDefault();var u=T.normUrl(fu.u.value),b=q('button',fu);msg.innerHTML='';if(!u){msg.innerHTML='<div class=tw-err>'+T.ERR.invalid_url+'</div>';return;}fu.u.value=u;T.busy(b,true,'Reading links…');
    T.grab(u,'browser').then(function(r){T.busy(b,false);if(!r.ok||r.status>=400){msg.innerHTML='<div class=tw-err>'+(r.ok?'The page answered with HTTP '+r.status+'.':T.errMsg(r))+'</div>';return;}st.filter='all';analyze(r.body,r.url,/nofollow/i.test(r.robots||''));});});
  fh.addEventListener('submit',function(e){e.preventDefault();var h=fh.h.value.trim();msg.innerHTML='';if(!h){msg.innerHTML='<div class=tw-err>Paste some HTML first.</div>';return;}var b=T.normUrl(fh.b.value)||'https://example.invalid/';st.filter='all';analyze(h,b,false);});
}

// ---------- 19. OpenGraph & unfurl previewer ----------
function mountOg(el){
  var st={card:'summary_large_image',img:null};
  var F=[['url','Page URL','https://usewok.io/blog/cited-by-chatgpt'],['title','og:title','How we got cited by ChatGPT in 30 days'],['desc','og:description','What we changed on 40 articles to be quoted by AI assistants, with every number.'],['image','og:image','https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=630&fit=crop'],['site','og:site_name','UseWok']];
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-f><label class=tw-lbl>Fetch tags from a live page <span>optional</span></label><div class=tw-row><input class=tw-in data-src placeholder="yourbrand.com/blog/post" spellcheck=false><button type=button class="tw-btn s" data-fetch>'+I.globe+'Fetch</button></div><div class=tw-msg></div></div>'+
    F.map(function(x){return '<div class=tw-f><label class=tw-lbl>'+x[1]+(x[0]==='title'||x[0]==='desc'?' <span data-c="'+x[0]+'">0</span>':'')+'</label>'+(x[0]==='desc'?'<textarea class=tw-ta data-k=desc style=min-height:70px placeholder="'+esc(x[2])+'"></textarea>':'<input class=tw-in data-k="'+x[0]+'" placeholder="'+esc(x[2])+'" spellcheck=false>')+'</div>';}).join('')+
    '<div class=tw-f><label class=tw-lbl>twitter:card</label>'+seg('card',[['summary_large_image','Large image'],['summary','Summary']],st.card)+'</div><button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button></div><div class=tw-box><h3>Checks</h3><div data-val></div></div><div data-code></div></div>'+
    '<div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span>How your link unfurls</span></div><div class=og-wrap data-prev data-tt-notr></div></div></div></div>';
  function g(k){return (q('[data-k='+k+']',el).value||'').trim();}
  function loadImg(u){st.img=null;if(!u){draw();return;}var im=new Image();im.onload=function(){if(g('image')===u){st.img={w:im.naturalWidth,h:im.naturalHeight};draw();}};im.onerror=function(){if(g('image')===u){st.img={err:1};draw();}};im.src=u;}
  function draw(){var u=g('url'),t=g('title')||'Your page title',ds=g('desc'),im=g('image'),site=g('site'),dm=host(T.normUrl(u))||'yourbrand.com',ok=im&&!(st.img&&st.img.err),large=st.card==='summary_large_image';
    q('[data-c=title]',el).textContent=g('title').length+' / 60';q('[data-c=desc]',el).textContent=ds.length+' / 155';
    var IM=function(c){c='og-img '+(c||'');return ok?'<div class="'+c+'" style="background-image:url(&quot;'+esc(im).replace(/'/g,'%27')+'&quot;)"></div>':'<div class="'+c+' og-noimg">'+IC.card+'</div>';};
    var x=large?'<div class="og-x l">'+IM()+'<span class=og-x__d>'+esc(dm)+'</span></div><div class=og-x__f>From '+esc(dm)+'</div>':'<div class="og-x s">'+IM()+'<div class=og-x__t><span>'+esc(dm)+'</span><b>'+esc(t)+'</b><em>'+esc(ds)+'</em></div></div>';
    q('[data-prev]',el).innerHTML=
      '<section><h5><span class="og-logo x">𝕏</span>X</h5><div class=og-x__post><span class=og-av></span><div><div class=og-x__n><b>UseWok</b><span>@usewok · 1m</span></div><p>New post 👇</p>'+x+'</div></div></section>'+
      '<section><h5><span class="og-logo li">in</span>LinkedIn</h5><div class=og-li>'+IM()+'<div class=og-li__t><b>'+esc(t)+'</b><span>'+esc(dm)+'</span></div></div></section>'+
      '<section><h5><span class="og-logo tg">✈</span>Telegram</h5><div class="og-chat tg"><div class=og-tg><a>'+esc(u||'https://'+dm+'/')+'</a><div class=og-tg__p><b class=s>'+esc(site||dm)+'</b><b>'+esc(t)+'</b>'+(ds?'<span>'+esc(ds)+'</span>':'')+IM()+'</div><em>12:04</em></div></div></section>'+
      '<section><h5><span class="og-logo sl">#</span>Slack</h5><div class=og-sl><span class=og-av sq></span><div class=og-sl__b><div class=og-sl__n><b>Antoine</b><span>12:04 PM</span></div><a>'+esc(u||'https://'+dm+'/')+'</a><div class=og-sl__u><span class=s>'+esc(site||dm)+'</span><b>'+esc(t)+'</b>'+(ds?'<span class=d>'+esc(ds)+'</span>':'')+(ok?IM():'')+'</div></div></div></section>'+
      '<section><h5><span class="og-logo im">●</span>iMessage</h5><div class="og-chat im"><div class=og-ims>'+(ok?IM('og-ims__i'):'')+'<div class=og-ims__t><b>'+esc(t)+'</b><span>'+esc(dm)+'</span></div></div></div></section>';
    var C=[],tl=g('title').length,dl=ds.length;
    C.push(!tl?{s:'bad',t:'No og:title',d:'Platforms fall back to your <title>, often with the site name glued on.'}:tl>70?{s:'warn',t:'Title is '+tl+' characters',d:'LinkedIn and iMessage cut it after 2 lines. Keep it under 60.'}:{s:'ok',t:'Title fits everywhere',d:tl+' characters'});
    C.push(!dl?{s:'warn',t:'No og:description',d:'Telegram and Slack show it in full. Write one sentence that sells the click.'}:dl>160?{s:'warn',t:'Description is '+dl+' characters',d:'It gets cut around 155 characters.'}:{s:'ok',t:'Description length',d:dl+' characters'});
    if(!im)C.push({s:'bad',t:'No og:image',d:'Links without an image get far fewer clicks.'});
    else if(!absOk(im))C.push({s:'bad',t:'og:image must be an absolute HTTPS URL',d:'Relative or http images are ignored by most platforms.'});
    else if(st.img&&st.img.err)C.push({s:'bad',t:'The image does not load',d:'Check the URL. Platforms will show a card without image.'});
    else if(st.img){var r=st.img.w/st.img.h;C.push(st.img.w>=1200&&st.img.h>=600?{s:'ok',t:st.img.w+' × '+st.img.h+' px',d:'Sharp on every network.'}:{s:'warn',t:'Image is '+st.img.w+' × '+st.img.h+' px',d:'Use at least 1200 × 630 so it stays sharp on retina screens.'});
      C.push(Math.abs(r-1.91)<.12?{s:'ok',t:'1.91:1 ratio',d:'No cropping on X, LinkedIn or Slack.'}:{s:'warn',t:'Ratio '+r.toFixed(2)+':1',d:'Cards crop to 1.91:1. Keep text and faces inside the center 80%.'});}
    C.push(site?{s:'ok',t:'Site name set',d:'Telegram and Slack show it above the title.'}:{s:'warn',t:'No og:site_name',d:'Telegram and Slack fall back to the bare domain.'});
    q('[data-val]',el).innerHTML=T.checks(C);
    var url=T.normUrl(u),tags=['<meta property="og:type" content="article">',url?'<meta property="og:url" content="'+esc(url)+'">':'','<meta property="og:title" content="'+esc(g('title'))+'">',ds?'<meta property="og:description" content="'+esc(ds)+'">':'',im?'<meta property="og:image" content="'+esc(im)+'">':'',
      st.img&&st.img.w?'<meta property="og:image:width" content="'+st.img.w+'">\n<meta property="og:image:height" content="'+st.img.h+'">':'',site?'<meta property="og:site_name" content="'+esc(site)+'">':'','<meta name="twitter:card" content="'+st.card+'">','<meta name="twitter:title" content="'+esc(g('title'))+'">',ds?'<meta name="twitter:description" content="'+esc(ds)+'">':'',im?'<meta name="twitter:image" content="'+esc(im)+'">':''].filter(Boolean).join('\n');
    q('[data-code]',el).innerHTML=T.codeBox('social-meta.html',tags,1);}
  var later=T.debounce(draw,100),imgLater=T.debounce(function(){loadImg(g('image'));},350);
  el.addEventListener('input',function(e){if(e.target.getAttribute('data-k')==='image')imgLater();later();});
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-card]'))){st.card=b.getAttribute('data-card');segOn(el,'card',st.card);draw();return;}
    if(e.target.closest('[data-ex]')){F.forEach(function(x){q('[data-k='+x[0]+']',el).value=x[2];});loadImg(g('image'));draw();return;}
    if((b=e.target.closest('[data-fetch]'))){var u=T.normUrl(q('[data-src]',el).value),msg=q('.tw-msg',el);msg.innerHTML='';if(!u){msg.innerHTML='<div class=tw-err>'+T.ERR.invalid_url+'</div>';return;}T.busy(b,true,'Fetching…');
      T.grab(u,'browser').then(function(r){T.busy(b,false);if(!r.ok||r.status>=400){msg.innerHTML='<div class=tw-err>'+(r.ok?'The page answered with HTTP '+r.status+'.':T.errMsg(r))+'</div>';return;}
        var doc=T.parseDoc(r.body),set=function(k,v){q('[data-k='+k+']',el).value=v||'';};
        set('url',meta(doc,'og:url')||r.url);set('title',meta(doc,'og:title')||meta(doc,'twitter:title')||(doc.title||'').trim());set('desc',meta(doc,'og:description')||meta(doc,'twitter:description')||meta(doc,'description'));
        set('image',absU(meta(doc,'og:image')||meta(doc,'twitter:image'),r.url));set('site',meta(doc,'og:site_name'));var tc=meta(doc,'twitter:card');if(tc==='summary'||tc==='summary_large_image'){st.card=tc;segOn(el,'card',tc);}
        loadImg(g('image'));draw();var miss=['og:title','og:description','og:image'].filter(function(k){return !meta(doc,k);});
        msg.innerHTML='<p class=tw-hint>'+(miss.length?'Missing on the page: '+miss.join(', ')+'. We filled what we could from fallbacks.':'All core Open Graph tags found.')+'</p>';});}});
  draw();
}

// ---------- 20. Reading time & attention analyzer ----------
var RT_EX="# How we got cited by ChatGPT in 30 days\n\nMost SaaS blogs are invisible to AI assistants. We tested what changes that, on 40 articles, for 30 days. This is everything we measured, what worked, and what we would skip next time.\n\n![Share of AI citations over 30 days](https://example.com/chart.png)\n\n## Answer first, context second\n\n"+Array(6).join("Pages that state the answer in the first two sentences were cited 2.4 times more often than pages that open with a long introduction. We rewrote the intros of our ten most visited articles so that each one answers the main question in about forty words, then backs it up with a number and a source. It sounds obvious, yet almost none of our competitors do it, and the models clearly reward it.\n\n")+"## Comparison tables win\n\nPerplexity pulled 7 of our 9 tables straight into its answers. Articles without a table were almost never shown as a summary.\n\n| Page type | Cited |\n| --- | --- |\n| With table | 78% |\n| Without | 12% |\n\n## Fresh pages get quoted\n\n"+Array(5).join("71% of the pages ChatGPT cited for our keywords had been updated in the last 90 days. We now refresh our best articles every quarter, change the date only when the content really changes, and add a short changelog at the bottom so readers and crawlers can see what moved.\n\n")+"## What we would do again\n\nStart with the five pages that already get traffic, rewrite them answer-first, add one table each, then earn mentions where AI already looks.";
function mountRtime(el){
  var st={wpm:220};
  el.innerHTML='<div class=tw-col><div class=tw-2><div class=tw-box><div class=tw-h><span>Your article <em class=tw-wc data-wc>0 words</em></span><button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button></div><form class=tw-row data-fu novalidate style="margin-bottom:10px"><input class=tw-in name=u placeholder="Or fetch a live article: yourbrand.com/blog/post" spellcheck=false style="height:34px;font-size:13px"><button class="tw-btn s sm" type=submit>'+I.globe+'Fetch</button></form><div class=tw-msg></div><textarea class=tw-ta data-src style=min-height:260px placeholder="Paste Markdown or plain text. Images written as ![alt](url) or <img> count as visuals."></textarea>'+
    '<div class=tw-opt style="margin-top:10px"><span>Reading pace</span>'+seg('wpm',[['200','200 wpm'],['220','220 wpm'],['250','250 wpm']],'220')+'</div></div><div class="tw-sticky tw-col" data-side></div></div><div data-tl></div></div>';
  var src=q('[data-src]',el),side=q('[data-side]',el),tl=q('[data-tl]',el);
  function blocks(txt){var B=[],code=false,buf=[];
    String(txt||'').replace(/\r/g,'').split(/\n{2,}/).forEach(function(b){var t=b.trim();if(!t)return;
      if(code){buf.push(t);if(/```\s*$/.test(t)){code=false;B.push({k:'vis',v:'code',w:0,t:'Code block'});buf=[];}return;}
      if(/^```/.test(t)){if((t.match(/```/g)||[]).length<2){code=true;buf=[t];return;}B.push({k:'vis',v:'code',w:0,t:'Code block'});return;}
      if(/^!\[[^\]]*\]\([^)]*\)\s*$|^<img\b|^<figure\b|^<video\b|^\{%\s*(embed|youtube)/i.test(t)){B.push({k:'vis',v:'image',w:0,t:(t.match(/!\[([^\]]*)\]/)||[0,'Image'])[1]||'Image'});return;}
      if(/^\s*\|/.test(t)&&/\n\s*\|?\s*:?-{2,}/.test(t)){B.push({k:'vis',v:'table',w:0,t:'Table'});return;}
      var h=t.match(/^(#{1,6})\s+(.+)$/);if(h&&t.indexOf('\n')<0){B.push({k:'h',lv:h[1].length,t:h[2].trim(),w:T.words(h[2])});return;}
      var clean=t.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[#*_`>|-]+/g,' ');B.push({k:'p',t:clean.trim(),w:T.words(clean)});});
    return B;}
  function mmss(m){var s=Math.round(m*60);return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}
  function run(){var txt=src.value,B=blocks(txt),W=0,imgs=0,wall=0,maxWall=0,drop=null,sug=[],sec='Introduction',ret=100,pts=[[0,100]],first=null;
    q('[data-wc]',el).textContent=T.num(T.words(txt.replace(/!\[[^\]]*\]\([^)]*\)/g,'')))+' words';
    B.forEach(function(b,i){if(b.k==='h'){sec=b.t;b.at=W;W+=b.w;wall=Math.max(0,wall-40);return;}
      if(b.k==='vis'){if(b.v==='image')imgs++;if(first==null)first=W;wall=0;ret=Math.min(100,ret+2);pts.push([W,ret]);b.at=W;return;}
      var start=W;W+=b.w;var before=wall;wall+=b.w;maxWall=Math.max(maxWall,wall);
      for(var k=Math.ceil(start/25)*25;k<=W;k+=25){var since=before+(k-start);ret-=.55+(since>250?.9:0);ret=Math.max(3,ret);pts.push([k,ret]);}
      if(!drop&&wall>=350)drop={at:start+(350-before),sec:sec,i:i};
      if(before<260&&wall>=260&&(B[i+1]&&B[i+1].k!=='vis'))sug.push({at:W,sec:sec,after:b.t.split(/\s+/).slice(0,9).join(' ')});b.at=start;});
    pts.push([W,ret]);
    if(!W){side.innerHTML='<div class=tw-box><div class=tw-ghost><b>Your reading time shows up here</b>Exact read time at '+st.wpm+' words per minute, the likely drop-off point and where to place your images.</div></div>';tl.innerHTML='';return;}
    var base=W/st.wpm,isec=0;for(var n=0;n<imgs;n++)isec+=Math.max(3,12-n);var total=base+isec/60,label=Math.max(1,Math.ceil(total));
    if(first==null||first>200)sug.unshift({at:Math.min(W,120),sec:'Introduction',after:'',intro:true});
    var C=[];C.push(drop?{s:'bad',t:'Likely drop-off at '+mmss(drop.at/st.wpm)+' ('+Math.round(drop.at/W*100)+'% in)',d:'350 words in a row without a visual, in “'+esc(drop.sec)+'”. This is where readers scroll away.'}:{s:'ok',t:'No wall of text',d:'You never go more than 350 words without a visual.'});
    C.push(maxWall>500?{s:'bad',t:'Longest stretch: '+T.num(maxWall)+' words',d:'About '+mmss(maxWall/st.wpm)+' of reading without a break.'}:maxWall>300?{s:'warn',t:'Longest stretch: '+T.num(maxWall)+' words',d:'Fine for experts, tiring on mobile.'}:{s:'ok',t:'Longest stretch: '+T.num(maxWall)+' words',d:'Easy rhythm, even on a phone.'});
    C.push(first!=null&&first<=200?{s:'ok',t:'Visual in the first 200 words',d:'Readers decide to stay within the first screen.'}:{s:'warn',t:'No visual near the top',d:'Add a hero image or a chart in the first 150 words.'});
    var hs=B.filter(function(b){return b.k==='h';}).length;C.push(hs&&W/hs<=400?{s:'ok',t:hs+' headings',d:'One every '+Math.round(W/hs)+' words, easy to skim.'}:{s:'warn',t:hs?hs+' headings for '+T.num(W)+' words':'No headings',d:'Add an H2 every 250 to 400 words.'});
    side.innerHTML='<div class=tw-box><div class=tw-rt><b>'+label+' min read</b><span>'+T.num(W)+' words · '+mmss(base)+' of text'+(imgs?' + '+isec+' s for '+imgs+' image'+(imgs>1?'s':''):'')+'</span></div><div class=tw-row style="gap:6px;margin-top:12px">'+T.pill(label<=10?'ok':'warn',label<=7?'Ideal for Medium':label<=10?'Long read':'Very long read')+T.pill(drop?'bad':'ok',drop?'Drop-off detected':'Steady attention')+'</div></div>'+
      '<div class=tw-stats><div class=tw-stat><b>'+mmss(total)+'</b><span>Exact read time</span></div><div class=tw-stat><b>'+imgs+'</b><span>Images</span></div><div class=tw-stat><b>'+Math.round(ret)+'%</b><span>Estimated reach to the end</span></div></div><div class=tw-box><h3>Attention</h3>'+T.checks(C)+'</div>';
    // timeline + attention curve
    var Wd=1000,Hd=140,path=pts.map(function(p,i){return (i?'L':'M')+(p[0]/W*Wd).toFixed(1)+' '+(Hd-p[1]/100*(Hd-10)-4).toFixed(1);}).join(' ');
    var marks=B.filter(function(b){return b.k==='vis';}).map(function(b){return '<i class="tw-tm v" style="left:'+(b.at/W*100)+'%" title="'+esc(b.t)+'"></i>';}).join('')+
      B.filter(function(b){return b.k==='h'&&b.lv<=2;}).map(function(b){return '<i class="tw-tm h" style="left:'+((b.at||0)/W*100)+'%"></i>';}).join('')+
      sug.map(function(s){return '<i class="tw-tm s" style="left:'+(s.at/W*100)+'%" title="Add a visual here"></i>';}).join('')+(drop?'<i class="tw-tm d" style="left:'+(drop.at/W*100)+'%"><b>Drop-off</b></i>':'');
    var ticks='';for(var m=0;m<=Math.floor(base);m+=Math.max(1,Math.ceil(base/8)))ticks+='<span style="left:'+(m*st.wpm/W*100)+'%">'+m+' min</span>';
    tl.innerHTML='<div class=tw-box><div class=tw-h><span>Reading timeline</span>'+'<div class=tw-legend style="margin:0"><span><i class="sw ok"></i>Visual</span><span><i class="sw brand"></i>Suggested image</span><span><i class="sw bad"></i>Drop-off</span></div></div>'+
      '<div class=tw-curve><svg viewBox="0 0 '+Wd+' '+Hd+'" preserveAspectRatio=none><defs><linearGradient id=twrg x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="currentColor" stop-opacity=.22 /><stop offset=1 stop-color="currentColor" stop-opacity=0 /></linearGradient></defs><path d="'+path+' L'+Wd+' '+Hd+' L0 '+Hd+'Z" fill="url(#twrg)"/><path d="'+path+'" fill=none stroke="currentColor" stroke-width=2 vector-effect=non-scaling-stroke /></svg>'+marks+'</div><div class=tw-ticks>'+ticks+'</div>'+
      (sug.length?'<h3 style="margin:18px 0 8px;font-size:13px">Where to place images</h3><ol class=tw-sug data-tt-notr>'+sug.slice(0,8).map(function(s){return '<li><b>'+mmss(s.at/st.wpm)+'</b><span>'+(s.intro?'Add a hero image or chart in the first 150 words.':'After the paragraph starting “'+esc(s.after)+'…”')+'</span><em>'+esc(s.sec)+'</em></li>';}).join('')+'</ol>':'<p class=tw-hint>Your visuals are well spaced. Nothing to add.</p>')+'</div>';}
  src.addEventListener('input',T.debounce(run,160));
  el.addEventListener('click',function(e){var b;if((b=e.target.closest('[data-wpm]'))){st.wpm=+b.getAttribute('data-wpm');segOn(el,'wpm',String(st.wpm));run();return;}
    if(e.target.closest('[data-ex]')){src.value=RT_EX;run();}});
  q('[data-fu]',el).addEventListener('submit',function(e){e.preventDefault();var f=e.target,u=T.normUrl(f.u.value),b=q('button',f),msg=q('.tw-msg',el);msg.innerHTML='';if(!u){msg.innerHTML='<div class=tw-err>'+T.ERR.invalid_url+'</div>';return;}T.busy(b,true,'Fetching…');
    T.grab(u,'browser').then(function(r){T.busy(b,false);if(!r.ok||r.status>=400){msg.innerHTML='<div class=tw-err>'+(r.ok?'The page answered with HTTP '+r.status+'.':T.errMsg(r))+'</div>';return;}
      var doc=T.parseDoc(r.body);qa('nav,header,footer,aside,form,script,style,[role=navigation]',doc).forEach(function(n){n.remove();});
      var root=q('article',doc)||q('main',doc)||doc.body;qa('img',root).forEach(function(i){var p=doc.createElement('p');p.textContent='![' +(i.getAttribute('alt')||'Image')+'](img)';i.replaceWith(p);});
      src.value=T.toMd(root,r.url);run();});});
  run();
}

T.add([
  {id:'jsonld',cat:'schema',k:'Authority & schema',icon:IC.braces,t:'JSON-LD Generator: TechArticle & Mentions',badge:'about · mentions · citation',hot:1,m:'Live validation',
   d:'A visual builder for article JSON-LD that finally includes about, mentions and citation, the properties AEO crawlers use to link entities to your brand.',
   sub:'Basic article schema always forgets about, mentions and citation. Fill the form or auto-fill from a URL, then paste a validated block into your <head>.'},
  {id:'faq',cat:'schema',k:'Authority & schema',icon:IC.faq,t:'AEO FAQ Schema Accordion Builder',badge:'Strict FAQPage',m:'Instant preview',
   d:'Add questions and answers live, see the accordion render instantly and get error-free FAQPage code with the exact nesting search and AI engines expect.',
   sub:'Rich FAQs in search results and AI answers need a strict FAQPage structure. Build it visually, preview it, copy JSON-LD or the full accordion HTML.'},
  {id:'links',cat:'schema',k:'Authority & schema',icon:IC.link,t:'Link Attribute Checker',badge:'Dofollow · nofollow · sponsored',m:'Any URL or HTML',
   d:'List every link on a page with its real status (dofollow, nofollow, ugc, sponsored) and get alerts on the patterns that risk a penalty.',
   sub:'Does that backlink pass PageRank, or is it devalued? Scan any page or paste HTML, add your domain to check the links pointing to you.'},
  {id:'og',cat:'schema',k:'Authority & schema',icon:IC.card,t:'OpenGraph & Unfurl Previewer',badge:'5 platforms',m:'Live preview',
   d:'See exactly how your link card renders on X, LinkedIn, Telegram, Slack and iMessage, with cropping, truncation and image checks.',
   sub:'Shared links often end up with a cropped image or a cut description. Fetch your tags or type them, and fix the card before anyone shares it.'},
  {id:'rtime',cat:'schema',k:'Authority & schema',icon:IC.clock,t:'Reading Time & Attention Analyzer',badge:'220 wpm',m:'Drop-off detection',
   d:'Get the exact reading time, the point where readers likely drop off without a visual, and where to place images to keep them scrolling.',
   sub:'A credible “7 min read” lifts clicks and scroll depth on Medium and your blog. We time your article and map attention, paragraph by paragraph.'}
],{jsonld:mountJsonld,faq:mountFaq,links:mountLinks,og:mountOg,rtime:mountRtime});
})();
