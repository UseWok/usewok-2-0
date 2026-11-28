(function(){
// Settings → Usage → AI agent credits: real figures from /api/credits, refreshed on open, focus and after each AI answer.
var d=document,busy=false,last=0;
function row(){return d.getElementById('settings-usage-agent');}
function fmt(n){return (Math.round(n*10)/10).toLocaleString(d.documentElement.lang||'en');}
function paint(j){var r=row();if(!r)return;var txt=r.querySelector('.text-caption'),bar=r.querySelector('[role=progressbar]'),pct=r.querySelectorAll('span.shrink-0');
  var p=j.allowance?Math.min(100,Math.round(j.used/j.allowance*100)):0;
  if(txt)txt.textContent=fmt(j.used)+' / '+fmt(j.allowance);
  if(bar){bar.setAttribute('aria-valuenow',String(j.used));bar.setAttribute('aria-valuemax',String(j.allowance));var f=bar.firstElementChild;if(f)f.style.width=p+'%';}
  if(pct.length)pct[pct.length-1].textContent=p+'%';}
function load(force){if(busy||(!force&&Date.now()-last<5000))return;if(typeof window.ttToken!=='function')return;busy=true;
  Promise.resolve(ttToken()).then(function(t){if(!t)throw 0;return fetch('/api/credits',{headers:{authorization:'Bearer '+t},cache:'no-store'});}).then(function(r){return r.ok?r.json():null;})
  .then(function(j){last=Date.now();if(j&&typeof j.allowance==='number')paint(j);}).catch(function(){}).then(function(){busy=false;});}
// re-read after every AI chat request
var F=window.fetch;window.fetch=function(u){var p=F.apply(this,arguments);if(typeof u==='string'&&u.indexOf('/api/ai-chat')===0)p.then(function(){setTimeout(function(){load(true);},300);},function(){});return p;};
var uq=0;new MutationObserver(function(){if(uq)return;uq=setTimeout(function(){uq=0;var r=row();if(r&&r.offsetParent!==null)load(false);},400);}).observe(d.documentElement,{attributes:true,subtree:true,attributeFilter:['style','hidden','data-state']});
addEventListener('focus',function(){load(true);});
if(d.readyState!=='loading')load(true);else d.addEventListener('DOMContentLoaded',function(){load(true);});
})();
