(function(){
// "The AI library" section, left visual: the reference app card kept as it is (sidebar, header, masks), its content
// replaced by three workspace panels drawn in miniature: today's hourly bars ("AI answers mentioning you per hour"),
// the 30-day curve ("Brand mentions in AI answers"), both exactly as on the Home, and the Omnipresence heatmap.
var d=document,lay=d.querySelector('.section_ads__layout');if(!lay)return;
var sec=lay.closest('section'),items=lay.querySelectorAll('.shop_item');if(items.length<2)return;
var V='#7c5cff';
function set(el,t){if(el)el.textContent=t;}
function n(v){return v.toLocaleString('en-US');}

// texts
var h=sec.querySelector('.section_ads__header');
set(h.querySelector('.section_label .text-a73'),'explorer');
set(h.querySelector('h2'),"The AI library that actually tells you who's winning");
set(h.querySelector('p'),'Read verbatim LLM answers, track hourly brand mentions, and inspect the exact cited sources driving every recommendation.');
var b1=items[0].querySelector('.shop_item__body'),b2=items[1].querySelector('.shop_item__body');
set(b1.querySelector('.text-l'),'AI Explorer');
set(b1.querySelector('p'),'Your market watchtower. See every AI answer mentioning you hour by hour, your brand mentions over 30 days and your omnipresence across every AI engine.');
set(b2.querySelector('.text-l'),'Verified AI Answer & Sentiment');
set(b2.querySelector('p'),'Read the exact answer your customers get, with its sentiment, rank and cited sources. Then edit and publish the fix, or keep it on autopilot.');
set(items[0].querySelector('.ad_visual__btn .text-xs'),'Track 84K monthly AI queries');

var card=items[0].querySelector('.illu_product__card.cc-ad'),hd=card&&card.querySelector('.illu_product_ad__header'),list=card&&card.querySelector('.illu_product_ads__list');
if(!hd||!list)return;
var lg=card.querySelector('.illu_product__sidebar>.icon img');if(lg){lg.removeAttribute('style');lg.src='/logo.png';lg.alt='UseWok';lg.style.cssText='width:100%;height:100%;object-fit:contain;border-radius:22.5%';}
var bar0=hd.children[0].querySelector('.illu_product_ad__bar');
if(bar0)bar0.outerHTML='<span class=tt-hm-niche>B2B Software &amp; AI Workflows<svg viewBox="0 0 12 12" fill=none><path d="M3.5 4.75L6 7.25l2.5-2.5" stroke=currentColor stroke-linecap=round stroke-linejoin=round /></svg></span>';

var W=600,H=200;
function svg(inner){return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio=none aria-hidden=true>'+inner+'</svg>';}
function gl(){return '<i class=tt-hm-gl style=top:0></i><i class=tt-hm-gl style=top:50%></i><i class=tt-hm-gl style=top:100%></i>';}
function yax(a){return '<div class=tt-hm-y><span class=tt-hm-inv>'+a[2]+'</span>'+a.map(function(v,i){return '<span style=top:'+(100-i*50)+'%>'+v+'</span>';}).join('')+'</div>';}
function xax(l){return '<div class=tt-hm-x>'+l.map(function(a){return '<span style="left:'+a[1]+'%;transform:translateX(-'+a[1]+'%)">'+a[0]+'</span>';}).join('')+'</div>';}
function line(p){return p.map(function(q,i){return (i?'L':'M')+q[0].toFixed(1)+','+q[1].toFixed(1);}).join('');}
function series(n0,step,seed,len){var a=[],v=n0;for(var i=0;i<len;i++){v+=step+Math.sin(i*1.7+seed)*step*.55+Math.cos(i*.6+seed)*step*.25;a.push(Math.round(v));}return a;}

// today: hourly bars (same data shape as the Home), the day stopped at 3 PM
var NOW=15,today=[],yday=[];
for(var i=0;i<24;i++){var b=Math.max(4,Math.round(70+Math.sin((i-9)/24*Math.PI*2)*-55+Math.cos(i*2.3)*28));yday.push(b);today.push(i<=NOW?Math.max(3,Math.round(b*(.8+Math.sin(i*1.3)*.35))):null);}
var mx=Math.max.apply(0,yday.concat(today.filter(function(v){return v!=null;}))),top=Math.ceil(mx/20)*20,sc=H/top,bw=21,bars='';
for(i=0;i<24;i++){var x=2+i*25,hy=yday[i]*sc,ht=today[i]==null?0:today[i]*sc;
  bars+='<rect x='+x+' y='+(H-hy).toFixed(1)+' width='+bw+' height='+hy.toFixed(1)+' rx=1.5 fill=#737373 fill-opacity=.22 />'+(ht?'<rect x='+(x+5)+' y='+(H-ht).toFixed(1)+' width='+(bw-10)+' height='+ht.toFixed(1)+' rx=1.5 fill=#0a0a0a />':'');}
var tSum=today.reduce(function(a,v){return a+(v||0);},0),ySum=yday.reduce(function(a,v){return a+v;},0);
var hx=['12 AM','6 AM','12 PM','6 PM'].map(function(l,j){return [l,(2+j*150+bw/2)/W*100];});
var c1='<div class="illu_product__ad tt-hm-c"><div class=tt-hm-t>AI answers mentioning you per hour</div>'+
  '<div class=tt-hm-big><b>'+n(tSum)+'</b></div>'+
  '<div class=tt-hm-g>'+yax(['0',String(top/2),String(top)])+'<div class=tt-hm-p>'+svg(bars)+'</div>'+xax(hx)+'</div></div>';

// last 30 days: brand mentions curve
var DAYS=30,cur=series(1640,12.6,1,DAYS),prev=series(1221,14.2,4,DAYS),lo=1000,hi=2200;
function Y(v){return H-(v-lo)/(hi-lo)*H;}function X(k){return k/(DAYS-1)*W;}
var cp=cur.map(function(v,k){return [X(k),Y(v)];}),pp=prev.map(function(v,k){return [X(k),Y(v)];});
var curve='<defs><linearGradient id=tt-hm-g x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color=#0a0a0a stop-opacity=.12 /><stop offset=1 stop-color=#0a0a0a stop-opacity=0 /></linearGradient></defs>'+
  '<path d="'+line(pp)+'" fill=none stroke=#737373 stroke-width=1.25 stroke-dasharray="3 3" opacity=.7 vector-effect=non-scaling-stroke />'+
  '<path d="'+line(cp)+'L600,200L0,200Z" fill=url(#tt-hm-g) />'+
  '<path d="'+line(cp)+'" fill=none stroke=#0a0a0a stroke-width=1.5 stroke-linejoin=round stroke-linecap=round vector-effect=non-scaling-stroke />';
var gain=cur[DAYS-1]-cur[0],pgain=prev[DAYS-1]-prev[0];
var dx=[['Oct 25',X(1)/W*100],['Nov 8',X(15)/W*100],['Nov 22',X(29)/W*100]];
var c2='<div class="illu_product__ad tt-hm-c"><div class=tt-hm-t>Brand mentions in AI answers</div>'+
  '<div class=tt-hm-big><b>'+n(cur[DAYS-1])+'</b><span class=tt-hm-up>+'+n(gain)+' in 30 days</span></div>'+

  '<div class=tt-hm-g>'+yax(['1,000','1,600','2,200'])+'<div class=tt-hm-p>'+gl()+svg(curve)+'</div>'+xax(dx)+'</div></div>';

// omnipresence: two numbers and the defense heatmap (16 weeks, today pulsing)
var WK=16,TD=4,cells='',act=0;
for(var w=0;w<WK;w++)for(var k=0;k<7;k++){var last=w===WK-1;
  if(last&&k>TD){cells+='<i class=tt-om-c data-f></i>';continue;}
  var r=Math.abs(Math.sin(w*12.9898+k*78.233)*43758.5453)%1,ramp=w/(WK-1),l=r<.18-ramp*.12?0:r<.5-ramp*.2?1:r<.78-ramp*.15?2:r<.93-ramp*.1?3:4;
  if(w<3)l=Math.min(l,1+(r>.7?1:0));if(l)act++;
  cells+='<i class=tt-om-c data-l='+l+(last&&k===TD?' data-now':'')+'></i>';}
var G='<svg viewBox="0 0 16 16" fill=none aria-hidden=true><path d="M2.6 11.4a5.6 5.6 0 1 1 10.8 0" stroke=currentColor stroke-width=1.4 stroke-linecap=round /><path d="M8 9.2l2.4-2.6" stroke=currentColor stroke-width=1.4 stroke-linecap=round /><circle cx=8 cy=9.4 r=1 fill=currentColor /></svg>';
var c3='<div class="illu_product__ad tt-hm-c tt-om"><div class=tt-om-h><span class=tt-om-hi>'+G+'Omnipresence</span><span class=tt-om-chip>+12 this pack</span></div>'+
  '<div class=tt-om-tl><div class=tt-om-t><span>Omnipresence index</span><b>87</b></div><div class=tt-om-t><span>Active defense days</span><b>'+act+'</b></div></div>'+
  '<div class=tt-om-hm>'+cells+'</div>'+
  '<div class=tt-om-lg><span>Less</span><i class=tt-om-c data-l=0></i><i class=tt-om-c data-l=1></i><i class=tt-om-c data-l=2></i><i class=tt-om-c data-l=3></i><i class=tt-om-c data-l=4></i><span>More</span></div></div>';

list.innerHTML='<div class=tt-hm-col>'+c1+c2+'</div><div class=tt-hm-col>'+c3+'</div>';

var st=d.createElement('style');st.textContent=
  '.ad_visual__btn .text-xs{white-space:nowrap}.tt-hm-niche{display:inline-flex;align-items:center;gap:.25em;font-size:.6875em;font-weight:500;line-height:1;white-space:nowrap}.tt-hm-niche svg{width:1em;height:1em}'+
  '.illu_product_ads__list:has(.tt-hm-col){column-count:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:.5em}'+
  '.tt-hm-col{display:flex;flex-direction:column;gap:.5em;min-width:0}.tt-hm-col .illu_product__ad{margin:0;gap:.4375em;font-variant-numeric:tabular-nums;color:#0a0a0a}'+
  '.tt-hm-t{font-size:.625em;font-weight:500;line-height:1.3;color:#737373}'+
  '.tt-hm-big{display:flex;flex-wrap:wrap;align-items:baseline;gap:.125em .4375em;margin-top:-.1875em}.tt-hm-big b{font-size:1.25em;font-weight:600;letter-spacing:-.025em;line-height:1.1}.tt-hm-big span{font-size:.5625em;font-weight:500;color:#737373}.tt-hm-big .tt-hm-up{color:#6d4fe0}'+
  '.tt-hm-lg{display:flex;flex-wrap:wrap;gap:.25em .625em;margin:0;padding:0;list-style:none;font-size:.5em;color:#737373}.tt-hm-lg li{display:flex;align-items:center;gap:.375em;white-space:nowrap}.tt-hm-lg em{font-style:normal;font-weight:500;color:#0a0a0a}'+
  '.tt-hm-sq{width:.75em;height:.75em;border-radius:.1875em;background:#0a0a0a}.tt-hm-sq.is-y{background:color-mix(in srgb,#737373 25%,transparent)}'+
  '.tt-hm-ln{width:1.125em;height:.125em;border-radius:1em;background:#0a0a0a}.tt-hm-ln.is-p{width:1.375em;opacity:.7;background:repeating-linear-gradient(90deg,#737373 0 .25em,transparent .25em .5em)}'+
  '.tt-hm-g{display:grid;grid-template-columns:auto 1fr;column-gap:.375em;margin-top:.125em}'+
  '.tt-hm-y{position:relative;font-size:.4375em;color:#737373}.tt-hm-y span{position:absolute;right:0;transform:translateY(-50%);line-height:1}.tt-hm-y .tt-hm-inv{position:static;visibility:hidden;transform:none}'+
  '.tt-hm-p{position:relative;height:4.25em}.tt-hm-p svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}'+
  '.tt-hm-gl{position:absolute;left:0;right:0;border-top:1px dashed #e5e5e5}'+
  '.tt-hm-x{position:relative;grid-column:2;height:.4375em;margin-top:.4375em;font-size:.4375em;color:#737373}.tt-hm-x span{position:absolute;top:0;line-height:1;white-space:nowrap}'+
  // omnipresence
  '.tt-om{gap:.625em!important}'+
  '.tt-om-h{display:flex;align-items:center;justify-content:space-between;gap:.375em}.tt-om-hi{display:inline-flex;align-items:center;gap:.3125em;font-size:.6875em;font-weight:500;white-space:nowrap}.tt-om-hi svg{width:1.1em;height:1.1em;color:#737373}'+
  '.tt-om-chip{font-size:.5em;font-weight:500;white-space:nowrap;padding:.25em .5em;border-radius:99em;color:#6d4fe0;background:color-mix(in srgb,'+V+' 12%,transparent)}'+
  '.tt-om-tl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.375em}'+
  '.tt-om-t{padding:.375em .5em;border-radius:.4375em;border:1px solid color-mix(in srgb,#e5e5e5 70%,transparent);min-width:0}'+
  '.tt-om-t span{display:block;font-size:.5em;line-height:1.3;color:#737373;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tt-om-t b{display:block;font-size:.875em;line-height:1.3;font-weight:600}'+
  '.tt-om-hm{display:grid;grid-template-rows:repeat(7,auto);grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:.1875em}'+
  '.tt-om-c{display:block;aspect-ratio:1;border-radius:.1875em;background:#f5f5f5}'+
  '.tt-om-c[data-l="1"]{background:color-mix(in oklab,'+V+' 22%,#fff)}.tt-om-c[data-l="2"]{background:color-mix(in oklab,'+V+' 48%,#fff)}'+
  '.tt-om-c[data-l="3"]{background:color-mix(in oklab,'+V+' 74%,#fff)}.tt-om-c[data-l="4"]{background:'+V+'}.tt-om-c[data-f]{visibility:hidden}'+
  '.tt-om-c[data-now]{box-shadow:0 0 0 1.5px #fff,0 0 0 2.5px '+V+';animation:tt-om-p 2.4s ease-in-out infinite}@keyframes tt-om-p{50%{box-shadow:0 0 0 1.5px #fff,0 0 0 2.5px color-mix(in srgb,'+V+' 25%,transparent)}}'+
  '.tt-om-lg{display:flex;align-items:center;justify-content:flex-end;gap:.1875em;font-size:.5em;color:#737373}.tt-om-lg .tt-om-c{width:1.1em}.tt-om-lg span{margin:0 .25em}'+
  '@media (prefers-reduced-motion:reduce){.tt-om-c[data-now]{animation:none}}';
d.head.appendChild(st);
})();
