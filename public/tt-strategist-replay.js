(function(){
// AI Strategist: Play lets the four agents rebuild the month in front of you, as a real team with one job each.
// Researcher: reads the Explorer, finds the prompt you lose and opens a slot for it.
// Strategist: reasons about where this audience reads, picks the platform, then the best day and time.
// Writer: drafts a title, rethinks it against the exact question, rewrites it.
// Marketer: adds the social echoes one by one and queues them.
// They work as a pipeline on a few articles you can follow; the rest of the month fills in around them.
var d=document,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,T=[],live=null,gen=0;
var WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],ST=['research','strategy','writer','marketer'];
function M(){return window.ttStData.meta;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function k1(v){return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
// each agent walks through its lines in turn, so the same words never come back twice in a row
function next(c,a){var h=c.ph=c.ph||{},k=a[0],i=h[k]==null?Math.floor(Math.random()*a.length):(h[k]+1)%a.length;h[k]=i;return a[i];}
function rnd(a,b){return a+Math.random()*(b-a);}
function at(ms,f){T.push(setTimeout(f,ms));}
// the whole run lasts fifteen seconds at one steady pace: every pause and move plays at this speed
var SP=.8,RUN=15000,FIN=13400;
function wait(ms){var g=gen;return new Promise(function(r){at(ms*SP,function(){if(g===gen)r();});});}
function box(W,el){var r=el.getBoundingClientRect(),c=W.getBoundingClientRect();return {x:r.left-c.left,y:r.top-c.top,w:r.width,h:r.height};}
function pt(W,el,fx,fy){var b=box(W,el);return [b.x+b.w*fx,b.y+b.h*fy];}
function blogLogo(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (w&&w.logo)||'/logo.png';}
function dsrc(k){return k==='blog'?blogLogo():'/models/'+k+'.png';}

// ---------- cursors ----------
// drawn as vectors, so their edges stay clean at any size (no stray pixels around the hand or the arrow)
var CUR={arrow:'<svg viewBox="0 0 20 22" width="20" height="22" aria-hidden="true"><path d="M2.5 1.8v15.6l4.2-4 2.9 6.6 2.9-1.3-2.9-6.5 5.9-.3z" fill="var(--cc)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  point:'<svg viewBox="0 0 22 24" width="22" height="24" aria-hidden="true"><path d="M8.2 2.6a1.7 1.7 0 0 1 3.4 0v7l.2-1a1.6 1.6 0 0 1 3.1.4v.8a1.6 1.6 0 0 1 3.1.4v.9a1.5 1.5 0 0 1 3 .3v4.6c0 3.6-2.6 6.4-6.2 6.4h-1.6c-2 0-3.7-.9-4.9-2.6l-3.8-5.2a1.7 1.7 0 0 1 2.6-2.2l1.1 1.2z" fill="var(--cc)" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>'};
var CC={d:'#6d28d9',m:'#b46cf5',l:'#d9a8f8'};
function cur(a){var c=d.createElement('div');c.className='tt-st-cur';c.setAttribute('data-c',a.c);c.setAttribute('data-k','arrow');
  c.innerHTML='<i class=tt-st-cg>'+CUR.arrow+'</i><span><b>'+esc(a.n)+'</b><i></i></span>';c.a=a;return c;}
function shape(c,k){if(k==='hand')k='point';if(c.getAttribute('data-k')===k)return;c.setAttribute('data-k',k);c.firstChild.innerHTML=CUR[k];}
// what the agent is doing, next to its name; thinking shows three soft dots
function say(c,t,think){var s=c.querySelector('span'),i=s.querySelector('i');
  i.innerHTML=t?esc(t)+(think?'<u class=tt-st-dots><s></s><s></s><s></s></u>':''):'';s.toggleAttribute('data-t',!!t);
  if(t&&i.animate)i.animate([{opacity:0,translate:'2px 0'},{opacity:1,translate:'0 0'}],{duration:200,easing:'ease-out'});}
function put(c,p){c.p=p;c.style.translate=p[0]+'px '+p[1]+'px';}
function now(c){if(c._a&&c._a.playState==='running'){var t=getComputedStyle(c).translate.split(' ');return [parseFloat(t[0])||0,parseFloat(t[1])||0];}return c.p;}
// a hand-drawn path: a slight curve, slow start, quick middle, soft landing
function glide(c,to,o){o=o||{};var f=now(c)||to,dx=to[0]-f[0],dy=to[1]-f[1],dist=Math.hypot(dx,dy);
  if(dist<1){put(c,to);return wait(o.ms||0);}
  var ms=Math.round(o.ms||Math.min(820,Math.max(220,180+dist*.62))*rnd(.92,1.08)),bend=(o.bend!=null?o.bend:rnd(-.18,.18))*dist;
  var cx=(f[0]+to[0])/2-dy/dist*bend,cy=(f[1]+to[1])/2+dx/dist*bend,fr=[];
  for(var i=0;i<=24;i++){var t=i/24,u=1-t;fr.push({translate:(u*u*f[0]+2*u*t*cx+t*t*to[0]).toFixed(1)+'px '+(u*u*f[1]+2*u*t*cy+t*t*to[1]).toFixed(1)+'px'});}
  if(c._a)c._a.cancel();put(c,to);c._a=c.animate(fr,{duration:ms*SP,easing:o.ease||'cubic-bezier(.45,.05,.25,1)'});return wait(ms);}
function jiggle(c){return glide(c,[c.p[0]+rnd(-4,4),c.p[1]+rnd(-3,3)],{ms:Math.round(rnd(140,200)),bend:0,ease:'ease-out'});}
function press(W,c){var r=d.createElement('i');r.className='tt-st-rip';r.style.translate=c.p[0]+'px '+c.p[1]+'px';W.querySelector('.tt-st-layer').appendChild(r);setTimeout(function(){r.remove();},520);
  if(c.firstChild.animate)c.firstChild.animate([{scale:1},{scale:.8},{scale:1}],{duration:200,easing:'ease-out'});}
async function type(b,s){for(var i=0;i<s.length;){i=Math.min(s.length,i+(Math.random()<.6?1:2));b.innerHTML=esc(s.slice(0,i))+'<i class=tt-st-caret></i>';
  var ch=s[i-1];await wait(ch===' '?rnd(28,48):/[,.:?]/.test(ch)?rnd(70,110):rnd(12,24));}}

// ---------- floating context the agents bring in ----------
function place(W,el,w,h,side){var r=box(W,el),Wd=W.clientWidth,H=W.clientHeight,x=r.x+r.w+10,y=r.y-6;
  if(x+w>Wd-6)x=r.x-w-10;if(x<6){x=Math.max(6,Math.min(Wd-w-6,r.x));y=side==='up'?r.y-h-8:r.y+r.h+8;}
  return [x,Math.max(6,Math.min(H-h-6,y))];}
// the Explorer row behind this article: the exact question, who wins it, and that you are left out
function xcard(W,L,x){var it=x.it,m=M(),k=d.createElement('div');k.className='tt-st-xc';
  k.innerHTML='<div class=tt-st-xc__h><img src="/models/'+it.model+'.png" data-m="'+it.model+'" alt=""><span>Explorer · '+m.MOD[it.model]+'</span><em>~'+k1(it.vol)+' asks/mo</em></div>'+
    '<p>“'+esc(it.q)+'”</p><div class=tt-st-xc__r><span><img src="/brands/'+it.rival+'.png" alt="">'+m.RIV[it.rival]+' <b>#1</b></span><span data-me>You · not cited</span></div><i class=tt-st-xc__p></i>';
  L.appendChild(k);var p=place(W,x.el,232,118);k.style.left=p[0]+'px';k.style.top=p[1]+'px';
  requestAnimationFrame(function(){k.setAttribute('data-on','');});return k;}
// the card folds into the day it becomes
function fold(W,k,el){var a=k.getBoundingClientRect(),b=el.getBoundingClientRect();
  var an=k.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px) scale(.35)'}],{duration:360,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  an.onfinish=function(){k.remove();};}
function bubble(W,L,el,t){var b=d.createElement('div');b.className='tt-st-bub';b.textContent=t.length>92?t.slice(0,90)+'…':t;L.appendChild(b);
  var p=place(W,el,210,58,'up');b.style.left=p[0]+'px';b.style.top=p[1]+'px';requestAnimationFrame(function(){b.setAttribute('data-on','');});
  setTimeout(function(){b.removeAttribute('data-on');setTimeout(function(){b.remove();},200);},1150);}

// ---------- one job per agent ----------
// every step is a gesture: the agent reads, points, drags or clicks, never just waits in place
var ROLE={
  research:async function(W,c,x,L){var el=x.el,it=x.it,m=M();
    say(c,next(c,['Reading Explorer','Checking '+m.MOD[it.model]+' answers','Looking for lost prompts']),1);shape(c,'arrow');
    await glide(c,pt(W,el,.62,.42));shape(c,'point');press(W,c);
    var k=xcard(W,L,x),q=k.querySelector('p'),rv=k.querySelector('.tt-st-xc__r span'),me=k.querySelector('[data-me]');await wait(150);
    // reads the question along its line, then points at who wins and at the place you are missing from
    shape(c,'arrow');await glide(c,pt(W,q,.06,.35),{ms:260});
    await glide(c,pt(W,q,.9,.7),{ms:520,bend:.05,ease:'cubic-bezier(.4,0,.6,1)'});
    shape(c,'point');say(c,m.RIV[it.rival]+' is #1');await glide(c,pt(W,rv,.45,.5),{ms:260});press(W,c);await wait(150);
    say(c,'You are left out');await glide(c,pt(W,me,.5,.5),{ms:240});press(W,c);await wait(170);
    shape(c,'arrow');await glide(c,pt(W,el,.5,.5),{ms:300});press(W,c);fold(W,k,el);await wait(160);
    el.removeAttribute('data-ghost');el.setAttribute('data-new','');say(c,'Slot opened');await wait(140);},
  strategy:async function(W,c,x){var el=x.el,it=x.it,m=M(),top=el.querySelector('.tt-st-top'),img=top.querySelector('.tt-st-dest img'),pf=top.querySelector('.tt-st-pf'),tm=top.querySelector('.tt-st-tm');
    say(c,next(c,['Where does this audience read?','Blog, Medium or Substack?','Matching your strategy']),1);shape(c,'arrow');
    await glide(c,pt(W,top.querySelector('.tt-st-dest'),.5,.5));shape(c,'point');await wait(rnd(100,170));
    pf.textContent='';tm.textContent='';top.removeAttribute('data-off');
    // tries each platform with a click on the icon, glancing at its name each time
    var o=['blog','medium','substack'],s=o.indexOf(it.dest),seq=[o[(s+1)%3],o[(s+2)%3],o[s]],dt=top.querySelector('.tt-st-dest');
    for(var i=0;i<seq.length;i++){press(W,c);img.src=dsrc(seq[i]);pf.textContent=m.DEST[seq[i]];say(c,i<2?'Trying '+m.DEST[seq[i]]:m.DEST[it.dest]+' fits this question',i<2);
      await glide(c,pt(W,el.querySelector('b'),.3,.6),{ms:170,bend:.2});await glide(c,pt(W,dt,.5,.5),{ms:170,bend:-.2});}
    img.src=x.src;if(dt.animate)dt.animate([{scale:1.4},{scale:1}],{duration:280,easing:'cubic-bezier(.3,1.5,.5,1)'});await wait(160);
    say(c,'Best slot for '+m.MOD[it.model]+' readers',1);
    await glide(c,pt(W,tm,.5,.55),{ms:Math.round(rnd(260,320))});press(W,c);
    for(i=1;i<=it.time.length;i++){tm.textContent=it.time.slice(0,i);await wait(rnd(34,56));}
    jiggle(c);say(c,WD[it.wd]+' '+it.time+', locked');await wait(170);shape(c,'arrow');},
  writer:async function(W,c,x){var el=x.el,it=x.it,m=M(),b=el.querySelector('b');
    say(c,next(c,['First draft','Drafting the title','Writing']),1);shape(c,'arrow');
    await glide(c,pt(W,b,.06,.5));shape(c,'point');await wait(rnd(60,100));press(W,c);
    b.removeAttribute('data-sk');b.innerHTML='<i class=tt-st-caret></i>';shape(c,'arrow');
    // the pointer follows the words as they are typed
    var along=function(s){glide(c,pt(W,b,Math.min(.92,.1+s.length/46),.62),{ms:Math.round(s.length*15),bend:.04,ease:'linear'});};
    along(it.draft);await type(b,it.draft);await wait(rnd(100,140));
    say(c,next(c,['Too vague, answer first','Closer to the exact question','Sharper for '+m.MOD[it.model]]),1);
    // rereads, then drags across the draft to select it before rewriting
    await glide(c,pt(W,b,.05,.45),{ms:300,bend:.2});b.textContent=it.draft;press(W,c);
    b.setAttribute('data-sel','');await glide(c,pt(W,b,.9,.62),{ms:300,bend:.02,ease:'cubic-bezier(.4,0,.6,1)'});await wait(120);b.removeAttribute('data-sel');
    along(it.title);await type(b,it.title);await wait(90);b.textContent=it.title;jiggle(c);say(c,'Title ready');await wait(150);},
  marketer:async function(W,c,x,L){var el=x.el,it=x.it,m=M(),ic=[].slice.call(el.querySelectorAll('.tt-cal-ech img')),dot=el.querySelector('.tt-st-dot');
    say(c,next(c,['Who will share this?','Finding the angle','Writing for '+m.NET[it.nets[0]]]),1);shape(c,'arrow');
    await glide(c,pt(W,ic[0],.5,.55));shape(c,'point');await wait(rnd(80,140));
    for(var j=0;j<ic.length;j++){var n=ic[j].getAttribute('data-n');
      if(j)await glide(c,pt(W,ic[j],.5,.55),{ms:Math.round(rnd(170,230)),bend:rnd(-.3,.3)});
      press(W,c);ic[j].removeAttribute('data-off');say(c,'Echo on '+m.NET[n]);if(!j)bubble(W,L,ic[j],it.echo[n]);await wait(rnd(200,260));}
    await glide(c,pt(W,dot,.5,.5),{ms:220,bend:.2});press(W,c);dot.removeAttribute('data-off');say(c,ic.length+' echoes queued');await wait(200);shape(c,'arrow');}};
// between their own tasks, agents review what the others just finished: a real check on a real day, never a wander
var REVIEW={research:['Re-checking Gemini','Rival moved, checked','Still a gap'],strategy:['Spacing the week','Timing checked','Platform confirmed'],writer:['Proofreading','Title checked','Tone checked'],marketer:['Hashtags checked','Angle checked','Echo checked']};
var FOLLOW={research:['Re-checking Gemini','Comparing rivals','Scanning Perplexity'],strategy:['Reading your strategy','Comparing platforms','Balancing the week'],writer:['Reading the brief','Studying the question','Outlining'],marketer:['Studying the angle','Reading the draft','Picking hashtags']};
function short(s,n){n=n||30;return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s;}
// what each agent does on the days it fills in between the articles you follow, so no day ever appears on its own
var QUICK={research:function(it,m){return ['Gap on '+m.MOD[it.model],'Slot opened'];},strategy:function(it,m){return [m.DEST[it.dest]+' · '+WD[it.wd]+' '+it.time,'Booked'];},
  writer:function(it){return ['Drafting “'+short(it.title,24)+'”','Written'];},marketer:function(it){return [it.nets.length+' echoes for '+WD[it.wd]+' '+it.day,'Queued'];}};
// a single notification, once the month is complete: white, centred at the bottom of the calendar
function donePill(L,h){var p=d.createElement('div');p.className='tt-st-done';p.setAttribute('role','status');p.innerHTML=OK+'<span>'+h+'</span>';L.appendChild(p);
  requestAnimationFrame(function(){requestAnimationFrame(function(){p.setAttribute('data-on','');});});return p;}
var OK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
var DONE={research:'All gaps mapped',strategy:'Month planned',writer:'All titles written',marketer:'Echoes queued'};

function restore(list){var m=M();list.forEach(function(x){var el=x.el,it=x.it,top=el.querySelector('.tt-st-top'),b=el.querySelector('b');
  ['data-hid','data-new','data-ghost'].forEach(function(a){el.removeAttribute(a);});
  top.removeAttribute('data-off');top.querySelector('.tt-st-dest img').src=x.src;top.querySelector('.tt-st-pf').textContent=m.DEST[it.dest];top.querySelector('.tt-st-tm').textContent=it.time;
  b.removeAttribute('data-sk');b.removeAttribute('data-sel');b.textContent=it.title;
  [].forEach.call(el.querySelectorAll('[data-off]'),function(i){i.removeAttribute('data-off');});});}
function stop(){gen++;T.forEach(function(x){clearTimeout(x);});T=[];if(live){var l=live;live=null;l();}}

// list: [{el,it}] in calendar order. agents: [{k,n,c}].
function run(W,list,agents,done){stop();if(!list.length)return;
  if(RM){done&&done();return;}
  var L=W.querySelector('.tt-st-layer'),Wd=W.clientWidth,H=W.clientHeight,left=agents.length,filled=false,ech=0;L.innerHTML='';
  list.forEach(function(x){x.src=x.el.querySelector('.tt-st-dest img').getAttribute('src');x.el.setAttribute('data-hid','');ech+=x.it.nets.length;});
  W.setAttribute('data-play','');
  [].forEach.call(W.querySelectorAll(':scope>.tt-st-done'),function(e){e.remove();});
  live=function(){restore(list);W.removeAttribute('data-play');L.innerHTML='';};
  // the articles you follow: a few, spread over what is on screen; a new set on every Play
  var lim=innerHeight-Math.max(W.getBoundingClientRect().top,90)-24,n=2;
  var C=list.filter(function(x){var b=box(W,x.el);return b.y+b.h<lim;});if(C.length<n)C=list.slice(0,n);
  C=C.slice();for(var i=C.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=C[i];C[i]=C[j];C[j]=t;}
  var F=C.slice(0,n).sort(function(a,b){return a.it.i-b.it.i;}),R=list.filter(function(x){return F.indexOf(x)<0;});
  F.forEach(function(x){var el=x.el;el.querySelector('.tt-st-top').setAttribute('data-off','');var b=el.querySelector('b');b.textContent='';b.setAttribute('data-sk','');
    el.querySelector('.tt-st-dot').setAttribute('data-off','');[].forEach.call(el.querySelectorAll('.tt-cal-ech img'),function(i){i.setAttribute('data-off','');});});
  var G=ST.map(function(){return F.map(function(){var o={};o.p=new Promise(function(r){o.r=r;});return o;});});
  // the whole month appears as empty slots, in a wave
  list.forEach(function(x,i){at(140+i*16,function(){x.el.removeAttribute('data-hid');x.el.setAttribute('data-ghost','');});});
  // every other day is filled by an agent too: whoever is free takes the next one, so nobody ever stands still
  var Q=R.slice(),g0=gen;
  // the other days fill at one steady rhythm across the run, never all at once
  var T0=Date.now(),QN=Q.length||1,QS=700,QE=FIN-1200;
  function avail(){return Q.length&&Date.now()-T0>=QS+(QN-Q.length)*(QE-QS)/QN;}
  // ten seconds, always: at the mark the agents hand over, the month is complete and the summary shows
  at(FIN,function(){if(g0!==gen)return;gen++;restore(list);[].forEach.call(L.querySelectorAll('.tt-st-cur,.tt-st-xc,.tt-st-bub'),function(e){e.style.transition='opacity .3s ease';e.style.opacity=0;});
    // the notification lives on the calendar itself, so it outlasts the agents and leaves on its own
    var p=donePill(W,'<b>'+list.length+' articles</b> planned · '+ech+' social echoes, ready to publish');
    setTimeout(function(){p.removeAttribute('data-on');setTimeout(function(){p.remove();},320);},4200);});
  at(RUN,function(){var l=live;live=null;if(l)l();done&&done();});
  async function quick(c,a,x){var t=QUICK[a.k](x.it,M());shape(c,'arrow');say(c,t[0],1);
    await glide(c,pt(W,x.el,rnd(.3,.7),rnd(.35,.65)),{ms:Math.round(rnd(280,400))});if(g0!==gen)return;
    shape(c,'point');press(W,c);x.el.removeAttribute('data-ghost');x.el.setAttribute('data-new','');say(c,t[1]);await wait(rnd(80,130));}
  // a free agent checks a day another agent just finished: goes there, taps it, says what it verified
  // a free agent checks a day nobody else is on and that it has not just seen, so the agents spread out and never repeat themselves
  var CS=[],HELD=[];
  function far(c,cands){var o=CS.filter(function(k){return k!==c&&k.p;}),best=null,bs=-1;
    cands.forEach(function(x){if(HELD.indexOf(x)>=0||(c.seen||[]).indexOf(x)>=0)return;var p=pt(W,x.el,.5,.5),s=o.reduce(function(m,k){return Math.min(m,Math.hypot(k.p[0]-p[0],k.p[1]-p[1]));},1e9);if(s>bs){bs=s;best=x;}});
    return best;}
  async function roam(c,a){var done=list.filter(function(x){return x.el.hasAttribute('data-new')&&F.indexOf(x)<0;});
    // nothing finished yet: it studies an empty slot of its own, away from the others
    var x=far(c,done.length?done:Q.slice(0,8));if(!x){c.seen=[];x=far(c,done.length?done:list);}if(!x){await wait(160);return;}
    HELD.push(x);c.seen=(c.seen||[]).concat(x).slice(-4);
    shape(c,'arrow');say(c,next(c,FOLLOW[a.k]),1);await glide(c,pt(W,x.el,rnd(.3,.7),rnd(.35,.65)),{ms:Math.round(rnd(320,460))});
    if(g0===gen&&done.length){shape(c,'point');press(W,c);if(x.el.animate)x.el.animate([{scale:1},{scale:1.03},{scale:1}],{duration:260,easing:'ease-out'});say(c,next(c,REVIEW[a.k]));}
    await wait(rnd(150,220));HELD.splice(HELD.indexOf(x),1);}
  // each step of the followed articles has its own slot on one even clock, so the run never rushes then drags
  var STEP=(FIN-2200)/(F.length+ST.length-1);
  async function busy(c,a,prom,tAt){var ok=false;prom.then(function(){ok=true;});while((!ok||Date.now()<tAt)&&g0===gen){if(avail())await quick(c,a,Q.shift());else await roam(c,a);}}
  function end(){}
  agents.forEach(function(a,ai){var s=ST.indexOf(a.k),c=cur(a);L.appendChild(c);CS.push(c);put(c,[Wd*(.16+ai*.22),H+30]);c.style.opacity=0;
    (async function(){await wait(60+ai*170);c.style.opacity=1;
      if(s===0){say(c,'Scanning 6 assistants',1);await glide(c,[Wd*.5,80],{ms:520,bend:.14});}
      for(var j=0;j<F.length;j++){
        await busy(c,a,s>0?G[s-1][j].p:Promise.resolve(),T0+900+(j+s)*STEP);if(g0!==gen)return;
        await ROLE[a.k](W,c,F[j],L);G[s][j].r();}
      // nobody leaves early: once the queue is empty they keep checking finished days until the hand-over
      while((Q.length||Date.now()-T0<FIN-1100)&&g0===gen){if(avail())await quick(c,a,Q.shift());else await roam(c,a);}if(g0!==gen)return;
      say(c,DONE[a.k]);await wait(260);c.style.opacity=0;await glide(c,[c.p[0]+rnd(-40,40),H+40],{ms:520});c.remove();left--;end();})();});}

window.ttStAnim={run:run,stop:stop};
// the same cursors, lent to other pages (Defense replays its erosion and ripostes with them)
window.ttStCur={cur:cur,shape:shape,say:say,put:put,glide:glide,press:press,next:next};
})();
