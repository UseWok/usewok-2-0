(function(){
// Defense · the Historic chart, drawn like a Datafa.st main chart: your visibility as a smooth line over a soft area,
// where it would be without the pack as a dashed line, the agents' AI actions as wide orange bars on their own axis,
// and on the line, only where something was published or fixed, the logo of the place it went live.
var d=document;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fd(dt){return dt.toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function S(p,w){return '<svg viewBox="0 0 16 16" width='+(w||12)+' height='+(w||12)+' fill=none stroke=currentColor stroke-width=1.7 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
// one glyph per agent, used by the agent avatars across the page
var G={research:S('<circle cx="7" cy="7" r="4"/><path d="M13 13l-3.2-3.2"/>'),strategy:S('<circle cx="8" cy="8" r="5.5"/><path d="M10.3 5.7L9 9 5.7 10.3 7 7z"/>'),
  writer:S('<path d="M10.5 2.8l2.7 2.7-7.4 7.4H3.1v-2.7z"/>'),marketer:S('<path d="M2.8 6.5v3h2.4l4.6 3V3.5l-4.6 3zM12 6a2.6 2.6 0 0 1 0 4"/>')};
function rvTile(r){return r.img?'<img src="'+r.img+'" alt="">':'<span style="--rc:'+r.c+'">'+r.ini+'</span>';}
function agent(D,k){return D.agents.filter(function(a){return a.k===k;})[0];}
function nice(v){if(v<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
function path(P){var s='M'+P[0][0].toFixed(5)+','+P[0][1].toFixed(5);
  for(var i=1;i<P.length;i++){var a=P[i-2]||P[i-1],b=P[i-1],c=P[i],e=P[i+1]||c;
    s+=' C'+(b[0]+(c[0]-a[0])/6).toFixed(5)+','+(b[1]+(c[1]-a[1])/6).toFixed(5)+' '+(c[0]-(e[0]-b[0])/6).toFixed(5)+','+(c[1]-(e[1]-b[1])/6).toFixed(5)+' '+c[0].toFixed(5)+','+c[1].toFixed(5);}return s;}
function Y(f){return .06+(1-f)*.94;}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],RANK={Article:3,Fix:3,Publication:2,Signal:1},P=function(v){return (v*100).toFixed(3)+'%';},uid=0;
function wsLogo(){return (window.ttWS&&ttWS.cur&&ttWS.cur()||{}).logo||'/logo.png';}
function logoOf(D,r){return r.where==='blog'?wsLogo():r.where==='explorer'?'':D.where[r.where][1];}
function placeOf(D,r){return r.where==='explorer'?'Explorer':D.where[r.where][0];}

function Chart(root,D,opt){this.root=root;this.D=D;this.range=90;this.gran=null;this.show={with:1,wo:0,rip:1,att:0};this.mode='with';this.onPick=opt&&opt.onPick;var me=this;
  root.addEventListener('click',function(e){var m=e.target.closest('.tt-df-mk,.tt-dh-st');if(m){e.stopPropagation();me.pop(+m.getAttribute('data-i'));return;}
    if(!e.target.closest('.tt-df-pop'))me.unpop();var g=e.target.closest('[data-df-go]');if(g&&me.onPick)me.onPick(g.getAttribute('data-df-go'));});
  root.addEventListener('pointermove',function(e){me.hover(e);});root.addEventListener('pointerleave',function(){me.hover(null);});
  addEventListener('keydown',function(e){if(e.key==='Escape'){me.unpop();menuClose();}});}
Chart.prototype.granOf=function(){return this.gran||(this.range>45?'week':'day');};
Chart.prototype.render=function(){var D=this.D,n=this.range,s=D.N-n,i,j,g=this.g={s:s,n:n,x:function(k){return (k-s+.5)/n;}},id='dh'+(++uid);this.unpop();
  // the line's own scale, rounded to clean ticks
  // fitted to the visible lines only, and kept in the upper part of the chart, above the bars
  var mn=1e9,mx=-1e9,wo=this.show.wo;for(i=s;i<D.N;i++){mn=Math.min(mn,D.withP[i],wo?D.without[i]:1e9);mx=Math.max(mx,D.withP[i],wo?D.without[i]:-1e9);}
  // without the "without it" line, the curve keeps to the upper half (never below 45% of the plot),
  // and the bars to the lower 40%, so the two never cross
  var span=Math.max(1,mx-mn),ls=nice(wo?span*1.3/4:span/1.3),lo,hi;
  for(var it=0;it<12;it++){
    if(wo){lo=Math.max(0,Math.floor((mn-span*.15)/ls)*ls);if(lo+ls*4>=mx+span*.05)break;}
    // the line sits around the middle of the chart (between 40% and 76% of its height), the bars rise into it
    else{lo=Math.max(0,Math.floor((mn-ls*1.6)/ls)*ls);if(lo+ls*4*.76>=mx)break;}
    ls=nice(ls*1.01+1e-9);}
  hi=lo+ls*4;g.ly=function(v){return Y((v-lo)/(hi-lo));};
  // the bars: actions per day or per week, on the right axis
  var per={},w=this.granOf()==='week'?7:1,B=[];D.rip.forEach(function(r){if(r.d>=s&&r.kind!=='Signal')per[r.d]=(per[r.d]||0)+1;});
  for(i=D.N-1;i>=s;i-=w){var a=Math.max(s,i-w+1),c=0;for(j=a;j<=i;j++)c+=per[j]||0;B.unshift({a:a,b:i,c:c});}this.B=B;
  // the bars stay in the lower half of the chart, under the line, as on the landing visual
  // a small scale, so the tallest bar reaches about half the chart, just under the line
  // the tallest bar reaches 60% of the chart, just under the line; the right axis names whole numbers at their own height
  var mxc=Math.max(1,Math.max.apply(0,B.map(function(b){return b.c;}))),max=mxc/.74,rs=Math.max(1,Math.ceil(mxc/3)),RL='';
  for(var v=0;v<=mxc;v+=rs)RL+='<div class="tt-dh-gl tt-dh-gl--r" style="top:'+P(Y(v/max))+'"><span></span><i></i><em>'+v+'</em></div>';
  function rl(){return '';}
  var h='<div class=tt-dh-cb><div class=tt-dh-pl><div class=tt-dh-gr aria-hidden=true>'+[0,1,2,3,4].map(function(k){return '<div class="tt-dh-gl'+(k===4?' tt-dh-gl--top':'')+'" style="top:'+P(Y(k/4))+'"><span>'+Math.round(lo+ls*k)+'</span><i></i><em>'+rl(k)+'</em></div>';}).join('')+RL+'</div><div class=tt-dh-a>';
  D.ev.forEach(function(e,k){if(e.d<s)return;h+='<span class=tt-df-band data-e='+k+' style="left:'+P((e.d-s)/n)+';width:'+P(Math.min(D.N-e.d,e.lag+1.5)/n)+'"><i class=tt-df-evb data-e='+k+'></i></span>';});
  B.forEach(function(b,k){h+='<span class=tt-dh-bar data-k='+k+' data-d='+b.b+' style="left:'+P(((b.a+b.b)/2-s+.5)/n)+';width:'+P((b.b-b.a+1)/n*.62)+';top:'+P(Y(b.c/max))+';--i:'+k+'"></span>';});
  var Wp=[],Op=[];for(i=s;i<D.N;i++){Wp.push([g.x(i),g.ly(D.withP[i])]);Op.push([g.x(i),g.ly(D.without[i])]);}
  var Wl=Wp.slice(0,-1),Ol=Op.slice(0,-1),last=Wp[Wp.length-1];
  // the area under the line, then the line; the day still running is dashed, as on Datafa.st
  h+='<svg class=tt-dh-svg viewBox="0 0 1 1" preserveAspectRatio=none aria-hidden=true><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="var(--dh-v)" stop-opacity=.5></stop><stop offset=.2 stop-color="var(--dh-v)" stop-opacity=.25></stop><stop offset=.4 stop-color="var(--dh-v)" stop-opacity=.1></stop><stop offset=.5 stop-color="var(--dh-v)" stop-opacity=.05></stop><stop offset=1 stop-color="var(--dh-v)" stop-opacity=0></stop></linearGradient></defs>'+
    '<path class=tt-dh-ar fill="url(#'+id+')" d="'+path(Wp)+' L'+last[0].toFixed(5)+',1 L'+Wp[0][0].toFixed(5)+',1 Z"></path>'+
    '<path class=tt-dh-wo d="'+path(Op)+'" vector-effect=non-scaling-stroke></path>'+
    '<path class=tt-dh-ln d="'+path(Wl)+'" vector-effect=non-scaling-stroke></path><path class="tt-dh-ln tt-dh-ln--now" d="M'+Wl[Wl.length-1].join(',')+' L'+last.join(',')+'" vector-effect=non-scaling-stroke></path></svg>'+
    '<span class=tt-dh-xh></span><span class=tt-dh-hd data-k=wo></span><span class=tt-dh-hd data-k=with></span>'+
    '<span class=tt-dh-end style="left:'+P(last[0])+';top:'+P(last[1])+'"></span>';
  // on the line, for each day something went live: the assistant it answered, in a white disc.
  // An article or a fix also hangs its place on a stem from the top row (the sources won), as on the landing visual.
  var days={},pw=Math.max(200,this.root.clientWidth-70),lastSt=-1e9;D.rip.forEach(function(r,k){if(r.d>=s&&r.kind!=='Signal')(days[r.d]=days[r.d]||[]).push(k);});
  // days closer than one disc are merged into one, on the day of its most important action
  var grp=[];Object.keys(days).map(Number).sort(function(a,b){return a-b;}).forEach(function(dd){var G0=grp[grp.length-1];
    if(G0&&(g.x(dd)-g.x(G0.last))*pw<24){G0.L=G0.L.concat(days[dd]);G0.last=dd;}else grp.push({L:days[dd].slice(),last:dd});});
  grp.forEach(function(G1){var L=G1.L.sort(function(a,b){return RANK[D.rip[b].kind]-RANK[D.rip[a].kind]||D.rip[a].d-D.rip[b].d;}),r=D.rip[L[0]],dd=r.d,src=logoOf(D,r),x=g.x(dd),y=g.ly(D.withP[dd]);
    var lab=esc(r.kind+' on '+placeOf(D,r)+', '+fd(D.dates[+dd]));
    if(RANK[r.kind]===3&&src&&x*pw-lastSt>=26){lastSt=x*pw;
      h+='<span class=tt-dh-stl style="left:'+P(x)+';height:calc('+P(y)+' - 2px)"></span><button type=button class=tt-dh-st data-i='+L[0]+' style="left:'+P(x)+'" aria-label="'+lab+'"><img src="'+esc(src)+'" alt=""></button>';}
    h+='<button type=button class=tt-df-mk data-i='+L[0]+' data-k="'+r.kind+'" style="left:'+P(x)+';top:'+P(y)+'" aria-label="'+lab+'">'+
      '<img src="/models/'+esc(r.ev.m.k)+'.png" alt="">'+(L.length>1?'<b>'+L.length+'</b>':'')+'</button>';});
  // dates as on the landing visual ("25 Oct"), evenly spread
  h+='</div></div><div class=tt-dh-x aria-hidden=true><div>';
  var nl=this.root.clientWidth<560?5:8;for(j=0;j<nl;j++){i=s+Math.round(j*(n-1)/(nl-1));h+='<span style="left:'+P(g.x(i))+'">'+('0'+D.dates[i].getDate()).slice(-2)+' '+MON[D.dates[i].getMonth()]+'</span>';}
  this.root.innerHTML=h+'</div></div></div><div class=tt-dh-tip role=tooltip></div>';this.apply();};
Chart.prototype.apply=function(){for(var k in this.show)this.root.toggleAttribute('data-off-'+k,!this.show[k]);};
Chart.prototype.toggle=function(k){var on=0;for(var x in this.show)on+=this.show[x];if(this.show[k]&&on===1)return false;this.show[k]=this.show[k]?0:1;this.unpop();if(k==='wo')this.render();else this.apply();return true;};
Chart.prototype.setMode=function(){};
Chart.prototype.set=function(o){for(var k in o)this[k]=o[k];this.render();};
Chart.prototype.hover=function(e){var g=this.g,D=this.D,R=this.root,tip=R.querySelector('.tt-dh-tip'),A=R.querySelector('.tt-dh-a');if(!g||!tip||!A)return;
  var r=A.getBoundingClientRect(),x=e?e.clientX-r.left:0,y=e?e.clientY-r.top:0,on=e&&!e.target.closest('.tt-df-pop')&&!R.closest('[data-play]')&&x>=0&&x<=r.width&&y>=-6&&y<=r.height+28;
  var ob=R.querySelector('.tt-dh-bar[data-on]');if(ob)ob.removeAttribute('data-on');
  R.toggleAttribute('data-hov',!!on);if(!on)return;
  var i=Math.max(g.s,Math.min(D.N-1,g.s+Math.floor(x/r.width*g.n))),fx=g.x(i),sh=this.show,wk=this.granOf()==='week',b=this.B.filter(function(z){return i>=z.a&&i<=z.b;})[0];
  var rs=D.rip.filter(function(z){return z.kind!=='Signal'&&(b?z.d>=b.a&&z.d<=b.b:z.d===i);}),ev=D.ev.filter(function(z){return i>=z.d&&i<=z.d+z.lag+1;})[0];
  if(b&&sh.rip){var bel=R.querySelector('.tt-dh-bar[data-k="'+this.B.indexOf(b)+'"]');if(bel)bel.setAttribute('data-on','');}
  R.style.setProperty('--hx',P(fx));R.querySelector('.tt-dh-hd[data-k=with]').style.top=P(g.ly(D.withP[i]));R.querySelector('.tt-dh-hd[data-k=wo]').style.top=P(g.ly(D.without[i]));
  function row(k,l,v){return '<span><i data-k='+k+'></i>'+l+'<em>'+v+'</em></span>';}
  var seen={},logos=rs.filter(function(z){var k=z.where;if(seen[k])return false;seen[k]=1;return true;}).slice(0,5).map(function(z){var src=logoOf(D,z);return src?'<img src="'+esc(src)+'" alt="'+esc(placeOf(D,z))+'" title="'+esc(placeOf(D,z))+'">':'';}).join('');
  tip.innerHTML='<b>'+D.dates[i].toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+'</b>'+(sh.with?row('with','With your pack',D.withP[i].toFixed(1)):'')+(sh.wo?row('wo','Without it',D.without[i].toFixed(1)):'')+
    (sh.rip?row('rip',wk?'AI actions this week':'AI actions',rs.length):'')+(sh.rip&&logos?'<div class=tt-dh-tip__l>'+logos+'</div>':'')+(ev&&sh.att?'<p>'+esc(ev.txt)+'</p>':'');
  var rr=R.getBoundingClientRect(),px=r.left-rr.left+fx*r.width,tw=tip.offsetWidth;
  tip.style.left=Math.max(0,Math.min(rr.width-tw,px+(px+tw+16>rr.width?-tw-14:14)))+'px';tip.style.top=(r.top-rr.top+6)+'px';};
// an action opened: who did it, what exactly, where it went, what it saved
Chart.prototype.pop=function(k){var D=this.D,r=D.rip[k],a=agent(D,r.a),g=this.g,e=r.ev,R=this.root;this.unpop();
  var m=R.querySelector('.tt-df-mk[data-i="'+k+'"]');if(m)m.setAttribute('data-sel','');R.removeAttribute('data-hov');
  var same=D.rip.filter(function(z,j){return z.d===r.d&&j!==k&&z.kind!=='Signal';}),src=logoOf(D,r);
  var p=d.createElement('div');p.className='tt-df-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label',a.n+' action');
  p.innerHTML='<div class=tt-df-pop__h><span class=tt-df-av style="--ac:'+a.c+'">'+G[r.a]+'</span><span><b>'+a.n+'</b><em>'+esc(r.kind)+' · '+fd(D.dates[r.d])+'</em></span>'+
      (r.gain?'<span class=tt-df-gain>+'+r.gain+' pts</span>':'<span class=tt-df-gain data-k=sig>'+r.mins+' min</span>')+'</div>'+
    '<p class=tt-df-pop__t data-tt-notr>'+esc(r.t)+'</p>'+
    '<dl><div><dt>Answering</dt><dd>'+esc(e.txt)+'</dd></div>'+
      '<div><dt>Published on</dt><dd>'+(src?'<img src="'+esc(src)+'" alt="">':'')+esc(placeOf(D,r))+'</dd></div>'+
      '<div><dt>Prompt</dt><dd data-tt-notr>“'+esc(e.p.t)+'”</dd></div>'+
      (same.length?'<div><dt>Same day</dt><dd>'+same.map(function(z){var s2=logoOf(D,z);return (s2?'<img src="'+esc(s2)+'" alt="">':'')+esc(z.kind+' on '+placeOf(D,z));}).join(' · ')+'</dd></div>':'')+'</dl>'+
    '<div class=tt-df-pop__f><span>'+(r.gain?'Stopped the slide on <b>'+esc(e.m.n)+'</b> within '+(r.d-e.d||1)+' day'+((r.d-e.d)>1?'s':''):'Flagged to the team in <b>'+r.mins+' minutes</b>')+'</span>'+
      (r.kind==='Article'||r.kind==='Fix'?'<button type=button data-df-go=strategist>Open in AI Strategist</button>':'')+'</div>';
  R.appendChild(p);var A=R.querySelector('.tt-dh-a').getBoundingClientRect(),rr=R.getBoundingClientRect(),x=A.left-rr.left+g.x(r.d)*A.width,y=A.top-rr.top+g.ly(D.withP[r.d])*A.height,pw=p.offsetWidth,ph=p.offsetHeight;
  p.style.left=Math.max(0,Math.min(rr.width-pw,x-pw/2))+'px';p.style.top=(y-ph-18>0?y-ph-18:y+18)+'px';requestAnimationFrame(function(){p.setAttribute('data-on','');});};
Chart.prototype.unpop=function(){var p=this.root.querySelector('.tt-df-pop'),m=this.root.querySelector('.tt-df-mk[data-sel]');if(p)p.remove();if(m)m.removeAttribute('data-sel');};

// the toolbar's menus: period and granularity, a small list under the pill
var menu=null;
function menuClose(){if(!menu)return;var m=menu;menu=null;m.b.setAttribute('aria-expanded','false');m.el.removeAttribute('data-on');setTimeout(function(){m.el.remove();},140);}
Chart.prototype.menu=function(b,kind,done){var me=this,was=menu&&menu.b===b;menuClose();if(was)return;
  var L=kind==='range'?[[30,'Last 30 days'],[90,'Last 90 days']]:[['day','Daily'],['week','Weekly']],cur=kind==='range'?this.range:this.granOf();
  var el=d.createElement('div');el.className='tt-dh-menu';el.setAttribute('role','menu');
  el.innerHTML=L.map(function(o){return '<button type=button role=menuitemradio aria-checked='+(o[0]===cur)+' data-v="'+o[0]+'">'+o[1]+'<svg viewBox="0 0 16 16" width=14 height=14 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.5 8.5l3 3 6-7"/></svg></button>';}).join('');
  d.body.appendChild(el);var r=b.getBoundingClientRect();el.style.top=(r.bottom+6)+'px';el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.right-el.offsetWidth))+'px';
  menu={el:el,b:b};b.setAttribute('aria-expanded','true');requestAnimationFrame(function(){el.setAttribute('data-on','');});
  el.addEventListener('click',function(e){var o=e.target.closest('[data-v]');if(!o)return;var v=o.getAttribute('data-v');menuClose();
    if(kind==='range'){me.range=+v;me.gran=null;}else me.gran=v;me.render();done&&done();});};
addEventListener('pointerdown',function(e){if(menu&&!menu.el.contains(e.target)&&!menu.b.contains(e.target))menuClose();});
addEventListener('scroll',function(e){if(menu&&!menu.el.contains(e.target))menuClose();},true);

// the attack sources under the chart, like "Targeted Countries": a fill per row, the share on the right
function sources(D,all){var by={},n=D.ev.length;D.ev.forEach(function(e){var k=e.who;(by[k]=by[k]||{n:0,e:e}).n++;});
  var L=Object.keys(by).map(function(k){return {k:k,n:by[k].n,e:by[k].e};}).sort(function(a,b){return b.n-a.n;}),mx=L[0].n,show=all?L:L.slice(0,3);
  return '<div class=tt-dh-src><span class=tt-dh-src__t><span tabindex=0 title="Who pushed you down in AI answers over the last 90 days. Every attack was answered by your agents.">Attack sources</span></span><div class=tt-dh-src__l>'+
    show.map(function(x){var ic=x.e.cause==='model'?'<img src="/models/'+x.e.m.k+'.png" alt="">':rvTile(x.e.rv);
      return '<button type=button data-dh=src data-dh-i='+D.ev.indexOf(x.e)+' aria-label="'+esc(x.k)+' · Open in Explorer"><span class=tt-dh-src__f style="width:'+(x.n/mx*100).toFixed(2)+'%"></span><span class=tt-dh-src__n><span class=tt-dh-src__i>'+ic+'</span><span>'+esc(x.k)+'</span></span>'+
        '<span class=tt-dh-src__v><span><em>'+x.n+' attack'+(x.n>1?'s':'')+'</em><b>'+Math.round(x.n/n*100)+'%</b></span><span>Open in Explorer<svg viewBox="0 0 16 16" width=12 height=12 fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M6 3.5l4.5 4.5L6 12.5"/></svg></span></span></button>';}).join('')+
    (L.length>3?'<button type=button class=tt-dh-src__m data-dh=more>'+(all?'Show less':(L.length-3)+' more source'+(L.length-3>1?'s':''))+'</button>':'')+'</div></div>';}

window.ttDfErosion=function(root,D,opt){return new Chart(root,D,opt);};
window.ttDfSources=sources;window.ttDfGlyph=G;window.ttDfRvTile=rvTile;
})();
