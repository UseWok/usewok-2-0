(function(){
// Opens one free tool inside any page (public site or workspace): ttFree.mount(element, toolId).
// Adds what every tool shares there: copy and download, one-click examples, and importing a live page as text.
var T=window.ttTW;if(!T||window.ttFree)return;
var q=T.q,esc=T.esc,I=T.I,d=document;
function copy(e){var t=e.target,b=t.closest('[data-copyv]');
  if(b){navigator.clipboard.writeText(b.getAttribute('data-copyv'));b.setAttribute('data-done','');setTimeout(function(){b.removeAttribute('data-done');},1400);return;}
  b=t.closest('[data-copy]');if(b){navigator.clipboard.writeText(q('pre',b.closest('.tw-code')).textContent);var s=q('span',b);s.textContent='Copied';setTimeout(function(){s.textContent='Copy';},1500);return;}
  b=t.closest('[data-dl]');if(b){var a=d.createElement('a');a.href=URL.createObjectURL(new Blob([q('pre',b.closest('.tw-code')).textContent],{type:'text/plain;charset=utf-8'}));a.download=b.getAttribute('data-dl');d.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}}

// tools that start from an address or a few fields and had no example of their own: [fields, button to press]
var EX={vision:[{'[data-f=url] [name=u]':'stripe.com/payments'},'[data-f=url] button'],robots:[{'[name=u]':'theverge.com'},'form button'],links:[{'[data-fu] [name=u]':'https://moz.com/learn/seo/backlinks'},'[data-fu] button'],
  answer:[{'[data-q]':'What is generative engine optimization?','[data-a]':'Generative engine optimization (GEO) is the practice of structuring web pages so AI assistants such as ChatGPT, Gemini and Perplexity can understand and cite them. It relies on direct answers of 40 to 50 words, verifiable figures, named authors and clean structured data.','[data-site]':'yourbrand.com'}],
  jsonld:[{'[data-src]':'https://ahrefs.com/blog/what-are-backlinks/'},'[data-auto]'],vs:[{'[data-k=a]':'Notion','[data-k=b]':'Confluence','[data-k=cat]':'knowledge base software','[data-k=own]':'Notion'}],
  utm:[{'[data-k=url]':'https://yourbrand.com/pricing','[data-k=med]':'referral','[data-k=camp]':'spring_launch','[data-k=cont]':'author_bio'}],
  llms:[{'[data-k=site]':'stripe.com','[data-k=name]':'Stripe','[data-k=summary]':'Stripe is a payments platform for online and in-person businesses.'}]};
function example(el,id){var x=EX[id];if(!x)return;var b=d.createElement('button');b.type='button';b.className='ft-ex';b.innerHTML=I.wand+'See an example';
  b.onclick=function(){Object.keys(x[0]).forEach(function(s){var i=q(s,el);if(i){i.value=x[0][s];i.dispatchEvent(new Event('input',{bubbles:true}));}});if(x[1])q(x[1],el).click();};el.insertBefore(b,el.firstChild);}

var IMPORT={fluff:0,read:0,npov:0,thread:1,mdfmt:1};
function importer(el,id){if(!(id in IMPORT))return;var f=d.createElement('form');f.className='ft-card ft-search ft-import';f.noValidate=true;
  f.innerHTML='<div class=ft-row><label class=ft-field>'+I.globe+'<input class=tw-in name=u placeholder="Import a live page: yourbrand.com/blog/post" aria-label="Page to import" spellcheck=false></label><button class="tw-btn ft-go" type=submit><span>Import the text</span></button></div><div class=ft-under><span>Or paste your own text below.</span></div><div class=tw-msg></div>';
  el.insertBefore(f,el.firstChild);
  f.addEventListener('submit',function(e){e.preventDefault();var u=T.normUrl(f.u.value),m=q('.tw-msg',f),b=q('button',f),say=function(t){m.innerHTML='<div class=tw-err role=alert>'+esc(t)+'</div>';};m.innerHTML='';if(!u){say(T.ERR.invalid_url);return;}
    b.disabled=true;T.grab(u).then(function(r){b.disabled=false;if(!r.ok||r.status>=400){say(r.ok?'This page answered with HTTP '+r.status+'.':T.errMsg(r));return;}
      var doc=T.parseDoc(r.body);T.qa('nav,footer,aside,header nav,form,[aria-hidden=true]',doc).forEach(function(n){n.remove();});var md=T.toMd(q('article',doc)||q('main',doc)||doc.body,r.url).slice(0,40000);
      if(T.words(md)<40){say('This page has almost no text without JavaScript. Paste the text below instead.');return;}
      var ta=q('[data-src]',el);ta.value=IMPORT[id]?md:md.split(/\n{2,}/).map(function(p){return T.plain(p).replace(/\s+/g,' ').trim();}).filter(Boolean).join('\n\n');ta.dispatchEvent(new Event('input',{bubbles:true}));var hl=q('[data-ev=hl]',el);if(hl)hl.click();});});}

window.ttFree={mount:function(el,id){var m=T.mounts[id];if(!m)return false;var body=d.createElement('div');body.className='tw-body';el.innerHTML='';el.appendChild(body);el.setAttribute('data-tool',id);
  m(body);example(body,id);importer(body,id);if(!el._ft){el._ft=1;el.addEventListener('click',copy);}el.setAttribute('data-ready','');return true;}};
T.qa('[data-ft-tool]').forEach(function(el){window.ttFree.mount(el,el.getAttribute('data-ft-tool'));});
})();
