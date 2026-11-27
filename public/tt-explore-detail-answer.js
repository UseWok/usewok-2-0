(function(){
// The AI answer tab of the Explorer detail page: the prompt, then the assistant thinking, reading and answering,
// drawn with the UseWok AI chat components. Your brand is only highlighted in violet, nothing more.
var d=document,T=[];
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function AI(){return window.ttAI||{};}
function icon(k){var I=AI().icons||{};return I[k]||I.spark||'';}
function later(f,ms){T.push(setTimeout(f,ms));}
function stop(){T.forEach(function(t){clearTimeout(t);clearInterval(t);});T=[];}
function steps(p,r,m){var s=p.srcs;return [{i:'search',t:'Searched “'+p.t.toLowerCase().replace(/\?$/,'')+'”'},
  {i:'globe',t:'Read '+s[0][1]+', '+s[1][1]+' and '+Math.max(1,r.src-2)+' more pages'},
  {i:'chart',t:'Compared '+(p.rivals.length+1)+' brands that fit the request'},{i:'list',t:m.n+' ranked the options'}];}

// host: an empty element. done(): called once the answer is fully written.
function play(host,D,p,mk,done){stop();var r=p.res[mk],m=D.models.filter(function(z){return z.k===mk;})[0];
  if(D.real){host.innerHTML='<div class=tt-ai-u><div class=tt-ai-u__b></div></div><div class=tt-ai-a><div class=tt-pd-who><img src="/models/'+mk+'.png" alt="">'+esc(m.n)+'</div><div class=tt-ai-md></div></div>';q('.tt-ai-u__b',host).textContent=p.t;var text=q('.tt-ai-md',host);text.style.whiteSpace='pre-wrap';text.textContent=r.text||'No verified data yet.';if(done)done(D.answer(p,mk));return;}
  host.innerHTML='<div class=tt-ai-u><div class=tt-ai-u__b></div></div>'+
    '<div class=tt-ai-a data-live data-open><div class=tt-pd-who><img src="/models/'+mk+'.png" data-m="'+mk+'" alt="">'+esc(m.n)+'</div>'+
    '<button type=button class=tt-ai-disc aria-expanded=true disabled><span class=tt-ai-disc__l><span class=tt-ai-shim>Thinking</span></span>'+icon('chev')+'</button>'+
    '<div class=tt-ai-act><div><div class=tt-ai-act__st></div></div></div><div class=tt-ai-md></div></div>';
  q('.tt-ai-u__b',host).textContent=p.t;
  var a=q('.tt-ai-a',host),st=q('.tt-ai-act__st',host),lab=q('.tt-ai-disc__l',host),disc=q('.tt-ai-disc',host),list=steps(p,r,m);
  disc.addEventListener('click',function(){if(disc.disabled)return;var o=!a.hasAttribute('data-open');a.toggleAttribute('data-open',o);disc.setAttribute('aria-expanded',o?'true':'false');});
  list.forEach(function(s,i){later(function(){qa('.tt-ai-shim',st).forEach(function(x){x.classList.remove('tt-ai-shim');});
    var e=d.createElement('div');e.className='tt-ai-step tt-ai-item';e.innerHTML=icon(s.i)+'<span class=tt-ai-shim>'+esc(s.t)+'</span>';st.appendChild(e);},90+i*150);});
  later(function(){qa('.tt-ai-shim',st).forEach(function(x){x.classList.remove('tt-ai-shim');});a.removeAttribute('data-live');
    lab.textContent='Worked for '+r.secs+'s · '+r.src+' pages';lab.classList.remove('tt-ai-swap');void lab.offsetWidth;lab.classList.add('tt-ai-swap');disc.disabled=false;
    later(function(){a.removeAttribute('data-open');disc.setAttribute('aria-expanded','false');},180);
    later(function(){write(host,D,p,mk,done);},260);},90+list.length*150+120);}

function write(host,D,p,mk,done){var A=D.answer(p,mk),el=q('.tt-ai-md',host),md=AI().md;
  var txt=A.open+'\n\n'+A.list.map(function(x,i){return (i+1)+'. **'+x.n+'**, '+x.d+'.';}).join('\n')+'\n\n'+A.close;
  el.innerHTML=(md?md(txt):'<p>'+esc(txt)+'</p>').split(esc(D.brand)).join('<mark class=tt-pd-me>'+esc(D.brand)+'</mark>');
  var words=[],w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,nodes=[];while((n=w.nextNode()))nodes.push(n);
  nodes.forEach(function(t){if(!t.nodeValue.trim())return;var f=d.createDocumentFragment();t.nodeValue.split(/(\s+)/).forEach(function(s){if(!s)return;if(/^\s+$/.test(s)){f.appendChild(d.createTextNode(s));return;}
    var sp=d.createElement('span');sp.className='tt-w';sp.textContent=s;f.appendChild(sp);words.push(sp);});t.parentNode.replaceChild(f,t);});
  var i=0,per=Math.max(1,Math.ceil(words.length/22)),iv=setInterval(function(){var bt=[];for(var k=0;k<per&&i<words.length;k++)bt.push(words[i++]);
    requestAnimationFrame(function(){bt.forEach(function(s){s.classList.add('on');});});
    if(i>=words.length){clearInterval(iv);later(function(){done&&done(A);},120);}},24);T.push(iv);}

window.ttPdAnswer={play:play,stop:stop};
})();
