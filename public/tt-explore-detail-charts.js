(function(){
// Charts for the Explorer detail page, drawn like the Shop analytics charts: a line with a soft area and point labels,
// and a bar chart of daily runs. Both are drawn at the container's real size, so text stays crisp, and show a value on hover.
var d=document,uid=0;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function nice(mx){if(mx<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(mx))),f=mx/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
function frame(el){const w=Math.max(120,el.clientWidth),h=Math.max(144,el.clientHeight);return {w,h,l:12,r:w-12,t:22,b:h-24};}
function ticks(F){return [0,1,2,3].map(i=>{const y=F.b-(F.b-F.t)*i/3;return `<line data-chart-grid x1="${F.l}" x2="${F.r}" y1="${y}" y2="${y}" stroke="var(--pd-grid)" stroke-width="1"/>`;}).join('');}
function curve(P){let path='M'+P[0].join(',');for(let i=1;i<P.length;i++){
 const a=P[i-1],b=P[i],p=P[i-2]||a,n=P[i+1]||b,limit=y=>Math.min(Math.max(a[1],b[1]),Math.max(Math.min(a[1],b[1]),y));
 path+=` C${a[0]+(b[0]-p[0])/6},${limit(a[1]+(b[1]-p[1])/6)} ${b[0]-(n[0]-a[0])/6},${limit(b[1]-(n[1]-a[1])/6)} ${b.join(',')}`;
 }return path;}
function labels(F,xs,o){const count=Math.min(xs.length,Math.max(2,Math.floor(F.w/68)));return Array.from({length:count},(_,j)=>{const i=Math.round(j*(xs.length-1)/Math.max(1,count-1));return `<text x="${xs[i]}" y="${F.h-6}" text-anchor="${j===count-1?'end':j?'middle':'start'}" class="tt-pd-ax">${esc(o.labels[i])}</text>`;}).join('');}
// the value card is the shared flat dark card (tt-chart.js): it follows the hovered point, at the bottom of the plot,
// just left of the guide line, and moves to its right when the left side lacks room
var card=null,cardOwner=null;
function tip(el,F){return {show:function(html,x){if(!card||!card.isConnected){card=d.createElement('div');card.className='tt-ch-tip';card.setAttribute('role','status');d.body.appendChild(card);}
    card.innerHTML=html;cardOwner=el;card.setAttribute('data-on','');var r=el.querySelector('svg').getBoundingClientRect(),tw=card.offsetWidth,th=card.offsetHeight,vw=d.documentElement.clientWidth,ax=r.left+x,left=ax-10-tw;
    if(left<Math.max(8,r.left))left=ax+10;if(left+tw>vw-8)left=Math.max(8,ax-10-tw);
    card.style.left=left+'px';card.style.top=Math.max(8,Math.min(innerHeight-th-8,r.top+F.b-th))+'px';},
  hide:function(){if(card&&cardOwner===el)card.removeAttribute('data-on');}};}
addEventListener('scroll',function(){if(card)card.removeAttribute('data-on');},true);
// hover: the nearest point lights up and a small card shows its label and value
// works with a mouse, a finger (tap or drag; tapping elsewhere closes it) and the arrow keys
function hover(el,xs,show,hide){el._pointer?.abort();el._pointer=new AbortController();if(!xs.length)return;var sv=el.querySelector('svg'),cur=-1,touch=false;sv.style.touchAction='pan-y';sv.setAttribute('tabindex','0');
  function at(e){var r=sv.getBoundingClientRect(),x=e.clientX-r.left,i=0,b=1e9;xs.forEach(function(v,j){var q=Math.abs(v-x);if(q<b){b=q;i=j;}});cur=i;show(i);}
  sv.addEventListener('pointermove',function(e){if(e.pointerType==='touch'&&!touch)return;at(e);});
  sv.addEventListener('pointerdown',function(e){touch=e.pointerType!=='mouse';at(e);});
  sv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hide();});
  sv.addEventListener('keydown',function(e){if(!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();cur=Math.max(0,Math.min(xs.length-1,(cur<0?xs.length-1:cur)+(e.key==='ArrowRight'?1:-1)));show(cur);});
  sv.addEventListener('blur',hide);
  d.addEventListener('pointerdown',function(e){if(touch&&!el.contains(e.target)){touch=false;hide();}},{capture:true,signal:el._pointer.signal});}
// label every k-th point so the dates never overlap, whatever the width
function every(F,n){return Math.max(1,Math.ceil(52/((F.r-F.l)/Math.max(1,n))));}

// o: {vals, labels, fmt, color, tipLab}
function line(el,o){var F=frame(el),n=o.vals.length,valid=function(v){return typeof v==='number'&&isFinite(v);},mx=nice(Math.max.apply(0,[0].concat(o.vals.filter(valid)))*1.15/4)*4,id='ttPdG'+(uid++);
  var P=o.vals.map(function(v,i){return [n<=1?F.r:F.l+(F.r-F.l)*i/(n-1),valid(v)?F.b-(F.b-F.t)*v/mx:F.b];}),segments=[],part=[];
  o.vals.forEach(function(v,i){if(valid(v))part.push(P[i]);else if(part.length){segments.push(part);part=[];}});if(part.length)segments.push(part);
  var s='<svg viewBox="0 0 '+F.w+' '+F.h+'" width='+F.w+' height='+F.h+' role=img aria-label="'+esc(o.aria||'')+'"><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0% stop-color="'+o.color+'" stop-opacity=0.24></stop><stop offset=100% stop-color="'+o.color+'" stop-opacity=0></stop></linearGradient></defs>'+ticks(F,mx,o.axis||o.fmt);
  segments.forEach(function(points){var c=curve(points);s+='<path class=tt-pd-area d="'+c+' L '+points[points.length-1][0]+' '+F.b+' L '+points[0][0]+' '+F.b+' Z" fill="url(#'+id+')"></path><path class=tt-pd-line pathLength=1 d="'+c+'" fill=none stroke="'+o.color+'" stroke-width=2 stroke-linecap=round stroke-linejoin=round></path>';});
  const validIds=P.map((_,i)=>i).filter(i=>valid(o.vals[i])),chosen=[];
  for(const i of [validIds.at(-1),validIds[0],...validIds.slice().sort((a,b)=>o.vals[b]-o.vals[a]),...validIds]){
   if(i==null||chosen.length>=Math.min(6,Math.floor(F.w/60))||chosen.some(j=>Math.abs(P[j][0]-P[i][0])<52))continue;
   if(i!==validIds.at(-1)&&i!==validIds[0]&&((o.vals[i]-o.vals[i-1])*(o.vals[i+1]-o.vals[i])>=0))continue;
   chosen.push(i);const [x,y]=P[i];s+=`<text x="${x}" y="${y-7}" text-anchor="${x<30?'start':x>F.w-30?'end':'middle'}" fill="${o.color}" stroke="var(--card)" stroke-width="3" stroke-linejoin="round" paint-order="stroke" class="tt-pd-vl">${esc(o.fmt(o.vals[i]))}</text>`;
  }
  for(const segment of segments)if(segment.length===1)s+=`<circle cx="${segment[0][0]}" cy="${segment[0][1]}" r="3" fill="${o.color}"/>`;

  s+=labels(F,P.map(p=>p[0]),o);
  s+='<line class=tt-pd-guide x1=-10 x2=-10 y1='+F.t+' y2='+F.b+' stroke="color-mix(in oklch,var(--foreground) 30%,transparent)" stroke-width=1 style=opacity:0></line>';
  s+='<circle class=tt-pd-hdot r=3.5 fill="var(--background)" stroke="'+o.color+'" stroke-width=1.5 cx=-10 cy=-10></circle></svg>';el.innerHTML=s;var dot=el.querySelector('.tt-pd-hdot'),gd=el.querySelector('.tt-pd-guide'),t=tip(el,F);
  hover(el,P.map(function(p){return p[0];}),function(i){dot.setAttribute('cx',P[i][0]);dot.setAttribute('cy',P[i][1]);dot.style.opacity=valid(o.vals[i])?1:0;gd.setAttribute('x1',P[i][0]);gd.setAttribute('x2',P[i][0]);gd.style.opacity=1;
    var pv=null;for(var j=i-1;j>=0;j--)if(valid(o.vals[j])){pv=o.vals[j];break;}var ch=valid(o.vals[i])&&pv?Math.round((o.vals[i]-pv)/pv*1000)/10:null;
    t.show('<p class="tt-ch-tip__h">'+esc(o.tipLab?o.tipLab(i):o.labels[i])+'</p><div class="tt-ch-tip__r"><span class="tt-ch-tip__d" style="background:'+o.color+'"></span><span class="tt-ch-tip__n">'+esc(o.aria||'')+'</span><span class="tt-ch-tip__v">'+(valid(o.vals[i])?esc(o.fmt(o.vals[i])):'No data yet')+'</span>'+
      (ch!=null&&isFinite(ch)?'<span class="tt-ch-tip__c"'+(ch<0?' data-neg':'')+'>'+(ch>0?'+':ch<0?'−':'')+Math.abs(ch)+'%</span>':'')+'</div>',P[i][0]);},function(){dot.style.opacity=0;gd.style.opacity=0;t.hide();});}

// o: {vals, kinds ('c'|'r'|'n'), labels, max, fmt, kindLab, tipLab}
function bars(el,o){var F=frame(el),n=o.vals.length,mx=Math.max(1,o.max||0,...o.vals.filter(Number.isFinite)),slot=(F.r-F.l)/n,bw=Math.min(22,slot*.58),xs=[];
  var s='<svg viewBox="0 0 '+F.w+' '+F.h+'" width='+F.w+' height='+F.h+' role=img aria-label="'+esc(o.aria||'')+'">'+ticks(F,mx,o.fmt);
  o.vals.forEach(function(v,i){var x=F.l+slot*i+(slot-bw)/2,known=typeof v==='number',hh=known?Math.max(0,(F.b-F.t)*v/mx):0;xs.push(x+bw/2);
    s+='<rect class=tt-pd-bar data-k='+(known?o.kinds[i]:'u')+' x='+x.toFixed(1)+' y='+(F.b-hh).toFixed(1)+' width='+bw.toFixed(1)+' height='+hh.toFixed(1)+' rx='+Math.min(4,bw/4,hh/2).toFixed(1)+' style="--i:'+i+'"></rect>';
    if(known&&slot>19)s+='<text x="'+(x+bw/2)+'" y="'+(F.b-hh-7)+'" text-anchor="middle" class="tt-pd-vl" fill="var(--pd-c1)">'+esc(o.fmt(v))+'</text>';});s+=labels(F,xs,o);
  s+='</svg>';el.innerHTML=s;var rs=[].slice.call(el.querySelectorAll('rect')),t=tip(el,F);
  hover(el,xs,function(i){rs.forEach(function(r,j){r.toggleAttribute('data-dim',j!==i);});
    var c1=getComputedStyle(el).getPropertyValue('--pd-c1').trim()||'#a594ff',k=typeof o.vals[i]==='number'?o.kinds[i]:'u',sw=k==='u'?'#71717a':k==='r'?getComputedStyle(el).getPropertyValue('--pd-c4'):c1;
    t.show('<p class="tt-ch-tip__h">'+esc(o.tipLab(i))+'</p><div class="tt-ch-tip__r"><span class="tt-ch-tip__d" style="background:'+sw+'"></span><span class="tt-ch-tip__v">'+esc(o.kindLab(i))+'</span></div>',xs[i]);},
    function(){rs.forEach(function(r){r.removeAttribute('data-dim');});t.hide();});}

window.ttPdChart={line:line,bars:bars};
})();
