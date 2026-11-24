(function(){
// Explorer: replay how one assistant answers a prompt. A right-hand inspector (a bottom sheet on phones):
// the prompt and its numbers, a segmented assistant switcher with each one's verdict, the answer streamed like the
// UseWok AI chat, then where you stand in that answer and which pages it leaned on.
var d=document,de=d.documentElement;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var X=S('<path d="m14 4-10 10M4 4l10 10"/>'),PLAY=S('<path d="M5.5 3.8v10.4L14 9z"/>'),PEN=S('<path d="M3 15h3.2L15 6.2 11.8 3 3 11.8z"/><path d="M10.4 4.4l3.2 3.2"/>');
var box=null,timers=[],state=null;
function clear(){timers.forEach(function(t){clearTimeout(t);clearInterval(t);});timers=[];}
function later(f,ms){timers.push(setTimeout(f,ms));}
function AI(){return window.ttAI||{};}
function icon(k){var I=AI().icons||{};return I[k]||I.spark||'';}
function k1(v){return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function logo(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (w&&w.logo)||'/logo.png';}
function vlab(r){return r.v==='n'?'Not cited':(r.v==='r'?'Caveat · #':'#')+r.pos;}

function close(){if(!box)return;clear();var b=box;box=null;b.setAttribute('data-out','');b.removeAttribute('data-on');de.removeAttribute('data-modal-open');setTimeout(function(){b.remove();},240);}

function open(D,p,mk){if(box){clear();box.remove();box=null;}state={D:D,p:p};
  var cited=D.models.filter(function(m){return p.res[m.k].v!=='n';}).length,src=0;D.models.forEach(function(m){src+=p.res[m.k].src;});
  box=d.createElement('div');box.id='tt-rp';box.className='tt-rp';
  box.innerHTML='<div class="tt-rp__bd scrim-glass" aria-hidden=true></div>'+
    '<div role=dialog aria-modal=true aria-labelledby=tt-rp-t class="tt-rp__p bg-popover text-popover-foreground">'+
    '<header class=tt-rp__h><div class=tt-rp__eb><span class=tt-rp__live></span>Prompt replay<span class=tt-rp__sep></span>'+esc(D.intent[p.intent])+
      '<span class=tt-rp__fl>'+p.mk.map(function(f){return '<img src="/flags/'+f+'.png" alt="">';}).join('')+'</span></div>'+
      '<h2 id=tt-rp-t>'+esc(p.t)+'</h2>'+
      '<dl class=tt-rp__kpi><div><dt>Cited by</dt><dd>'+cited+'<small>/'+D.models.length+'</small></dd></div><div><dt>Best rank</dt><dd>'+(p.rank?'#'+p.rank:'—')+'</dd></div>'+
      '<div><dt>Asks / month</dt><dd>~'+k1(p.vol)+'</dd></div><div><dt>Pages read</dt><dd>'+src+'</dd></div></dl></header>'+
    '<div class=tt-rp__f role=tablist aria-label="Assistant">'+D.models.map(function(m){var r=p.res[m.k];
      return '<button type=button role=tab data-k="'+m.k+'" aria-selected=false class=tt-rp__tab><span class=tt-rp__tl><img src="/models/'+m.k+'.png" data-m="'+m.k+'" alt=""><span>'+m.n+'</span></span><em data-v='+r.v+'>'+vlab(r)+'</em></button>';}).join('')+'</div>'+
    '<div class=tt-rp__b></div>'+
    '<button type=button class=tt-rp__x aria-label=Close>'+X+'</button></div>';
  d.body.appendChild(box);de.setAttribute('data-modal-open','');var b=box;
  requestAnimationFrame(function(){requestAnimationFrame(function(){b.setAttribute('data-on','');});});
  q('.tt-rp__bd',b).addEventListener('click',close);
  q('.tt-rp__x',b).addEventListener('click',close);
  b.addEventListener('click',function(e){var c=e.target.closest('[data-k]');if(c&&c.getAttribute('data-k')!==state.mk)run(c.getAttribute('data-k'));});
  q('.tt-rp__f',b).addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();
    var ks=D.models.map(function(m){return m.k;}),i=(ks.indexOf(state.mk)+(e.key==='ArrowRight'?1:-1)+ks.length)%ks.length;run(ks[i]);q('[data-k="'+ks[i]+'"]',b).focus();});
  run(mk||D.models[0].k);}

function steps(p,r,m){var s=p.srcs;return [
  {i:'search',t:'Searched “'+p.t.toLowerCase().replace(/\?$/,'')+'”'},
  {i:'globe',t:'Read '+s[0][1]+', '+s[1][1]+' and '+Math.max(1,r.src-2)+' more pages'},
  {i:'chart',t:'Compared '+(p.rivals.length+1)+' brands that fit the request'},
  {i:'list',t:m.n+' ranked the options'}];}

function run(mk){if(!box)return;clear();var D=state.D,p=state.p,r=p.res[mk],m=D.models.filter(function(z){return z.k===mk;})[0];state.mk=mk;
  qa('[data-k]',box).forEach(function(x){var a=x.getAttribute('data-k')===mk;x.setAttribute('aria-selected',a?'true':'false');x.tabIndex=a?0:-1;});
  var body=q('.tt-rp__b',box);body.scrollTop=0;
  body.innerHTML='<div class=tt-ai-u><div class=tt-ai-u__b></div></div>'+
    '<div class=tt-ai-a data-live data-open><div class=tt-rp__who><img src="/models/'+mk+'.png" data-m="'+mk+'" alt="">'+m.n+'</div>'+
    '<button type=button class=tt-ai-disc aria-expanded=true disabled><span class=tt-ai-disc__l><span class=tt-ai-shim>Thinking</span></span>'+icon('chev')+'</button>'+
    '<div class=tt-ai-act><div><div class=tt-ai-act__st></div></div></div><div class=tt-ai-md></div></div><div class=tt-rp__after></div>';
  q('.tt-ai-u__b',body).textContent=p.t;
  var a=q('.tt-ai-a',body),st=q('.tt-ai-act__st',body),lab=q('.tt-ai-disc__l',body),disc=q('.tt-ai-disc',body),list=steps(p,r,m);
  disc.addEventListener('click',function(){if(disc.disabled)return;var o=!a.hasAttribute('data-open');a.toggleAttribute('data-open',o);disc.setAttribute('aria-expanded',o?'true':'false');});
  list.forEach(function(s,i){later(function(){qa('.tt-ai-shim',st).forEach(function(x){x.classList.remove('tt-ai-shim');});
    var e=d.createElement('div');e.className='tt-ai-step tt-ai-item';e.innerHTML=icon(s.i)+'<span class=tt-ai-shim>'+esc(s.t)+'</span>';st.appendChild(e);},90+i*150);});
  later(function(){qa('.tt-ai-shim',st).forEach(function(x){x.classList.remove('tt-ai-shim');});a.removeAttribute('data-live');
    lab.textContent='Worked for '+r.secs+'s · '+r.src+' pages';lab.classList.remove('tt-ai-swap');void lab.offsetWidth;lab.classList.add('tt-ai-swap');disc.disabled=false;
    later(function(){a.removeAttribute('data-open');disc.setAttribute('aria-expanded','false');},180);
    later(function(){answer(body,D,p,mk,r,m);},260);},90+list.length*150+120);}

function answer(body,D,p,mk,r,m){var A=D.answer(p,mk),el=q('.tt-ai-md',body),md=AI().md;
  var txt=A.open+'\n\n'+A.list.map(function(x,i){return (i+1)+'. **'+x.n+'**, '+x.d+'.';}).join('\n')+'\n\n'+A.close;
  el.innerHTML=md?md(txt):'<p>'+esc(txt)+'</p>';
  qa('li',el).forEach(function(li){var b=q('strong',li);if(b&&b.textContent===D.brand)li.className='tt-rp-me';});
  var words=[],w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,nodes=[];while((n=w.nextNode()))nodes.push(n);
  nodes.forEach(function(t){if(!t.nodeValue.trim())return;var f=d.createDocumentFragment();t.nodeValue.split(/(\s+)/).forEach(function(s){if(!s)return;if(/^\s+$/.test(s)){f.appendChild(d.createTextNode(s));return;}
    var sp=d.createElement('span');sp.className='tt-w';sp.textContent=s;f.appendChild(sp);words.push(sp);});t.parentNode.replaceChild(f,t);});
  var i=0,per=Math.max(1,Math.ceil(words.length/22)),iv=setInterval(function(){var bt=[];for(var k=0;k<per&&i<words.length;k++)bt.push(words[i++]);
    requestAnimationFrame(function(){bt.forEach(function(s){s.classList.add('on');});});
    if(i>=words.length){clearInterval(iv);later(function(){after(body,D,p,r,m,A);},120);}},24);timers.push(iv);}

// where you stand in this answer, then the pages it leaned on
function after(body,D,p,r,m,A){var host=q('.tt-rp__after',body),lead=p.rivals[0],top=p.srcs[0][1];
  var logoOf=function(n){if(n===D.brand)return logo();var c=p.rivals.filter(function(x){return x.n===n;})[0];return c?'/brands/'+c.k+'.png':logo();};
  var note=r.v==='c'?(r.pos===1?m.n+' recommends you first.':lead.n+' comes first. Pages on '+top+' weighed the most.'):
    r.v==='r'?m.n+' recommends you, with a line about the small number of independent reviews.':'You are not in this answer. '+lead.n+' is named first, mostly on the strength of '+top+'.';
  var rank='<ol class=tt-rp-rk>'+A.list.map(function(x,i){var me=x.n===D.brand;
    return '<li'+(me?' data-me':'')+' style="--i:'+i+'"><span class=tt-rp-rk__n>'+(i+1)+'</span><span class=tt-rp-rk__l><img src="'+esc(logoOf(x.n))+'" alt=""></span><span class=tt-rp-rk__t>'+esc(x.n)+'</span>'+
      (me?'<em>'+(r.v==='r'?'You · caveat':'You')+'</em>':'')+'</li>';}).join('')+
    (r.v==='n'?'<li data-out style="--i:'+A.list.length+'"><span class=tt-rp-rk__n>–</span><span class=tt-rp-rk__l><img src="'+esc(logo())+'" alt=""></span><span class=tt-rp-rk__t>'+esc(D.brand)+'</span><em>Not cited</em></li>':'')+'</ol>';
  var tot=0,ws=p.srcs.map(function(s,i){var v=p.srcs.length-i+1;tot+=v;return v;});
  var srcs='<ul class=tt-rp-sr>'+p.srcs.map(function(s,i){var pc=Math.round(ws[i]/tot*100);
    return '<li style="--i:'+i+';--w:'+pc+'%"><img src="'+(s[0]==='medium'?'/models/medium.png':'/brands/'+s[0]+'.png')+'" alt=""><span>'+esc(s[1])+'</span><i><b></b></i><em>'+pc+'%</em></li>';}).join('')+'</ul>';
  host.innerHTML='<section class=tt-rp-card><div class=tt-rp-card__h><b>Where you stand</b><span data-v='+r.v+'>'+vlab(r)+'</span></div><p>'+esc(note)+'</p>'+rank+'</section>'+
    '<section class=tt-rp-card><div class=tt-rp-card__h><b>Pages '+esc(m.n)+' leaned on</b><span>Share of the answer</span></div>'+srcs+'</section>';
  requestAnimationFrame(function(){host.setAttribute('data-on','');});}

addEventListener('keydown',function(e){if(e.key==='Escape'&&box){e.stopPropagation();close();}},true);
window.ttExReplay={open:open,close:close};
})();
