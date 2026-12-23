(function(){
// Shared time chart for the Strategist (and any view that needs one): picks day, week or month buckets from the
// period, the number of points and the width it really has; aggregates each series by its own nature
// (sum of events, distinct count, average, or last measured value); shows the values of the hovered, touched
// or keyboard-selected period in a small dark card. Redraws itself when its width changes.
if(window.ttChart)return;
var d=document,DAY=864e5,uid=0,tip=null,owner=null;
var css=d.createElement('style');css.textContent=
  '.tt-ch{position:relative;display:block;width:100%;height:100%;min-width:0;outline:none;touch-action:pan-y;cursor:crosshair;-webkit-tap-highlight-color:transparent}'+
  '.tt-ch svg{display:block;overflow:visible}.tt-ch:focus-visible{box-shadow:0 0 0 2px var(--ring);border-radius:6px}'+
  '.tt-ch__ax{font:500 11px/1 var(--default-font-family,Inter,system-ui,sans-serif);fill:var(--muted-foreground)}'+
  // the vertical guide is only drawn on the full charts (with axes), never on the small trend lines
  '.tt-ch__guide{stroke:color-mix(in oklch,var(--foreground) 30%,transparent);stroke-width:1;opacity:0}'+
  '.tt-ch__ring{opacity:0}.tt-ch[data-on] .tt-ch__guide,.tt-ch[data-on] .tt-ch__ring{opacity:1}'+
  // the value card: flat, square, no shadow and no motion
  '.tt-ch-tip{position:fixed;z-index:2147483200;pointer-events:none;min-width:128px;max-width:min(300px,calc(100vw - 16px));padding:6px 9px;border-radius:6px;background:#1f1f22;color:#fafafa;'+
  'border:1px solid #ffffff1f;box-shadow:none;font:500 12px/1.3 var(--default-font-family,Inter,system-ui,sans-serif);opacity:0;transition:none;animation:none}'+
  '.tt-ch-tip[data-on]{opacity:1}.tt-ch-tip__h{margin:0 0 4px;font-size:11.5px;font-weight:500;letter-spacing:.01em;font-variant-numeric:tabular-nums;color:#a1a1aa}'+
  '.tt-ch-tip__r{display:flex;align-items:center;gap:7px;white-space:nowrap}.tt-ch-tip__r+.tt-ch-tip__r{margin-top:3px}'+
  '.tt-ch-tip__d{width:7px;height:7px;border-radius:2px;flex:none}.tt-ch-tip__n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#a1a1aa;margin-right:12px}'+
  '.tt-ch__s{transition:opacity .2s ease}.tt-ch[data-focus] .tt-ch__s{opacity:.16}.tt-ch[data-focus] .tt-ch__s.is-f{opacity:1}'+
  '.tt-ch__ring.is-dim{opacity:0!important}'+
  '.tt-ch[data-anim] .tt-ch__l{stroke-dasharray:1;stroke-dashoffset:1;animation:ttChDraw .32s var(--d,0ms) cubic-bezier(.33,1,.68,1) forwards}'+
  '.tt-ch[data-anim] .tt-ch__a{opacity:0;animation:ttChFade .22s calc(var(--d,0ms) + 140ms) ease forwards}'+
  '@keyframes ttChDraw{to{stroke-dashoffset:0}}@keyframes ttChFade{to{opacity:1}}'+
  '@media (prefers-reduced-motion:reduce){.tt-ch[data-anim] .tt-ch__l,.tt-ch[data-anim] .tt-ch__a{animation:none;stroke-dashoffset:0;opacity:1}}'+
  '.tt-ch-tip__v{font-variant-numeric:tabular-nums;color:#fafafa}.tt-ch-tip__c{font-variant-numeric:tabular-nums;color:#4ade80}.tt-ch-tip__c[data-neg]{color:#f87171}'+
  '';
d.head.appendChild(css);
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function start(t,u){var x=new Date(t);x.setHours(0,0,0,0);if(u==='week')x.setDate(x.getDate()-(x.getDay()+6)%7);else if(u==='month')x.setDate(1);return x.getTime();}
function next(t,u){var x=new Date(t);if(u==='day')x.setDate(x.getDate()+1);else if(u==='week')x.setDate(x.getDate()+7);else x.setMonth(x.getMonth()+1);return x.getTime();}
// the finest unit that still fits the width: day for short periods, then week, then month
function unit(from,to,slots){var days=Math.round((start(to,'day')-start(from,'day'))/DAY)+1;
  if(days<=Math.min(slots,62))return 'day';if(Math.ceil(days/7)+1<=slots&&days<=7*52)return 'week';return 'month';}
function iso(t){var x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
function label(t,u,short){var x=new Date(t);
  if(!short&&u==='day')return iso(t);if(!short&&u==='week')return 'Week of '+iso(t);
  if(u==='month')return x.toLocaleDateString('en-US',{month:'short',year:short?'2-digit':'numeric'});
  var s=x.toLocaleDateString('en-US',short?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'});return u==='week'&&!short?'Week of '+s:s;}
// points: [time, value, key]; agg: sum | distinct | avg | last
function bucket(points,times,u,agg){var out=times.map(function(){return null;}),acc=times.map(function(){return {n:0,s:0,k:{},lt:-1,lv:null};});
  points.forEach(function(p){var t=+p[0];if(!isFinite(t))return;var i=times.indexOf(start(t,u));if(i<0)return;var a=acc[i];a.n++;a.s+=+p[1]||0;if(p[2]!=null)a.k[p[2]]=1;if(t>=a.lt){a.lt=t;a.lv=+p[1];}});
  return acc.map(function(a){if(agg==='sum')return a.s;if(agg==='distinct')return Object.keys(a.k).length;if(!a.n)return null;return agg==='avg'?a.s/a.n:a.lv;});}
// straight segments between periods, no rounded curve
function path(P){return P.map(function(p,i){return (i?' L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);}).join('');}
function nice(m){if(m<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(m))),f=m/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
// value card beside the hovered line: left of it by default, right of it when the left side lacks room (and back)
function place(r,x,top,bot,tw,th,v){var vw=d.documentElement.clientWidth,g=10,ax=r.left+x,left=ax-g-tw;
  if(left<Math.max(8,r.left))left=ax+g;if(left+tw>vw-8)left=Math.max(8,ax-g-tw);
  var y=v==='top'?r.top+top:r.top+bot-th;return [left,Math.max(8,Math.min(innerHeight-th-8,y))];}
function tipBox(){if(!tip||!tip.isConnected){tip=d.createElement('div');tip.className='tt-ch-tip';tip.setAttribute('role','status');tip.setAttribute('aria-live','polite');d.body.appendChild(tip);}return tip;}
function hide(){if(tip)tip.removeAttribute('data-on');if(owner){owner.removeAttribute('data-on');owner=null;}}
d.addEventListener('pointerdown',function(e){if(owner&&!owner.contains(e.target))hide();},true);
addEventListener('scroll',function(){if(owner)hide();},true);

// o: {series:[{name,color,points}], agg, fmt(v), axis (gridlines and dates), from, to, aria}
function draw(el,o){var w=Math.round(el.clientWidth),hgt=Math.round(el.clientHeight)||o.height||56;if(w<20)return;el.__w=w;
  var all=[];o.series.forEach(function(s){s.points.forEach(function(p){all.push(+p[0]);});});
  var now=Date.now(),from=o.from||(all.length?Math.min.apply(null,all):now),to=o.to||Math.max(now,all.length?Math.max.apply(null,all):now);
  var agg=o.agg||'sum',count=agg==='sum'||agg==='distinct',fmt=o.fmt||function(v){return String(Math.round(v*10)/10);};
  function span(u){var a=[];for(var t=start(from,u),guard=0;t<=start(to,u)&&guard<400;t=next(t,u),guard++)a.push(t);return a;}
  // the finest unit that fits the width; for counts it must also be dense enough (at least half the periods
  // with events), otherwise a sparse history becomes a row of spikes and moves to weeks, then months
  var slots=Math.max(2,Math.floor(w/(o.axis?40:14))),u=o.unit||unit(from,to,slots),order=['day','week','month'];
  function dense(un){var nb=span(un).length,ss=o.series.filter(function(s){return !s.hidden&&s.points.length;});if(!ss.length)return true;
    return ss.reduce(function(acc,s){var hit={};s.points.forEach(function(p){hit[start(+p[0],un)]=1;});return acc+Object.keys(hit).length/nb;},0)/ss.length>=.5;}
  if(!o.unit&&count)for(var ui=order.indexOf(u);ui<2;ui++){if(dense(order[ui]))break;u=order[ui+1];}
  // a count is only a real zero once the series is tracked: periods before its first record (or before the
  // given start of tracking) are "no data", never zero
  var times=span(u),vals=o.series.map(function(s){var v=bucket(s.points,times,u,agg);if(!count)return v;
    var first=s.points.length?Math.min.apply(null,s.points.map(function(p){return +p[0];})):null,since=s.since!=null?s.since:o.since!=null?Math.min(o.since,first==null?o.since:first):first;
    if(since==null)return v.map(function(){return null;});var b=start(since,u);return v.map(function(x,i){return times[i]<b?null:x;});});
  var max=0;vals.forEach(function(a){a.forEach(function(v){if(v!=null&&v>max)max=v;});});
  var F=o.axis?{l:37,r:w-12,t:12,b:hgt-22}:{l:3,r:w-3,t:6,b:hgt-3},top=o.axis?(count?Math.max(1,Math.ceil(max/4))*4:nice(max/4||1)*4):(max||1)*1.12,n=times.length;
  var X=function(i){return n<2?(F.l+F.r)/2:F.l+(F.r-F.l)*i/(n-1);},Y=function(v){return F.b-(F.b-F.t)*v/top;};
  var s='<svg width="'+w+'" height="'+hgt+'" viewBox="0 0 '+w+' '+hgt+'" aria-hidden="true">',id='ttCh'+(uid++);
  if(o.axis){for(var g=0;g<=4;g++){var gy=Y(top*g/4);s+='<line x1="'+F.l+'" x2="'+F.r+'" y1="'+gy+'" y2="'+gy+'" style="stroke:var(--viz-grid,var(--border))" stroke-width="1"/><text x="'+(F.l-6)+'" y="'+gy+'" text-anchor="end" dominant-baseline="central" class="tt-ch__ax">'+esc(fmt(top*g/4))+'</text>';}
    var every=Math.max(1,Math.ceil(64/((F.r-F.l)/Math.max(1,n-1))));times.forEach(function(t,i){if(i%every&&i!==n-1)return;if(i!==n-1&&n-1-i<every&&i)return;
      s+='<text x="'+X(i)+'" y="'+(hgt-4)+'" text-anchor="'+(n<2?'middle':i===0?'start':i===n-1?'end':'middle')+'" class="tt-ch__ax">'+esc(label(t,u,true))+'</text>';});}
  // entrance: each line draws itself from left to right, the highest series first
  var peak=vals.map(function(a){return Math.max.apply(null,[0].concat(a.filter(function(v){return v!=null;})));}),rank=o.series.map(function(_,k){return k;}).sort(function(a,b){return peak[b]-peak[a];});
  function dl(k){return '--d:'+rank.indexOf(k)*28+'ms;';}
  o.series.forEach(function(sr,k){if(sr.hidden)return;var P=[];vals[k].forEach(function(v,i){if(v!=null)P.push([X(i),Y(v)]);});if(!P.length)return;
    if(P.length===1){s+='<circle class="tt-ch__s tt-ch__a" data-k="'+k+'" cx="'+P[0][0]+'" cy="'+P[0][1]+'" r="3" style="'+dl(k)+'fill:'+sr.color+'"/>';return;}
    var c=path(P);if(o.series.length===1)s+='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:'+sr.color+';stop-opacity:.18"/><stop offset="100%" style="stop-color:'+sr.color+';stop-opacity:0"/></linearGradient></defs><path class="tt-ch__a" style="'+dl(k)+'" d="'+c+' L'+P[P.length-1][0].toFixed(1)+' '+F.b+' L'+P[0][0].toFixed(1)+' '+F.b+' Z" fill="url(#'+id+')"/>';
    s+='<path class="tt-ch__s tt-ch__l" pathLength="1" data-k="'+k+'" d="'+c+'" fill="none" style="'+dl(k)+'stroke:'+sr.color+'" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter"/>';});
  s+=(o.axis?'<line class="tt-ch__guide" x1="0" x2="0" y1="'+F.t+'" y2="'+F.b+'"/>':'')+o.series.map(function(sr,k){return '<circle class="tt-ch__ring" data-k="'+k+'" r="4.5" cx="-20" cy="-20" stroke-width="2" style="fill:var(--background,#fff);stroke:'+sr.color+'"/>';}).join('')+'</svg>';
  el.innerHTML=s;clearTimeout(el.__at);el.toggleAttribute('data-anim',!!el.__anim);
  if(el.__anim){el.__anim=false;el.__at=setTimeout(function(){el.removeAttribute('data-anim');},1400);}
  var guide=el.querySelector('.tt-ch__guide'),rings=[].slice.call(el.querySelectorAll('.tt-ch__ring'));
  el.setAttribute('aria-label',(o.aria||'Chart')+', by '+u+'. Use the arrow keys to read each '+u+'.');
  function show(i){i=Math.max(0,Math.min(n-1,i));el.__i=i;var x=X(i),any=false,rows='';if(guide){guide.setAttribute('x1',x);guide.setAttribute('x2',x);}
    o.series.forEach(function(sr,k){var v=vals[k][i],r=rings[k];if(sr.hidden||v==null){r.setAttribute('cx',-20);if(!sr.hidden)rows+='<div class="tt-ch-tip__r"><span class="tt-ch-tip__d" style="background:'+sr.color+'"></span><span class="tt-ch-tip__n">'+esc(sr.name)+'</span><span class="tt-ch-tip__v">No data available</span></div>';return;}
      any=true;r.setAttribute('cx',x);r.setAttribute('cy',Y(v));var prev=null;for(var j=i-1;j>=0;j--)if(vals[k][j]!=null){prev=vals[k][j];break;}
      var ch=prev?Math.round((v-prev)/prev*1000)/10:null;
      rows+='<div class="tt-ch-tip__r"><span class="tt-ch-tip__d" style="background:'+sr.color+'"></span><span class="tt-ch-tip__n">'+esc(sr.name)+'</span><span class="tt-ch-tip__v">'+esc(fmt(v))+'</span>'+(ch!=null&&isFinite(ch)?'<span class="tt-ch-tip__c"'+(ch<0?' data-neg':'')+'>'+(ch>0?'+':ch<0?'−':'')+Math.abs(ch)+'%</span>':'')+'</div>';});
    var tb=tipBox();tb.innerHTML='<p class="tt-ch-tip__h">'+esc(label(times[i],u))+'</p>'+rows;
    if(owner&&owner!==el)owner.removeAttribute('data-on');owner=el;el.setAttribute('data-on','');tb.setAttribute('data-on','');
    var r=el.getBoundingClientRect(),py=r.top+(any?Math.min.apply(null,rings.filter(function(x){return +x.getAttribute('cx')>=0;}).map(function(x){return +x.getAttribute('cy');})):F.t),tw=tb.offsetWidth,th=tb.offsetHeight,vw=d.documentElement.clientWidth;
    // full charts: the card sits under the chart so it never covers the lines; small ones: above the point
    var left=Math.max(8,Math.min(vw-tw-8,r.left+x-tw/2)),topY;
    // full charts: the card follows the guide line, just beside it (left, flipping right near the left edge),
    // at the top of the plot (Compare) or at its bottom (the other charts); small trend lines: above the point
    if(o.axis){var pl=place(r,x,F.t,F.b,tw,th,o.tip==='top'?'top':'bottom');left=pl[0];topY=pl[1];}
    else{topY=py-th-14;if(topY<8)topY=Math.min(innerHeight-th-8,r.bottom+10);}
    tb.style.left=left+'px';tb.style.top=topY+'px';}
  // measured values (average, last) are only read where a measure exists; counts are read on every period
  var idx=[];for(var ii=0;ii<n;ii++)if(agg==='sum'||agg==='distinct'||vals.some(function(a){return a[ii]!=null;}))idx.push(ii);if(!idx.length)idx=[n-1];
  function at(e){var r=el.getBoundingClientRect(),x=e.clientX-r.left,b=idx[0],bd=1e9;idx.forEach(function(i){var q=Math.abs(X(i)-x);if(q<bd){bd=q;b=i;}});return b;}
  function step(i,dir){var p=idx.indexOf(i);if(p<0)p=idx.length-1;return idx[Math.max(0,Math.min(idx.length-1,p+dir))];}
  el.onpointermove=function(e){if(e.pointerType==='touch'&&!el.__touch)return;show(at(e));};
  el.onpointerdown=function(e){el.__touch=e.pointerType!=='mouse';show(at(e));};
  el.onpointerleave=function(e){if(e.pointerType==='mouse')hide();};
  el.onkeydown=function(e){if(!/^Arrow(Left|Right)$|^Home$|^End$/.test(e.key))return;e.preventDefault();var i=el.__i==null?idx[idx.length-1]:el.__i;
    show(e.key==='Home'?idx[0]:e.key==='End'?idx[idx.length-1]:step(i,e.key==='ArrowRight'?1:-1));};
  el.onfocus=function(){show(el.__i==null?idx[idx.length-1]:el.__i);};el.onblur=hide;
  if(el.__f!=null)focus(el,el.__f);}
// one series in front, the others faded (hovering its row in a ranking); null restores all
function focus(el,k){el.__f=k;var on=k!=null&&k>=0;el.toggleAttribute('data-focus',on);
  [].forEach.call(el.querySelectorAll('.tt-ch__s'),function(p){p.classList.toggle('is-f',on&&+p.getAttribute('data-k')===k);});
  [].forEach.call(el.querySelectorAll('.tt-ch__ring'),function(r){r.classList.toggle('is-dim',on&&+r.getAttribute('data-k')!==k);});}

// full charts play their entrance on every mount (opening, category or series change) unless o.animate is false
function mount(el,o){el.classList.add('tt-ch');el.tabIndex=0;el.setAttribute('role','img');el.__o=o;el.__anim=!!o.axis&&o.animate!==false;draw(el,o);
  if(window.ResizeObserver&&!el.__ro){el.__ro=new ResizeObserver(function(){if(el.__o&&Math.abs(el.clientWidth-(el.__w||0))>3)draw(el,el.__o);});el.__ro.observe(el);}
  else if(!el.__w)requestAnimationFrame(function(){draw(el,o);});}
window.ttChart={mount:mount,hide:hide,unit:unit,focus:focus};
})();
