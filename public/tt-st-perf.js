(function(){
// Strategist drawer › Performance: what can really be measured about one content, drawn as distinct charts.
// Four headline figures, then the prompt presence curve against its level before publication, the citations of
// each week stacked by assistant, the share of each assistant, a 12-week activity map and the prompts where the
// content wins or loses against the sites AI cites instead. Every value comes from the workspace's records.
var ST=window.ttST;if(!ST||ST.perf)return;var h=ST.h,d=document,DAY=864e5,WEEK=7*DAY,BRAND='#a594ff';
var ENGINES=['google','chatgpt','gemini','copilot','grok','perplexity','claude'];
var COLOR={google:'#8059d9',chatgpt:'#a444b7',gemini:'#5964d8',copilot:'#8d72e4',grok:'#615482',perplexity:'#b93e83',claude:'#dc699e',deepseek:'#704dad'};
function col(e){return COLOR[e]||'#a1a1aa';}
function esc(s){return h.esc(String(s==null?'':s));}
function num(v){return typeof v==='number'&&isFinite(v);}
function uniq(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i;});}
function el(tag,cls,html){var n=d.createElement(tag);if(cls)n.className=cls;if(html!=null)n.innerHTML=html;return n;}
function short(t){return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function logo(e,cls){var u=h.engineLogo(e);return u?'<img class="'+(cls||'')+'" src="'+esc(u)+'" alt="" decoding="async">':'';}

var css=d.createElement('style');css.textContent=
'.tt-pf{display:flex;flex-direction:column;gap:12px;font-variant-numeric:tabular-nums}'+
'.tt-pf-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}'+
'.tt-pf-k{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0;padding:14px;border-radius:12px;border:1px solid var(--border);background:var(--card,var(--background));overflow:hidden}'+
'.tt-pf-k__l{font-size:12px;font-weight:500;color:var(--muted-foreground)}'+
'.tt-pf-k__v{display:flex;align-items:baseline;gap:8px;font-size:26px;line-height:28px;font-weight:600;letter-spacing:-.02em;color:var(--foreground)}.tt-pf-k__v small{font-size:14px;font-weight:500;color:var(--muted-foreground);letter-spacing:0}'+
'.tt-pf-k__s{font-size:12px;color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tt-pf-d{font-size:12.5px;font-weight:600}.tt-pf-d.up{color:#16a34a}.tt-pf-d.down{color:var(--destructive,#dc2626)}.tt-pf-d.flat{color:var(--muted-foreground)}'+
'.tt-pf-k__ring{position:absolute;right:12px;top:12px;width:38px;height:38px}'+
'.tt-pf-pile{display:flex}.tt-pf-pile img{width:20px;height:20px;padding:3px;box-sizing:border-box;margin-left:-5px;border-radius:999px;background:#fff;object-fit:contain;box-shadow:0 0 0 2px var(--card,var(--background)),0 0 0 3px color-mix(in oklch,var(--foreground) 8%,transparent)}.tt-pf-pile img:first-child{margin-left:0}'+
'.tt-pf-seg{display:flex;gap:3px}.tt-pf-seg i{flex:1;height:5px;border-radius:3px;background:color-mix(in oklch,var(--foreground) 8%,transparent)}.tt-pf-seg i.on{background:'+BRAND+'}'+
'.tt-pf-c{padding:16px;border-radius:12px;border:1px solid var(--border);background:var(--card,var(--background));min-width:0}'+
'.tt-pf-c__h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}'+
'.tt-pf-c__t{margin:0;font-size:14px;font-weight:600;color:var(--foreground)}.tt-pf-c__s{margin:2px 0 0;font-size:12px;color:var(--muted-foreground)}'+
'.tt-pf-c__big{font-size:20px;line-height:22px;font-weight:600;letter-spacing:-.01em;white-space:nowrap}'+
'.tt-pf-ch{position:relative;width:100%;touch-action:pan-y}.tt-pf-ch svg{display:block;overflow:visible}'+
'.tt-pf-ax{font:500 10.5px/1 var(--default-font-family,Inter,system-ui,sans-serif);fill:var(--muted-foreground)}'+
'.tt-pf-leg{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:10px;font-size:12px;color:var(--muted-foreground)}.tt-pf-leg span{display:inline-flex;align-items:center;gap:6px}.tt-pf-leg i{width:8px;height:8px;border-radius:2px}'+
'.tt-pf-leg .is-dash{width:14px;height:0;border-radius:0;border-top:1.5px dashed color-mix(in oklch,var(--foreground) 40%,transparent)}'+
'.tt-pf-tip{position:fixed;z-index:2147483300;pointer-events:none;min-width:140px;max-width:min(280px,calc(100vw - 16px));padding:7px 10px;border-radius:8px;background:#1f1f22;color:#fafafa;box-shadow:inset 0 0 0 1px #ffffff1f,0 8px 24px rgb(0 0 0/.2);font:500 12px/1.35 var(--default-font-family,Inter,system-ui,sans-serif);opacity:0;transition:opacity .1s}'+
'.tt-pf-tip[data-on]{opacity:1}.tt-pf-tip p{margin:0 0 4px;color:#a1a1aa;font-size:11.5px}.tt-pf-tip div{display:flex;align-items:center;gap:7px;white-space:nowrap}.tt-pf-tip div+div{margin-top:3px}'+
'.tt-pf-tip i{width:7px;height:7px;border-radius:2px;flex:none}.tt-pf-tip span{flex:1;color:#d4d4d8}.tt-pf-tip b{font-weight:600}'+
'.tt-pf-dn{display:flex;align-items:center;gap:18px}.tt-pf-dn svg{flex:none;width:136px;height:136px}'+
'.tt-pf-dn ul{flex:1;min-width:0;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:2px}'+
'.tt-pf-dn li{display:grid;grid-template-columns:8px 18px minmax(0,1fr) auto;align-items:center;gap:8px;padding:5px 6px;border-radius:8px;font-size:13px}'+
'.tt-pf-dn li[data-on]{background:color-mix(in oklch,var(--foreground) 5%,transparent)}.tt-pf-dn li i{width:8px;height:8px;border-radius:2px}.tt-pf-dn li img{width:18px;height:18px;padding:2px;box-sizing:border-box;border-radius:5px;background:#fff;object-fit:contain;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 10%,transparent)}'+
'.tt-pf-dn li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-pf-dn li b{font-weight:600}'+
'.tt-pf-dn[data-f] path[data-k]:not([data-on]){opacity:.22}.tt-pf-dn path[data-k]{transition:opacity .15s;cursor:pointer}'+
'.tt-pf-hm{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,auto);grid-auto-columns:minmax(0,1fr);gap:3px;max-width:440px}.tt-pf-hm i{aspect-ratio:1;border-radius:3px;background:color-mix(in oklch,var(--foreground) 6%,transparent)}'+
'.tt-pf-hm i[data-l="1"]{background:color-mix(in oklch,'+BRAND+' 30%,transparent)}.tt-pf-hm i[data-l="2"]{background:color-mix(in oklch,'+BRAND+' 55%,transparent)}.tt-pf-hm i[data-l="3"]{background:color-mix(in oklch,'+BRAND+' 78%,transparent)}.tt-pf-hm i[data-l="4"]{background:'+BRAND+'}'+
'.tt-pf-hm i[data-today]{box-shadow:0 0 0 1.5px var(--foreground)}'+
'.tt-pf-hl{display:flex;justify-content:space-between;margin-top:8px;font-size:11.5px;color:var(--muted-foreground)}.tt-pf-hl span:last-child{display:inline-flex;align-items:center;gap:3px}.tt-pf-hl span:last-child i{width:9px;height:9px;border-radius:2px}'+
'.tt-pf-pr{display:flex;flex-direction:column;gap:12px}.tt-pf-pr__r{display:flex;flex-direction:column;gap:6px;min-width:0}'+
'.tt-pf-pr__q{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--foreground)}.tt-pf-pr__q span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-pf-pr__q b{flex:none;font-size:12px;font-weight:600}'+
'.tt-pf-pr__b{display:flex;height:8px;border-radius:999px;overflow:hidden;background:color-mix(in oklch,var(--foreground) 6%,transparent)}.tt-pf-pr__b i{display:block;height:100%}'+
'.tt-pf-pr__m{font-size:11.5px;color:var(--muted-foreground)}'+
'.tt-pf-none{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:120px;border-radius:10px;border:1px dashed color-mix(in oklch,var(--foreground) 18%,transparent);text-align:center;padding:16px}'+
'.tt-pf-none b{font-size:13.5px;font-weight:600}.tt-pf-none span{font-size:12.5px;color:var(--muted-foreground);max-width:320px}'+
'.tt-pf-in{animation:ttPfIn .4s cubic-bezier(.22,1,.36,1) both}.tt-pf-draw{animation:ttPfDraw 1s cubic-bezier(.22,1,.36,1) both}'+
'@keyframes ttPfIn{from{opacity:0;transform:translateY(6px)}}@keyframes ttPfDraw{from{stroke-dashoffset:var(--len)}}'+
'@media (min-width:640px){.tt-pf-kpis{grid-template-columns:repeat(4,minmax(0,1fr))}}'+
'@media (max-width:420px){.tt-pf-dn{flex-direction:column;align-items:stretch}.tt-pf-dn svg{align-self:center}.tt-pf-k__v{font-size:22px}}'+
'@media (prefers-reduced-motion:reduce){.tt-pf-in,.tt-pf-draw{animation:none}}';
d.head.appendChild(css);

// ---------- the shared dark value card ----------
var tip=null;
function showTip(x,y,html){if(!tip){tip=el('div','tt-pf-tip');tip.setAttribute('role','tooltip');d.body.appendChild(tip);}tip.innerHTML=html;tip.setAttribute('data-on','');
  var w=tip.offsetWidth,hh=tip.offsetHeight,top=y-hh-12;if(top<8)top=y+16;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=top+'px';}
function hideTip(){if(tip)tip.removeAttribute('data-on');}
addEventListener('scroll',hideTip,true);

// a chart drawn at its real width and redrawn when its box changes size
function fluid(H,draw,onMove){var box=el('div','tt-pf-ch');box.style.height=H+'px';var w=0;
  function paint(){var nw=Math.round(box.clientWidth);if(!nw||nw===w)return;w=nw;box.innerHTML=draw(w,H);}
  requestAnimationFrame(function go(){if(!box.isConnected){setTimeout(function(){if(box.isConnected)go();},60);return;}paint();if(window.ResizeObserver)new ResizeObserver(paint).observe(box);});
  if(onMove){box.addEventListener('pointermove',function(e){var r=box.getBoundingClientRect();onMove(e.clientX-r.left,w,box,e);});box.addEventListener('pointerleave',function(){hideTip();onMove(null,w,box);});
    box.addEventListener('pointerdown',function(e){var r=box.getBoundingClientRect();onMove(e.clientX-r.left,w,box,e);});}
  return box;}
function card(title,sub,right){var c=el('section','tt-pf-c tt-pf-in');c.innerHTML='<div class="tt-pf-c__h"><div><h4 class="tt-pf-c__t"></h4>'+(sub?'<p class="tt-pf-c__s"></p>':'')+'</div>'+(right||'')+'</div>';
  c.querySelector('h4').textContent=title;if(sub)c.querySelector('p').textContent=sub;return c;}
function none(t,s){return el('div','tt-pf-none','<b>'+esc(t)+'</b>'+(s?'<span>'+esc(s)+'</span>':''));}
function smooth(p){if(p.length<3)return p.map(function(q,i){return (i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1);}).join(' ');
  var s='M'+p[0][0].toFixed(1)+' '+p[0][1].toFixed(1);for(var i=0;i<p.length-1;i++){var a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
    s+=' C'+(b[0]+(c[0]-a[0])/6).toFixed(1)+' '+(b[1]+(c[1]-a[1])/6).toFixed(1)+' '+(c[0]-(e[0]-b[0])/6).toFixed(1)+' '+(c[1]-(e[1]-b[1])/6).toFixed(1)+' '+c[0].toFixed(1)+' '+c[1].toFixed(1);}return s;}

// ---------- data ----------
function presence(c){var ser=(c.presence_series||[]).filter(num);if(!ser.length&&num(c.presence_after))ser=[c.presence_after];if(!ser.length)return [];
  var now=Date.now(),pub=Date.parse(c.published_at)||now,shift=Math.max(0,pub+(ser.length-1)*WEEK-now);return ser.map(function(v,i){return [pub+i*WEEK-shift,v];});}
function weeks(cites,from){var start=Math.min(from,Math.min.apply(null,cites.map(function(s){return Date.parse(s.scanned_at);}))),n=Math.max(2,Math.min(26,Math.ceil((Date.now()-start)/WEEK)));
  var t0=Date.now()-n*WEEK,b=[];for(var i=0;i<n;i++)b.push({t:t0+i*WEEK,by:{},n:0});
  cites.forEach(function(s){var t=Date.parse(s.scanned_at);if(!isFinite(t)||t<t0)return;var x=b[Math.min(n-1,Math.floor((t-t0)/WEEK))];x.by[s.engine]=(x.by[s.engine]||0)+1;x.n++;});return b;}

// ---------- headline figures ----------
function ring(p,color){var R=16,C=2*Math.PI*R,len=C*Math.max(0,Math.min(1,p));
  return '<svg class="tt-pf-k__ring" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="'+R+'" fill="none" stroke="color-mix(in oklch,var(--foreground) 8%,transparent)" stroke-width="4"/>'+
    '<circle class="tt-pf-draw" style="--len:'+C.toFixed(1)+'" cx="19" cy="19" r="'+R+'" fill="none" stroke="'+color+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+len.toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="0" transform="rotate(-90 19 19)"/></svg>';}
function kpis(c,D,pts,cites,ps){var g=el('div','tt-pf-kpis'),live=c.status==='published';
  var p1=pts.length?pts[pts.length-1][1]:null,p0=num(c.presence_before)?c.presence_before:pts.length>1?pts[0][1]:null,dl=p1!=null&&p0!=null?Math.round(p1-p0):null;
  var last7=cites.filter(function(s){return Date.now()-Date.parse(s.scanned_at)<WEEK;}).length,eng=uniq(cites.map(function(s){return s.engine;}));
  var won=ps.filter(function(p){return cites.some(function(s){return s.prompt===p;});}).length;
  var tiles=[
    ['Prompt presence',p1==null?'—':Math.round(p1)+'<small>%</small>',dl==null?(live?'Awaiting first scan':'Starts once published'):'<span class="tt-pf-d '+(dl>0?'up':dl<0?'down':'flat')+'">'+(dl>0?'▲ +':dl<0?'▼ ':'')+dl+' pts</span> vs before',p1==null?'':ring(p1/100,BRAND)],
    ['AI citations',String(cites.length),cites.length?'<span class="tt-pf-d '+(last7?'up':'flat')+'">+'+last7+'</span> in the last 7 days':'None yet',''],
    ['Assistants citing',eng.length+'<small>/'+ENGINES.length+'</small>',eng.length?'<span class="tt-pf-pile">'+eng.slice(0,5).map(function(e){return logo(e);}).join('')+'</span>':'None yet',ring(eng.length/ENGINES.length,'#16a34a')],
    ['Prompts won',ps.length?won+'<small>/'+ps.length+'</small>':'—',ps.length?'<span class="tt-pf-seg">'+ps.slice(0,8).map(function(p){return '<i'+(cites.some(function(s){return s.prompt===p;})?' class="on"':'')+'></i>';}).join('')+'</span>':'No prompt linked','']];
  tiles.forEach(function(t,i){var k=el('div','tt-pf-k tt-pf-in','<span class="tt-pf-k__l">'+t[0]+'</span><span class="tt-pf-k__v">'+t[1]+'</span><span class="tt-pf-k__s">'+t[2]+'</span>'+t[3]);k.style.animationDelay=(i*50)+'ms';g.appendChild(k);});
  return g;}

// ---------- 1. prompt presence: area curve against the level before publication ----------
function presenceChart(c,pts){var before=num(c.presence_before)?c.presence_before:null,last=pts[pts.length-1][1];
  var mx=Math.max(10,Math.ceil(Math.max.apply(null,pts.map(function(p){return p[1];}).concat([before||0]))/10)*10),H=170,T=10,B=24,L=30,R=8;
  var cc=card('Prompt presence','Share of the linked prompts where AI names your brand, every week since publication','<span class="tt-pf-c__big">'+Math.round(last)+'%</span>');
  var geo=null;
  var box=fluid(H,function(w){var t0=pts[0][0],t1=pts[pts.length-1][0]||t0+1,X=function(t){return L+(t1===t0?0.5:(t-t0)/(t1-t0))*(w-L-R);},Y=function(v){return T+(1-v/mx)*(H-T-B);};
    var p=pts.map(function(q){return [X(q[0]),Y(q[1])];});if(p.length===1)p=[[L,p[0][1]],[w-R,p[0][1]]];geo={X:X,Y:Y,p:p};
    var line=smooth(p),s='<svg width="'+w+'" height="'+H+'" role="img" aria-label="Prompt presence curve"><defs><linearGradient id="ttPfA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+BRAND+'" stop-opacity=".28"/><stop offset="1" stop-color="'+BRAND+'" stop-opacity="0"/></linearGradient></defs>';
    [0,.5,1].forEach(function(f){var v=mx*f,y=Y(v);s+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+y+'" y2="'+y+'" stroke="color-mix(in oklch,var(--foreground) 7%,transparent)"/><text class="tt-pf-ax" x="'+(L-6)+'" y="'+(y+3.5)+'" text-anchor="end">'+Math.round(v)+'%</text>';});
    if(before!=null){var yb=Y(before);s+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+yb+'" y2="'+yb+'" stroke="color-mix(in oklch,var(--foreground) 40%,transparent)" stroke-width="1.5" stroke-dasharray="4 4"/>';}
    s+='<path d="'+line+' L'+p[p.length-1][0].toFixed(1)+' '+(H-B)+' L'+p[0][0].toFixed(1)+' '+(H-B)+' Z" fill="url(#ttPfA)"/>';
    s+='<path class="tt-pf-draw" style="--len:2000" stroke-dasharray="2000" d="'+line+'" fill="none" stroke="'+BRAND+'" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>';
    var lp=p[p.length-1];s+='<circle cx="'+lp[0].toFixed(1)+'" cy="'+lp[1].toFixed(1)+'" r="4.5" fill="var(--background)" stroke="'+BRAND+'" stroke-width="2.25"/>';
    s+='<text class="tt-pf-ax" x="'+L+'" y="'+(H-6)+'">'+short(pts[0][0])+'</text><text class="tt-pf-ax" x="'+(w-R)+'" y="'+(H-6)+'" text-anchor="end">'+(pts.length>1?short(pts[pts.length-1][0]):'Now')+'</text>';
    return s+'<g data-cross></g></svg>';},
    function(x,w,box){var g=box.querySelector('[data-cross]');if(!g||!geo)return;if(x==null){g.innerHTML='';return;}
      var i=0,best=1e9;geo.p.forEach(function(q,j){var dd=Math.abs(q[0]-x);if(dd<best){best=dd;i=j;}});var q=geo.p[i],src=pts[Math.min(i,pts.length-1)];
      g.innerHTML='<line x1="'+q[0]+'" x2="'+q[0]+'" y1="'+T+'" y2="'+(H-B)+'" stroke="color-mix(in oklch,var(--foreground) 22%,transparent)"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="'+BRAND+'" stroke="var(--background)" stroke-width="2"/>';
      var r=box.getBoundingClientRect();showTip(r.left+q[0],r.top+q[1],'<p>'+short(src[0])+'</p><div><i style="background:'+BRAND+'"></i><span>Presence</span><b>'+Math.round(src[1])+'%</b></div>'+(before!=null?'<div><i style="background:#a1a1aa"></i><span>Before publication</span><b>'+Math.round(before)+'%</b></div>':''));});
  cc.appendChild(box);cc.appendChild(el('div','tt-pf-leg','<span><i style="background:'+BRAND+'"></i>Since publication</span>'+(before!=null?'<span><i class="is-dash"></i>Before publication · '+Math.round(before)+'%</span>':'')));return cc;}

// ---------- 2. citations each week, stacked by assistant ----------
function weeklyChart(c,cites){var pub=Date.parse(c.published_at)||Date.now(),wk=weeks(cites,pub),engs=uniq(cites.map(function(s){return s.engine;})).sort(function(a,b){return ENGINES.indexOf(a)-ENGINES.indexOf(b);});
  var mx=Math.max(2,Math.max.apply(null,wk.map(function(x){return x.n;}))),H=160,T=8,B=22,L=24,R=4;
  var cc=card('Citations per week','Each bar is one week; colours are the assistants that cited this content','<span class="tt-pf-c__big">'+cites.length+'</span>'),geo=null;
  var box=fluid(H,function(w){var n=wk.length,slot=(w-L-R)/n,bw=Math.max(4,Math.min(22,slot*.62)),Y=function(v){return T+(1-v/mx)*(H-T-B);},s='<svg width="'+w+'" height="'+H+'" role="img" aria-label="Citations per week">';geo={slot:slot};
    [0,Math.round(mx/2),mx].forEach(function(v){var y=Y(v);s+='<line x1="'+L+'" x2="'+(w-R)+'" y1="'+y+'" y2="'+y+'" stroke="color-mix(in oklch,var(--foreground) 7%,transparent)"/><text class="tt-pf-ax" x="'+(L-6)+'" y="'+(y+3.5)+'" text-anchor="end">'+v+'</text>';});
    wk.forEach(function(x,i){var cx=L+slot*i+slot/2,y=H-B;s+='<g data-i="'+i+'" style="animation-delay:'+(i*25)+'ms" class="tt-pf-in">';
      engs.forEach(function(e,j){var v=x.by[e]||0;if(!v)return;var hh=(H-T-B)*v/mx,top=y-hh;var last=!engs.slice(j+1).some(function(k){return x.by[k];});
        s+='<rect x="'+(cx-bw/2).toFixed(1)+'" y="'+top.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+Math.max(1,hh-1).toFixed(1)+'" rx="'+(last?Math.min(4,bw/2):1)+'" fill="'+col(e)+'"/>';y=top;});
      if(!x.n)s+='<rect x="'+(cx-bw/2).toFixed(1)+'" y="'+(H-B-2)+'" width="'+bw.toFixed(1)+'" height="2" rx="1" fill="color-mix(in oklch,var(--foreground) 10%,transparent)"/>';s+='</g>';});
    s+='<text class="tt-pf-ax" x="'+L+'" y="'+(H-6)+'">'+short(wk[0].t)+'</text><text class="tt-pf-ax" x="'+(w-R)+'" y="'+(H-6)+'" text-anchor="end">This week</text>';return s+'</svg>';},
    function(x,w,box){if(x==null||!geo){[].forEach.call(box.querySelectorAll('g[data-i]'),function(g){g.style.opacity='';});return;}var i=Math.max(0,Math.min(wk.length-1,Math.floor((x-L)/geo.slot))),wkI=wk[i];
      [].forEach.call(box.querySelectorAll('g[data-i]'),function(g){g.style.opacity=+g.getAttribute('data-i')===i?'1':'.35';});var r=box.getBoundingClientRect();
      var rows=engs.filter(function(e){return wkI.by[e];}).map(function(e){return '<div><i style="background:'+col(e)+'"></i><span>'+esc(h.engineName(e))+'</span><b>'+wkI.by[e]+'</b></div>';}).join('');
      showTip(r.left+L+geo.slot*i+geo.slot/2,r.top+12,'<p>Week of '+short(wkI.t)+' · '+wkI.n+(wkI.n===1?' citation':' citations')+'</p>'+(rows||'<div><span>No citation this week</span></div>'));});
  cc.appendChild(box);cc.appendChild(el('div','tt-pf-leg',engs.map(function(e){return '<span><i style="background:'+col(e)+'"></i>'+esc(h.engineName(e))+'</span>';}).join('')));return cc;}

// ---------- 3. share of each assistant ----------
function donut(cites){var by={};cites.forEach(function(s){by[s.engine]=(by[s.engine]||0)+1;});var keys=Object.keys(by).sort(function(a,b){return by[b]-by[a];}),total=cites.length;
  var cc=card('Share by assistant','Which AI assistants cite this content the most'),wrap=el('div','tt-pf-dn'),R=58,r0=40,cx=68,cy=68,a=-Math.PI/2,gap=keys.length>1?.035:0;
  function arc(a0,a1){var p=function(rr,t){return (cx+rr*Math.cos(t)).toFixed(2)+' '+(cy+rr*Math.sin(t)).toFixed(2);},lg=a1-a0>Math.PI?1:0;
    return 'M'+p(R,a0)+' A'+R+' '+R+' 0 '+lg+' 1 '+p(R,a1)+' L'+p(r0,a1)+' A'+r0+' '+r0+' 0 '+lg+' 0 '+p(r0,a0)+' Z';}
  var svg='<svg viewBox="0 0 136 136" role="img" aria-label="Share of citations by assistant">';
  if(keys.length===1)svg+='<path data-k="'+esc(keys[0])+'" d="'+arc(-Math.PI/2,Math.PI*1.4999)+'" fill="'+col(keys[0])+'"/>';
  else keys.forEach(function(k){var sw=2*Math.PI*by[k]/total;svg+='<path data-k="'+esc(k)+'" d="'+arc(a+gap/2,a+sw-gap/2)+'" fill="'+col(k)+'"/>';a+=sw;});
  svg+='<text x="68" y="68" text-anchor="middle" style="font:600 24px/1 var(--default-font-family,Inter,sans-serif);fill:var(--foreground)">'+total+'</text><text x="68" y="86" text-anchor="middle" class="tt-pf-ax">'+(total===1?'citation':'citations')+'</text></svg>';
  wrap.innerHTML=svg+'<ul>'+keys.map(function(k){return '<li data-k="'+esc(k)+'"><i style="background:'+col(k)+'"></i>'+logo(k)+'<span>'+esc(h.engineName(k))+'</span><b>'+Math.round(by[k]*100/total)+'%</b></li>';}).join('')+'</ul>';
  function focus(k,e){wrap.toggleAttribute('data-f',!!k);[].forEach.call(wrap.querySelectorAll('[data-k]'),function(n){n.toggleAttribute('data-on',n.getAttribute('data-k')===k);});
    if(!k){hideTip();return;}showTip(e.clientX,e.clientY,'<div><i style="background:'+col(k)+'"></i><span>'+esc(h.engineName(k))+'</span><b>'+by[k]+' · '+Math.round(by[k]*100/total)+'%</b></div>');}
  wrap.addEventListener('pointermove',function(e){var n=e.target.closest('[data-k]');focus(n?n.getAttribute('data-k'):null,e);});wrap.addEventListener('pointerleave',function(){focus(null);});
  cc.appendChild(wrap);return cc;}

// ---------- 4. activity map: one square per day over the last 12 weeks ----------
function heatmap(cites){var today=new Date();today.setHours(0,0,0,0);var start=today.getTime()-(84+((today.getDay()+6)%7))*DAY;
  var days=Math.round((today.getTime()-start)/DAY)+1,cnt=new Array(days).fill(0);cites.forEach(function(s){var t=new Date(s.scanned_at);t.setHours(0,0,0,0);var i=Math.round((t.getTime()-start)/DAY);if(i>=0&&i<days)cnt[i]++;});
  var mx=Math.max.apply(null,cnt),active=cnt.filter(Boolean).length,cc=card('Citation activity','Days on which AI answers cited this content, last 12 weeks','<span class="tt-pf-c__big">'+active+'<small style="font-size:13px;font-weight:500;color:var(--muted-foreground)"> days</small></span>');
  var g=el('div','tt-pf-hm');g.setAttribute('role','img');g.setAttribute('aria-label',active+' active days in the last 12 weeks');
  cnt.forEach(function(v,i){var c=el('i'),t=start+i*DAY;c.setAttribute('data-l',v?String(Math.max(1,Math.ceil(v/mx*4))):'0');if(i===days-1)c.setAttribute('data-today','');c.setAttribute('data-t',t);c.setAttribute('data-v',v);g.appendChild(c);});
  g.addEventListener('pointermove',function(e){var c=e.target.closest('i[data-t]');if(!c){hideTip();return;}var r=c.getBoundingClientRect(),v=+c.getAttribute('data-v');
    showTip(r.left+r.width/2,r.top,'<p>'+new Date(+c.getAttribute('data-t')).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+'</p><div><i style="background:'+BRAND+'"></i><span>Citations</span><b>'+v+'</b></div>');});
  g.addEventListener('pointerleave',hideTip);cc.appendChild(g);
  cc.appendChild(el('div','tt-pf-hl','<span>'+short(start)+'</span><span>Less <i style="background:color-mix(in oklch,var(--foreground) 6%,transparent)"></i><i style="background:color-mix(in oklch,'+BRAND+' 30%,transparent)"></i><i style="background:color-mix(in oklch,'+BRAND+' 55%,transparent)"></i><i style="background:'+BRAND+'"></i> More</span>'));return cc;}

// ---------- 5. prompts: you against the sites AI cites instead ----------
function prompts(c,D,ps,cites){var src=(D.sources||[]).filter(function(s){return !s.is_own&&s.domain&&ps.indexOf(s.prompt)>=0;});
  var cc=card('Prompts: you vs. the sites AI cites instead','Citations on each prompt this content targets'),box=el('div','tt-pf-pr');
  if(!ps.length){cc.appendChild(none('No prompt linked yet','Link buyer questions to this content to follow who wins them.'));return cc;}
  ps.map(function(p){var mine=cites.filter(function(s){return s.prompt===p;}).length,oth=src.filter(function(s){return s.prompt===p;}),top={};oth.forEach(function(s){top[s.domain]=(top[s.domain]||0)+1;});
    return {p:p,mine:mine,oth:oth.length,lead:Object.keys(top).sort(function(a,b){return top[b]-top[a];})[0]};}).sort(function(a,b){return b.mine-a.mine||b.oth-a.oth;})
  .forEach(function(x,i){var t=x.mine+x.oth,share=t?Math.round(x.mine*100/t):0,r=el('div','tt-pf-pr__r tt-pf-in');r.style.animationDelay=(i*40)+'ms';
    r.innerHTML='<div class="tt-pf-pr__q"><span></span><b style="color:'+(x.mine?BRAND:'var(--muted-foreground)')+'">'+(t?share+'%':'—')+'</b></div>'+
      '<div class="tt-pf-pr__b" role="img" aria-label="'+x.mine+' citations for you, '+x.oth+' for other sites">'+(t?'<i style="width:'+share+'%;background:'+BRAND+'"></i><i style="width:'+(100-share)+'%;background:color-mix(in oklch,var(--foreground) 22%,transparent)"></i>':'')+'</div>'+
      '<span class="tt-pf-pr__m"></span>';
    r.querySelector('span').textContent=x.p;r.querySelector('span').title=x.p;
    r.querySelector('.tt-pf-pr__m').textContent=t?x.mine+' for you · '+x.oth+' for others'+(x.lead?' · led by '+x.lead:''):'No citation scanned on this prompt yet';box.appendChild(r);});
  cc.appendChild(box);cc.appendChild(el('div','tt-pf-leg','<span><i style="background:'+BRAND+'"></i>This content</span><span><i style="background:color-mix(in oklch,var(--foreground) 22%,transparent)"></i>Other sites</span>'));return cc;}

// ---------- the view ----------
function view(c,D){var wrap=el('div','tt-pf'),cites=(D.citesOf[c.id]||[]).filter(function(s){return isFinite(Date.parse(s.scanned_at));}),ps=uniq((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;})),pts=c.status==='published'?presence(c):[];
  wrap.appendChild(kpis(c,D,pts,cites,ps));
  if(c.status!=='published'){var w=card('Measurement','Prompt presence and citations are measured from the day this content goes live');
    w.appendChild(none(c.scheduled_at?'Goes live '+h.day(c.scheduled_at):'Not published yet','The charts below fill in with every scan after publication. Until then, here is who wins its prompts today.'));wrap.appendChild(w);}
  else if(pts.length)wrap.appendChild(presenceChart(c,pts));
  if(cites.length){wrap.appendChild(weeklyChart(c,cites));wrap.appendChild(donut(cites));wrap.appendChild(heatmap(cites));}
  else if(c.status==='published'){var e=card('AI citations','Every answer that cites this page, by week and by assistant');e.appendChild(none('No AI answer cites this content yet','The weekly bars, the share by assistant and the activity map appear with the first citation.'));wrap.appendChild(e);}
  wrap.appendChild(prompts(c,D,ps,cites));
  return [wrap];}
ST.perf={view:view};
})();
