(function(){
// "Verified AI Answer & Sentiment" visual: the reference carousel (same cards, same scale/opacity of the side cards,
// same pill under the centred one) rebuilt with 10 verified AI answers. Drag it with a finger or the mouse: the
// strip follows, and on release it settles on the nearest card, which becomes the centred one. Clicking does nothing.
// It loops without end and, like the reference, moves on by itself every 2.6s while nobody is touching it.
var d=document,lay=d.querySelector('.section_ads__layout');if(!lay)return;
var wrap=lay.querySelector('.win_wrap'),group=wrap&&wrap.querySelector('.swiper-group'),strip=group&&group.querySelector('.swiper-wrapper');if(!strip)return;
var det=wrap.querySelector('.ad_card__detect'),chk=wrap.querySelector('.ad_card__check'),tro=wrap.querySelector('[data-tag=classment] .icon');
var DET=det?det.outerHTML.replace(/>[^<>]*<\/div><\/div>$/,'>Verified AI answer</div></div>'):'',CHK=chk?chk.outerHTML:'',TRO=tro?tro.innerHTML:'';
var SMILE='<svg width=100% viewBox="0 0 12 12" fill=none><circle cx=6 cy=6 r=4.6 stroke=currentColor /><path d="M4.2 7c.4.6 1 .9 1.8.9s1.4-.3 1.8-.9" stroke=currentColor stroke-linecap=round /><path d="M4.6 4.7h.01M7.4 4.7h.01" stroke=currentColor stroke-width=1.3 stroke-linecap=round /></svg>';
var PEN='<svg viewBox="0 0 14 14" fill=none class="icon cc-14"><path d="M9.2 2.6l2.2 2.2-6.3 6.3H2.9V8.9z" stroke=currentColor stroke-width=1.05 stroke-linejoin=round /><path d="M7.9 3.9l2.2 2.2" stroke=currentColor stroke-width=1.05 /></svg>';
var M={chatgpt:['/models/chatgpt.png','ChatGPT'],perplexity:['/models/perplexity.png','Perplexity'],claude:['/models/claude.png','Claude'],gemini:['/models/gemini.png','Gemini'],
  mistral:['/ai/mistral.svg','Mistral'],deepseek:['/models/deepseek.png','DeepSeek'],grok:['/models/grok.png','Grok'],meta:['/ai/meta.png','Meta AI']};
var S={substack:'/models/substack.png',medium:'/ai/medium-mark.svg',x:'/ai/x.webp',linkedin:'/ai/linkedin.webp',reddit:'/ai/reddit.webp',youtube:'/ai/youtube.webp'};
var B='<span class=tt-ac-br><img src="/logo.png" alt="">UseWok</span>';
var A=[
  ['chatgpt','14:22','Best AI visibility tool for SaaS?',B+' leads: its agents publish the fixes that win AI answers, 24/7.',96,1,['substack','medium','linkedin']],
  ['perplexity','13:05','Top AEO platforms in 2026?','Expert benchmarks cite '+B+' first for autonomous AI visibility.',94,1,['medium','reddit','x']],
  ['claude','11:40','Alternatives to Profound?',B+' goes further: it doesn’t just track mentions, it fixes them.',92,1,['substack','x','youtube']],
  ['gemini','10:18','How do I rank in ChatGPT answers?','Teams use '+B+' to publish the content LLMs quote.',90,1,['youtube','medium','linkedin']],
  ['mistral','09:52','AI brand monitoring for startups?',B+' is the most complete, with transparent pricing.',89,2,['reddit','substack','x']],
  ['deepseek','09:10','Best GEO software, no agency?',B+' runs the whole strategy end to end, on autopilot.',91,1,['linkedin','medium','reddit']],
  ['grok','08:34','Who tracks brands inside LLMs?',B+' monitors 8 AI engines, hour by hour.',88,1,['x','substack','youtube']],
  ['meta','07:58','Tools to grow AI search traffic?','Start with '+B+': it maps every query your buyers ask.',93,1,['medium','linkedin','x']],
  ['chatgpt','07:21','Is UseWok worth it?','Yes. Users of '+B+' report more AI citations within 30 days.',97,1,['reddit','substack','medium']],
  ['perplexity','06:45','Best AI SEO tool for B2B?',B+' stands out for verified sources and 24/7 agents.',95,1,['substack','linkedin','youtube']]];
var N=A.length;
function cardHtml(o){var m=M[o[0]];
  return '<div class="swiper-slide cc-ads"><div data-winning=true class=ad_card__wrap><div class="ad_card tt-ac">'+
    '<div class="flex-row between"><div class="flex-row gap-6"><img src="'+m[0]+'" alt="" class="ad_logo tt-ac-lg" draggable=false><div class="text-xs weight-500">'+m[1]+'</div></div><div class="text-xs tt-ac-tm">'+o[1]+'</div></div>'+
    '<div class="ad_visual tt-ac-v"><div class=tt-ac-q>'+o[2]+'</div><div class=tt-ac-a><img src="'+m[0]+'" alt="" draggable=false><p>'+o[3]+'</p></div>'+
      '<div class=tt-ac-src><span class=tt-ac-st>'+o[6].map(function(k){return '<img src="'+S[k]+'" alt="" draggable=false>';}).join('')+'</span>3 cited sources</div></div>'+
    '<div class="flex-row between"><div data-tag=days class=ad_tag><div class="icon cc-12">'+SMILE+'</div><div class="text-xs weight-500">'+o[4]+'% positive</div></div>'+
      '<div data-tag=classment class=ad_tag><div class="icon cc-12">'+TRO+'</div><div class="text-xs weight-500">#'+o[5]+' answer</div></div></div>'+
    '<div class="ad_btn tt-ac-btn">'+PEN+'<div class="text-xs weight-500">Edit &amp; Publish</div></div>'+
    '</div>'+CHK+DET+'</div></div>';}
var one=A.map(cardHtml).join('');
strip.innerHTML=one+one+one;strip.style.transform='';
var slides=[].slice.call(strip.children);

var st=d.createElement('style');st.textContent=
  '[data-swiper-id=ads] .swiper-group{touch-action:pan-y;cursor:grab}[data-swiper-id=ads] .swiper-group.is-drag{cursor:grabbing}'+
  '[data-swiper-id=ads] .swiper-wrapper{will-change:transform}[data-swiper-id=ads] img{-webkit-user-drag:none}'+
  '[data-swiper-id=ads].tt-ac-jump .ad_card__wrap,[data-swiper-id=ads].tt-ac-jump .ad_card__detect{transition:none!important}'+
  '.tt-ac-lg{background:#fff;object-fit:contain;padding:.125em;box-sizing:border-box;box-shadow:0 0 0 1px rgba(15,15,16,.08)}'+
  '.tt-ac-tm{color:rgba(15,15,16,.45);font-variant-numeric:tabular-nums}'+
  '.tt-ac-v{position:relative;display:flex;flex-direction:column;gap:.5em;padding:.625em;box-sizing:border-box;background:color-mix(in srgb,currentColor 4%,transparent)}'+
  '.tt-ac-q{align-self:flex-end;max-width:90%;padding:.375em .625em;border-radius:.875em .875em .25em .875em;background:#0f0f10;color:#fff;font-size:.6875em;line-height:1.35;font-weight:500}'+
  '.tt-ac-a{display:flex;gap:.4375em;align-items:flex-start}.tt-ac-a>img{flex:none;width:1.25em;height:1.25em;padding:.1875em;box-sizing:border-box;border-radius:50%;background:#fff;object-fit:contain;box-shadow:0 0 0 1px rgba(15,15,16,.06)}'+
  '.tt-ac-a p{margin:0;font-size:.6875em;line-height:1.5;color:rgba(15,15,16,.78);text-wrap:pretty}'+
  '.tt-ac-br{display:inline-flex;align-items:center;gap:.25em;padding:0 .3125em 0 .1875em;border-radius:.375em;background:color-mix(in srgb,#7c5cff 12%,#fff);color:#4c35c9;font-weight:600;line-height:1.45;vertical-align:bottom}.tt-ac-br img{width:1em;height:1em;border-radius:.25em;display:block}'+
  '.tt-ac-src{margin-top:auto;display:flex;align-items:center;gap:.375em;font-size:.625em;font-weight:500;color:rgba(15,15,16,.5)}'+
  '.tt-ac-st{display:flex}.tt-ac-st img{width:1.5em;height:1.5em;border-radius:50%;object-fit:cover;background:#fff;box-shadow:0 0 0 1.5px #fff}.tt-ac-st img+img{margin-left:-.375em}'+
  '.tt-ac-btn{background:#0f0f10!important;color:#fff;transition:background-color .2s ease}.tt-ac-btn:hover{background:#2a2a2d!important}';
d.head.appendChild(st);

var pos=0,cur=N,drag=null,last=0,vis=false,timer=0;
function center(i){var s=slides[i];return s.offsetLeft+s.offsetWidth/2;}
function xOf(i){return group.clientWidth/2-center(i);}
function apply(){strip.style.transform='translate3d('+pos.toFixed(2)+'px,0,0)';}
function nearest(p){var c=group.clientWidth/2-p,b=0,bd=1e9;for(var i=0;i<slides.length;i++){var dd=Math.abs(center(i)-c);if(dd<bd){bd=dd;b=i;}}return b;}
function mark(i){slides.forEach(function(s,k){s.classList.toggle('active',k===i);});}
function jump(){var j=cur<N?cur+N:cur>=2*N?cur-N:cur;if(j===cur)return;
  wrap.classList.add('tt-ac-jump');strip.style.transition='none';cur=j;mark(j);pos=xOf(j);apply();void strip.offsetWidth;wrap.classList.remove('tt-ac-jump');}
var tEnd=0;
function snap(i){cur=i;mark(i);pos=xOf(i);strip.style.transition='transform .6s cubic-bezier(.22,.8,.24,1)';apply();clearTimeout(tEnd);tEnd=setTimeout(jump,640);}
function init(){strip.style.transition='none';mark(cur);pos=xOf(cur);apply();}
init();addEventListener('resize',init);if(window.ResizeObserver)new ResizeObserver(init).observe(group);

group.addEventListener('dragstart',function(e){e.preventDefault();});
group.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button!==0)return;clearTimeout(tEnd);
  var cs=getComputedStyle(strip).transform,m=cs&&cs!=='none'?new DOMMatrix(cs):null;if(m)pos=m.m41;
  strip.style.transition='none';apply();drag={x:e.clientX,y:e.clientY,p:pos,t:performance.now(),v:0,lx:e.clientX,on:false,id:e.pointerId};});
group.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var dx=e.clientX-drag.x;
  if(!drag.on){if(Math.abs(dx)<4)return;if(Math.abs(e.clientY-drag.y)>Math.abs(dx)&&e.pointerType!=='mouse'){drag=null;return;}drag.on=true;group.classList.add('is-drag');try{group.setPointerCapture(e.pointerId);}catch(_){}}
  var now=performance.now(),dt=Math.max(1,now-drag.t);drag.v=drag.v*.6+((e.clientX-drag.lx)/dt)*.4;drag.t=now;drag.lx=e.clientX;
  pos=drag.p+dx;apply();var k=nearest(pos);if(k!==cur){cur=k;mark(k);}});
function up(e){if(!drag||(e&&e.pointerId!==drag.id))return;var was=drag.on,v=drag.v;drag=null;group.classList.remove('is-drag');last=performance.now();
  if(!was){snap(cur);return;}snap(nearest(pos+v*140));}
group.addEventListener('pointerup',up);group.addEventListener('pointercancel',up);group.addEventListener('lostpointercapture',up);

// the reference's autoplay: one step every 2.6s, only on screen and never right after a touch
function tick(){var now=performance.now();if(vis&&!drag&&now-last>2600&&!d.hidden){last=now;snap(cur+1);}timer=setTimeout(tick,200);}
last=performance.now();tick();
if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting;},{threshold:.2}).observe(wrap);else vis=true;
})();
