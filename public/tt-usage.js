(function(){
// Settings → Usage: the provided quota rows, filled with the workspace's real figures from /api/credits
// (articles and brand mentions this month, prompts and competitors tracked, AI questions today).
// The window keeps its loading skeleton (tt-msettings.js) while the figures are on their way.
var d=document,busy=false,last=0,T=null;
function pane(){return d.querySelector('#tt-portal-settings-usage [data-testid="settings usage"]');}
function shown(){var p=d.getElementById('tt-portal-settings-usage');return p&&p.style.display!=='none';}
function q(s,r){return (r||d).querySelector(s);}
function fmt(n){return Number(n||0).toLocaleString('en-US');}
// templates, read once from the provided pane: a plain row and the row that carries "Add a pack"
function templates(p){if(T)return T;var a=q('#settings-usage-lookups',p),b=q('#settings-usage-trackers',p);if(!a||!b)return null;
  T={plain:a.cloneNode(true),pack:b.cloneNode(true),group:q('[data-slot=settings-rows]',p).cloneNode(false)};return T;}
function fill(box,id,label,caption,used,limit){box.id='settings-usage-'+id;box.setAttribute('data-testid','usage quota '+id);
  var row=q('[data-slot=settings-row]',box),txt=row.querySelectorAll(':scope>div:first-child>span'),track=q('[role=progressbar]',row),bar=q('[data-slot=progress-bar-fill]',row),pc=row.querySelector(':scope>span[data-slot=text]');
  var p=limit?Math.min(100,Math.round(used/limit*100)):0;
  txt[0].textContent=label;txt[1].textContent=caption;
  track.setAttribute('aria-label',label);track.setAttribute('aria-valuemax',String(limit||0));track.setAttribute('aria-valuenow',String(used));track.setAttribute('aria-valuetext',caption);
  bar.style.transform='translateX(-'+(100-(limit?p:0))+'%)';q('[data-slot=progress-bar]',row).setAttribute('data-state',limit&&used>=limit?'complete':'in-progress');
  if(pc)pc.textContent=limit?p+'%':'—';return box;}
function paint(j){var p=pane();if(!p)return;var t=templates(p);if(!t)return;
  var ai=j.ai||{used:0,limit:3},rows=(j.usage&&j.usage.rows)||[],ph=!!j.placeholder;
  var top=fill(t.plain.cloneNode(true),'ai','AI questions',ph?'—':ai.limit==null?fmt(ai.used)+' today · Unlimited':fmt(ai.used)+' / '+fmt(ai.limit)+' today',ai.used,ai.limit);
  var first=d.createElement('div');first.setAttribute('data-slot','settings-group');first.className='flex flex-col gap-2';
  var list=t.group.cloneNode(false);
  rows.forEach(function(r){var box=fill((r.pack?t.pack:t.plain).cloneNode(true),r.key,r.label,ph?'—':fmt(r.used)+' / '+fmt(r.limit)+' · '+r.hint,r.used,r.limit);
    var b=q('[data-testid="usage buy tracker pack"]',box);if(b){b.setAttribute('data-tt-usage-pack','');b.setAttribute('data-testid','usage buy '+r.key+' pack');}list.appendChild(box);});
  first.appendChild(top);first.appendChild(list);
  if(j.usage&&j.usage.resets){var n=d.createElement('p');n.setAttribute('data-slot','text');n.className='text-caption text-muted-foreground';
    n.textContent='Monthly limits reset on '+new Date(j.usage.resets).toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'UTC'})+'.';first.appendChild(n);}
  p.replaceChildren(first);p.removeAttribute('data-tt-busy');}
function load(force){var p=pane();if(!p||busy||(!force&&Date.now()-last<5000))return;
  var w=window.ttWS&&ttWS.cur&&ttWS.cur();if(typeof window.ttToken!=='function'||!w)return;busy=true;if(!p.hasAttribute('data-tt-ready'))p.setAttribute('data-tt-busy','');
  Promise.resolve(ttToken()).then(function(t){if(!t)throw 0;return fetch('/api/credits?ws='+encodeURIComponent(w.id),{headers:{authorization:'Bearer '+t},cache:'no-store'});})
    .then(function(r){return r.ok?r.json():null;})
    .then(function(j){last=Date.now();if(j){paint(j);p.setAttribute('data-tt-ready','');}})
    .catch(function(){}).then(function(){busy=false;var x=pane();if(x)x.removeAttribute('data-tt-busy');});}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tt-usage-pack]');if(!b||!window.ttGo)return;e.preventDefault();e.stopPropagation();ttGo({modal:'upgrade'});},true);
// re-read after every AI chat request
var F=window.fetch;window.fetch=function(u){var p=F.apply(this,arguments);if(typeof u==='string'&&u.indexOf('/api/ai-chat')===0)p.then(function(){setTimeout(function(){load(true);},300);},function(){});return p;};
function watch(){var portal=d.getElementById('tt-portal-settings-usage');if(!portal)return;
  // the pane is marked busy before it shows, so the skeleton covers it from the very first frame
  var p=pane();if(p&&!p.hasAttribute('data-tt-ready')){
    // the window's own rows from the first frame (the provided capture carries another product's sample rows)
    paint({placeholder:true,ai:{used:0,limit:0},usage:{rows:[['articles','Articles'],['mentions','Brand mentions'],['prompts','Prompts tracked'],['competitors','Competitors',1]].map(function(r){return {key:r[0],label:r[1],used:0,limit:0,pack:!!r[2]};})}});
    p.setAttribute('data-tt-busy','');}
  new MutationObserver(function(){if(shown())load(false);}).observe(portal,{attributes:true,attributeFilter:['style']});
  if(shown())load(true);}
addEventListener('focus',function(){if(shown())load(true);});
d.addEventListener('tt:tracking-changed',function(){last=0;if(shown())load(true);});
if(d.readyState!=='loading')watch();else d.addEventListener('DOMContentLoaded',watch);
})();
