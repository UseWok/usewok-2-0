(function(){
// "The powerful AI engine" visual: the original radar markup and styles (so it sits exactly as in the reference on
// phone, tablet and desktop), with the 9 AI logos turning clockwise and a "New successful brand found" event every 3.906s.
var d=document,g=d.querySelector('[data-radar=group].radar_wrap');if(!g)return;
var SPEED=16,T0=1.5,P=3.906,BG_ON=1.45,TOAST_ON=1.3;
// outer ring first, as in the markup
var LOGOS=[['nvidia','meta','xiaomi'],['perplexity','grok','deepseek'],['chatgpt','gemini','claude']],OFF=[0,40,80];
var SRC={chatgpt:'/models/chatgpt.png',gemini:'/models/gemini.png',claude:'/models/claude.png',perplexity:'/models/perplexity.png',grok:'/models/grok.png',deepseek:'/models/deepseek.png',nvidia:'/ai/nvidia.png',meta:'/ai/meta.png',xiaomi:'/ai/xiaomi.png'};
var SEQ=['chatgpt','meta','deepseek','gemini','deepseek','chatgpt','nvidia','perplexity','meta','deepseek','xiaomi','grok','perplexity','claude','perplexity','claude','nvidia','perplexity','nvidia','claude','meta','grok'];
var st=d.createElement('style');st.textContent=
'[data-radar=group] .radar_logo img.tt-rd-l{width:54%;height:54%;object-fit:contain;border-radius:0!important}'+
'[data-radar=group] .radar_logo[data-k=xiaomi] img.tt-rd-l,[data-radar=group] .radar_logo[data-k=meta] img.tt-rd-l{width:58%;height:58%}'+
'[data-radar=group] .radar_main__inner img{width:56%;height:56%;object-fit:contain}'+
// on its way out the toast rises and fades, then waits below, out of sight, for the next event
'[data-radar=group] .radar_toast[data-radar=toast][data-state=leaving]{opacity:0;filter:blur(4px);transform:translateY(-100%) scale(.9)}'+
'[data-radar=group] .radar_toast[data-radar=toast][data-state=reset]{transition:none}';
d.head.appendChild(st);

// purple success glow instead of the reference green
[].forEach.call(g.querySelectorAll('.radar_bg__success'),function(e){e.style.background='radial-gradient(57% 57% at 50% 0%,rgba(124,92,255,.08) 0%,rgba(124,92,255,0) 100%)';});
var core=g.querySelector('.radar_main__inner');if(core)core.innerHTML='<img src="/ai/core.png" alt="" decoding=async>';
var list=[],bs={};
[].forEach.call(g.querySelectorAll('.radar_item'),function(it,i){[].forEach.call(it.querySelectorAll('.radar_circle'),function(c,n){var k=LOGOS[i]&&LOGOS[i][n];if(!k)return;
  var lg=c.querySelector('.radar_logo'),im=lg.querySelector('img');lg.setAttribute('data-k',k);lg.setAttribute('data-state','inactive');
  im.removeAttribute('style');im.removeAttribute('loading');im.className='tt-rd-l';im.alt='';im.src=SRC[k];
  bs[k]=lg;list.push({c:c,l:lg,a:OFF[i]+n*120});});});
var bgs=g.querySelectorAll('[data-radar=bg]'),ok=g.querySelectorAll('[data-radar=success]'),toastEl=g.querySelector('[data-radar=toast]');
function set(els,v){[].forEach.call(els,function(e){e.setAttribute('data-state',v);});}
set(bgs,'active');set(ok,'inactive');if(toastEl)toastEl.setAttribute('data-state','inactive');

var start=performance.now(),vis=true,raf=0,sel=null,on=null,toast=null,tT=0;
function frame(now){raf=0;var t=(now-start)/1000;
  // each circle turns, its logo turns back so it stays level
  for(var i=0;i<list.length;i++){var a=(list[i].a+SPEED*t).toFixed(2);list[i].c.style.transform='rotate('+a+'deg)';list[i].l.style.transform='rotate('+(-a)+'deg)';}
  var u=t-T0,k=Math.floor(u/P),l=u-k*P,o=u>=0&&l<BG_ON,ts=u>=0&&l<TOAST_ON,who=u>=0?SEQ[k%SEQ.length]:null;
  if(o!==on){on=o;set(bgs,o?'inactive':'active');set(ok,o?'active':'inactive');}
  if(ts!==toast){toast=ts;if(toastEl){clearTimeout(tT);if(ts)toastEl.setAttribute('data-state','active');
    else{toastEl.setAttribute('data-state','leaving');tT=setTimeout(function(){toastEl.setAttribute('data-state','reset');void toastEl.offsetWidth;toastEl.setAttribute('data-state','inactive');},700);}}}
  var want=o?bs[who]:null;if(want!==sel){if(sel)sel.setAttribute('data-state','inactive');sel=want;if(sel)sel.setAttribute('data-state','active');}
  if(vis)raf=requestAnimationFrame(frame);}
raf=requestAnimationFrame(frame);
// off screen nothing is drawn; the clock keeps running
if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(frame);}).observe(g);
})();
