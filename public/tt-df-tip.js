(function(){
// Defense hover window: the same dark card as Settings → Integrations (hovering the stacked platforms: Blog, Notion,
// Medium…), each logo bare with its name. Used on the orange bars of the agent's day and on the chart: when the work
// ran, from what time to what time, on which content, and every connector, assistant and source it used.
if(window.ttDfTip)return;
var d=document,tip=null,cur=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var WHITE={'/models/chatgpt.png':'/models/chatgpt-w.png','/models/grok.png':'/models/grok-w.png','/models/x.svg':'/models/x-w.svg'};
function white(src){var p=String(src||'').split('?')[0];return WHITE[p]||src;}
function hm(t){return t?new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';}
var ST={done:'Done',live:'Working now',scheduled:'Planned',waiting:'Awaiting you',failed:'Stopped on an error'};
function items(L){var seen={};L=(L||[]).filter(function(c){if(!c||!c.img||seen[c.img])return false;seen[c.img]=1;return true;});
  return L.slice(0,8).map(function(c){return '<span class=tt-istk__i><span class=tt-istk__l><img src="'+esc(white(c.img))+'" alt=""></span>'+esc(c.label)+'</span>';}).join('');}
function used(m){var o=[];(m.steps||[]).forEach(function(s){(s.chips||[]).forEach(function(c){o.push(c);});(s.fork||[]).forEach(function(b){(b.steps||[]).forEach(function(x){(x.chips||[]).forEach(function(c){o.push(c);});});});});
  return o.sort(function(a,b){return (a.fav?1:0)-(b.fav?1:0);});}
// one mission: agent, time window, status, the content it worked on, then what it used
function mission(m,a,model){var c=m.content&&model&&model.contents&&model.contents[m.content];
  var when=m.status==='scheduled'?'Planned '+hm(m.start):hm(m.start)+' – '+(m.status==='live'?'now':hm(m.end||m.start));
  return '<p class=tt-istk__h>'+esc(a?a.n:'')+' · '+when+' · '+(ST[m.status]||'')+'</p>'+
    '<p class=tt-dftip-t>'+esc(c?c.title:m.title)+'</p>'+(m.deliverable?'<p class=tt-dftip-s>'+esc(m.deliverable)+'</p>':'')+items(used(m));}
function place(r){var w=tip.offsetWidth,h=tip.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-h-8;
  if(y<8)y=r.bottom+8;tip.style.left=Math.round(x)+'px';tip.style.top=Math.round(y)+'px';}
function show(r,html,key){if(!tip){tip=d.createElement('div');tip.className='tt-istk tt-dftip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);
    tip.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.closest('.tt-istk__i').remove();},true);}
  if(key!==cur||!tip.hasAttribute('data-on')){tip.innerHTML=html;cur=key;}place(r);tip.setAttribute('data-on','');}
function hide(){cur=null;if(tip)tip.removeAttribute('data-on');}
// the agent's day: any element carrying data-df-tip="<mission id>"
d.addEventListener('pointerover',function(e){if(e.pointerType&&e.pointerType!=='mouse')return;var el=e.target.closest&&e.target.closest('[data-df-tip]');
  if(!el){if(cur&&String(cur).indexOf('m:')===0)hide();return;}var R=window.ttDfTip.resolve&&ttDfTip.resolve(el.getAttribute('data-df-tip'));if(!R)return;
  show(el.getBoundingClientRect(),mission(R.m,R.a,R.model),'m:'+R.m.id);},{passive:true});
d.addEventListener('pointerdown',hide,true);addEventListener('scroll',hide,true);addEventListener('blur',hide);
window.ttDfTip={show:show,hide:hide,mission:mission,items:items,used:used,esc:esc,resolve:null};
})();
