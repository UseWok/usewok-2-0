(function(){
// BrandTracker, first tab: "Autonomous Strategy & 24/7 Erosion Defense". The reference chart redrawn from its own
// geometry (849x400 drawing, same curve, bars, guides, labels, stems and markers), scaled as one picture so it is
// identical on desktop, tablet and phone. Fully static.
var d=document,s=d.currentScript,lay=s&&s.closest('[data-tabs-id=brandtracker]'),pane=lay&&lay.querySelector('.brand_pane[data-tabs-status=active]');if(!pane)return;
var B='#a594ff',O='#e78468';
var LINE='M56.41,161.42C64.69,162.59,72.97,163.76,81.25,168.44C89.52,173.12,97.80,204.20,106.08,207.55C114.36,210.89,122.63,212.56,130.91,212.56C139.19,212.56,147.47,212.56,155.75,212.56C164.02,212.56,172.30,213.56,180.58,213.56C188.86,213.56,197.13,158.08,205.41,129.33C213.69,100.58,221.97,41.09,230.25,41.09C238.52,41.09,246.80,48.44,255.08,63.15C263.36,77.86,271.63,113.62,279.91,138.36C288.19,163.09,296.47,211.56,304.75,211.56C313.02,211.56,321.30,103.26,329.58,103.26C337.86,103.26,346.13,161.59,354.41,181.47C362.69,201.36,370.97,213.90,379.25,222.59C387.52,231.28,395.80,234.96,404.08,235.62C412.36,236.29,420.63,236.63,428.91,236.63C437.19,236.63,445.47,234.62,453.75,230.61C462.02,226.60,470.30,212.56,478.58,212.56C486.86,212.56,495.13,232.62,503.41,232.62C511.69,232.62,519.97,224.26,528.25,218.58C536.52,212.89,544.80,198.52,553.08,198.52C561.36,198.52,569.63,209.89,577.91,212.56C586.19,215.23,594.47,213.90,602.75,216.57C611.02,219.25,619.30,233.95,627.58,239.64C635.86,245.32,644.13,250.67,652.41,250.67C660.69,250.67,668.97,214.57,677.25,214.57C685.52,214.57,693.80,234.45,702.08,242.64C710.36,250.83,718.63,263.70,726.91,263.70C735.19,263.70,743.47,249.66,751.75,249.66';
var AREA=LINE+'C760.02,249.66,768.30,278.24,776.58,306.82L776.58,370L56.41,370Z';
// bars: left x, top (19 wide, 5 radius, base 370)
var BARS=[[46.48,279.5],[71.31,228.34],[96.14,279.5],[170.64,189],[319.65,318.84,1],[369.31,279.5],[468.65,318.84],[518.31,279.5],[716.98,228.34],[741.81,318.84]];
// sources won (top row, on stems) and AI agents acting on the curve
var SRC=[[195.42,129.34,'g','Google'],[220.25,41.09,'/ai/x.webp','X'],[319.58,103.26,'/ai/medium-mark.svg','Medium']];
var ACT=[[196.92,116.84,17,'/models/chatgpt.png'],[245.08,53.15,20,'/models/claude.png'],[294.75,201.56,20,'/models/gemini.png'],[394.08,225.63,20,'/models/perplexity.png'],
  [468.58,202.57,20,'/models/deepseek.png'],[567.92,202.57,20,'/ai/meta.png'],[692.08,232.65,20,'/models/grok.png']];
var GG='<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>';

function bar(x,y,flat){return flat?'M'+x+',370V'+y+'H'+(x+19)+'V370Z':'M'+x+',370V'+(y+5)+'Q'+x+','+y+' '+(x+5)+','+y+'H'+(x+14)+'Q'+(x+19)+','+y+' '+(x+19)+','+(y+5)+'V370Z';}
function t(x,y,v,a){return '<text x='+x+' y='+y+' '+a+'>'+v+'</text>';}
var g='';
[370,294.79,219.58,144.38].forEach(function(y){g+='<line x1=44 x2=789 y1='+y+' y2='+y+' stroke=#e5e5e5 stroke-dasharray="3 3" />';});
g+='<line x1=44 x2=789 y1=370 y2=370 stroke=#e5e5e5 />';
['25 Oct','29 Oct','02 Nov','06 Nov','10 Nov','14 Nov','18 Nov','22 Nov'].forEach(function(v,i){g+=t((56.42+99.33*i).toFixed(2),390,v,'text-anchor=middle');});
[[370,'0'],[294.79,'75'],[219.58,'150'],[144.38,'230'],[22,'360']].forEach(function(a){g+=t(36,a[0],a[1],'text-anchor=end dominant-baseline=central');});
[[370,'0'],[279.2,'5'],[188.39,'10']].forEach(function(a){g+=t(797,a[0],a[1],'');});

var svg='<svg class=tt-er viewBox="0 0 849 400" aria-hidden=true><defs><linearGradient id=tt-er-g x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color='+B+' stop-opacity=.5 /><stop offset=.2 stop-color='+B+' stop-opacity=.25 /><stop offset=.4 stop-color='+B+' stop-opacity=.1 /><stop offset=.5 stop-color='+B+' stop-opacity=.05 /><stop offset=1 stop-color='+B+' stop-opacity=0 /></linearGradient>'+
  SRC.map(function(o,i){return '<clipPath id=tt-er-s'+i+'><rect x='+o[0]+' y=8 width=20 height=20 rx=4 /></clipPath>';}).join('')+
  ACT.map(function(a,i){return '<clipPath id=tt-er-a'+i+'><circle cx='+(a[0]+a[2]/2)+' cy='+(a[1]+a[2]/2)+' r='+(a[2]/2)+' /></clipPath>';}).join('')+'</defs>'+
  '<g class=tt-er-t>'+g+'</g>'+
  '<path d="'+AREA+'" fill="url(#tt-er-g)" />'+
  '<path d="'+LINE+'" fill=none stroke='+B+' stroke-width=3 stroke-linecap=round />'+
  '<path d="M751.75,249.66L776.58,306.82" fill=none stroke='+B+' stroke-width=3 stroke-dasharray="4 8" stroke-linecap=round />'+
  '<circle cx=776.58 cy=306.82 r=2 fill='+B+' /><circle class=tt-er-p cx=776.58 cy=306.82 r=4 fill='+B+' />'+
  // the bar still awaiting review, stacked on its day
  '<path d="'+bar(319.65,267.69)+'" fill=#fff /><g opacity=.75><path d="'+bar(319.65,267.69)+'" fill='+O+' fill-opacity=.25 />'+
  '<path d="M320.65,318.84V272.69Q320.65,268.69 324.65,268.69H333.65Q337.65,268.69 337.65,272.69V318.84" fill=none stroke='+O+' stroke-width=1.5 stroke-dasharray=3,2 opacity=.6 /></g>'+
  BARS.map(function(b){return '<path d="'+bar(b[0],b[1],b[2])+'" fill='+O+' />';}).join('')+
  SRC.map(function(o,i){var c=o[0]+10;return '<line x1='+c+' x2='+c+' y1=28 y2='+o[1]+' stroke=#000 stroke-opacity=.12 />'+
    (o[2]==='g'?'<rect x='+o[0]+' y=8 width=20 height=20 rx=4 fill=#fff /><svg x='+(o[0]+2)+' y=10 width=16 height=16 viewBox="0 0 48 48">'+GG+'</svg>'
      :'<image href="'+o[2]+'" x='+o[0]+' y=8 width=20 height=20 preserveAspectRatio="xMidYMid slice" clip-path=url(#tt-er-s'+i+') />');}).join('')+
  ACT.map(function(a,i){var r=a[2]/2,cx=a[0]+r,cy=a[1]+r,p=a[2]*.2;return '<g clip-path=url(#tt-er-a'+i+')><circle cx='+cx+' cy='+cy+' r='+r+' fill=#fff />'+
    '<image href="'+a[3]+'" x='+(a[0]+p)+' y='+(a[1]+p)+' width='+(a[2]-2*p)+' height='+(a[2]-2*p)+' preserveAspectRatio="xMidYMid meet" /></g>'+
    '<circle cx='+cx+' cy='+cy+' r='+(r-.25)+' fill=none stroke=#000 stroke-opacity=.1 stroke-width=.5 />';}).join('')+'</svg>';

var st=d.createElement('style');st.textContent=
  '.tt-er{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}'+
  '.tt-er-t text{font-size:12px;fill:#595451;opacity:.6}'+
  '.tt-er-p{animation:tt-er-p 2s cubic-bezier(.4,0,.6,1) infinite}@keyframes tt-er-p{50%{opacity:.5}}'+
  '@media (prefers-reduced-motion:reduce){.tt-er-p{animation:none}}';
d.head.appendChild(st);
pane.removeAttribute('data-chart-hover');
pane.innerHTML=svg;
})();
