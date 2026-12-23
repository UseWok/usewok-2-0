(function(){
// Translation is opt-in: nothing is machine translated until the visitor picks a language themselves.
// Without that choice the page keeps its original English strings, so no half-translated state can appear.
var ON=false;try{ON=sessionStorage.getItem('tt-tr-on')==='1';}catch(e){}
if(!ON){window.ttAutoTr=function(){};window.ttAutoTrIdle=function(){return Promise.resolve();};return;}
// Free automatic translation for every interface string the built-in dictionaries don't cover yet.
// Results are cached per language, so each string is translated once.
// v2: older caches held brand names translated by mistake, they are dropped and rebuilt
try{LANGS_OLD=['fr','es','pt','de','nl','it','zh'];LANGS_OLD.forEach(function(l){localStorage.removeItem('tt-autotr-'+l);});}catch(e){}
try{['fr','es','pt','de','nl','it','zh'].forEach(function(l){localStorage.removeItem('tt-autotr2-'+l);});}catch(e){}
var LANGS_OLD,LS='tt-autotr3-',LANGS=['fr','es','pt','de','nl','it','zh'],cache={},Q={},tried={},busy=0,timer=0;
var SKIP='#tt-ai .tt-ai__log,#tt-ai .tt-ai-h__list,#tt-ai .tt-ai__title,pre,code,textarea,[contenteditable],[data-tt-notr],[data-testid="workspace home recent shops data"],[data-testid="explorer search row"],[data-testid="swipe file title tile"],.tt-tp,.tt-ft-out';
function load(l){if(!cache[l]){var m={};try{m=JSON.parse(localStorage.getItem(LS+l)||'{}')||{};}catch(e){}cache[l]=m;}return cache[l];}
function store(l){try{localStorage.setItem(LS+l,JSON.stringify(cache[l]));}catch(e){}}
function ok(s){return s.length>1&&s.length<=500&&/[A-Za-z]{2}/.test(s)&&!/^(https?:\/\/|www\.|\/)/i.test(s)&&!/@[\w-]+\./.test(s)&&!/^[A-Z0-9_-]{3,}$/.test(s)&&!/^[\w.-]+\.(txt|xml|json|com|io|app|html)$/i.test(s)&&!/^[\d\s.,:;%€$£+\-–—·×/|()#@]+[a-z]{0,3}$/i.test(s);}
function cur(){return window.ttLangCode||'en';}

window.ttAutoTr=function(key,node,l){
  if(l==='en'||LANGS.indexOf(l)<0||!ok(key))return;
  try{if(window.ttWS&&ttWS.cur().name===key)return;}catch(e){}
  var m=load(l);if(m[key]!=null||tried[l+'\u0001'+key])return;
  var el=node.nodeType===1?node:node.parentElement;if(el&&el.closest&&el.closest(SKIP))return;
  (Q[l]||(Q[l]={}))[key]=1;clearTimeout(timer);timer=setTimeout(pump,fast?0:140);};

// while a loading screen waits on us, batches leave at once and more of them run side by side
var fast=0;
function pump(){timer=0;var l=cur(),q=Q[l];if(!q)return;
  // nothing is sent to the translator before the reviewed language file has been merged
  if(!files[l]){file(l).then(pump);return;}
  var fm=load(l);Object.keys(q).forEach(function(k){if(fm[k]!=null)delete q[k];});
  while(busy<(fast?8:3)){var keys=Object.keys(q),batch=[],n=0;if(!keys.length)return;
    for(var i=0;i<keys.length&&batch.length<120;i++){if(n+keys[i].length>12000&&batch.length)break;batch.push(keys[i]);n+=keys[i].length;delete q[keys[i]];}
    send(l,batch);}}
function send(l,batch){busy++;
  fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:l,texts:batch})})
    .then(function(r){return r.ok?r.json():null;})
    .then(function(j){var m=load(l),x={};x[l]={};
      if(j&&j.out)batch.forEach(function(k,i){var v=j.out[i];if(typeof v==='string'&&v){m[k]=v;x[l][k]=v;}else tried[l+'\u0001'+k]=1;});
      else batch.forEach(function(k){tried[l+'\u0001'+k]=1;});
      store(l);if(Object.keys(x[l]).length&&window.ttI18n)ttI18n(x);})
    .catch(function(){batch.forEach(function(k){tried[l+'\u0001'+k]=1;});})
    .then(function(){busy--;pump();});}

// resolves once nothing is queued, waiting or in flight for the current language, checked over two frames in a row
window.ttAutoTrIdle=function(){fast++;if(timer){clearTimeout(timer);pump();}
  return new Promise(function(res){var calm=0;(function chk(){var q=Q[cur()];
    if(!timer&&!busy&&(!q||!Object.keys(q).length)){if(++calm>=2){fast=Math.max(0,fast-1);res();return;}}else calm=0;
    requestAnimationFrame(chk);})();});};

// boot: merge what was already translated, then queue whatever is still missing for the current language
// the reviewed per-language file (/i18n/<lang>.json) always wins over anything translated on the fly
var files={},loading={};
function file(l){if(loading[l])return loading[l];
  loading[l]=fetch('/i18n/'+l+'.json?v=1').then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(j){var m=load(l),x={};x[l]=j;Object.keys(j).forEach(function(k){m[k]=j[k];});store(l);if(window.ttI18n)ttI18n(x);}},function(){})
    .then(function(){files[l]=1;});return loading[l];}
if(LANGS.indexOf(cur())>-1)file(cur());
var all={},any=false;LANGS.forEach(function(l){var m=load(l);if(Object.keys(m).length){all[l]=m;any=true;}});
if(window.ttI18n)ttI18n(any?all:{});
})();
