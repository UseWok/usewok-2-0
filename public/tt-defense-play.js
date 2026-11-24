(function(){
// Defense · Play: the last 90 days replayed in about fourteen seconds, with the AI Strategist cursors.
// The kept line draws itself from left to right; at each drop the Researcher flags it, then the agent who answered
// lands on the riposte and drops its point on the curve. Every agent has its own lane, so nobody ever bunches up.
var d=document,T=[],live=null;
var START=700,DUR=12000,LANE=[.22,.4,.58,.76],CC={research:'d',strategy:'m',writer:'m',marketer:'l'};
function at(ms,f){T.push(setTimeout(f,ms));}
function rel(W,el,fx,fy){var r=el.getBoundingClientRect(),c=W.getBoundingClientRect();return [r.left-c.left+r.width*(fx==null?.5:fx),r.top-c.top+r.height*(fy==null?.5:fy)];}
function stop(){T.forEach(clearTimeout);T=[];if(live){var l=live;live=null;l();}}
function play(W,C,D,done){var K=window.ttStCur;stop();if(!K||matchMedia('(prefers-reduced-motion:reduce)').matches){done&&done();return;}
  C.render();
  var ch=C.root,g=C.g,L=d.createElement('div'),raf;L.className='tt-st-layer tt-df-play';L.setAttribute('aria-hidden','true');W.appendChild(L);
  W.setAttribute('data-play','');W.style.setProperty('--rv','0%');
  live=function(){cancelAnimationFrame(raf);L.remove();W.removeAttribute('data-play');W.style.removeProperty('--rv');
    [].forEach.call(ch.querySelectorAll('[data-on]'),function(e){e.removeAttribute('data-on');});done&&done();};
  var f=function(day){return START+Math.max(0,(day-g.s)/(D.N-1-g.s))*DUR;};
  // the kept line draws at one steady pace
  var t0=performance.now();(function tick(now){var p=Math.min(1,Math.max(0,(now-t0-START)/DUR));W.style.setProperty('--rv',(p*100).toFixed(2)+'%');if(p<1)raf=requestAnimationFrame(tick);})(t0);
  // one cursor per agent, each on its own lane
  var cs={};D.agents.forEach(function(a,i){var c=K.cur({k:a.k,n:a.n,c:CC[a.k]});L.appendChild(c);c.lane=i;c.busy=0;K.put(c,[W.clientWidth*(.2+i*.2),W.clientHeight+30]);c.style.opacity=0;cs[a.k]=c;
    at(80+i*140,function(){c.style.opacity=1;K.say(c,K.next(c,ttDfParts.TASK[a.k]),1);K.glide(c,rel(W,ch,.06+i*.03,LANE[i]),{ms:520});});});
  function idle(c,x){var a=c.a,y=rel(W,ch,0,LANE[c.lane])[1];K.shape(c,'arrow');K.say(c,K.next(c,ttDfParts.TASK[a.k]),1);K.glide(c,[Math.min(W.clientWidth-40,x+30+c.lane*14),y],{ms:420});}
  // an agent lands on its target just as it appears, then steps back to its lane, a little ahead of the line
  function act(c,el,tAt,txt,show){var lead=360;at(Math.max(0,tAt-lead),function(){if(!el.isConnected)return;c.busy++;K.shape(c,'arrow');K.glide(c,rel(W,el),{ms:lead/.8});});
    at(tAt,function(){show();if(!el.isConnected)return;K.shape(c,'point');K.press(W,c);K.say(c,txt);});
    at(tAt+700,function(){if(--c.busy>0)return;idle(c,rel(W,el)[0]);});}
  // the orange bars rise as their period is replayed
  [].forEach.call(ch.querySelectorAll('.tt-dh-bar'),function(b){at(f(+b.getAttribute('data-d')),function(){b.setAttribute('data-on','');});});
  var ok=0,gain=0;
  D.ev.forEach(function(e,k){if(e.d<g.s)return;var band=ch.querySelector('.tt-df-band[data-e="'+k+'"]'),evb=ch.querySelector('.tt-df-evb[data-e="'+k+'"]');if(!evb)return;
    act(cs.research,evb,f(e.d),'Drop on '+e.m.n+' · '+e.who,function(){band&&band.setAttribute('data-on','');evb.setAttribute('data-on','');});});
  D.rip.forEach(function(r,i){if(r.d<g.s)return;var mk=ch.querySelector('.tt-df-mk[data-i="'+i+'"]');if(!mk)return;if(r.kind!=='Signal'){ok++;gain+=r.gain||0;}
    // the signal lands right after the drop badge, then the answer and its echoes
    var t=f(r.d)+(r.kind==='Signal'?260:r.kind==='Publication'?520:380);
    act(cs[r.a],mk,t,r.kind==='Signal'?'Flagged in '+r.mins+' min':r.kind+(r.gain?' · +'+r.gain+' pts':''),function(){mk.setAttribute('data-on','');});});
  // the hand-over: the full chart is back, one white notification at the bottom
  at(START+DUR+500,function(){W.removeAttribute('data-play');D.agents.forEach(function(a,i){var c=cs[a.k];K.shape(c,'arrow');K.say(c,i===0?'All drops answered':'Done');});});
  at(START+DUR+1300,function(){[].forEach.call(L.children,function(c){c.style.opacity=0;});
    window.ttSP&&ttSP.toast(ok+' ripostes replayed · +'+Math.round(gain)+' pts kept');});
  at(START+DUR+1800,stop);}
window.ttDfPlay={run:play,stop:stop};
})();
