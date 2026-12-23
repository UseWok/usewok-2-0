(function(){
// Defense: hovering the workflow button of the rail opens the dark window with the agent's missions, the next one
// first; a mission opens its workflow. A click on the button itself still opens the live or the last mission.
if(window.ttDfRailPop)return;
var d=document,pop=null,btn=null,get=null,pick=null,tIn=0,tOut=0;
var ST={live:'Live',scheduled:'Next',waiting:'Awaiting you',failed:'Error',done:'Done'};
var GO='<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M4.5 2.5L8 6 4.5 9.5"/></svg>';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function hm(t){return new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
function day(t){return window.ttDfCard.h.day(t);}
function order(a){var M=a.missions||[],nx=M.filter(function(m){return m.status==='scheduled';}).sort(function(x,y){return x.start-y.start;}),
  lv=M.filter(function(m){return m.status==='live';}),rest=M.filter(function(m){return m.status!=='scheduled'&&m.status!=='live';}).sort(function(x,y){return y.start-x.start;});
  return nx.slice(0,2).concat(lv,rest).slice(0,8);}
function when(m){var L=window.ttDfLive;if(m.status==='scheduled')return (day(m.start)==='Today'?'':day(m.start)+' ')+hm(m.start)+(L?' · in '+L.cd(m.start):'');
  if(m.status==='live')return L?L.up(m.start):'now';return day(m.start)+' · '+hm(m.start);}
function html(a){var L=order(a);
  return '<header class=tt-dfrp-hd><b>Missions</b><small>'+esc(a.n)+'</small></header>'+(L.length?'<div class=tt-dfrp-l role=menu>'+L.map(function(m){
    return '<button type=button role=menuitem class=tt-dfrp-r data-rp="'+esc(m.id)+'" data-s='+m.status+'><i></i><span><b>'+esc(m.title)+'</b><small>'+(ST[m.status]||'Done')+' · '+when(m)+'</small></span>'+GO+'</button>';}).join('')+'</div>'
    :'<p class=tt-dfrp-e>No mission yet. Its first one starts with the records it works on.</p>');}
function place(){var r=btn.getBoundingClientRect(),w=Math.min(288,innerWidth-16),left=r.left-w-10;if(left<8)left=Math.min(innerWidth-w-8,r.right+10);
  pop.style.width=w+'px';pop.style.left=left+'px';var h=pop.offsetHeight;pop.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top+r.height/2-h/2))+'px';}
function show(){var a=get&&get();if(!a||!btn||!btn.isConnected)return;
  if(!pop){pop=d.createElement('div');pop.className='tt-dfrp';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Missions');
    pop.addEventListener('mouseenter',function(){clearTimeout(tOut);});pop.addEventListener('mouseleave',hideSoon);
    pop.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.remove();},true);
    pop.addEventListener('click',function(e){var b=e.target.closest('[data-rp]');if(!b)return;var id=b.getAttribute('data-rp'),m=((get()||{}).missions||[]).filter(function(x){return x.id===id;})[0];hide();if(m&&pick)pick(m);});}
  pop.innerHTML=html(a);d.body.appendChild(pop);place();requestAnimationFrame(function(){if(pop)pop.setAttribute('data-on','');});}
function hide(){clearTimeout(tIn);clearTimeout(tOut);if(pop&&pop.isConnected){pop.removeAttribute('data-on');pop.remove();}}
function hideSoon(){clearTimeout(tIn);clearTimeout(tOut);tOut=setTimeout(hide,180);}
function bind(b,g,p){btn=b;get=g;pick=p;b.removeAttribute('title');
  b.addEventListener('mouseenter',function(){if(!matchMedia('(hover:hover)').matches)return;clearTimeout(tOut);clearTimeout(tIn);tIn=setTimeout(show,140);});
  b.addEventListener('mouseleave',hideSoon);b.addEventListener('click',hide);}
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop&&pop.isConnected)hide();},true);
addEventListener('resize',hide);
window.ttDfRailPop={bind:bind,hide:hide};
})();
