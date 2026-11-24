(function(){
// Blog: the footer language switcher now really translates the page (free, cached per language), brand names kept.
var d=document,LS='tt-blogtr-',LANGS=['fr','es','pt','de','nl','it','zh'],nodes=[],gen=0;
var SKIP='script,style,noscript,code,pre,svg,textarea,[data-locale-popover],.local_link,.notranslate-keep';
function ok(s){return s.length>1&&s.length<=500&&/[A-Za-z]{2}/.test(s)&&!/^(https?:\/\/|www\.)/i.test(s);}
function collect(){if(nodes.length)return;var w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){var v=n.nodeValue.trim(),p=n.parentElement;if(!p||!ok(v)||p.closest(SKIP))continue;n.__en=n.nodeValue;nodes.push(n);}}
function load(l){try{return JSON.parse(localStorage.getItem(LS+l)||'{}')||{};}catch(e){return {};}}
function put(n,t){var src=n.__en,lead=src.match(/^\s*/)[0],tail=src.match(/\s*$/)[0];n.nodeValue=lead+t+tail;}
function apply(l){var g=++gen;collect();
  if(l==='en'||LANGS.indexOf(l)<0){nodes.forEach(function(n){n.nodeValue=n.__en;});return;}
  var m=load(l),miss=[];nodes.forEach(function(n){var k=n.__en.trim();if(m[k])put(n,m[k]);else if(miss.indexOf(k)<0)miss.push(k);});
  // the missing strings leave in batches the translate route accepts
  var batches=[],b=[],len=0;miss.forEach(function(k){if(b.length>=120||len+k.length>12000){batches.push(b);b=[];len=0;}b.push(k);len+=k.length;});if(b.length)batches.push(b);
  batches.forEach(function(bt){fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:l,texts:bt})})
    .then(function(r){return r.ok?r.json():null;}).then(function(j){if(!j||!j.out||g!==gen)return;
      bt.forEach(function(k,i){if(j.out[i])m[k]=j.out[i];});try{localStorage.setItem(LS+l,JSON.stringify(m));}catch(e){}
      nodes.forEach(function(n){var k=n.__en.trim();if(m[k])put(n,m[k]);});}).catch(function(){});});
  d.documentElement.lang=l;}
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.local_link');if(a)apply(a.getAttribute('hreflang'));});
function start(){try{var s=localStorage.getItem('tt-lang');if(s&&s!=='en')apply(s);}catch(e){}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();
