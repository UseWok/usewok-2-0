(function(){
// Defense: two windows in the provided TV modal (public/tt-parts/df-modal.html), same frame, same exits.
// 1. The workflow of one mission, and nothing else: a slim header (the mission, its agent, its status) over a
//    read-only canvas, dragged freely and zoomed within sensible limits; a step opens its explanation on the right.
// 2. The agent's profile, only when its avatar is clicked: its own banner, its identity, its missions, its procedure
//    and its proofs. A mission there opens its workflow.
// A mission that has not run yet shows the agent's own procedure, marked as planned.
if(window.ttDfFlow)return;
var d=document,I=window.ttDfIcons,ST=window.ttDfStream,KI=ST.icons,MD=window.ttDfModel,K=MD.kinds,C=window.ttDfCard,H=C.h,esc=H.esc,hm=H.hm,day=H.day;
var NW=360,G=40,COL=392,R=10,NH=76;
function S(p){return '<svg viewBox="0 0 18 18" width=18 height=18 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={plus:S('<path d="M9 3.75v10.5M3.75 9h10.5"/>'),minus:S('<path d="M3.75 9h10.5"/>'),fit:S('<path d="M2.75 6.25v-2a1.5 1.5 0 0 1 1.5-1.5h2M11.75 2.75h2a1.5 1.5 0 0 1 1.5 1.5v2M15.25 11.75v2a1.5 1.5 0 0 1-1.5 1.5h-2M6.25 15.25h-2a1.5 1.5 0 0 1-1.5-1.5v-2"/>'),
  x:S('<path d="M4.25 4.25l9.5 9.5M13.75 4.25l-9.5 9.5"/>'),list:S('<path d="M6.25 4.75h9M6.25 9h9M6.25 13.25h9M2.75 4.75h.5M2.75 9h.5M2.75 13.25h.5"/>'),seal:S('<path d="M15.25 4.75L7 13 2.75 8.75"/>'),
  go:'<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M4.5 2.5L8 6 4.5 9.5"/></svg>'};
function host(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}}
var EXPL={observe:'Reads the records of your workspace and notes what changed since its last run.',search:'Looks up live sources to check the facts before it decides anything.',
  decide:'Chooses what happens next from what it just read. No one has to step in.',action:'Does the work itself and saves the result in your workspace.',
  connector:'Signs in to the channel you connected, with the access you gave it and nothing more.',publish:'Puts the content live on the channel and keeps its address.',
  event:'Records a dated event in your workspace, so the rest of the team can pick it up.',error:'Something stopped this step. The agent keeps the task in its queue and tries again on its next run.',proof:'Leaves a trace you can open and check yourself.'};
var STAT={done:['Done','ok'],live:['Live','live'],scheduled:['Scheduled','sched'],waiting:['Awaiting you','wait'],failed:['Error','bad']};
function E(k){return {img:MD.logos[k],label:MD.names[k]};}
var ENG=['chatgpt','perplexity','gemini','claude','copilot'].map(E);
// each agent's procedure, shown for a mission that has not run yet
var PLAY={
 research:[{k:'search',t:'Ask each assistant your buyer questions',chips:ENG},{k:'observe',t:'Read every source the answers cite'},{k:'decide',t:'Flag the questions where you are not cited',d:'They go to the Strategist'},{k:'proof',t:'Store the run and its citations'}],
 strategy:[{k:'observe',t:'Read the gaps the Researcher flagged'},{k:'search',t:'Check who AI cites on these questions',chips:ENG},{k:'decide',t:'Choose the format, the angle and the channel'},{k:'event',t:'Create the brief in Strategy'}],
 writer:[{k:'observe',t:'Read the brief and its buyer questions'},{k:'search',t:'Research the facts and their sources'},{k:'action',t:'Write the article or the post'},{k:'decide',t:'Send it for approval, or hand it to the Promoter'},{k:'proof',t:'Save the draft in Strategy'}],
 promoter:[{k:'observe',t:'Pick the approved content'},{k:'connector',t:'Connect to your channel'},{k:'publish',t:'Publish it and keep its address'},{k:'proof',t:'Log the live copy'}],
 techseo:[{k:'observe',t:'List the live copies of each content'},{k:'decide',t:'Choose the canonical copy'},{k:'action',t:'Point the other copies to it'},{k:'proof',t:'Check the canonical is live'}],
 visibility:[{k:'observe',t:'Measure your presence on each assistant',chips:ENG},{k:'action',t:'Count the questions that cite you'},{k:'decide',t:'Name the weakest assistant'},{k:'proof',t:'Log presence by assistant'}],
 community:[{k:'observe',t:'Pick the content worth sharing'},{k:'connector',t:'Connect to your community channels'},{k:'publish',t:'Post where buyers ask'},{k:'proof',t:'Log the live posts'}],
 authority:[{k:'observe',t:'Count the citations that name you',chips:ENG},{k:'proof',t:'List the pages AI cites'},{k:'decide',t:'Keep these pages current'}]};

// ---------- the mission as a path: steps in line, channels published side by side ----------
// every step carries its state: done, now (the one the agent works on), next (not run yet, shown greyed), fail.
// A live mission keeps the steps it has not reached yet on the path, greyed, so the whole route is always visible.
// the agent's thoughts are told in the work; the canvas only holds the steps it takes
function work(L){return (L||[]).filter(function(s){return s.k!=='think';});}
function pendingOf(a,m,steps){var done=steps.length;if(m.plan)return work(m.plan).slice(done);
  var P=PLAY[a.k]||[],rest=P.slice(Math.min(done,P.length));
  if(!rest.length&&P.length&&!steps.some(function(s){return s.k==='proof';}))rest=[P[P.length-1]];return rest;}
function tree(a,m){var W=work(m.steps),planned=!W.length,live=m.status==='live',run=planned?PLAY[a.k]||[]:W,pend=live&&!planned?pendingOf(a,m,W):[],L=run.concat(pend),out=[],i=0,SS=new Map();
  run.forEach(function(s,k){SS.set(s,planned?'next':s.k==='error'?'fail':live&&k===run.length-1?'now':'done');});pend.forEach(function(s){SS.set(s,'next');});
  while(i<L.length){
    // a step run on several assistants at once: the step, then one branch per assistant, side by side
    if(!planned&&L[i].fork&&L[i].fork.length>1){out.push({step:L[i]});out.push({fork:L[i].fork});i++;continue;}
    var j=i,pairs=[];while(j+1<L.length&&L[j].k==='connector'&&/^(publish|error|event)$/.test(L[j+1].k)){pairs.push([L[j],L[j+1]]);j+=2;}
    if(pairs.length>=2&&pairs.length<=4){out.push({fork:pairs.map(function(p){return {label:(p[0].chips&&p[0].chips[0]&&p[0].chips[0].label)||'Channel',steps:p};})});i=j;}
    else{out.push({step:L[i]});i++;}}
  return {items:out,planned:planned,steps:L,state:SS,live:live};}
function logoOf(s){var c=(s.chips||[]).filter(function(x){return x.img;});return (s.k==='connector'||s.k==='publish'||c.length===1)&&c[0]?c[0]:null;}
// the second line of a card: what the step worked with, said in a few words
function foot(s){
  if(s.k==='error')return s.d||'Kept in the queue for the next run';
  var c=(s.chips||[]).filter(function(x){return x.label;});
  if(s.d)return s.d;
  if(c.length>1)return c.map(function(x){return x.label;}).slice(0,3).join(', ')+(c.length>3?' +'+(c.length-3):'');
  if(s.url)return host(s.url);
  if(c.length)return c[0].label;
  return EXPL[s.k]||K[s.k]||'';}
function layout(a,m){const ph=40;var T=tree(a,m),N=[],L=[],b,stOf=function(s){return T.state.get(s)||'done';};
  function pill(kind,label,y,st){N.push({pill:kind,label:label,x:0,y:y,h:ph,st:st});return y+ph;}
  function node(s,x,y){N.push({s:s,f:foot(s),x:x,y:y,h:NH,st:stOf(s),no:T.steps.indexOf(s)+1});return y+NH;}
  // a line takes the state of the step it leads to: solid once done, flowing into the step at work, dotted ahead
  function lst(st){return st==='now'?'now':st==='next'?'next':'done';}
  function v(x,y1,y2,st){L.push({d:'M'+x+' '+y1+'V'+y2,s:lst(st)});}
  var when=m.status==='scheduled'?(m.expected?'Expected ':'Starts ')+day(m.start)+' · '+hm(m.start):'Started '+day(m.start)+' · '+hm(m.start);
  b=pill('start',when,0,T.planned?'next':'done');
  // Fold consecutive steps in reading order without treating them as simultaneous tasks.
  var rows=[];
  for(var i=0;i<T.items.length;i++){
    var item=T.items[i],next=T.items[i+1];
    if(innerWidth>=780&&T.steps.length>=6&&item.step&&next?.step&&!next.step.fork){
      rows.push({pair:[item.step,next.step]});i++;
    }else rows.push(item);
  }
  rows.forEach(function(it){
    if(it.pair){
      var left=-COL/2,right=COL/2,topY=b+G,mid=topY+NH/2;
      L.push({d:'M0 '+b+'v10q0 10 -10 10H'+(left+10)+'q-10 0 -10 10v10',s:lst(stOf(it.pair[0]))});
      node(it.pair[0],left,topY);b=node(it.pair[1],right,topY);
      L.push({d:'M'+((NW-COL)/2)+' '+mid+'h'+(COL-NW),s:lst(stOf(it.pair[1]))});
      L.push({d:'M'+right+' '+b+'v10q0 10 -10 10H10q-10 0 -10 10v10',s:lst(stOf(it.pair[1]))});b+=G;return;
    }
    if(it.step){const gap=G;v(0,b,b+gap,stOf(it.step));b=node(it.step,0,b+gap);return;}
    var n=it.fork.length,ym=b+G/2,top=ym+40,ends=[];
    it.fork.forEach(function(br,i){var x=(i-(n-1)/2)*COL,sg=x>0?1:-1,y=top,s0=br.steps?stOf(br.steps[0]):'done';
      L.push({d:x?'M0 '+b+'V'+(ym-R)+'Q0 '+ym+' '+(sg*R)+' '+ym+'H'+(x-sg*R)+'Q'+x+' '+ym+' '+x+' '+(ym+R)+'V'+top:'M0 '+b+'V'+top,s:lst(s0)});
      N.push({tag:br.label,x:x,y:ym+9,h:22});
      (br.steps||[]).forEach(function(s,k){if(k){v(x,y,y+G,stOf(s));y+=G;}y=node(s,x,y);});ends.push([x,y,s0]);});
    var yj=Math.max.apply(null,ends.map(function(e){return e[1];}))+G/2;
    ends.forEach(function(e){var x=e[0],sg=x>0?-1:1;L.push({d:x?'M'+x+' '+e[1]+'V'+(yj-R)+'Q'+x+' '+yj+' '+(x+sg*R)+' '+yj+'H0':'M0 '+e[1]+'V'+yj,s:lst(e[2])});});b=yj;});
  var endL={done:'Done · '+hm(m.end||m.start),live:'End · not reached yet',scheduled:'End',waiting:'Waiting for your approval',failed:'Stopped on an error · '+hm(m.end||m.start)}[m.status]||'End',
    endS=m.status==='live'||m.status==='scheduled'?'next':'done';
  const gap=G;v(0,b,b+gap,endS);b=pill('end',endL,b+gap,endS);
  var x0=0,x1=0;N.forEach(function(n){var w=n.s?NW/2:120;x0=Math.min(x0,n.x-w);x1=Math.max(x1,n.x+w);});
  return {T:T,N:N,L:L,B:{x0:x0,x1:x1,y0:0,y1:b}};}
function ico(s){var l=logoOf(s),icon=KI[s.k]||KI.observe;return l?'<span class=tt-dfw-n-ic data-logo>'+icon+'<img src="'+esc(l.img)+'" alt="'+esc(l.label)+'" decoding=async></span>':'<span class=tt-dfw-n-ic data-k='+s.k+'>'+icon+'</span>';}
// a live mission keeps the paths in real pixels, so their dashes can flow along them
var CHK='<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.75 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M2.75 6.25l2.25 2.25 4.25-4.75"/></svg>';
// the state of a step, said in words at the end of its card: Done, In progress, Up next, Planned, Error
// the state of a step, discreet at the right of its card: a check once done, a turning ring while at work
var CKC='<svg viewBox="0 0 16 16" width=16 height=16 fill=none stroke=currentColor stroke-width=1.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><circle cx="8" cy="8" r="6.25"/><path d="M5.6 8.2l1.7 1.7 3.1-3.3"/></svg>';
var ALC='<svg viewBox="0 0 16 16" width=16 height=16 fill=none stroke=currentColor stroke-width=1.4 stroke-linecap=round aria-hidden=true><circle cx="8" cy="8" r="6.25"/><path d="M8 4.75v3.75M8 11v.25"/></svg>';
function badge(s){if(s==='done')return '<span class=tt-dfw-st data-s=done title="Done">'+CKC+'</span>';if(s==='now')return '<span class=tt-dfw-st data-s=now title="In progress"><i></i></span>';
  if(s==='fail')return '<span class=tt-dfw-st data-s=fail title="Error">'+ALC+'</span>';return '';}
function key(x){return x.pill?'p:'+x.pill+':'+x.label:x.tag?'t:'+x.tag+':'+x.x:'n:'+x.x+':'+x.s.k+':'+x.s.t;}
function draw(lay,known){var h='<svg class=tt-dfw-ln width=1 height=1 aria-hidden=true>'+lay.L.map(function(p,i){return '<path d="'+p.d+'" data-s='+p.s+' style="--i:'+i+'"/>';}).join('')+'</svg>';
  lay.N.forEach(function(x,i){var nw=known&&!known[key(x)]?' tt-dfw-new':'',pos=' style="left:'+x.x+'px;top:'+x.y+'px;--i:'+i+'"';
    if(x.pill)h+='<span class="tt-dfw-p'+nw+'" data-p='+x.pill+' data-s='+(x.st||'done')+pos+'>'+(x.pill==='start'?KI.shift:KI.flag)+'<span>'+esc(x.label)+'</span></span>';
    else if(x.tag)h+='<span class="tt-dfw-tag'+nw+'"'+pos+'>'+esc(x.tag)+'</span>';
    else h+='<button type=button class="tt-dfw-n'+nw+'" data-i='+i+' data-k='+x.s.k+' data-s='+x.st+pos+' aria-label="'+esc((x.no?'Step '+x.no+', ':'')+(K[x.s.k]||'Step')+': '+x.s.t+' · '+({done:'done',now:'in progress',next:'not started',fail:'error'}[x.st]||''))+'">'+ico(x.s)+
      '<span class=tt-dfw-n-tx><b title="'+esc(x.s.t)+'">'+esc(x.s.t)+'</b>'+(x.f?'<small title="'+esc(x.f)+'">'+esc(x.f)+'</small>':'')+'</span>'+badge(x.st)+'</button>';});
  return h;}
function keys(lay){var o={};lay.N.forEach(function(x){o[key(x)]=1;});return o;}

// ---------- the modal frame ----------
var T=null,loading=null,wrap=null,dlg=null,sr=null,back=null,mode=null,ptab='missions';
var cvRoot=null,cv,world,side,st={x:0,y:0,s:1},fitS=1,LAY=null,selI=-1,ctx=null,A=null,M=null,PM=null,ptrs={},drag=null,dragged=false,ro=null;
function load(){if(T)return Promise.resolve(T);if(loading)return loading;var get=function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.text():'';});};
  loading=Promise.all([get('/tt-parts/df-modal.html?v=1'),get('/tt-df-modal.css?v=1')]).then(function(r){if(!r[0]||!r[1])throw new Error('Workflow assets could not be loaded.');var b=d.createElement('div');b.innerHTML=r[0];var t={};
    [].forEach.call(b.querySelectorAll('template[data-dfm]'),function(x){t[x.getAttribute('data-dfm')]=x.innerHTML;});var s=d.createElement('style');s.id='tt-df-modal-css';s.textContent=r[1];d.head.appendChild(s);T=t;return t;});
  loading.catch(function(){loading=null;});return loading;}
function txt(b,t){var n=[].filter.call(b.childNodes,function(x){return x.nodeType===3&&x.nodeValue.trim();});if(n.length)n[n.length-1].nodeValue=t;else b.appendChild(d.createTextNode(t));}
function setBtn(b,icon,label,attr){var sv=b.querySelector('svg');if(sv)sv.outerHTML=icon;var sp=b.querySelector('span:not([aria-hidden])');if(sp)sp.textContent=label;else txt(b,label);b.setAttribute('aria-label',label);b.removeAttribute('data-testid');
  Object.keys(attr||{}).forEach(function(k){b.setAttribute(k,attr[k]);});return b;}
function frame(title,desc,k){wrap=d.createElement('div');wrap.className='tt-dfm';wrap.innerHTML=T.backdrop+T.modal;dlg=wrap.querySelector('[role=dialog]');
  dlg.removeAttribute('data-testid');dlg.classList.remove('advertiser-page-modal');dlg.setAttribute('aria-label',title);dlg.setAttribute('data-k',k);
  var ex=dlg.querySelector('[data-testid="advertiser page modal exits"]');ex.removeAttribute('data-testid');ex.classList.add('tt-dfm-exits');
  var full=ex.querySelector('a');full.removeAttribute('data-testid');full.href=location.href;full.setAttribute('aria-label','Open in a new tab');full.rel='noopener';
  var cl=ex.querySelector('[data-slot=dialog-close-button]');cl.setAttribute('data-dfw','close');cl.setAttribute('aria-label','Close');cl.querySelector('.sr-only').textContent='Close';
  dlg.querySelector('[data-slot=dialog-title]').textContent=title;dlg.querySelector('[data-slot=dialog-description]').textContent=desc;
  sr=dlg.querySelector('[data-scroll-root]');
  wrap.addEventListener('click',onClick);wrap.addEventListener('error',function(e){if(e.target.tagName==='IMG'&&!e.target.closest('[data-slot=dialog-media]'))e.target.remove();},true);
  var bd=wrap.querySelector('[data-slot=dialog-backdrop]');bd.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();close();});}
// ---------- skeleton: shown at once, above the real window while it is built; removed in one frame once the window
// and its pictures are ready, so nothing is ever drawn over the skeleton ----------
var sk=null,tok=0;
var SKF='<div class=tt-sk-cv><span class="tt-sk tt-sk-pill"></span>'+[0,1,2,3].map(function(i){return '<i class=tt-sk-ln></i><span class="tt-sk tt-sk-node" style="--i:'+i+'"></span>';}).join('')+'</div>';
var SKP='<div class="tt-sk tt-sk-ban"></div><div class=tt-sk-id><span class="tt-sk tt-sk-av"></span><div class=tt-sk-tx><span class=tt-sk style="width:min(14rem,60%);height:1.75rem"></span><span class=tt-sk style="width:min(24rem,80%);height:.875rem"></span><span class=tt-sk style="width:min(16rem,50%);height:.875rem"></span></div></div>';
function skeleton(kind){unskel();sk=d.createElement('div');sk.className='tt-dfm tt-dfm-skw';sk.setAttribute('data-mode',kind);
  sk.innerHTML='<div class="scrim-glass fixed inset-0" data-slot=dialog-backdrop></div><div class=tt-dfm-sk role=dialog aria-modal=true aria-busy=true aria-label="Loading">'+(kind==='flow'?SKF:SKP)+'</div>';
  d.body.appendChild(sk);d.documentElement.classList.add('tt-dfm-lock');}
function unskel(){if(sk){sk.remove();sk=null;}}
function ready(){var imgs=[].slice.call(wrap.querySelectorAll('img')).filter(function(i){return i.getAttribute('src')&&!/^data:/.test(i.src);});
  imgs.forEach(function(i){i.loading='eager';});
  var all=Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):null;}));
  return Promise.race([all,new Promise(function(r){setTimeout(r,1500);})]).then(function(){return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});});}
function mount(t){wrap.setAttribute('data-sk','');wrap.setAttribute('data-wait','');d.body.appendChild(wrap);d.documentElement.classList.add('tt-dfm-lock');
  ready().then(function(){if(t!==tok||!wrap)return;wrap.removeAttribute('data-wait');unskel();
    if(cvRoot){fit(false);void cvRoot.offsetWidth;cvRoot.classList.add('is-in');var c0=cvRoot;
      // once the cards are in, they stay: a later refresh never plays the entrance again
      setTimeout(function(){if(c0.isConnected)c0.setAttribute('data-shown','');},LAY.N.length*45+600);}
    var cl=wrap.querySelector('[data-dfw=close]');if(cl)cl.focus({preventScroll:true});});}
// The cross and the backdrop close the window from where the pointer really is, whatever layer of the page sits in
// between (an invisible leftover, a guard, a handler that swallows the click): pressed and released on the cross,
// or outside the window, it closes. Checked on the window itself, before anything else sees the pointer.
var downHit=null;
function hitAt(x,y){var box=isOpen()?dlg:sk&&sk.querySelector('.tt-dfm-sk');if(!box)return null;
  if(isOpen()){var cl=wrap.querySelector('[data-dfw=close]'),r=cl&&cl.getBoundingClientRect();if(r&&r.width&&x>=r.left-4&&x<=r.right+4&&y>=r.top-4&&y<=r.bottom+4)return 'x';}
  var b=box.getBoundingClientRect();return x<b.left||x>b.right||y<b.top||y>b.bottom?'out':null;}
addEventListener('pointerdown',function(e){downHit=e.button?null:hitAt(e.clientX,e.clientY);},true);
addEventListener('pointerup',function(e){var was=downHit;downHit=null;if(!was||hitAt(e.clientX,e.clientY)!==was)return;e.preventDefault();e.stopPropagation();close();},true);

// ---------- 1. the workflow, and only the workflow ----------
// the window is the canvas and nothing else: no title, no agent, no date; only Copy link, over the canvas
function buildFlow(){frame(M.title,A.n+' · mission workflow',A.k);mode='flow';wrap.setAttribute('data-mode','flow');sr.classList.add('tt-dfm-sr');
  sr.innerHTML='<div class="tt-dfm-wf tt-dfm-wf0"></div>';canvas(sr.firstChild);
  cvRoot.insertAdjacentHTML('beforeend','<button type=button class="tt-dfs-go tt-dfs-go-s tt-dfw-copy" data-dfw=copy>'+KI.link+'<span>Copy link</span></button>');}

// ---------- canvas ----------
var ZMIN=.5,ZMAX=1.25;
function zmin(){return Math.max(.4,Math.min(ZMIN,fitS));}
function clamp(s){return Math.max(zmin(),Math.min(ZMAX,s));}
function apply(anim){cvRoot.classList.toggle('is-anim',!!anim);world.style.transform='translate('+st.x.toFixed(1)+'px,'+st.y.toFixed(1)+'px) scale('+st.s.toFixed(4)+')';
  const grid=20*st.s;cv.style.backgroundSize=grid+'px '+grid+'px';cv.style.backgroundPosition=st.x.toFixed(1)+'px '+st.y.toFixed(1)+'px';
  var zi=cvRoot.querySelector('[data-dfw=in]'),zo=cvRoot.querySelector('[data-dfw=out]');if(zi)zi.disabled=st.s>=ZMAX-.001;if(zo)zo.disabled=st.s<=zmin()+.001;}
function narrow(){return cvRoot.clientWidth<640;}
function rightInset(){return selI>=0&&!narrow()?side.offsetWidth:0;}
function fit(anim,overview){var B=LAY.B,W=cv.clientWidth,H=cv.clientHeight,aw=W-rightInset(),bw=B.x1-B.x0+96,bh=B.y1-B.y0+96,s=Math.max(.4,Math.min(1,aw/bw,H/bh));
  fitS=s;if(!overview)s=Math.min(1,Math.max(s,Math.min(.92,aw/(NW+32),Math.max(.78,aw/bw))));st.s=s;st.x=aw/2-(B.x0+B.x1)/2*s;st.y=Math.max(40,(H-(B.y1-B.y0)*s)/2)-B.y0*s;apply(anim);}
function zoomAt(px,py,ns,anim){ns=clamp(ns);var k=ns/st.s;st.x=px-(px-st.x)*k;st.y=py-(py-st.y)*k;st.s=ns;apply(anim);}
function reveal(anim){var n=LAY.N[selI];if(!n)return;var W=cv.clientWidth-rightInset(),H=cv.clientHeight,pad=32,
  l=st.x+(n.x-NW/2)*st.s,r=st.x+(n.x+NW/2)*st.s,t=st.y+n.y*st.s,b=st.y+(n.y+n.h)*st.s,dx=0,dy=0;
  if(r-l>W-2*pad)dx=W/2-(l+r)/2;else if(l<pad)dx=pad-l;else if(r>W-pad)dx=W-pad-r;
  if(b-t>H-2*pad)dy=H/2-(t+b)/2;else if(t<pad)dy=pad-t;else if(b>H-pad)dy=H-pad-b;
  if(dx||dy){st.x+=dx;st.y+=dy;apply(anim);}}
function uses(c){var eng=Object.keys(MD.names).some(function(k){return MD.names[k]===c.label;});return c.fav?'Source':eng?'AI assistant':'Channel';}
function fill(n){var s=n.s,TT=LAY.T,idx=TT.steps.indexOf(s)+1,wd={};(s.web||[]).forEach(function(w){wd[w.domain]=1;});
  // a source already listed under "Sources read" is not repeated under "Uses"
  var c=(s.chips||[]).filter(function(x){return x.label&&!((s.web||[]).length&&(x.fav||wd[x.label]));});
  side.innerHTML='<header>'+ico(s)+'<div><b class="text-lead text-foreground">'+esc(K[s.k]||'Step')+'</b><small class="text-caption text-muted-foreground">'+(idx?'Step '+idx+' of '+TT.steps.length:'Branch step')+' · '+({done:'Done',now:'In progress',next:'Not started yet',fail:'Error'}[n.st]||'Done')+'</small></div>'+
    '<button type=button class=tt-dfw-ib data-dfw=x aria-label="Close">'+IC.x+'</button></header><div class=tt-dfw-sb>'+
    (s.k==='error'?'<p class=tt-dfw-note data-tone=bad>'+KI.error+'<span>'+esc(s.d||'This step did not go through.')+'</span></p>':'')+
    '<section><h4>Task</h4><div class=tt-dfw-box><p class="text-lead text-foreground">'+esc(s.t)+'</p>'+(s.d&&s.k!=='error'?'<p class="text-body text-muted-foreground">'+esc(s.d)+'</p>':'')+'</div></section>'+
    ((s.sub||[]).length?'<section><h4>Details</h4><div class="tt-dfw-box tt-dfw-rows">'+s.sub.map(function(x){var lg=(x.chips||[]).filter(function(c){return c.img;});return '<div class=tt-dfw-row>'+(lg[0]?'<span class=tt-dfw-n-ic data-logo><img src="'+esc(lg[0].img)+'" alt="" loading=lazy></span>':'')+'<span><b class="text-body text-foreground">'+esc(x.t)+'</b>'+(x.d?'<small class="text-caption text-muted-foreground">'+esc(x.d)+'</small>':'')+'</span></div>';}).join('')+'</div></section>':'')+
    ((s.web||[]).length?'<section><h4>Sources read</h4><div class="tt-dfw-box tt-dfw-rows">'+s.web.map(function(w){return (w.url?'<a class=tt-dfw-row href="'+esc(w.url)+'" target=_blank rel=noopener>':'<div class=tt-dfw-row>')+'<span class=tt-dfw-n-ic data-logo><img src="/api/logo?domain='+encodeURIComponent(w.domain)+'" alt="" loading=lazy></span><span><b class="text-body text-foreground">'+esc(w.domain)+'</b><small class="text-caption text-muted-foreground">'+w.n+(w.n===1?' citation':' citations')+(w.title?' · '+esc(w.title):'')+'</small></span>'+(w.url?KI.open+'</a>':'</div>');}).join('')+'</div></section>':'')+
    // the generic explanation only stands in for work not done yet; a step that ran shows what it really did
    (n.st==='next'&&EXPL[s.k]?'<section><h4>What this step will do</h4><div class=tt-dfw-box><p class="text-body text-foreground">'+esc(EXPL[s.k])+'</p></div></section>':'')+
    (c.length?'<section><h4>Uses</h4><div class="tt-dfw-box tt-dfw-rows">'+c.map(function(x){return '<div class=tt-dfw-row><span class=tt-dfw-n-ic data-logo>'+(x.img?'<img src="'+esc(x.img)+'" alt="" loading=lazy>':'')+'</span><span><b class="text-body text-foreground">'+esc(x.label)+'</b><small class="text-caption text-muted-foreground">'+uses(x)+'</small></span></div>';}).join('')+'</div></section>':'')+
    (s.url?'<section><h4>Proof</h4><div class="tt-dfw-box tt-dfw-rows"><a class=tt-dfw-row href="'+esc(s.url)+'" target=_blank rel=noopener><span class=tt-dfw-n-ic data-logo><img src="/api/logo?domain='+encodeURIComponent(host(s.url))+'" alt="" loading=lazy></span><span><b class="text-body text-foreground">'+esc(host(s.url))+'</b><small class="text-caption text-muted-foreground">Open the page</small></span>'+KI.open+'</a></div></section>':'')+
    '</div><footer class="text-caption text-muted-foreground"><span class=tt-dfw-mk>'+I.svg(A.k)+'</span><span>The '+esc(A.n)+' runs this on its own once your channels are connected.</span></footer>';}
function mark(){[].forEach.call(world.querySelectorAll('.tt-dfw-n'),function(b){b.toggleAttribute('data-sel',+b.getAttribute('data-i')===selI);});}
function openNode(i){selI=i;mark();fill(LAY.N[i]);cvRoot.setAttribute('data-side','');reveal(true);}
function closeNode(){if(selI<0)return;selI=-1;mark();cvRoot.removeAttribute('data-side');fit(true);}
function canvas(host){cvRoot=d.createElement('div');cvRoot.className='tt-dfw';
  cvRoot.innerHTML='<div class=tt-dfw-cv><div class=tt-dfw-world></div></div><div class=tt-dfw-zoom role=group aria-label="Zoom"><button type=button data-dfw=in aria-label="Zoom in" title="Zoom in">'+IC.plus+'</button><button type=button data-dfw=out aria-label="Zoom out" title="Zoom out">'+IC.minus+'</button><button type=button data-dfw=fit aria-label="Back to the centre" title="Back to the centre">'+IC.fit+'</button></div>'+
    '<aside class=tt-dfw-side aria-label="Step"></aside>';
  cv=cvRoot.firstChild;world=cv.firstChild;side=cvRoot.lastChild;host.appendChild(cvRoot);
  LAY=layout(A,M);world.innerHTML=draw(LAY);cvRoot.toggleAttribute('data-live',M.status==='live');
  requestAnimationFrame(function(){if(cvRoot)fit(false);});
  cv.addEventListener('pointerdown',function(e){if(e.button)return;ptrs[e.pointerId]={x:e.clientX,y:e.clientY};dragged=false;start();});
  cv.addEventListener('wheel',function(e){e.preventDefault();var r=cv.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,st.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)));},{passive:false});
  cv.addEventListener('click',function(e){if(dragged){dragged=false;return;}var n=e.target.closest('.tt-dfw-n');if(n)openNode(+n.getAttribute('data-i'));else closeNode();});
  if(window.ResizeObserver){var w0=0,h0=0;ro=new ResizeObserver(function(){if(!cvRoot||!cvRoot.isConnected)return;if(Math.abs(cv.clientWidth-w0)>1||Math.abs(cv.clientHeight-h0)>1){w0=cv.clientWidth;h0=cv.clientHeight;if(selI>=0)reveal(false);else fit(false);}});ro.observe(cv);}}
function start(){var ids=Object.keys(ptrs);if(ids.length===1){var p=ptrs[ids[0]];drag={x:p.x,y:p.y,ox:st.x,oy:st.y};}
  else if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]],r=cv.getBoundingClientRect();drag={pinch:Math.hypot(a.x-b.x,a.y-b.y)||1,s:st.s,ox:st.x,oy:st.y,px:(a.x+b.x)/2-r.left,py:(a.y+b.y)/2-r.top};dragged=true;}
  else drag=null;}
addEventListener('pointermove',function(e){if(!drag||!ptrs[e.pointerId]||!cvRoot)return;ptrs[e.pointerId]={x:e.clientX,y:e.clientY};
  if(drag.pinch){var ids=Object.keys(ptrs),a=ptrs[ids[0]],b=ptrs[ids[1]];if(!a||!b)return;var ns=clamp(drag.s*Math.hypot(a.x-b.x,a.y-b.y)/drag.pinch),k=ns/drag.s;st.s=ns;st.x=drag.px-(drag.px-drag.ox)*k;st.y=drag.py-(drag.py-drag.oy)*k;apply();return;}
  var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!dragged&&Math.abs(dx)+Math.abs(dy)<5)return;dragged=true;cvRoot.setAttribute('data-drag','');st.x=drag.ox+dx;st.y=drag.oy+dy;apply();});
function end(e){if(!ptrs[e.pointerId])return;delete ptrs[e.pointerId];if(cvRoot)cvRoot.removeAttribute('data-drag');start();}
addEventListener('pointerup',end);addEventListener('pointercancel',end);

// ---------- 2. the agent's profile ----------
function buildProfile(a,model){frame(a.n,a.role,a.k);mode='profile';wrap.setAttribute('data-mode','profile');PM=model;A=a;
  var media=dlg.querySelector('[data-slot=dialog-media]');media.innerHTML=window.ttDfBanner?ttDfBanner(a.k,a.n):'';media.classList.add('tt-dfm-ban');
  var av=dlg.querySelector('[data-testid="unified card avatar"]'),sp=d.createElement('span');sp.className=(av?av.className:'')+' tt-dfm-av';sp.setAttribute('data-dfa-host','');sp.setAttribute('data-k',a.k);sp.innerHTML=I.svg(a.k);if(av)av.replaceWith(sp);
  var h1=dlg.querySelector('[data-slot=page-header-title]');h1.textContent=a.n;h1.title=a.n;
  var acts=h1.nextElementSibling,copy=acts.querySelector('[data-testid="advertiser copy link"]');[].slice.call(acts.children).forEach(function(x){if(x!==copy)x.remove();});
  if(copy)setBtn(copy,KI.link,'Copy link',{'data-dfw':'copy'});
  var done=a.missions.filter(function(m){return m.status==='done';}).length,pf=a.missions.reduce(function(n,m){return n+(m.proofs||[]).length;},0),
    ran=a.missions.filter(function(m){return m.status!=='scheduled';}).length,ok=ran?Math.round(a.missions.filter(function(m){return m.status==='done'||m.status==='waiting';}).length/ran*100):null;
  var rows=h1.closest('.flex-col').querySelectorAll(':scope>[data-slot=text]');
  if(rows[0])rows[0].innerHTML='<span class=tt-dfp-st data-s='+(a.live?'live':'sched')+'><i></i>'+(a.live?'Working now':'Off shift')+'</span>'+
    '<span class="tt-dfm-f tabular-nums">'+IC.list+ran+(ran===1?' mission':' missions')+'</span><span class="tt-dfm-f tabular-nums">'+IC.seal+pf+(pf===1?' proof':' proofs')+'</span>'+
    (ok!=null?'<span class="tt-dfm-f tabular-nums">'+ok+'% delivered</span>':'')+(a.next?'<span class="tt-dfm-f tabular-nums">'+KI.shift+'Next '+(day(a.next.start)==='Today'?'today':day(a.next.start))+' · '+hm(a.next.start)+'</span>':'');
  if(rows[1])rows[1].innerHTML='<span>'+esc(a.role)+'.</span>';
  // the profile is its cover, its identity and its activity over the year: no tabs, no lists
  var band=dlg.querySelector('[data-shop-sticky-band]'),host=band&&band.parentNode;if(band){var bodyEl=band.nextElementSibling;if(bodyEl)bodyEl.remove();band.remove();}
  var ah=host||h1.closest('.flex-col').parentNode,box=d.createElement('div');
  // its latest work, each card opening that mission's workflow; Activity always closes the profile
  var LW=a.missions.filter(function(m){return m.status!=='scheduled';}).sort(function(x,y){return y.start-x.start;}).slice(0,4);
  if(LW.length){box.innerHTML='<section class=tt-dfm-psec aria-label="Latest work"><header><b>Latest work</b><small class=tabular-nums>'+ran+(ran===1?' mission':' missions')+' on record</small></header><div class=tt-dfm-lw>'+LW.map(function(m){var s=STAT[m.status]||STAT.done;
    return '<button type=button data-df-flow="'+esc(m.id)+'" aria-label="Open the workflow: '+esc(m.title)+'"><b>'+esc(m.title)+'</b><small class=tabular-nums>'+day(m.start)+' · '+hm(m.start)+(m.deliverable?' · '+esc(m.deliverable):'')+'</small><span class=tt-dfm-lw-f><span class=tt-dfp-st data-s='+s[1]+'><i></i>'+s[0]+'</span>'+C.logos(chipsOf(m),4)+'</span></button>';}).join('')+'</div></section>';ah.appendChild(box.firstChild);}
  if(window.ttDfActivity){box.innerHTML=ttDfActivity.html(a);ah.appendChild(box.firstChild);}}
function setPTab(k){ptab=k;[].forEach.call(dlg.querySelectorAll('[data-dfm-tab]'),function(b){var on=b.getAttribute('data-dfm-tab')===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;b.toggleAttribute('data-active',on);b.toggleAttribute('data-composite-item-active',on);});
  var B=dlg.querySelector('.tt-dfm-body'),a=A;
  if(k==='missions'){var L=a.missions.slice().sort(function(x,y){return y.start-x.start;}).slice(0,24);
    B.innerHTML=L.length?'<div class="tt-dfw-box tt-dfw-rows tt-dfm-ml">'+L.map(function(m){var s=STAT[m.status]||STAT.done;return '<button type=button class=tt-dfw-row data-df-flow="'+esc(m.id)+'"><span class=tt-dfw-mk>'+I.svg(a.k)+'</span><span><b class="text-body text-foreground">'+esc(m.title)+'</b><small class="text-caption text-muted-foreground tabular-nums">'+day(m.start)+' · '+hm(m.start)+(m.deliverable?' · '+esc(m.deliverable):'')+'</small></span>'+C.logos(chipsOf(m),4)+'<span class=tt-dfp-st data-s='+s[1]+'><i></i>'+s[0]+'</span>'+IC.go+'</button>';}).join('')+'</div>'
      :'<p class=tt-dfp-empty>No mission yet. Its first mission starts with the records it works on.</p>';}
  else if(k==='how'){var P=PLAY[a.k]||[];B.innerHTML='<ol class="tt-dfpl tt-dfm-pl">'+P.map(function(s,i){return '<li style="--i:'+i+'"><span class=tt-dfpl-ic>'+(KI[s.k]||'')+'</span><span class=tt-dfpl-tx><small>'+esc(K[s.k])+'</small><b>'+esc(s.t)+'</b>'+(s.d?'<small>'+esc(s.d)+'</small>':'')+'<small class=tt-dfm-ex>'+esc(EXPL[s.k]||'')+'</small>'+C.logos(s.chips,6)+'</span></li>';}).join('')+'</ol>';}
  else{var Q=[];a.missions.forEach(function(m){(m.proofs||[]).forEach(function(p){Q.push({p:p,m:m});});});
    B.innerHTML=Q.length?'<div class="tt-dfw-box tt-dfw-rows">'+Q.slice(0,40).map(function(x){var h=x.p.label||host(x.p.url);return (x.p.url?'<a class=tt-dfw-row href="'+esc(x.p.url)+'" target=_blank rel=noopener>':'<div class=tt-dfw-row>')+'<span class=tt-dfw-n-ic data-logo><img src="/api/logo?domain='+encodeURIComponent(h)+'" alt="" loading=lazy></span><span><b class="text-body text-foreground">'+esc(h)+'</b><small class="text-caption text-muted-foreground">'+esc(x.p.sub||'')+' · '+esc(x.m.title)+'</small></span>'+(x.p.url?KI.open+'</a>':'</div>');}).join('')+'</div>'
      :'<p class=tt-dfp-empty>Pages and citations it leaves appear here.</p>';}}
function chipsOf(m){var o=[];(m.steps||[]).forEach(function(s){(s.chips||[]).forEach(function(c){if(!c.fav)o.push(c);});});return o;}

// ---------- events ----------
function onClick(e){var b=e.target.closest('[data-dfw],[data-dfm-tab]');if(!b)return;
  if(b.hasAttribute('data-dfm-tab')){setPTab(b.getAttribute('data-dfm-tab'));return;}
  var k=b.getAttribute('data-dfw');
  if(k==='close'){e.preventDefault();e.stopPropagation();close();return;}
  if(k==='copy'){if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){if(window.ttToast)ttToast('Link copied');});return;}
  if(k==='profile'){var a=A,m=ctx&&ctx.model;profile(a,m);return;}
  if(!cvRoot)return;var cx=(cv.clientWidth-rightInset())/2,cy=cv.clientHeight/2;
  if(k==='x')closeNode();else if(k==='in')zoomAt(cx,cy,st.s*1.25,true);else if(k==='out')zoomAt(cx,cy,st.s/1.25,true);else if(k==='fit'){fit(true,true);if(selI>=0)reveal(true);}}
// Escape, or Space outside a field or a button, closes (the open step first)
d.addEventListener('keydown',function(e){if(!isOpen()&&!sk)return;var t=e.target;
  if(e.key===' '&&!(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable||(t.closest&&t.closest('button,a')))))e={key:'Escape',preventDefault:e.preventDefault.bind(e),stopPropagation:e.stopPropagation.bind(e)};
  if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();if(selI>=0&&mode==='flow')closeNode();else close();},true);
function isOpen(){return !!(wrap&&wrap.isConnected);}
function reset(){if(ro){ro.disconnect();ro=null;}cvRoot=null;selI=-1;ptrs={};drag=null;}
function failed(what,e){if(window.console)console.error('[defense] '+what,e);if(wrap&&wrap.isConnected)close(true);unskel();d.documentElement.classList.remove('tt-dfm-lock');if(window.ttToast)ttToast('The '+what+' could not be opened. Try again.');}
function open(_,agent,mission,c){var fromEl=d.activeElement;if(isOpen()||sk)close(true);var t=++tok;back=fromEl;skeleton('flow');
  load().then(function(){if(t!==tok)return;ctx=c||{};A=agent;M=mission;buildFlow();mount(t);}).catch(function(e){failed('workflow',e);});}
function profile(agent,model){if(!agent)return;var keep=ctx,fromEl=back||d.activeElement;if(isOpen()||sk)close(true);var t=++tok;back=fromEl;skeleton('profile');
  load().then(function(){if(t!==tok)return;ctx=keep&&keep.model?keep:{model:model};if(!ctx.model)ctx.model=model;buildProfile(agent,model||ctx.model);mount(t);}).catch(function(e){failed('profile',e);});}
function close(silent){if(!isOpen()){if(sk){tok++;unskel();d.documentElement.classList.remove('tt-dfm-lock');}return;}reset();unskel();var w=wrap;w.setAttribute('data-out','');setTimeout(function(){try{w.remove();}catch(e){}},160);wrap=null;mode=null;d.documentElement.classList.remove('tt-dfm-lock');
  try{var u=new URL(location.href);if(u.searchParams.has('mission')){u.searchParams.delete('mission');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}}catch(e){}
  if(back&&back.focus&&!silent)try{back.focus({preventScroll:true});}catch(e){}if(!silent)back=null;var c=ctx;if(!silent)ctx=null;if(c&&c.onClose&&!silent)c.onClose();}
// live: when new records arrive, the open workflow redraws with its new steps, where the view already is
function refresh(model){if(!isOpen()||mode!=='flow'||!cvRoot||!model)return;var m=model.all.filter(function(x){return x.id===M.id;})[0];if(!m)return;
  var sig=function(x){return x.status+'|'+(x.steps||[]).length+'|'+(x.status==='live'?0:x.end||0);};if(sig(m)===sig(M))return;M=m;if(ctx)ctx.model=model;
  var known=keys(LAY);cvRoot.setAttribute('data-shown','');selI=-1;cvRoot.removeAttribute('data-side');LAY=layout(A,M);world.innerHTML=draw(LAY,known);cvRoot.toggleAttribute('data-live',M.status==='live');apply(false);}
window.ttDfFlow={open:open,profile:profile,close:close,isOpen:isOpen,preload:function(){load().catch(function(){});},refresh:refresh,playbook:function(k){return PLAY[k]||[];},mission:function(){return isOpen()&&mode==='flow'?M:null;}};
})();
