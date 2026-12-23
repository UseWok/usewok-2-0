(function(){
// AI assistant logos, everywhere in the workspace: each one always shows its current mark (Google AI Mode, Copilot),
// and the black marks (ChatGPT, Grok) switch to their white version whenever they sit on a dark surface
// (dark theme, dark tooltips, the search palette), so a logo is never lost in the background.
if(window.ttLogoTone)return;
var d=document,DARK={chatgpt:'/models/chatgpt-w.png',grok:'/models/grok-w.png',x:'/models/x-w.svg'},LIGHT={chatgpt:'/models/chatgpt.png',grok:'/models/grok.png',x:'/models/x.svg'},
  FIX={'/models/copilot.png':'/models/copilot.svg','/models/google.png':'/models/google-ai.svg'};
function path(src){var i=src.indexOf('/models/');return i<0?'':src.slice(i).split('?')[0];}
var ctx=d.createElement('canvas').getContext('2d',{willReadFrequently:true});
function rgb(s){if(!ctx)return null;ctx.clearRect(0,0,1,1);ctx.fillStyle='transparent';ctx.fillStyle=s;ctx.fillRect(0,0,1,1);return ctx.getImageData(0,0,1,1).data;}
// Pick the nearest painted surface, even inside an inverted modal in light theme.
function behind(el){for(var n=el;n&&n!==d.documentElement;n=n.parentElement){var c=rgb(getComputedStyle(n).backgroundColor);if(c&&c[3]>127)return c;
  if(n.classList.contains('surface-inverted')||n.classList.contains('bg-dark-raised'))return [24,24,27];}
  return d.documentElement.classList.contains('dark')?[18,18,18]:[255,255,255];}
function lum(c){return (.2126*c[0]+.7152*c[1]+.0722*c[2])/255;}
function tone(img){var p=path(img.getAttribute('src')||'');if(!p)return;
  if(FIX[p]){img.setAttribute('src',FIX[p]);return;}
  var k=p==='/models/chatgpt.png'||p==='/models/chatgpt-w.png'?'chatgpt':p==='/models/grok.png'||p==='/models/grok-w.png'?'grok':p==='/models/x.svg'||p==='/models/x-w.svg'?'x':null;if(!k||!img.isConnected)return;
  var want=lum(behind(img))<.42?DARK[k]:LIGHT[k];if(p!==want)img.setAttribute('src',want);}
function scan(root){if(root.tagName==='IMG')tone(root);else if(root.querySelectorAll)[].forEach.call(root.querySelectorAll('img[src*="/models/"]'),tone);}
var queue=[],raf=0;
function flush(){raf=0;var q=queue;queue=[];q.forEach(function(n){if(n.isConnected)scan(n);});}
new MutationObserver(function(list){list.forEach(function(m){if(m.type==='attributes'){if(m.target.tagName==='IMG')queue.push(m.target);}else [].forEach.call(m.addedNodes,function(n){if(n.nodeType===1)queue.push(n);});});
  if(queue.length&&!raf)raf=requestAnimationFrame(flush);}).observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
// a theme switch re-reads every logo
new MutationObserver(function(){setTimeout(function(){scan(d.body);},60);}).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
if(d.body)scan(d.body);else addEventListener('DOMContentLoaded',function(){scan(d.body);});
window.ttLogoTone=scan;
})();
