(function(){
// Public pages in the visitor's language (English is the source). Translations come from /api/translate,
// shared by every visitor on the server and kept in this browser. A page in another language is never painted
// in English first: it stays hidden until its texts are swapped, then appears directly in the chosen language.
if(window.ttSiteTr)return;
var d=document,de=d.documentElement,LANGS=['fr','es','pt','de','nl','it','zh'],I18N_V=1,LS='tt-sitetr'+(1+I18N_V)+'-';
try{localStorage.removeItem('tt-sitetr1-fr');LANGS.forEach(function(l){localStorage.removeItem('tt-sitetr1-'+l);});}catch(e){}
// Translation is never automatic: the page opens in its original language and only a click on the
// language menu translates it. A shared link can still ask for a language explicitly (?lang=fr).
var boot=window.uwReader?.lang||'en';
try{var ql=new URLSearchParams(location.search).get('lang')||localStorage.getItem('tt-lang');if(LANGS.indexOf(ql)>-1)boot=ql;}catch(e){}
var lang=boot,cache={},dicts={},orig=new WeakMap(),shown=new WeakMap(),timer=0,ready=false,running=0;
var st=d.createElement('style');st.textContent='html.tt-tr-busy,html.tt-tr-busy *{cursor:progress!important}';
(d.head||de).appendChild(st);
if(lang!=='en')de.lang=lang==='zh'?'zh-CN':lang;
// the choice is remembered for the menu only; it is never applied on load
if(lang!=='en'){try{sessionStorage.setItem('tt-tr-on','1');}catch(e){}}
// hidden until the chosen language is in place (a safety limit only guards against a dead network)
var pre=null,safety=0;
function hide(){if(!pre){pre=d.createElement('style');pre.textContent='html:not(.tt-tr-ready) body{opacity:0!important}';(d.head||de).appendChild(pre);}
  de.classList.remove('tt-tr-ready');clearTimeout(safety);safety=setTimeout(reveal,window.uwReader?8000:1500);}
function reveal(){de.removeAttribute('data-reading');clearTimeout(safety);de.classList.add('tt-tr-ready');if(pre){pre.remove();pre=null;}}
if(lang!=='en')hide();

var SKIP='script,style,noscript,svg,code,pre,textarea,select,[translate=no],.notranslate,[data-tt-notr],[data-locale-popover],[data-locale-switcher]';
function load(l){if(!cache[l]){var m={};try{m=JSON.parse(localStorage.getItem(LS+l)||'{}')||{};}catch(e){}cache[l]=m;}return cache[l];}
function store(l){try{localStorage.setItem(LS+l,JSON.stringify(cache[l]));}catch(e){try{localStorage.removeItem(LS+l);}catch(x){}}}
function ok(s){return s.length>1&&s.length<=2000&&/[A-Za-z\u00C0-\u024F]{2}/.test(s)&&!/^(https?:\/\/|www\.)/i.test(s)&&!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(s);}

// every text already translated for the whole site, fetched once per visit: other pages open translated at once
// The reviewed per-language file (/i18n/<lang>.json) is authoritative and served from the static cache;
// the shared server dictionary only fills texts the file does not have yet.
function dict(l){if(l==='en')return Promise.resolve();if(dicts[l])return dicts[l];
  var file=fetch('/i18n/'+l+'.json?v='+I18N_V).then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(j){var m=load(l);Object.keys(j).forEach(function(k){m[k]=j[k];});store(l);}},function(){});
  dicts[l]=file.then(function(){return fetch('/api/translate?lang='+l);}).then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(j&&j.dict){var m=load(l);Object.keys(j.dict).forEach(function(k){if(m[k]==null)m[k]=j.dict[k];});store(l);}},function(){});
  if(window.uwReader)return dicts[l];
  return file.then(function(){if(!Object.keys(load(l)).length)return dicts[l];});}

// visible texts under the given roots (the whole page by default), with their English original
function collect(roots){var out=[];roots=roots||(d.body?[d.body]:[]);
  roots.forEach(function(root){
    if(root.nodeType===3){var p=root.parentElement;if(p&&!p.closest(SKIP)&&root.data.trim())push(root);return;}
    if(root.nodeType!==1||root.closest(SKIP))return;
    var w=d.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentElement;
      return p&&!p.closest(SKIP)&&n.data.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}}),n;
    while((n=w.nextNode()))push(n);
    var els=root.matches&&root.matches('input[placeholder],textarea[placeholder]')?[root]:[];
    [].push.apply(els,root.querySelectorAll('input[placeholder],textarea[placeholder]'));
    els.forEach(function(el){if(el.closest('[translate=no],[data-tt-notr]'))return;
      var o=el.getAttribute('data-tt-ph');if(o==null||el.placeholder!==el.getAttribute('data-tt-ph-shown')){o=el.placeholder;el.setAttribute('data-tt-ph',o);}
      var k=o.trim();if(ok(k))out.push({el:el,o:o,k:k});});});
  function push(n){var o=orig.get(n);
    // a page script changed this text since it was translated: its new value is the new original
    if(o==null||n.data!==shown.get(n)){o=n.data;orig.set(n,o);}
    var k=o.trim();if(ok(k))out.push({n:n,o:o,k:k});}
  return out;}

function apply(items,l){var m=l==='en'?null:load(l);
  items.forEach(function(it){var t=m?m[it.k]:it.k;if(t==null)return;var v=it.o.replace(it.k,t);
    if(it.n){if(it.n.data!==v)it.n.data=v;shown.set(it.n,v);}
    else{if(it.el.placeholder!==v)it.el.placeholder=v;it.el.setAttribute('data-tt-ph-shown',v);}});}

function request(l,keys){var m=load(l),chunks=[],cur=[],size=0;
  if(window.uwReader)return window.uwReader.translate(l,keys,m).catch(function(){}).then(function(){store(l);});
  keys.forEach(function(k){if(cur.length>=100||size+k.length>10000){chunks.push(cur);cur=[];size=0;}cur.push(k);size+=k.length;});
  if(cur.length)chunks.push(cur);
  var i=0;function next(){if(i>=chunks.length)return Promise.resolve();var batch=chunks[i++];
    return fetch('/api/translate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({to:l,texts:batch})})
      .then(function(r){return r.ok?r.json():null;})
      .then(function(j){if(j&&Array.isArray(j.out))batch.forEach(function(k,x){if(typeof j.out[x]==='string'&&j.out[x])m[k]=j.out[x];});},function(){})
      .then(next);}
  // three requests side by side
  return Promise.all([next(),next(),next()]).then(function(){store(l);});}

function translate(l){if(l==='en'){apply(collect(),l);return Promise.resolve();}
  running++;
  return dict(l).then(function(){var items=collect(),m=load(l),seen={},missing=[];
    if(!window.uwReader&&l===lang)apply(items,l);
    items.forEach(function(it){if(m[it.k]==null&&!seen[it.k]){seen[it.k]=1;missing.push(it.k);}});
    return missing.length?request(l,missing):null;})
  .then(function(){running--;if(l===lang)apply(collect(),l);},function(){running--;});}

// texts added later (menus, plan cards, messages): known ones are swapped before they are painted,
// unknown ones are fetched and swapped right after
function watch(){new MutationObserver(function(recs){if(lang==='en'||!ready)return;var roots=[];
    recs.forEach(function(r){if(r.type==='characterData')roots.push(r.target);else [].push.apply(roots,r.addedNodes);});
    if(!roots.length)return;var items=collect(roots);apply(items,lang);
    var m=load(lang);if(running||!items.some(function(it){return m[it.k]==null;}))return;
    clearTimeout(timer);timer=setTimeout(function(){translate(lang);},150);})
  .observe(d.body,{childList:true,subtree:true,characterData:true});}

// the page's own language menu stores the choice and updates the flag; this swaps the texts, the new
// language appears directly (the page is hidden for the instant of the swap, never shown half translated)
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.local_link[hreflang]');if(!a)return;
  var l=a.getAttribute('hreflang');l=LANGS.indexOf(l)>-1?l:'en';if(l===lang)return;
  lang=l;de.lang=l==='zh'?'zh-CN':l;try{localStorage.setItem('tt-lang',l);}catch(x){}
  if(l==='en'){apply(collect(),l);return;}
  var known=Object.keys(load(l)).length>0;if(!known)hide();
  de.classList.add('tt-tr-busy');translate(l).then(function(){de.classList.remove('tt-tr-busy');reveal();});},true);

// the dictionary is fetched as soon as the language menu is approached, so the click swaps instantly
function warm(e){var t=e.target.closest&&e.target.closest('[data-locale-switcher],[data-locale-popover],.local_link[hreflang]');if(!t)return;
  var a=t.closest('.local_link[hreflang]');if(a){var l=a.getAttribute('hreflang');if(LANGS.indexOf(l)>-1)dict(l);}else LANGS.forEach(function(l){if(Object.keys(load(l)).length<50)dict(l);});}
d.addEventListener('pointerover',warm,{passive:true});d.addEventListener('focusin',warm);
function start(){
  if(lang==='en'){ready=true;watch();return;}
  // what this browser already knows is applied before the first paint, the rest before the page appears
  if(!window.uwReader)apply(collect(),lang);
  // the page appears as soon as the shared dictionary is in place; rare texts not in it yet are swapped in right after
  if(!window.uwReader)dict(lang).then(function(){apply(collect(),lang);reveal();},reveal);
  translate(lang).then(function(){ready=true;reveal();},function(){ready=true;reveal();});watch();}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
// other languages' dictionaries are not loaded: only the chosen one
window.ttSiteTr={lang:function(){return lang;},refresh:function(){return translate(lang);}};
})();
