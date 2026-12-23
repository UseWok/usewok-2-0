(function(){
// Defense: the landing page's "Execute your AI strategy on autopilot" chart, drawn from the workspace's own records.
// The citations that name you as a violet curve over a soft area, filling the height of the card; the agents' actions
// as orange bars on their own scale (dashed when an action failed, faded while it waits for your approval). On each
// peak of the curve, the logo of the assistant that drove it (one per peak). Each place a content went live sits as
// its channel's logo just above the curve on its day. Logos are bare: no disc, no background, only a soft halo of the
// card's colour so they read over the lines. A peak opens the scan's workflow, a channel logo opens the content's
// preview, a day shows its numbers on hover with the work behind it and the integrations it used.
if(window.ttDfChart)return;
var d=document,MD=window.ttDfModel,I=window.ttDfIcons,H=window.ttDfCard.h,esc=H.esc;
var B='#a594ff',O='#e78468',DAY=864e5,uid=0;
var WHITE={'/models/chatgpt.png':'/models/chatgpt-w.png','/models/grok.png':'/models/grok-w.png','/models/x.svg':'/models/x-w.svg'};
function tone(src){if(!src)return src;var dark=d.documentElement.classList.contains('dark'),p=src.split('?')[0];return dark&&WHITE[p]?WHITE[p]:src;}
function sod(t){var x=new Date(t);x.setHours(0,0,0,0);return x.getTime();}
function nice(v){if(v<=4)return 4;var p=Math.pow(10,Math.floor(Math.log10(v))),n=v/p;return (n<=1.2?1.2:n<=1.5?1.5:n<=2?2:n<=2.5?2.5:n<=3?3:n<=4?4:n<=5?5:n<=6?6:n<=8?8:10)*p;}
// the days of the window, with what happened on each
function series(model,o){var n=o.days,today=new Date(sod(Date.now())),D=[],byDay=new Map();for(var i=0;i<n;i++){const date=new Date(today);date.setDate(today.getDate()-n+1+i);D.push({t:+date,own:null,eng:{},done:0,failed:0,wait:0,pubs:[],ms:[]});byDay.set(+date,D[i]);}
  function at(t){return byDay.get(sod(t));}
  (model.sources||[]).forEach(function(s){var t=Date.parse(s.scanned_at||''),x=isFinite(t)&&at(t);if(!x)return;if(x.own==null)x.own=0;if(s.is_own){x.own++;if(s.engine)x.eng[s.engine]=(x.eng[s.engine]||0)+1;}});
  model.all.forEach(function(m){if(m.status==='scheduled'||m.demo||(o.agent&&m.agent!==o.agent)||o.home&&(m.expected||m.status==='live'))return;var x=at(o.home&&m.status==='done'?m.end||m.start:m.start);if(!x)return;
    if(m.status==='failed')x.failed++;else if(m.status==='waiting')x.wait++;else x.done++;x.ms.push(m);});
  Object.keys(model.pubsOf||{}).forEach(function(cid){(model.pubsOf[cid]||[]).forEach(function(p){if(p.status!=='live')return;var t=Date.parse(p.published_at||''),x=isFinite(t)&&at(t);if(!x)return;
    if(!x.pubs.some(function(q){return q.cid===cid&&q.p.platform===p.platform;}))x.pubs.push({cid:cid,p:p,logo:MD.plat(p.platform,p.url)});});});
  // the scan of each day: the research mission that read the answers
  D.forEach(function(x){x.scan=(model.all||[]).filter(function(m){return m.agent==='research'&&m.status!=='scheduled'&&sod(m.start)===x.t;})[0]||null;});
  return D;}
function stats(model,o){var D=series(model,o),r={done:0,failed:0,wait:0,pubs:0};D.forEach(function(x){r.done+=x.done;r.failed+=x.failed;r.wait+=x.wait;r.pubs+=x.pubs.length;});return r;}
// a smooth curve through the points that never overshoots them
function curve(P){if(P.length<2)return P.length?'M'+P[0][0]+','+P[0][1]:'';var n=P.length,m=[],dk=[];
  for(var i=0;i<n-1;i++)dk.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
  m[0]=dk[0];m[n-1]=dk[n-2];for(i=1;i<n-1;i++)m[i]=dk[i-1]*dk[i]<=0?0:(dk[i-1]+dk[i])/2;
  for(i=0;i<n-1;i++){if(dk[i]===0){m[i]=m[i+1]=0;continue;}var a=m[i]/dk[i],b=m[i+1]/dk[i],h=a*a+b*b;if(h>9){var tt=3/Math.sqrt(h);m[i]=tt*a*dk[i];m[i+1]=tt*b*dk[i];}}
  var s='M'+P[0][0].toFixed(2)+','+P[0][1].toFixed(2);for(i=0;i<n-1;i++){var dx=(P[i+1][0]-P[i][0])/3;
    s+='C'+(P[i][0]+dx).toFixed(2)+','+(P[i][1]+m[i]*dx).toFixed(2)+','+(P[i+1][0]-dx).toFixed(2)+','+(P[i+1][1]-m[i+1]*dx).toFixed(2)+','+P[i+1][0].toFixed(2)+','+P[i+1][1].toFixed(2);}return s;}
function bar(x,y,w,base,r){r=Math.min(r,w/2,(base-y)/1);if(base-y<.5)return '';return 'M'+x+','+base+'V'+(y+r)+'Q'+x+','+y+' '+(x+r)+','+y+'H'+(x+w-r)+'Q'+(x+w)+','+y+' '+(x+w)+','+(y+r)+'V'+base+'Z';}
// local maxima of the known points: the days the curve rises to and falls from
function peaks(D){var K=[];D.forEach(function(x,i){if(x.own!=null)K.push(i);});var out={};
  K.forEach(function(i,j){var v=D[i].own,p=j?D[K[j-1]].own:-1,n=j<K.length-1?D[K[j+1]].own:-1;if(v>0&&v>p&&v>=n&&Object.keys(D[i].eng).length)out[i]=1;});return out;}
function topEng(x){var k=Object.keys(x.eng).sort(function(a,b){return x.eng[b]-x.eng[a];})[0];return k?MD.eng(k):null;}
function render(el){var model=el._m,o=el._o,W=el.clientWidth;if(!model||!W)return;
  // Home draws the landing page's chart at its own size (tt-home-impact.js)
  if(o.home)return window.uwImpact.render(el,{series:series});var id='tt-dfx'+(++uid),B=o.home?'var(--df-b)':'#a594ff',O='#e78468';
  // o.h lets a small host (the Home card) ask for its own height; the Defense page keeps its responsive one
  var Hh=Math.round(o.ratio?Math.max(260,W*o.ratio):o.h||Math.max(220,Math.min(280,W*.66))),gx0=34,gx1=W-26,base=Hh-28,top=o.h?Math.max(40,Math.round(Hh*.24)):52,n=o.days,step=(gx1-gx0)/n,bw=o.home?Math.min(step*19/24.83,W*19/849):Math.max(3,step*.765),D=series(model,o),PK=peaks(D);
  var X=function(i){return gx0+step/2+i*step;};
  // the scale follows the results: from just under the lowest day to just over the highest, so the curve fills the
  // card instead of lying flat at the bottom; the actions keep their own scale, in the lowest third
  var known=D.filter(function(x){return x.own!=null;}).map(function(x){return x.own;}),hi=Math.max.apply(null,known.concat([0])),lo=known.length?Math.min.apply(null,known):0,
    span=Math.max(2,hi-lo),vmin=Math.max(0,Math.floor(lo-span*.35)),vmax=Math.max(vmin+2,Math.ceil(hi+span*.12)),
    actionPeak=Math.max(0,...D.map(function(x){return x.done+x.failed+x.wait;})),
    amax=o.actionsZoom?(actionPeak<=5?5:Math.ceil(actionPeak/5)*5):nice(Math.max(2,actionPeak)),
    Y=function(v){return base-(base-top)*(v-vmin)/(vmax-vmin);},A=function(v){return (base-top)*(o.actionsZoom ? (o.home ? .55 : .82) : .3)*v/amax;};
  var g='',t=function(x,y,v,a){return '<text x='+x.toFixed(1)+' y='+y.toFixed(1)+' '+a+'>'+v+'</text>';};
  [0,1/3,2/3,1].forEach(function(f,i){var y=base-(base-top)*f;g+='<line x1='+gx0+' x2='+gx1+' y1='+y.toFixed(2)+' y2='+y.toFixed(2)+(i?' stroke-dasharray="3 3"':'')+' />';g+=t(gx0-8,y,Math.round(vmin+(vmax-vmin)*f),'text-anchor=end dominant-baseline=central class=tt-dfx-yl');});
  (o.actionsZoom?[1,2,3,4,5].map(function(n){return amax*n/5;}):[Math.round(amax*.5),amax]).forEach(function(v){g+=t(gx1+6,base-A(v),v,'dominant-baseline=central class=tt-dfx-yr');});
  var every=Math.max(1,Math.ceil(n/Math.max(2,Math.floor((gx1-gx0)/56))));D.forEach(function(x,i){if((n-1-i)%every===0)g+=t(X(i),Hh-8,new Date(x.t).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}),'text-anchor=middle');});
  // the curve: real scans, carried to today dashed
  var P=[],last=-1,ordinates=new Map();D.forEach(function(x,i){if(x.own==null)return;last=i;const y=Y(x.own);ordinates.set(i,y);P.push([X(i),y]);});
  var lineY=function(i){return ordinates.get(Math.min(i,last))??null;};
  var svg='<svg class=tt-dfx-svg width='+W+' height='+Hh+' viewBox="0 0 '+W+' '+Hh+'" role='+(o.home?'group':'img')+' aria-label="Citations naming you and agent actions, last '+n+' days"><defs><linearGradient id='+id+'g x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color='+B+' stop-opacity=.5 /><stop offset=.2 stop-color='+B+' stop-opacity=.25 /><stop offset=.4 stop-color='+B+' stop-opacity=.1 /><stop offset=.5 stop-color='+B+' stop-opacity=.05 /><stop offset=1 stop-color='+B+' stop-opacity=0 /></linearGradient></defs>'+
    '<g class=tt-dfx-t>'+g+'</g>';
  // bars first, under the curve
  D.forEach(function(x,i){var bx=X(i)-bw/2,y1=base-A(x.done),y2=y1-A(x.wait),y3=y2-A(x.failed),r=Math.min(5,bw*5/19);
    if(x.done)svg+='<path d="'+bar(bx,y1,bw,base,x.wait||x.failed?0:r)+'" fill='+O+' />';
    if(x.wait)svg+='<path d="'+bar(bx,y2,bw,y1,x.failed?0:r)+'" fill='+O+' fill-opacity=.4 />';
    if(x.failed)svg+='<path d="'+bar(bx+.75,y3+.75,bw-1.5,y2,Math.max(0,r-.75))+'" fill='+O+' fill-opacity=.14 stroke='+O+' stroke-width=1.3 stroke-dasharray="3 2" />';});
  if(P.length){var cp=curve(P);svg+='<path d="'+cp+'L'+P[P.length-1][0].toFixed(2)+','+base+'L'+P[0][0].toFixed(2)+','+base+'Z" fill="url(#'+id+'g)" />'+(P.length>1?'<path class=tt-dfx-l d="'+cp+'" fill=none stroke='+B+' stroke-width=3 stroke-linecap=round stroke-linejoin=round />':'');
    var lp=P[P.length-1];if(last<n-1)svg+='<path d="M'+lp[0]+','+lp[1]+'H'+X(n-1)+'" fill=none stroke='+B+' stroke-width=2.5 stroke-dasharray="3 7" stroke-linecap=round />';
    var ex=last<n-1?X(n-1):lp[0];svg+='<circle cx='+ex+' cy='+lp[1]+' r=2 fill='+B+' /><circle cx='+ex+' cy='+lp[1]+' r=4 fill='+B+' class="tt-dfx-end tt-er-p" />';}
  // hover columns, under the clickable marks
  D.forEach(function(x,i){svg+='<rect class=tt-dfx-col data-i='+i+(o.home&&x.ms.length?' tabindex="0" role="button" aria-label="'+esc(new Date(x.t).toLocaleDateString('en-US')+' · '+x.ms.length+' agent actions')+'" style="cursor:pointer"':'')+' x='+(X(i)-step/2).toFixed(2)+' y=0 width='+step.toFixed(2)+' height='+base+' fill=transparent />';});
  {
  // peaks: the assistant that drove each one, bare, just above its point
  // landing reference: the assistant behind each peak in a 20px white disc with a hairline ring, one logo per disc
  var lastPk=-99;
  Object.keys(PK).forEach(function(k){var i=+k,x=D[i],cx=X(i),ly=lineY(i),e=topEng(x);if(ly==null||!e||!e.img||cx-lastPk<22)return;lastPk=cx;var cy=ly-4;
    svg+='<g class=tt-dfx-hit role=button tabindex=0 '+(x.scan?'data-df-flow="'+esc(x.scan.id)+'"':'')+' aria-label="'+esc(e.label+' drove this peak: '+x.own+' citations')+'"><title>'+esc(e.label+' · '+x.own+(x.own===1?' citation':' citations')+' naming you')+'</title>'+
      '<circle cx='+cx+' cy='+cy+' r=10 fill=#fff />'+
      '<image href="'+esc(e.img)+'" x='+(cx-6)+' y='+(cy-6)+' width=12 height=12 preserveAspectRatio="xMidYMid meet" />'+
      '<circle cx='+cx+' cy='+cy+' r=9.75 fill=none stroke=#000 stroke-opacity=.1 stroke-width=.5 /></g>';});
  // landing reference: one channel logo per day on the top row (20px, 4px corners), a grey stem down to the curve
  var lastPub=-99;
  D.forEach(function(x,i){if(!x.pubs.length)return;var cx=X(i);if(cx-lastPub<24)return;lastPub=cx;var p=x.pubs[0],c=model.contents&&model.contents[p.cid],ly=lineY(i),end=ly!=null?ly-14:base-A(x.done+x.wait+x.failed)-2,cl=id+'p'+i;
    svg+='<line x1='+cx+' x2='+cx+' y1=28 y2='+Math.max(28,end)+' stroke=currentColor stroke-opacity=.12 class=tt-dfx-stem />'+
      '<g class=tt-dfx-hit role=button tabindex=0 data-df-preview="'+esc(p.cid)+'" aria-label="'+esc('Preview: '+(c?c.title:'content')+' · '+p.logo.label)+'"><title>'+esc((c?c.title+' · ':'')+'Published on '+p.logo.label+(x.pubs.length>1?' · +'+(x.pubs.length-1)+' more':''))+'</title>'+
      '<clipPath id='+cl+'><rect x='+(cx-10)+' y=8 width=20 height=20 rx=4 /></clipPath><rect x='+(cx-10)+' y=8 width=20 height=20 rx=4 fill=#fff />'+
      (p.logo.img?'<image href="'+esc(p.logo.img)+'" x='+(cx-10)+' y=8 width=20 height=20 preserveAspectRatio="xMidYMid slice" clip-path=url(#'+cl+') />':'<circle cx='+cx+' cy=18 r=4 class=tt-dfx-n />')+'</g>';});
  }
  svg+='</svg>';el._D=D;
  el.querySelector('.tt-dfx-plot').innerHTML=svg+'<div class=tt-dfx-tip role=status hidden></div>';
  el.querySelector('.tt-dfx-plot').style.height=Hh+'px';}
function logos(m){var o=[],k={};(m.steps||[]).forEach(function(s){(s.chips||[]).forEach(function(c){if(c.fav||!c.img||k[c.img])return;k[c.img]=1;o.push(c);});});return o.slice(0,5);}
function hm(t){return t?new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';}
// the day under the pointer, in the workspace's dark hover card (the one of the stacked platforms in Integrations)
function tip(el,e){var c=e.target.closest&&e.target.closest('.tt-dfx-col'),TP=window.ttDfTip;if(!TP)return;if(el._o.home&&uwImpact.tooltip(el,e))return;var B=el._o.home?'var(--brand)':'#a594ff',O='#e78468';if(!c){TP.hide();return;}
  var i=+c.getAttribute('data-i'),x=el._D[i],cr=c.getBoundingClientRect(),e1=topEng(x),M=el._m;
  var head='<p class=tt-istk__h>'+new Date(x.t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+'</p>'+
    '<span class=tt-dftip-k><i style="background:'+B+'"></i>'+(x.own==null?'No scan':x.own+(x.own===1?' citation':' citations')+' naming you')+'</span>'+
    '<span class=tt-dftip-k><i style="background:'+O+'"></i>'+x.done+(x.done===1?' action':' actions')+(x.wait?' · '+x.wait+' awaiting you':'')+(x.failed?' · '+x.failed+' failed':'')+'</span>'+
    (!el._o.home&&e1&&e1.img?TP.items([{img:e1.img,label:'Most from '+e1.label}]):'')+
    (x.pubs.length?'<span class=tt-dftip-k><i class=p></i>'+x.pubs.length+' published</span>':'');
  var work=x.ms.slice(0,3).map(function(m){var a=M.agents.filter(function(g){return g.k===m.agent;})[0];return '<div class=tt-dftip-m>'+TP.mission(m,a,M)+'</div>';}).join('')+
    (x.ms.length>3?'<p class=tt-dftip-s>'+(el._o.home?'Open to see all actions':'+'+(x.ms.length-3)+' more')+'</p>':'');
  TP.show({left:cr.left,width:cr.width,top:Math.max(cr.top,e.clientY-24),bottom:e.clientY+24},head+work,'d:'+i+':'+x.t);}
function mount(el){el.classList.add('tt-dfx');el.innerHTML='<div class=tt-dfx-plot></div><div class="tt-dfx-lg text-caption text-muted-foreground"><span><i class=c></i>Citations naming you</span><span><i class=b></i>Actions done</span><span><i class=d></i>Failed</span><span><i class=p></i>Published</span></div>';
  el.addEventListener('pointermove',function(e){if(e.pointerType&&e.pointerType!=='mouse')return;tip(el,e);});el.addEventListener('pointerleave',function(){if(window.ttDfTip)ttDfTip.hide();});
  el.addEventListener('error',function(e){if(e.target.localName==='image'||e.target.localName==='img')e.target.remove();},true);}
function draw(el,model,o){if(!el.classList.contains('tt-dfx')){mount(el);if(o.home)uwImpact.bind(el);}el._m=model;el._o=o;render(el);
  if(!el._ro&&window.ResizeObserver){var w=0;el._ro=new ResizeObserver(function(){if(el.clientWidth!==w){w=el.clientWidth;render(el);}});el._ro.observe(el);}}
// a theme switch redraws with the right version of black logos
var wasDark=d.documentElement.classList.contains('dark');
new MutationObserver(function(){var dk=d.documentElement.classList.contains('dark');if(dk===wasDark)return;wasDark=dk;[].forEach.call(d.querySelectorAll('.tt-dfx'),function(el){if(el._m)render(el);});}).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
window.ttDfChart={draw:draw,stats:stats};
})();
