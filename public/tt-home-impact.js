(function(){
// Home › "What it changed": the landing page's "Execute your AI strategy on autopilot" chart (tt-erosion.js), drawn at
// its own drawing size from the workspace's records, 340px tall. Same units as the reference: 12px labels in #595451 at
// 60%, dashed #e5e5e5 guides, a 3px #a594ff curve over its soft area, #e78468 bars 19/24.83 of a day wide with 5px
// corners (the part still waiting for you stacked on top, faded and dashed), the dashed carry to today and its pulsing
// point. Top row: every content that moved that day, as the logo of the platform it is published on (20px, 4px
// corners) on a grey stem down to the curve; logos that overlap stack like the landing's logo piles, the one under the
// pointer comes on top. On the curve: the day's standout agent actions as before (up to 10 over the period, spread across
// the agents and spaced apart), one white 20px disc with a hairline ring each, never piled.
const V='#a594ff',O='#e78468',H=340,TOP=22;let uid=0;
const esc=v=>window.ttHcViews.esc(v),day=t=>new Date(t).toDateString(),f=v=>(+v).toFixed(2);
const STEPS=[1,1.2,1.5,1.8,2,2.4,2.5,3,3.6,4,5,6,7.5,8,10];
function ceilNice(v){if(v<=4)return 4;const p=10**Math.floor(Math.log10(v));return Math.ceil(STEPS.find(s=>s*p>=v)*p);}
function roundNice(v){if(v<=1)return 1;const p=10**Math.floor(Math.log10(v)),r=v/p;return Math.max(1,Math.round([1,1.5,2,2.5,3,4,5,6,7.5,8,10].reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a)*p));}
// smooth curve through the points that never overshoots them, with the exact height of the curve at any x
function curve(P){const n=P.length;if(!n)return {d:'',at:()=>null};if(n===1)return {d:'M'+f(P[0][0])+','+f(P[0][1]),at:()=>P[0][1]};
 const dk=[],m=[];for(let i=0;i<n-1;i++)dk.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
 m[0]=dk[0];m[n-1]=dk[n-2];for(let i=1;i<n-1;i++)m[i]=dk[i-1]*dk[i]<=0?0:(dk[i-1]+dk[i])/2;
 for(let i=0;i<n-1;i++){if(!dk[i]){m[i]=m[i+1]=0;continue;}const a=m[i]/dk[i],b=m[i+1]/dk[i],h=a*a+b*b;if(h>9){const t=3/Math.sqrt(h);m[i]=t*a*dk[i];m[i+1]=t*b*dk[i];}}
 let d='M'+f(P[0][0])+','+f(P[0][1]);
 for(let i=0;i<n-1;i++){const dx=(P[i+1][0]-P[i][0])/3;d+='C'+f(P[i][0]+dx)+','+f(P[i][1]+m[i]*dx)+','+f(P[i+1][0]-dx)+','+f(P[i+1][1]-m[i+1]*dx)+','+f(P[i+1][0])+','+f(P[i+1][1]);}
 function at(x){if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(P[i+1][0]<x)i++;
  const dx=P[i+1][0]-P[i][0],t=(x-P[i][0])/dx,u=1-t,y0=P[i][1],y1=y0+m[i]*dx/3,y3=P[i+1][1],y2=y3-m[i+1]*dx/3;
  return u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3;}
 return {d,at};}
function bar(x,y,w,base,r){if(base-y<.5)return '';r=Math.max(0,Math.min(r,w/2,base-y));
 return 'M'+f(x)+','+f(base)+'V'+f(y+r)+'Q'+f(x)+','+f(y)+' '+f(x+r)+','+f(y)+'H'+f(x+w-r)+'Q'+f(x+w)+','+f(y)+' '+f(x+w)+','+f(y+r)+'V'+f(base)+'Z';}
function outline(x,y,w,b,r){r=Math.max(0,r-1);return 'M'+f(x+1)+','+f(b)+'V'+f(y+1+r)+'Q'+f(x+1)+','+f(y+1)+' '+f(x+1+r)+','+f(y+1)+'H'+f(x+w-1-r)+'Q'+f(x+w-1)+','+f(y+1)+' '+f(x+w-1)+','+f(y+1+r)+'V'+f(b);}
// what moved each day: the contents (created, published, updated) and the result an audit proved for a technical action
function prepare(days,model,o){
 const index=new Map(days.map(x=>[day(x.t),x]));for(const x of days)x.docs=new Map();
 const record=(t,c,info)=>{const x=index.get(day(t));if(!x||!c||Date.parse(t)>Date.now())return;
  if(!x.docs.has(c.id))x.docs.set(c.id,{c,events:new Set()});x.docs.get(c.id).events.add(info);};
 for(const c of Object.values(model.contents||{})){
  record(c.created_date,c,'Created');
  if(c.published_at&&c.status==='published'&&!(model.pubsOf[c.id]||[]).some(p=>p.status==='live'))record(c.published_at,c,'Published');
  if(c.updated_date&&day(c.updated_date)!==day(c.created_date)&&day(c.updated_date)!==day(c.published_at))record(c.updated_date,c,'Updated');}
 for(const x of days)x.pubs.forEach(p=>record(p.p.published_at,model.contents[p.cid],'Published on '+p.logo.label));
 const labels=new Map(),audits=(o.audits||[]).slice().sort((a,b)=>Date.parse(a.checked_at)-Date.parse(b.checked_at));
 audits.forEach((a,i)=>{const prev=audits[i-1];if(!prev||prev.domain!==a.domain)return;
  const resolved=(prev.failedChecks||[]).filter(k=>a.passedChecks?.includes(k));
  if(resolved.length)labels.set('techseo:'+a.id,resolved.length+' SEO check'+(resolved.length===1?'':'s')+' now passing');
  else if(a.health!=null&&prev.health!=null&&a.health>prev.health)labels.set('techseo:'+a.id,'AI search health: '+prev.health+' → '+a.health);});
 // the actions worth showing: finished ones, a proven result first, then publishing, authority, content, SEO, visibility
 for(const x of days)x.hl=x.ms.filter(m=>m.status==='done'&&!m.expected).map(m=>{const r=labels.get(m.id);
  return {m,label:r||m.title,score:r?100:m.steps?.some(s=>s.k==='publish')?90:m.agent==='authority'?80:m.content?70:m.agent==='techseo'?60:m.agent==='visibility'?50:40};});
 return labels;}
// the logo of the platform a content is published on that day (its canonical copy otherwise, then its CMS)
function platLogo(model,c,t){const pubs=(model.pubsOf[c.id]||[]).filter(p=>p.status==='live'),p=pubs.find(p=>day(p.published_at)===day(t))||pubs.find(p=>p.canonical)||pubs[0];
 const L=window.ttDfModel.plat(p?p.platform:(c.primary_platform||c.cms_provider||'blog'),p?p.url:c.cms_url);return {img:L.img||'/favicon-usewok.png',label:L.label||'your site'};}
function render(el,api){const model=el._m,o=el._o,W=el.clientWidth;if(!model||!W)return;
 const n=o.days,gx0=44,gx1=W-60,base=H-30,P0=base-TOP,step=(gx1-gx0)/n,X=i=>gx0+step/2+i*step,D=api.series(model,o),labels=prepare(D,model,o),id='uwhc'+(++uid);
 const idx=[];D.forEach((x,i)=>{if(x.own!=null)idx.push(i);});
 const hi=Math.max(0,...idx.map(i=>D[i].own)),vmax=ceilNice(hi*1.04),tick=roundNice(vmax*.216),Y=v=>base-P0*v/vmax;
 const peak=Math.max(0,...D.map(x=>x.done+x.wait+x.failed)),amax=peak<=4?4:peak<=6?6:peak<=10?10:Math.ceil(peak/10)*10,A=v=>P0*.5219*v/amax;
 const txt=(x,y,v,a)=>'<text x="'+f(x)+'" y="'+f(y)+'"'+(a?' '+a:'')+'>'+v+'</text>';
 // guides and labels, as in the reference: dashed guides, the solid base, the highest value on the logo row
 let g='';[1,2,3].forEach(k=>{const y=Y(k*tick);if(y>TOP+12)g+='<line x1="'+gx0+'" x2="'+f(gx1)+'" y1="'+f(y)+'" y2="'+f(y)+'" stroke-dasharray="3 3"/>';});
 g+='<line x1="'+gx0+'" x2="'+f(gx1)+'" y1="'+base+'" y2="'+base+'"/>';
 [0,1,2,3].forEach(k=>{const y=Y(k*tick);if(!k||y>TOP+12)g+=txt(gx0-8,y,k*tick,'text-anchor="end" dominant-baseline="central"');});
 g+=txt(gx0-8,TOP,vmax,'text-anchor="end" dominant-baseline="central"');
 [0,amax/2,amax].forEach(v=>{g+=txt(gx1+8,base-A(v),v);});
 const every=Math.max(4,Math.ceil(64/step));D.forEach((x,i)=>{if(i%every===0)g+=txt(X(i),H-10,new Date(x.t).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}),'text-anchor="middle"');});
 let s='<svg class="uw-hc" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Citations naming you and agent actions, last '+n+' days"><defs><linearGradient id="'+id+'g" x1="0" y1="0" x2="0" y2="1">'+
  [[0,.5],[.2,.25],[.4,.1],[.5,.05],[1,0]].map(a=>'<stop offset="'+a[0]+'" stop-color="'+V+'" stop-opacity="'+a[1]+'"/>').join('')+'</linearGradient></defs><g class="uw-hc-t">'+g+'</g>';
 // the curve of the citations naming you, then its carry to today
 const pts=idx.map(i=>[X(i),Y(D[i].own)]),C=curve(pts),last=idx.length?idx[idx.length-1]:-1,lineAt=i=>pts.length?C.at(X(i)):null;
 if(pts.length){const lp=pts[pts.length-1],carry=last<n-1,ex=carry?X(n-1):lp[0];
  s+='<path d="'+C.d+(carry?'L'+f(ex)+','+f(lp[1]):'')+'L'+f(ex)+','+base+'L'+f(pts[0][0])+','+base+'Z" fill="url(#'+id+'g)"/>';
  if(pts.length>1)s+='<path class="uw-hc-l" pathLength="1" d="'+C.d+'" fill="none" stroke="'+V+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  if(carry)s+='<path d="M'+f(lp[0])+','+f(lp[1])+'L'+f(ex)+','+f(lp[1])+'" fill="none" stroke="'+V+'" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>';
  s+='<circle cx="'+f(ex)+'" cy="'+f(lp[1])+'" r="2" fill="'+V+'"/><circle class="tt-dfx-end" cx="'+f(ex)+'" cy="'+f(lp[1])+'" r="4" fill="'+V+'"/>';}
 // the agents' actions, over the curve as in the reference
 const bw=step*19/24.83,r=Math.min(5,bw/2);
 D.forEach((x,i)=>{const bx=X(i)-bw/2,y1=base-A(x.done),y3=y1-A(x.wait+x.failed),open=x.wait+x.failed;
  if(open)s+='<path d="'+bar(bx,y3,bw,base,r)+'" fill="var(--card,#fff)"/><g opacity=".75"><path d="'+bar(bx,y3,bw,base,r)+'" fill="'+O+'" fill-opacity=".25"/><path d="'+outline(bx,y3,bw,y1,r)+'" fill="none" stroke="'+O+'" stroke-width="1.5" stroke-dasharray="3,2" opacity=".6"/></g>';
  if(x.done)s+='<path d="'+bar(bx,y1,bw,base,open?0:r)+'" fill="'+O+'"/>';});
 // the days under the pointer
 D.forEach((x,i)=>{s+='<rect class="tt-dfx-col" data-i="'+i+'"'+(x.ms.length?' tabindex="0" role="button" aria-label="'+esc(new Date(x.t).toLocaleDateString('en-US')+' · '+x.ms.length+' agent actions')+'" style="cursor:pointer"':'')+' x="'+f(X(i)-step/2)+'" y="0" width="'+f(step)+'" height="'+base+'" fill="transparent"/>';});
 // top row: every content of the day, as its platform's logo; one stem per day down to the curve
 let stems='',logos='',discs='';const restOf=x=>base-A(x.done+x.wait+x.failed)-12;
 D.forEach((x,i)=>{const docs=[...x.docs.values()];if(!docs.length)return;const cx=X(i),end=lineAt(i)??restOf(x);
  stems+='<line class="uw-hc-stem" x1="'+f(cx)+'" x2="'+f(cx)+'" y1="28" y2="'+f(Math.max(28,end))+'"/>';
  docs.forEach(({c},j)=>{const lx=cx+(j-(docs.length-1)/2)*12-10,L=platLogo(model,c,x.t),cl=id+'c'+i+'_'+j;
   logos+='<g class="uw-hc-m" role="button" tabindex="0" data-doc="'+esc(c.id)+'" data-doc-day="'+i+'" aria-label="'+esc((c.title||'Untitled')+' · '+L.label)+'"><g class="uw-hc-in"><clipPath id="'+cl+'"><rect x="'+f(lx)+'" y="8" width="20" height="20" rx="4"/></clipPath>'+
    '<rect class="uw-hc-sq" x="'+f(lx)+'" y="8" width="20" height="20" rx="4"/><image href="'+esc(L.img)+'" x="'+f(lx)+'" y="8" width="20" height="20" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+cl+')"/>'+
    '<rect class="uw-hc-ring" x="'+f(lx+.25)+'" y="8.25" width="19.5" height="19.5" rx="3.75"/></g></g>';});});
 // on the curve: one disc per standout action, just above its point; an agent already shown ranks lower, so the
 // discs show distinct agents, and two discs never sit closer than the spacing (no pile)
 const cand=[],placed=[],used={},gap=Math.max(32,step*2.1),rank=c=>c.score-(used[c.m.agent]||0)*24;
 D.forEach((x,i)=>{const y=lineAt(i);if(y!=null&&x.own!=null)x.hl.forEach(h=>cand.push({...h,i,x:X(i),y}));});
 while(cand.length&&placed.length<10){cand.sort((a,b)=>rank(b)-rank(a));const c=cand.shift();if(placed.some(p=>Math.abs(p.x-c.x)<gap))continue;
  placed.push(c);used[c.m.agent]=(used[c.m.agent]||0)+1;const name=model.agents.find(a=>a.k===c.m.agent)?.n||c.m.agent;
  discs+='<g class="uw-hc-a" role="button" tabindex="0" data-df-flow="'+esc(c.m.id)+'" data-day="'+c.i+'" aria-label="'+esc(name+' · '+(c.label||'Action'))+'" transform="translate('+f(c.x)+' '+f(c.y-4)+')">'+
   '<circle class="uw-hc-disc" r="10"/><g transform="translate(-6 -6) scale(.6667)">'+window.ttDfIcons.svg(c.m.agent)+'</g><circle class="uw-hc-ring" r="9.75"/></g>';}
 s+='<g>'+stems+'</g><g class="uw-hc-marks">'+logos+'</g><g>'+discs+'</g></svg>';
 el._D=D;const plot=el.querySelector('.tt-dfx-plot');plot.innerHTML=s+'<div class="tt-dfx-tip" role="status" hidden></div>';plot.style.height=H+'px';}
function bind(el){
 // stacked marks: the one under the pointer comes to the front of its pile
 el.addEventListener('pointerover',e=>{const m=e.target.closest&&e.target.closest('.uw-hc-m');if(m&&m.nextElementSibling)m.parentNode.appendChild(m);});
 function activate(e){if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
  const ws=window.ttWS?.cur()?.id,model=el._m;if(!ws||window.ttHomeActivity?.id!==ws)return;
  const open=m=>{if(window.ttWS?.cur()?.id===ws)window.ttDfFlow?.open(null,model.agents.find(a=>a.k===m.agent),m,{model});};
  const disc=e.target.closest('[data-df-flow]');
  if(disc&&el.contains(disc)){const m=el._D[disc.dataset.day]?.ms.find(m=>m.id===disc.dataset.dfFlow);if(!m)return;e.preventDefault();window.ttDfTip?.hide();open(m);return;}
  const doc=e.target.closest('[data-doc]');
  if(doc&&el.contains(doc)){e.preventDefault();window.ttDfTip?.hide();window.ttST?.openContent(doc.dataset.doc);return;}
  const column=e.target.closest('.tt-dfx-col');if(!column)return;
  const missions=el._D[column.dataset.i]?.ms||[];if(!missions.length)return;
  window.ttDfTip?.hide();if(missions.length===1)return open(missions[0]);
  const list=ttDialog3({title:'Agent actions',cancel:'Close',html:'<div class="uw-doc-list">'+missions.map((m,i)=>'<button type="button" data-mission="'+i+'"><small>'+esc(model.agents.find(a=>a.k===m.agent)?.n)+'</small>'+esc(m.title)+'</button>').join('')+'</div>'});
  list.root.querySelectorAll('[data-mission]').forEach(btn=>btn.onclick=()=>{list.root.querySelector('[data-act=cancel]').click();open(missions[btn.dataset.mission]);});}
 el.addEventListener('click',activate);el.addEventListener('keydown',activate);
 el.querySelector('.tt-dfx-lg .p').parentNode.innerHTML='<i class="p"></i>Content activity';
 el.querySelector('.tt-dfx-lg .d').parentNode.innerHTML='<i class="d"></i>Awaiting you or failed';}
function tooltip(el,e){const b=e.target.closest('[data-day],[data-doc-day]');if(!b||!el.contains(b))return false;
 const i=b.dataset.day??b.dataset.docDay,x=el._D[i];if(!x)return false;let body;
 if(b.hasAttribute('data-doc')){const doc=x.docs.get(b.dataset.doc);if(!doc)return false;
  body=esc(doc.c.title||'Untitled')+'<br>'+esc([...doc.events].join(' · '))+(doc.c.excerpt?'<br>'+esc(doc.c.excerpt):'');}
 else body=esc(b.getAttribute('aria-label'));
 window.ttDfTip.show(b.getBoundingClientRect(),'<p class="tt-istk__h">'+new Date(x.t).toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</p><p class="tt-dftip-t">'+body+'</p>','impact:'+i+':'+(b.dataset.doc||b.dataset.dfFlow));return true;}
window.uwImpact={render,bind,tooltip};
})();
