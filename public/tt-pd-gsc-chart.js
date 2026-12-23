(function(){
// Search data › the main chart: clicks (light blue) and impressions (violet), each on its own scale, drawn as the
// Defense chart draws its citation curve (smooth line over a soft area). Hover shows the day in the app's dark card.
if(window.ttGscChart)return;
var d=document,uid=0;
function fmt(n){n=+n||0;return n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(Math.round(n));}
function nice(v){if(v<=4)return 4;var p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
function curve(P){if(P.length<2)return P.length?'M'+P[0][0]+','+P[0][1]:'';var n=P.length,m=[],dk=[],i;
  for(i=0;i<n-1;i++)dk.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));
  m[0]=dk[0];m[n-1]=dk[n-2];for(i=1;i<n-1;i++)m[i]=dk[i-1]*dk[i]<=0?0:(dk[i-1]+dk[i])/2;
  for(i=0;i<n-1;i++){if(dk[i]===0){m[i]=m[i+1]=0;continue;}var a=m[i]/dk[i],b=m[i+1]/dk[i],h=a*a+b*b;if(h>9){var t=3/Math.sqrt(h);m[i]=t*a*dk[i];m[i+1]=t*b*dk[i];}}
  var s='M'+P[0][0].toFixed(2)+','+P[0][1].toFixed(2);for(i=0;i<n-1;i++){var dx=(P[i+1][0]-P[i][0])/3;
    s+='C'+(P[i][0]+dx).toFixed(2)+','+(P[i][1]+m[i]*dx).toFixed(2)+','+(P[i+1][0]-dx).toFixed(2)+','+(P[i+1][1]-m[i+1]*dx).toFixed(2)+','+P[i+1][0].toFixed(2)+','+P[i+1][1].toFixed(2);}
  return s;}
function day(s,long){var t=new Date(s+'T00:00:00Z');return t.toLocaleDateString('en-US',long?{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}:{month:'short',day:'numeric',timeZone:'UTC'});}
var SER=[['impressions','Impressions','--gsc-i'],['clicks','Clicks','--gsc-c']];
function draw(el,days,show){var W=el.clientWidth;if(!W)return;var id='gsc'+(++uid),H=Math.round(Math.max(240,Math.min(320,W*.3))),l=46,r=W-46,top=14,base=H-30,n=days.length;
  if(!n){el.innerHTML='<p class=tt-gsc-none>No search data for this period yet.</p>';return;}
  var X=function(i){return n<2?(l+r)/2:l+(r-l)*i/(n-1);},mx={};
  SER.forEach(function(s){mx[s[0]]=nice(Math.max.apply(null,days.map(function(x){return x[s[0]];}))*1.08);});
  var g='';[0,.25,.5,.75,1].forEach(function(f,i){var y=(base-(base-top)*f).toFixed(1);g+='<line x1='+l+' x2='+r+' y1='+y+' y2='+y+(i?' stroke-dasharray="2 4"':'')+' />'+
    (show.clicks?'<text x='+(l-10)+' y='+y+' text-anchor=end dominant-baseline=central class=c>'+fmt(mx.clicks*f)+'</text>':'')+(show.impressions?'<text x='+(r+10)+' y='+y+' dominant-baseline=central class=i>'+fmt(mx.impressions*f)+'</text>':'');});
  var every=Math.max(1,Math.ceil(n/Math.max(2,Math.floor((r-l)/76))));days.forEach(function(x,i){if((n-1-i)%every===0)g+='<text x='+X(i).toFixed(1)+' y='+(H-8)+' text-anchor=middle>'+day(x.d)+'</text>';});
  var svg='<svg width='+W+' height='+H+' viewBox="0 0 '+W+' '+H+'" role=img aria-label="Clicks and impressions per day"><defs>'+SER.map(function(s){return '<linearGradient id='+id+s[0]+' x1=0 y1=0 x2=0 y2=1><stop offset=0 style="stop-color:var('+s[2]+');stop-opacity:.34" /><stop offset=.45 style="stop-color:var('+s[2]+');stop-opacity:.1" /><stop offset=1 style="stop-color:var('+s[2]+');stop-opacity:0" /></linearGradient>';}).join('')+'</defs><g class=tt-gsc-ax>'+g+'</g>';
  SER.forEach(function(s){if(!show[s[0]])return;var P=days.map(function(x,i){return [X(i),base-(base-top)*x[s[0]]/mx[s[0]]];}),c=curve(P);
    svg+='<path d="'+c+'L'+P[n-1][0].toFixed(2)+','+base+'L'+P[0][0].toFixed(2)+','+base+'Z" fill="url(#'+id+s[0]+')" />'+(n>1?'<path class=tt-gsc-ln d="'+c+'" style="stroke:var('+s[2]+')" />':'');});
  svg+='<line class=tt-gsc-xh x1=0 x2=0 y1='+top+' y2='+base+' /><circle class="tt-gsc-dot i" r=4.5 /><circle class="tt-gsc-dot c" r=4.5 /></svg>';
  el.innerHTML=svg+'<div class=tt-gsc-tip role=tooltip></div>';var sv=el.firstChild,tip=el.lastChild,xh=sv.querySelector('.tt-gsc-xh'),hd={i:sv.querySelector('.tt-gsc-dot.i'),c:sv.querySelector('.tt-gsc-dot.c')};
  function hide(){el.removeAttribute('data-hov');}
  sv.onpointermove=function(e){var rc=sv.getBoundingClientRect(),x=e.clientX-rc.left;if(x<l-8||x>r+8){hide();return;}var i=Math.max(0,Math.min(n-1,Math.round(n<2?0:(x-l)/(r-l)*(n-1)))),v=days[i],px=X(i);
    xh.setAttribute('x1',px);xh.setAttribute('x2',px);
    [['i','impressions'],['c','clicks']].forEach(function(k){var on=show[k[1]];hd[k[0]].style.display=on?'':'none';if(on){hd[k[0]].setAttribute('cx',px);hd[k[0]].setAttribute('cy',base-(base-top)*v[k[1]]/mx[k[1]]);}});
    tip.innerHTML='<b>'+day(v.d,1)+'</b><span><i class=c></i>Clicks<em>'+v.clicks.toLocaleString('en-US')+'</em></span><span><i class=i></i>Impressions<em>'+v.impressions.toLocaleString('en-US')+'</em></span><span><i></i>CTR<em>'+(v.impressions?(v.clicks/v.impressions*100).toFixed(1):'0.0')+'%</em></span>';
    el.setAttribute('data-hov','');var tw=tip.offsetWidth,lx=px+14;if(lx+tw>W)lx=px-tw-14;tip.style.left=Math.max(0,lx)+'px';tip.style.top=top+'px';};
  sv.onpointerleave=hide;}
window.ttGscChart={draw:draw,fmt:fmt};
})();
