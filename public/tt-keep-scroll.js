(function(){
// A refresh brings the visitor back exactly where they were on the page (the page's late layout changes
// otherwise push the browser's own restore back to the top).
var K='tt-scroll:'+location.pathname;
try{if('scrollRestoration' in history)history.scrollRestoration='manual';}catch(e){}
function save(){try{sessionStorage.setItem(K,String(Math.round(scrollY)));}catch(e){}}
addEventListener('pagehide',save);
addEventListener('beforeunload',save);
var y=0;try{y=parseInt(sessionStorage.getItem(K)||'0',10)||0;}catch(e){}
if(!y||location.hash)return;
var stop=false,t0=Date.now();
function go(){if(!stop&&Math.abs(scrollY-y)>2)scrollTo({top:y,left:0,behavior:'instant'});}
// re-applied while the page settles (fonts, pictures, pricing cards), and never against the visitor's own scrolling
['wheel','touchstart','keydown','mousedown'].forEach(function(e){addEventListener(e,function(){stop=true;},{once:true,passive:true});});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else go();
addEventListener('load',function(){go();var n=0,iv=setInterval(function(){go();if(++n>10||stop||Date.now()-t0>4000)clearInterval(iv);},120);},{once:true});
})();
