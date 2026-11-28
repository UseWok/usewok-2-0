(function(){
// Charts for the Explorer detail page, drawn like the Shop analytics charts: a line with a soft area and point labels,
// and a bar chart of daily runs. Both are drawn at the container's real size, so text stays crisp, and show a value on hover.
var d=document,uid=0;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function nice(mx){if(mx<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(mx))),f=mx/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
function frame(el){var w=Math.max(240,el.clientWidth),h=Math.max(150,el.clientHeight);return {w:w,h:h,l:37,r:w-15,t:22,b:h-24};}
function ticks(F,max,fmt){var s='',i,y;for(i=0;i<=4;i++){y=F.b-(F.b-F.t)*i/4;
  s+='<line x1='+F.l+' x2='+F.r+' y1='+y+' y2='+y+' stroke="var(--pd-grid)" stroke-width=1></line><text x='+(F.l-6)+' y='+y+' text-anchor=end dominant-baseline=central class="tt-pd-ax">'+fmt(max*i/4)+'</text>';}return s;}
function curve(P){var s='M '+P[0][0].toFixed(2)+' '+P[0][1].toFixed(2);for(var i=1;i<P.length;i++){var a=P[i-1],b=P[i],dx=(b[0]-a[0])/3;
  s+=' C '+(a[0]+dx).toFixed(2)+' '+a[1].toFixed(2)+', '+(b[0]-dx).toFixed(2)+' '+b[1].toFixed(2)+', '+b[0].toFixed(2)+' '+b[1].toFixed(2);}return s;}
function tip(el){var t=el.querySelector('.tt-pd-tip');if(!t){t=d.createElement('div');t.className='tt-pd-tip';el.appendChild(t);}return t;}
// hover: the nearest point lights up and a small card shows its label and value
function hover(el,xs,show,hide){var sv=el.querySelector('svg');
  sv.addEventListener('pointermove',function(e){var r=sv.getBoundingClientRect(),x=e.clientX-r.left,i=0,b=1e9;xs.forEach(function(v,j){var q=Math.abs(v-x);if(q<b){b=q;i=j;}});show(i);});
  sv.addEventListener('pointerleave',hide);}

// o: {vals, labels, fmt, color, tipLab}
function line(el,o){var F=frame(el),n=o.vals.length,valid=function(v){return typeof v==='number'&&isFinite(v);},mx=nice(Math.max.apply(0,[0].concat(o.vals.filter(valid)))*1.15/4)*4,id='ttPdG'+(uid++);
  var P=o.vals.map(function(v,i){return [n<=1?F.r:F.l+(F.r-F.l)*i/(n-1),valid(v)?F.b-(F.b-F.t)*v/mx:F.b];}),segments=[],part=[];
  o.vals.forEach(function(v,i){if(valid(v))part.push(P[i]);else if(part.length){segments.push(part);part=[];}});if(part.length)segments.push(part);
  var s='<svg viewBox="0 0 '+F.w+' '+F.h+'" width='+F.w+' height='+F.h+' role=img aria-label="'+esc(o.aria||'')+'"><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0% stop-color="'+o.color+'" stop-opacity=0.24></stop><stop offset=100% stop-color="'+o.color+'" stop-opacity=0></stop></linearGradient></defs>'+ticks(F,mx,o.axis||o.fmt);
  segments.forEach(function(points){var c=curve(points);s+='<path class=tt-pd-area d="'+c+' L '+points[points.length-1][0]+' '+F.b+' L '+points[0][0]+' '+F.b+' Z" fill="url(#'+id+')"></path><path class=tt-pd-line pathLength=1 d="'+c+'" fill=none stroke="'+o.color+'" stroke-width=2 stroke-linecap=round stroke-linejoin=round></path>';});
  P.forEach(function(p,i){if(valid(o.vals[i]))s+='<circle cx='+p[0]+' cy='+p[1]+' r=2.5 fill="var(--background)" stroke="var(--muted-foreground)" stroke-width=1.5 class=tt-pd-pt style="--i:'+i+'"></circle><text x='+p[0]+' y='+(p[1]-7)+' text-anchor=middle fill="'+o.color+'" class=tt-pd-vl>'+o.fmt(o.vals[i])+'</text>';s+='<text x='+p[0]+' y='+(F.h-6)+' text-anchor=middle class=tt-pd-ax>'+esc(o.labels[i])+'</text>';});
  s+='<circle class=tt-pd-hdot r=3.5 fill="var(--background)" stroke="'+o.color+'" stroke-width=1.5 cx=-10 cy=-10></circle></svg>';el.innerHTML=s;var dot=el.querySelector('.tt-pd-hdot'),t=tip(el);
  hover(el,P.map(function(p){return p[0];}),function(i){dot.setAttribute('cx',P[i][0]);dot.setAttribute('cy',P[i][1]);dot.style.opacity=valid(o.vals[i])?1:0;t.innerHTML='<span>'+esc(o.tipLab?o.tipLab(i):o.labels[i])+'</span><b><i style="background:'+o.color+'"></i>'+(valid(o.vals[i])?o.fmt(o.vals[i]):'No data yet')+'</b>';t.style.left=Math.min(F.w-150,Math.max(0,P[i][0]-70))+'px';t.setAttribute('data-on','');},function(){dot.style.opacity=0;t.removeAttribute('data-on');});}

// o: {vals, kinds ('c'|'r'|'n'), labels, max, fmt, kindLab, tipLab}
function bars(el,o){var F=frame(el),n=o.vals.length,mx=o.max||nice(Math.max.apply(0,o.vals)),slot=(F.r-F.l)/n,bw=Math.min(22,slot*.58),xs=[];
  var s='<svg viewBox="0 0 '+F.w+' '+F.h+'" width='+F.w+' height='+F.h+' role=img aria-label="'+esc(o.aria||'')+'">'+ticks(F,mx,o.fmt);
  o.vals.forEach(function(v,i){var x=F.l+slot*i+(slot-bw)/2,known=typeof v==='number',hh=known?Math.max(0,(F.b-F.t)*v/mx):0;xs.push(x+bw/2);
    s+='<rect class=tt-pd-bar data-k='+(known?o.kinds[i]:'u')+' x='+x.toFixed(1)+' y='+(F.b-hh).toFixed(1)+' width='+bw.toFixed(1)+' height='+hh.toFixed(1)+' rx=3 style="--i:'+i+'"></rect>';
    if(i%2===n%2||i===n-1)s+='<text x='+(x+bw/2)+' y='+(F.h-6)+' text-anchor=middle class=tt-pd-ax>'+esc(o.labels[i])+'</text>';});
  s+='</svg>';el.innerHTML=s;var rs=[].slice.call(el.querySelectorAll('rect')),t=tip(el);
  hover(el,xs,function(i){rs.forEach(function(r,j){r.toggleAttribute('data-dim',j!==i);});
    t.innerHTML='<span>'+esc(o.tipLab(i))+'</span><b><i data-k='+(known?o.kinds[i]:'u')+'></i>'+esc(o.kindLab(i))+'</b>';t.style.left=Math.min(F.w-170,Math.max(0,xs[i]-80))+'px';t.setAttribute('data-on','');},
    function(){rs.forEach(function(r){r.removeAttribute('data-dim');});t.removeAttribute('data-on');});}

window.ttPdChart={line:line,bars:bars};
})();
