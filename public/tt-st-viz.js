(function(){
// Chart kit of the Strategist content drawer. Solid colours only (the violet steps of Explorer › Sentiment, pink dots as
// the accent), no gradients. Every value comes from stored records; hover labels use the title attribute (tt-dark-tip.js).
var ST=window.ttST;if(!ST||ST.viz)return;
var h=ST.h,esc=h.esc;
var STEP=['var(--fx-1)','var(--fx-2)','var(--fx-3)','var(--fx-4)','var(--fx-5)'];
function tip(t){return ' title="'+esc(t)+'"';}
function r1(v){return Math.round(v*10)/10;}
function pct(v){return Number.isFinite(v)?Math.round(v)+'%':'—';}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function f1(v){return v.toFixed(1);}

// a card: kicker, title, optional note on the right, then its body
function card(o){return '<section class="tt-vz-card'+(o.cls?' '+o.cls:'')+'"><header><div><p class="tt-vz-k">'+esc(o.k||'')+'</p><h3>'+esc(o.t)+'</h3></div>'+(o.note?'<span class="tt-vz-note">'+o.note+'</span>':'')+'</header>'+o.body+(o.foot?'<footer>'+o.foot+'</footer>':'')+'</section>';}
function empty(t){return '<p class="tt-vz-empty">'+esc(t)+'</p>';}

// tick ring: 54 radial ticks over 270°, filled up to the value; a pink dot marks the value, a ring the value before publication
function gauge(v,before,label){var C=70,R1=50,R2=62,a0=135,span=270,N=54,has=Number.isFinite(v),val=has?Math.max(0,Math.min(100,v)):0;
  function pt(deg,r){var a=deg*Math.PI/180;return [C+r*Math.cos(a),C+r*Math.sin(a)];}
  var s='<svg class="tt-vz-gauge" viewBox="0 0 140 132" role="img" aria-label="'+esc(label+': '+pct(v)+(Number.isFinite(before)?', before publication '+pct(before):''))+'">';
  for(var i=0;i<N;i++){var f=i/(N-1),deg=a0+span*f,p=pt(deg,R1),q=pt(deg,R2),on=has&&f*100<=val+.001;
    s+='<line x1="'+f1(p[0])+'" y1="'+f1(p[1])+'" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" class="tt-vz-tk"'+(on?' data-on style="--i:'+i+'"':'')+'/>';}
  if(Number.isFinite(before)){var b=pt(a0+span*Math.max(0,Math.min(100,before))/100,R2+7);s+='<circle cx="'+f1(b[0])+'" cy="'+f1(b[1])+'" r="3.2" class="tt-vz-was"'+tip('Before publication: '+pct(before))+'/>';}
  if(has){var e=pt(a0+span*val/100,R2+7);s+='<circle cx="'+f1(e[0])+'" cy="'+f1(e[1])+'" r="7" class="tt-vz-halo"/><circle cx="'+f1(e[0])+'" cy="'+f1(e[1])+'" r="3.6" class="tt-vz-pin"'+tip(label+': '+pct(v))+'/>';}
  return s+'<text x="70" y="74" text-anchor="middle" class="tt-vz-gv">'+(has?Math.round(val)+'<tspan class="tt-vz-gu" dx="1">%</tspan>':'—')+'</text><text x="70" y="92" text-anchor="middle" class="tt-vz-gl">'+esc(label)+'</text></svg>';}

// smooth line (monotone), solid violet; every measure is a pink dot, the newest one carries a halo
function curve(p){if(p.length<3)return p.map(function(q,i){return (i?'L':'M')+f1(q[0])+' '+f1(q[1]);}).join(' ');
  var d='M'+f1(p[0][0])+' '+f1(p[0][1]);for(var i=0;i<p.length-1;i++){var a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c,t=.18;
    var c1=[b[0]+(c[0]-a[0])*t,b[1]+(c[1]-a[1])*t],c2=[c[0]-(e[0]-b[0])*t,c[1]-(e[1]-b[1])*t];
    c1[1]=Math.min(Math.max(c1[1],Math.min(b[1],c[1])),Math.max(b[1],c[1]));c2[1]=Math.min(Math.max(c2[1],Math.min(b[1],c[1])),Math.max(b[1],c[1]));
    d+=' C'+f1(c1[0])+' '+f1(c1[1])+' '+f1(c2[0])+' '+f1(c2[1])+' '+f1(c[0])+' '+f1(c[1]);}return d;}
function line(vals,o){o=o||{};var n=vals.length;if(!n)return empty(o.none||'No measured value yet.');
  var W=600,H=210,L=40,R=18,T=16,B=30,top=Math.max(100,Math.max.apply(0,vals.concat([o.base||0])));
  var x=function(i){return n===1?(L+W-R)/2:L+i*(W-L-R)/(n-1);},y=function(v){return T+(1-Math.max(0,v)/top)*(H-T-B);};
  var pts=vals.map(function(v,i){return [x(i),y(v)];});
  var s='<svg class="tt-vz-line" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc((o.label||'Values')+', oldest to newest: '+vals.map(function(v){return r1(v)+'%';}).join(', '))+'">';
  [0,25,50,75,100].forEach(function(g){var yy=f1(y(g*top/100));s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" class="tt-vz-gr"'+(g?'':' data-z')+'/>'+(g%50?'':'<text x="'+(L-10)+'" y="'+(+yy+4)+'" text-anchor="end" class="tt-vz-tx">'+Math.round(g*top/100)+'%</text>');});
  if(Number.isFinite(o.base)){var by=f1(y(o.base));s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+by+'" y2="'+by+'" class="tt-vz-base"/><text x="'+(W-R)+'" y="'+(+by-7)+'" text-anchor="end" class="tt-vz-tx" data-b>'+esc((o.baseLabel||'Baseline')+' · '+r1(o.base)+'%')+'</text>';}
  if(n>1)s+='<path class="tt-vz-path" d="'+curve(pts)+'" pathLength="1"/>';
  pts.forEach(function(p,i){var last=i===n-1,lab=(o.labels&&o.labels[i]?o.labels[i]+' · ':'')+r1(vals[i])+'%';
    if(last)s+='<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="11" class="tt-vz-halo"/>';
    s+='<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="'+(last?5:3.4)+'" class="tt-vz-pt" style="--i:'+i+'"/><circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="14" class="tt-vz-hit"'+tip(lab)+'/>';});
  var lp=pts[n-1];s+='<text x="'+f1(Math.min(lp[0],W-R-4))+'" y="'+f1(Math.max(12,lp[1]-16))+'" text-anchor="'+(n>1?'end':'middle')+'" class="tt-vz-now">'+r1(vals[n-1])+'%</text>';
  if(o.labels&&n>1)s+='<text x="'+L+'" y="'+(H-8)+'" class="tt-vz-tx">'+esc(o.labels[0])+'</text><text x="'+(W-R)+'" y="'+(H-8)+'" text-anchor="end" class="tt-vz-tx">'+esc(o.labels[n-1])+'</text>';
  return s+'</svg>';}

// share bar: one solid segment per item in the Sentiment steps, then the ranked list under it
function share(items,o){o=o||{};var tot=items.reduce(function(a,i){return a+i.value;},0);if(!tot)return empty(o.none||'Nothing recorded yet.');
  var top=items.slice(0,4),rest=items.slice(4).reduce(function(a,i){return a+i.value;},0);if(rest)top.push({label:'Others',value:rest});
  return '<div class="tt-vz-share" role="img" aria-label="'+esc(top.map(function(i){return i.label+' '+Math.round(i.value/tot*100)+'%';}).join(', '))+'">'+
    top.map(function(it,i){return '<span style="--w:'+(it.value/tot*100).toFixed(2)+'%;--c:'+STEP[i]+';--i:'+i+'"'+tip(it.label+': '+plural(it.value,o.unit||'citation')+' · '+Math.round(it.value/tot*100)+'%')+'></span>';}).join('')+'</div>'+
    '<ul class="tt-vz-rank">'+top.map(function(it,i){return '<li><i style="background:'+STEP[i]+'"></i>'+(it.img?'<img src="'+esc(it.img)+'" alt="" data-ini="'+esc(String(it.label).charAt(0).toUpperCase())+'">':'<span class="tt-vz-ini">+</span>')+
      '<span class="tt-vz-bl">'+esc(it.label)+'</span><b>'+it.value+'</b><em>'+Math.round(it.value/tot*100)+'%</em></li>';}).join('')+'</ul>';}

// ranked bars: the leader in the deepest violet, the others a lighter step
function bars(items,o){o=o||{};if(!items.length)return empty(o.none||'Nothing recorded yet.');var mx=Math.max.apply(0,items.map(function(i){return i.value;}).concat([1]));
  return '<ol class="tt-vz-bars">'+items.map(function(it,i){return '<li style="--w:'+Math.max(4,Math.round(it.value/mx*100))+'%;--i:'+i+'"'+(i?'':' data-top')+tip(it.label+': '+(o.fmt?o.fmt(it.value):it.value))+'><span class="tt-vz-n">'+(i+1)+'</span>'+
    (it.img?'<img src="'+esc(it.img)+'" alt="" data-ini="'+esc(String(it.label).charAt(0).toUpperCase())+'">':'<span class="tt-vz-ini">'+esc(String(it.label).charAt(0).toUpperCase())+'</span>')+
    '<span class="tt-vz-bl">'+esc(it.label)+'</span><b>'+esc(o.fmt?o.fmt(it.value):String(it.value))+'</b><span class="tt-vz-bt"><i></i></span></li>';}).join('')+'</ol>';}

// dot matrix: questions × assistants; pink dot = cites this content, violet ring = cites other sites, grey point = nothing
function heat(rows,cols,cell){if(!rows.length||!cols.length)return empty('Link buyer questions to this content to see where each assistant cites it.');
  var head='<div class="tt-vz-mr" data-h><span></span>'+cols.map(function(c){return '<span class="tt-vz-mh"'+tip(c.label)+'>'+(c.img?'<img src="'+esc(c.img)+'" alt="'+esc(c.label)+'">':esc(c.label.slice(0,2)))+'</span>';}).join('')+'<span class="tt-vz-mt">Cited</span></div>';
  return '<div class="tt-vz-matrix" style="--cols:'+cols.length+'">'+head+rows.map(function(r,ri){var own=0;
    var cells=cols.map(function(c,ci){var x=cell(r,c),k=x.v>0?'own':x.alt>0?'rival':'none';if(x.v>0)own++;
      return '<span class="tt-vz-mc" data-k="'+k+'" style="--i:'+(ri*cols.length+ci)+'"'+tip(c.label+' · '+(x.v>0?'cites this content ('+x.v+')':x.alt>0?'cites '+plural(x.alt,'other source'):'no citation recorded'))+'><i></i></span>';}).join('');
    return '<div class="tt-vz-mr"><span class="tt-vz-mq"'+tip(r.label)+'>'+esc(r.label)+'</span>'+cells+'<span class="tt-vz-mt"><b>'+own+'</b>/'+cols.length+'</span></div>';}).join('')+'</div>'+
    '<div class="tt-vz-legend"><span><i data-k="own"></i>Cites this content</span><span><i data-k="rival"></i>Cites other sources</span><span><i data-k="none"></i>No citation</span></div>';}

// scatter: every content of the workspace; this one is the pink dot
function scatter(pts,o){o=o||{};if(pts.length<2)return empty('More contents are needed to compare them.');var W=600,H=260,L=44,B=34,T=14,R=16,mx=Math.max(1,Math.max.apply(0,pts.map(function(p){return p.x;})));
  var X=function(v){return L+v/mx*(W-L-R);},Y=function(v){return T+(1-Math.max(0,Math.min(100,v))/100)*(H-T-B);};
  var s='<svg class="tt-vz-scatter" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label||'Scatter chart')+'">';
  [0,25,50,75,100].forEach(function(v){s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="tt-vz-gr"'+(v?'':' data-z')+'/>'+(v%50?'':'<text x="'+(L-10)+'" y="'+(Y(v)+4)+'" text-anchor="end" class="tt-vz-tx">'+v+'%</text>');});
  s+='<text x="'+L+'" y="'+(H-10)+'" class="tt-vz-tx">0 citations</text><text x="'+(W-R)+'" y="'+(H-10)+'" text-anchor="end" class="tt-vz-tx">'+esc(plural(mx,'citation'))+'</text>';
  var me=null;pts.forEach(function(p){if(p.me){me=p;return;}s+='<circle cx="'+f1(X(p.x))+'" cy="'+f1(Y(p.y))+'" r="5.5" class="tt-vz-dot" data-sd-thumb="'+esc(p.id)+'" role="button" tabindex="0"'+tip(p.label+' · '+plural(p.x,'citation')+' · presence '+pct(p.y))+'/>';});
  if(me){var mx0=X(me.x),my0=Y(me.y),right=mx0<W-140;s+='<circle cx="'+f1(mx0)+'" cy="'+f1(my0)+'" r="13" class="tt-vz-halo"/><circle cx="'+f1(mx0)+'" cy="'+f1(my0)+'" r="6.5" class="tt-vz-pin"'+tip(me.label+' · '+plural(me.x,'citation')+' · presence '+pct(me.y))+'/>'+
    '<text x="'+f1(mx0+(right?16:-16))+'" y="'+f1(my0+4)+'" text-anchor="'+(right?'start':'end')+'" class="tt-vz-me">This content</text>';}
  return s+'</svg>';}

// ---------- shared figures of one content ----------
function facts(c,D){var prompts=Array.from(new Set((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;}).filter(Boolean)));
  var cites=D.citesOf[c.id]||[],won=new Set(cites.map(function(s){return s.prompt;}));
  var engines=Array.from(new Set((D.sources||[]).map(function(s){return s.engine;}).filter(Boolean)));
  var byEngine={};cites.forEach(function(s){if(s.engine)byEngine[s.engine]=(byEngine[s.engine]||0)+1;});
  var values=(c.presence_series||[]).filter(Number.isFinite),now=Number.isFinite(c.presence_after)?c.presence_after:values[values.length-1];if(!values.length&&Number.isFinite(now))values=[now];
  return {prompts:prompts,cites:cites,covered:prompts.filter(function(p){return won.has(p);}),gap:prompts.filter(function(p){return !won.has(p);}),engines:engines,byEngine:byEngine,values:values,now:now,before:c.presence_before};}
function engineShare(F){return share(Object.keys(F.byEngine).sort(function(a,b){return F.byEngine[b]-F.byEngine[a];}).map(function(e){return {label:h.engineName(e),value:F.byEngine[e],img:h.engineLogo(e)};}),{none:'No assistant cites this content yet.'});}

ST.viz={card:card,empty:empty,gauge:gauge,line:line,share:share,bars:bars,heat:heat,scatter:scatter,facts:facts,engineShare:engineShare,pct:pct,plural:plural};
// a logo that cannot load (or the blank pixel of /api/logo) leaves the initial in its place
function fall(im){var s=document.createElement('span');s.className='tt-vz-ini';s.textContent=im.getAttribute('data-ini')||'?';im.replaceWith(s);}
document.addEventListener('load',function(e){var im=e.target;if(im&&im.tagName==='IMG'&&im.hasAttribute('data-ini')&&im.closest&&im.closest('.tt-fx')&&im.naturalWidth<=1)fall(im);},true);
document.addEventListener('error',function(e){var im=e.target;if(im&&im.tagName==='IMG'&&im.hasAttribute('data-ini')&&im.closest&&im.closest('.tt-fx'))fall(im);},true);
})();
