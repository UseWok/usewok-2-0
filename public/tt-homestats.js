(function(){
// Home: AI visibility overview under the cards — 30-day KPIs, mentions curve, today's hourly bars, competitor table.
var d=document,rail=d.querySelector('#tt-view-home [data-testid="workspace home card rail"]');if(!rail)return;
var anchor=rail.parentNode;
var css='.tt-hs{display:flex;flex-direction:column;gap:32px;width:100%;padding-bottom:56px;font-variant-numeric:tabular-nums}'+
'.tt-hs-sec{display:flex;flex-direction:column;gap:12px;animation:ttHsIn .45s cubic-bezier(.2,0,0,1) both;animation-delay:calc(var(--i,0)*80ms)}'+
'.tt-hs-h{margin:0;font-size:var(--ds-text-md);font-weight:500;color:var(--muted-foreground)}'+
'.tt-hs-card{background:var(--card);border:1px solid var(--border);border-radius:var(--card-radius);overflow:hidden}'+
'.tt-hs-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1px;background:var(--border);margin:0}'+
'.tt-hs-kpi{display:flex;flex-direction:column;gap:4px;min-width:0;padding:14px 20px;background:var(--card);transition:background-color .15s ease}'+
'.tt-hs-kpi:hover{background:color-mix(in oklch,var(--card),var(--foreground) 3%)}'+
'.tt-hs-kpi dt{font-size:var(--ds-text-sm);color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tt-hs-kpi dd{margin:0}.tt-hs-v{font-size:var(--ds-text-lg);font-weight:600;letter-spacing:-.02em;color:var(--foreground)}'+
'.tt-hs-dl{font-size:var(--ds-text-sm);color:var(--muted-foreground)}.tt-hs-up{color:var(--success)}.tt-hs-dn{color:var(--destructive)}'+
'.tt-hs-box{display:flex;flex-direction:column;gap:24px;padding:24px}.tt-hs-card>.tt-hs-box+.tt-hs-box,.tt-hs-kpis+.tt-hs-box{border-top:1px solid var(--border)}'+
'.tt-hs-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px}'+
'.tt-hs-t{margin:0 0 4px;font-size:var(--ds-text-md);font-weight:500;color:var(--muted-foreground)}'+
'.tt-hs-big{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin:0}.tt-hs-big b{font-size:var(--ds-text-4xl);font-weight:600;letter-spacing:-.025em;line-height:1.1;color:var(--foreground)}'+
'.tt-hs-big span{font-size:var(--ds-text-md);font-weight:500}'+
'.tt-hs-lg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:var(--ds-text-sm);color:var(--muted-foreground)}'+
'.tt-hs-lg li{display:flex;align-items:center;gap:8px}.tt-hs-lg i{display:inline-block;flex:none}.tt-hs-lg em{font-style:normal;font-weight:500;color:var(--foreground)}'+
'.tt-hs-grid{display:grid;grid-template-columns:auto 1fr;column-gap:12px;font-size:11px;color:var(--muted-foreground)}'+
'.tt-hs-y{position:relative}.tt-hs-y span{position:absolute;right:0;transform:translateY(-50%);line-height:1}.tt-hs-y .tt-hs-inv{position:static;visibility:hidden;transform:none}'+
'.tt-hs-plot{position:relative;height:256px;touch-action:pan-y;cursor:crosshair}.tt-hs-plot>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}'+
'.tt-hs-gl{position:absolute;left:0;right:0;border-top:1px dashed var(--border);pointer-events:none}'+
'.tt-hs-x{position:relative;grid-column:2;height:14px;margin-top:12px}.tt-hs-x span{position:absolute;top:0;line-height:1;white-space:nowrap}'+
'.tt-hs-rv{animation:ttHsClip .7s cubic-bezier(.2,0,0,1) .1s both}'+
'.tt-hs-cur{position:absolute;top:0;bottom:0;width:0;border-left:1px solid color-mix(in oklch,var(--foreground) 22%,transparent);opacity:0;pointer-events:none;transition:opacity .12s ease}'+
'.tt-hs-dot{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--background);border:1.5px solid var(--foreground);opacity:0;pointer-events:none;transition:opacity .12s ease}'+
'.tt-hs-tip{position:absolute;top:0;z-index:2;min-width:132px;padding:8px 10px;border-radius:10px;background:var(--popover);color:var(--popover-foreground);box-shadow:0 0 0 1px var(--border),0 10px 24px -10px rgb(0 0 0/.3);font-size:var(--ds-text-sm);line-height:1.35;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s ease}'+
'.tt-hs-tip b{display:block;margin-bottom:4px;font-weight:500;color:var(--muted-foreground)}.tt-hs-tip div{display:flex;justify-content:space-between;gap:14px}.tt-hs-tip em{font-style:normal;font-weight:600}'+
'.tt-hs-plot[data-on] .tt-hs-cur,.tt-hs-plot[data-on] .tt-hs-dot,.tt-hs-plot[data-on] .tt-hs-tip{opacity:1}'+
'.tt-hs-bar{transform-box:fill-box;transform-origin:bottom;animation:ttHsBar .5s cubic-bezier(.2,0,0,1) both;animation-delay:calc(var(--b)*14ms);transition:opacity .12s ease}'+
'.tt-hs-plot[data-on] .tt-hs-col:not([data-hl]) .tt-hs-bar{opacity:.45}'+
// competitor table, banded rows
'.tt-hs-tw{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin}'+
'.tt-hs-tb{width:100%;min-width:720px;border-collapse:collapse;font-size:var(--ds-text-base)}'+
'.tt-hs-tb th{height:40px;padding:0 16px;text-align:right;font-size:var(--ds-text-sm);font-weight:500;color:var(--muted-foreground);white-space:nowrap;border-bottom:1px solid var(--border)}'+
'.tt-hs-tb td{height:56px;padding:0 16px;text-align:right;color:var(--foreground);white-space:nowrap}'+
'.tt-hs-tb th:first-child,.tt-hs-tb td:first-child{text-align:left;padding-left:20px}.tt-hs-tb th:last-child,.tt-hs-tb td:last-child{padding-right:20px}'+
'.tt-hs-tb tbody tr{transition:background-color .15s ease}.tt-hs-tb tbody tr:nth-child(even){background:color-mix(in oklch,var(--card),var(--foreground) 2.5%)}'+
'.tt-hs-tb tbody tr:hover{background:color-mix(in oklch,var(--card),var(--foreground) 5%)}.tt-hs-tb tbody tr+tr td{border-top:1px solid color-mix(in oklch,var(--border) 60%,transparent)}'+
'.tt-hs-br{display:flex;align-items:center;gap:10px;font-weight:500}.tt-hs-lo{flex:none;width:24px;height:24px;border-radius:7px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 12%,transparent)}'+
'.tt-hs-lo img{display:block;width:100%;height:100%;object-fit:cover}.tt-hs-you{padding:1px 7px;border-radius:999px;font-size:11px;font-weight:500;color:var(--brand-ink,var(--brand));background:color-mix(in oklch,var(--brand) 16%,transparent)}'+
'.tt-hs-sov{display:inline-flex;align-items:center;gap:10px;justify-content:flex-end}.tt-hs-trk{width:96px;height:6px;border-radius:999px;background:var(--muted);overflow:hidden}'+
'.tt-hs-trk i{display:block;height:100%;border-radius:inherit;background:color-mix(in oklch,var(--foreground) 70%,transparent);transform-origin:left;animation:ttHsGrow .6s cubic-bezier(.2,0,0,1) .2s both}.tt-hs-me .tt-hs-trk i{background:var(--brand)}'+
'.tt-hs-sn{display:inline-flex;align-items:center;gap:6px}.tt-hs-sn i{width:6px;height:6px;border-radius:50%;background:currentColor}'+
'.tt-hs-sp{display:inline-block;vertical-align:middle;width:96px;height:28px;overflow:visible}'+
'@keyframes ttHsIn{from{opacity:0;transform:translateY(6px)}}@keyframes ttHsClip{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes ttHsBar{from{transform:scaleY(0)}}@keyframes ttHsGrow{from{transform:scaleX(0)}}'+
'@media (max-width:1023px){.tt-hs-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}'+
'@media (max-width:639px){.tt-hs-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.tt-hs-kpi{padding:12px 16px}.tt-hs-box{padding:20px 16px}.tt-hs-plot{height:208px}.tt-hs-x .tt-hs-alt{display:none}.tt-hs-big b{font-size:var(--ds-text-2xl)}}'+
'@media (prefers-reduced-motion:reduce){.tt-hs *,.tt-hs-sec{animation:none!important;stroke-dashoffset:0!important;opacity:1}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);

function n(v){return v.toLocaleString('en-US');}
function k(v){return v>=1e3?(v/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(v);}
// a bar or line never draws outside its plot
function svg(w,h,inner,cls){return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"'+(cls?' class="'+cls+'"':'')+' aria-hidden="true">'+inner+'</svg>';}
function line(pts){return pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1);}).join('');}
function series(n0,step,seed,len){var a=[],v=n0;for(var i=0;i<len;i++){v+=step+Math.sin(i*1.7+seed)*step*.55+Math.cos(i*.6+seed)*step*.25;a.push(Math.round(v));}return a;}

// ---------- data ----------
var DAYS=30,cur=series(1640,12.6,1,DAYS),prev=series(1221,14.2,4,DAYS);
var days=[];for(var i=DAYS-1;i>=0;i--){var t=new Date();t.setDate(t.getDate()-i);days.push(t.toLocaleDateString('en-US',{month:'short',day:'numeric'}));}
var KPI=[['AI mentions','14.2K','+17%',1,'12,100 in the previous 30 days'],['Share of voice','38.4%','+3.4%',1,'35.0% in the previous 30 days'],['Citations','2,481','+12%',1,'2,215 in the previous 30 days'],
  ['Avg. position','2.3','−0.4',1,'2.7 in the previous 30 days'],['Positive sentiment','82%','+1.1%',1,'80.9% in the previous 30 days'],['Lost prompts','17','+3',0,'14 in the previous 30 days']];
var now=new Date().getHours(),today=[],yday=[];for(i=0;i<24;i++){var b=Math.max(4,Math.round(70+Math.sin((i-9)/24*Math.PI*2)*-55+Math.cos(i*2.3)*28));yday.push(b);today.push(i<=now?Math.max(3,Math.round(b*(.8+Math.sin(i*1.3)*.35))):null);}
var me=(window.ttWS&&ttWS.cur&&ttWS.cur())||{},meName=me.name||'Antoine Valton',meLogo=me.logo||'/logo.png';
var ROWS=[[meName,meLogo,38.4,14214,2.3,82,1],['Semrush','semrush.com',24.1,8921,3.1,74,1],['Ahrefs','ahrefs.com',18.7,6930,3.4,77,0],['HubSpot','hubspot.com',9.6,3555,4.2,69,1],['Similarweb','similarweb.com',5.8,2147,4.8,64,0],['Moz','moz.com',3.4,1260,5.6,71,0]];
// competitor logos are served by the site itself, so they show on every phone and browser
function fav(dm){return /^\/|^data:/.test(dm)?dm:'/brands/'+dm.split('.')[0]+'.png';}

// ---------- 30 days: KPIs + mentions curve ----------
var lo=1000,hi=2200,W=600,H=200;function Y(v){return H-(v-lo)/(hi-lo)*H;}function X(i,len){return i/(len-1)*W;}
var cp=cur.map(function(v,i){return [X(i,DAYS),Y(v)];}),pp=prev.map(function(v,i){return [X(i,DAYS),Y(v)];});
var gid='ttHsG'+Math.random().toString(36).slice(2,7);
var curve=svg(W,H,'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="currentColor" stop-opacity=".12"/><stop offset="100%" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>'+
  '<path d="'+line(pp)+'" fill="none" stroke="var(--muted-foreground)" stroke-width="1.5" stroke-dasharray="3 3" opacity=".7" vector-effect="non-scaling-stroke"/>'+
  '<g style="color:var(--foreground)"><path d="'+line(cp)+'L600,200L0,200Z" fill="url(#'+gid+')"/>'+
  '<path d="'+line(cp)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>','tt-hs-rv');
function yAxis(a){return '<div class="tt-hs-y" aria-hidden="true"><span class="tt-hs-inv">'+a[a.length-1]+'</span>'+a.map(function(v,i){return '<span style="top:'+(100-i/(a.length-1)*100)+'%">'+v+'</span>';}).join('')+'</div>';}
function gl(c){var o='';for(var i=0;i<c;i++)o+='<span class="tt-hs-gl" style="top:'+(i/(c-1)*100)+'%"></span>';return o;}
var xl='';[1,8,15,22,29].forEach(function(i,j){var p=X(i,DAYS)/W*100;xl+='<span'+(j%2?' class="tt-hs-alt"':'')+' style="left:'+p+'%;transform:translateX(-'+p+'%)">'+days[i]+'</span>';});
var gain=cur[DAYS-1]-cur[0],pgain=prev[DAYS-1]-prev[0];
var kp=KPI.map(function(r){return '<div class="tt-hs-kpi"><dt>'+r[0]+'</dt><dd class="tt-hs-v">'+r[1]+'</dd><dd class="tt-hs-dl '+(r[3]?'tt-hs-up':'tt-hs-dn')+'" title="'+r[4]+'">'+r[2]+'</dd></div>';}).join('');
var s1='<section class="tt-hs-sec" style="--i:0"><h2 class="tt-hs-h">Last 30 days</h2><div class="tt-hs-card"><dl class="tt-hs-kpis">'+kp+'</dl>'+
 '<div class="tt-hs-box"><div class="tt-hs-top"><div><h3 class="tt-hs-t">Brand mentions in AI answers</h3><p class="tt-hs-big"><b>'+n(cur[DAYS-1])+'</b><span class="tt-hs-up">+'+n(gain)+' in 30 days</span></p></div>'+
 '<ul class="tt-hs-lg"><li><i style="width:12px;height:2px;border-radius:2px;background:var(--foreground)"></i>Last 30 days<em>+'+n(gain)+'</em></li><li><i style="width:15px;height:2px;opacity:.7;background:repeating-linear-gradient(90deg,var(--muted-foreground) 0 3px,transparent 3px 6px)"></i>Previous 30 days<em>+'+n(pgain)+'</em></li></ul></div>'+
 '<div class="tt-hs-grid">'+yAxis(['1,000','1,600','2,200'])+'<div class="tt-hs-plot" data-hs="line" role="img" aria-label="Brand mentions from '+days[0]+' to '+days[DAYS-1]+'">'+gl(3)+curve+
 '<span class="tt-hs-cur"></span><span class="tt-hs-dot"></span><div class="tt-hs-tip"></div></div><div class="tt-hs-x" aria-hidden="true">'+xl+'</div></div></div></div></section>';

// ---------- today: hourly bars ----------
var mx=Math.max.apply(0,yday.concat(today.filter(function(v){return v!=null;}))),top=Math.ceil(mx/20)*20,sc=H/top,bw=21,bars='';
for(i=0;i<24;i++){var x=2+i*25,hy=yday[i]*sc,ht=today[i]==null?0:today[i]*sc;
  bars+='<g class="tt-hs-col" data-i="'+i+'"><rect class="tt-hs-bar" style="--b:'+i+'" x="'+x+'" y="'+(H-hy)+'" width="'+bw+'" height="'+hy+'" rx="1.5" fill="var(--muted-foreground)" fill-opacity=".22"/>'+
  (ht?'<rect class="tt-hs-bar" style="--b:'+i+'" x="'+(x+5)+'" y="'+(H-ht)+'" width="'+(bw-10)+'" height="'+ht+'" rx="1.5" fill="var(--foreground)"/>':'')+'</g>';}
var tSum=today.reduce(function(a,v){return a+(v||0);},0),ySum=yday.reduce(function(a,v){return a+v;},0);
var hx='';['12 AM','6 AM','12 PM','6 PM'].forEach(function(l,j){var p=(2+j*6*25+bw/2)/W*100;hx+='<span style="left:'+p+'%;transform:translateX(-'+p+'%)">'+l+'</span>';});
var s2='<section class="tt-hs-sec" style="--i:1"><h2 class="tt-hs-h">Today</h2><div class="tt-hs-card"><div class="tt-hs-box"><div class="tt-hs-top"><div><h3 class="tt-hs-t">AI answers mentioning you per hour</h3>'+
 '<p class="tt-hs-big"><b>'+n(tSum)+'</b><span style="color:var(--muted-foreground)">'+n(ySum)+' yesterday</span></p></div>'+
 '<ul class="tt-hs-lg"><li><i style="width:8px;height:8px;border-radius:2px;background:var(--foreground)"></i>Today</li><li><i style="width:8px;height:8px;border-radius:2px;background:color-mix(in oklch,var(--muted-foreground) 25%,transparent)"></i>Yesterday</li><li>Local time</li></ul></div>'+
 '<div class="tt-hs-grid">'+yAxis(['0',String(top/2),String(top)])+'<div class="tt-hs-plot" data-hs="bars" role="img" aria-label="AI answers mentioning you per hour, today and yesterday">'+gl(3)+svg(W,H,bars)+'<div class="tt-hs-tip"></div></div><div class="tt-hs-x" aria-hidden="true">'+hx+'</div></div></div></div></section>';

// ---------- competitors ----------
function spark(seed,up){var a=series(10,up?1:-.6,seed,14),mn=Math.min.apply(0,a),mx=Math.max.apply(0,a),p=a.map(function(v,i){return [i/13*96,26-(v-mn)/(mx-mn||1)*24];}),c=up?'var(--success)':'var(--destructive)',g='ttHsS'+seed;
  return '<svg class="tt-hs-sp" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true" style="color:'+c+'"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="currentColor" stop-opacity=".12"/><stop offset="100%" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="'+line(p)+'L96,28L0,28Z" fill="url(#'+g+')"/><path d="'+line(p)+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';}
var rows=ROWS.map(function(r,j){var you=j===0,sc=r[5]>=75?'var(--success)':r[5]>=68?'var(--muted-foreground)':'var(--destructive)';
  return '<tr'+(you?' class="tt-hs-me"':'')+'><td><span class="tt-hs-br"><span class="tt-hs-lo"><img alt="" width="24" height="24" decoding="async" src="'+fav(r[1])+'"></span><span>'+r[0]+'</span>'+(you?'<span class="tt-hs-you">You</span>':'')+'</span></td>'+
  '<td><span class="tt-hs-sov"><span class="tt-hs-trk"><i style="width:'+r[2]+'%"></i></span><span style="min-width:44px;text-align:right">'+r[2].toFixed(1)+'%</span></span></td><td>'+n(r[3])+'</td><td>'+r[4].toFixed(1)+'</td>'+
  '<td><span class="tt-hs-sn" style="color:'+sc+'"><i></i><span style="color:var(--foreground)">'+r[5]+'%</span></span></td><td>'+spark(j+2,r[6])+'</td></tr>';}).join('');
var s3='<section class="tt-hs-sec" style="--i:2"><h2 class="tt-hs-h">Competitors in AI answers</h2><div class="tt-hs-card"><div class="tt-hs-tw"><table class="tt-hs-tb"><thead><tr><th>Brand</th><th>Share of voice</th><th>Mentions</th><th>Avg. position</th><th>Sentiment</th><th>Last 30 days</th></tr></thead><tbody>'+rows+'</tbody></table></div></div></section>';

var wrap=d.createElement('div');wrap.className='tt-hs';wrap.setAttribute('data-testid','workspace home stats');wrap.innerHTML=s1+s2+s3;
anchor.parentNode.insertBefore(wrap,anchor.nextSibling);

// ---------- hover read-outs ----------
function tipAt(plot,tip,px,html){tip.innerHTML=html;var w=plot.clientWidth,tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(w-tw,px+12>w-tw?px-tw-12:px+12))+'px';}
[].forEach.call(wrap.querySelectorAll('.tt-hs-plot'),function(plot){var tip=plot.querySelector('.tt-hs-tip'),bars=plot.getAttribute('data-hs')==='bars';
  function move(e){var r=plot.getBoundingClientRect(),f=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));plot.setAttribute('data-on','');
    if(!bars){var i=Math.round(f*(DAYS-1)),px=i/(DAYS-1)*r.width,cu=plot.querySelector('.tt-hs-cur'),dt=plot.querySelector('.tt-hs-dot');
      cu.style.left=px+'px';dt.style.left=px+'px';dt.style.top=(Y(cur[i])/H*100)+'%';
      tipAt(plot,tip,px,'<b>'+days[i]+'</b><div><span>Mentions</span><em>'+n(cur[i])+'</em></div><div style="color:var(--muted-foreground)"><span>Previous</span><span>'+n(prev[i])+'</span></div>');}
    else{var h=Math.min(23,Math.floor(f*24));[].forEach.call(plot.querySelectorAll('.tt-hs-col'),function(c){c.toggleAttribute('data-hl',+c.getAttribute('data-i')===h);});
      var lab=(h%12||12)+(h<12?' AM':' PM');tipAt(plot,tip,(h+.5)/24*r.width,'<b>'+lab+'</b><div><span>Today</span><em>'+(today[h]==null?'—':today[h])+'</em></div><div style="color:var(--muted-foreground)"><span>Yesterday</span><span>'+yday[h]+'</span></div>');}}
  plot.addEventListener('pointermove',move);plot.addEventListener('pointerdown',move);
  plot.addEventListener('pointerleave',function(){plot.removeAttribute('data-on');});});
})();
