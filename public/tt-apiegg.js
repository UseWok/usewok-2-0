(function(){
// Last section ("Ask your AI"): brand logo in the prompt field, two agent cursors (the same as "Live Calendar &
// Tactical Dispatch"). The Marketer agent rests next to "Execute on Autopilot". The Writer agent types a real question
// letter by letter, glides to the send button, clicks it: the question blurs away, the answer cards come in, and he
// starts again with the next question, in a loop. Its pointer moves on a spring, so every move is smooth.
// Also: the Ryze card in the answers, and the "Works with" logos floating.
var d=document,g=d.querySelector('[data-api=group].api_wrap');if(!g)return;
var sec=g.closest('section');
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;

var pd=sec.querySelector('.section_header__row .p_wrap p');
if(pd)pd.innerHTML='Ask your AI any question for deep, precise answers on <span class=text-a50>citations</span>, <span class=text-a50>competitor erosion</span>, and everything else that UseWok tracks.';
var bt=sec.querySelector('.section_header__row .btn_text_span');if(bt)bt.textContent='Execute on Autopilot';

// brand logo in the field's tag
var tl=g.querySelector('.api_tag_logo');if(tl){tl.innerHTML='<img src="/logo.png" alt="" draggable=false>';tl.classList.add('tt-eg-logo');}

// Ryze in place of Glow Recipe
[].forEach.call(g.querySelectorAll('[data-api=card]'),function(c){var nm=c.querySelector('.text-mini.weight-500');if(!nm||nm.textContent.trim()!=='Glow Recipe')return;
  nm.textContent='Ryze';var lo=c.querySelector('.ad_logo');if(lo){lo.removeAttribute('style');lo.src='/brands/ryze.png';lo.alt='';lo.classList.add('tt-eg-rzl');}
  var vi=c.querySelector('.ad_visual img');if(vi){vi.removeAttribute('srcset');vi.src='/brands/ryze.png';vi.alt='Ryze mushroom coffee';vi.classList.add('tt-eg-rzv');}});

var ARROW='<svg viewBox="0 0 24 24" aria-hidden=true><path d="M4.5 2.8v16.4c0 .5.6.8 1 .4l3.7-3.5 2.6 5.6c.2.4.6.5 1 .4l1.8-.8c.4-.2.5-.6.4-1l-2.6-5.5h5.1c.5 0 .8-.6.4-1L5.5 2.4c-.4-.4-1-.1-1 .4z" fill="#0f0f10" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
var HAND='<svg viewBox="0 0 24 24" aria-hidden=true><path d="M9.4 3.4a1.55 1.55 0 0 1 3.1 0v6.2h.15a1.5 1.5 0 0 1 2.85.5v.45a1.5 1.5 0 0 1 2.85.6v.55a1.5 1.5 0 0 1 2.75.85v3.9c0 3.5-2.55 6.25-6.05 6.25h-1.6c-1.95 0-3.45-.75-4.7-2.3l-3.9-4.8a1.6 1.6 0 0 1 .2-2.25 1.6 1.6 0 0 1 2.2.15l2.15 2.25z" fill="#0f0f10" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M12.5 10v3.6M15.5 10.6v3M18.35 11.75v2.1" stroke="#fff" stroke-opacity=".38" stroke-width="1" stroke-linecap="round"/></svg>';
function agent(svg,name,k){var a=d.createElement('div');a.className='tt-eg-ag tt-eg-'+k;a.setAttribute('aria-hidden','true');a.innerHTML=svg+'<span>'+name+'</span>';return a;}

var bg=sec.querySelector('.section_header__row .button-group'),btn=bg&&bg.querySelector('.btn_wrap'),mk=null;
if(btn){bg.style.position='relative';mk=agent(ARROW,'Marketer agent','mk');bg.appendChild(mk);}

// the field: the reference sentences replaced by one line the Writer agent types
var inp=g.querySelector('.api_input'),tlist=g.querySelector('[data-api=text-list]'),send=g.querySelector('[data-api=send]');
[].forEach.call(g.querySelectorAll('[data-api=text]'),function(x){x.style.display='none';});
var P=d.createElement('p');P.className='api_text tt-eg-p';P.innerHTML='<span class=tt-eg-tx></span><i class=tt-eg-caret></i>';
if(tlist)tlist.appendChild(P);var TX=P.firstChild,CA=P.lastChild;
var wr=null;if(inp){inp.style.position='relative';wr=agent(HAND,'Writer agent','wr');inp.appendChild(wr);}

var st=d.createElement('style');st.textContent=
  '.tt-eg-logo{background:none!important;padding:0!important;overflow:hidden}.tt-eg-logo img{display:block;width:100%;height:100%;object-fit:contain;border-radius:inherit}'+
  '.tt-eg-rzl{object-fit:cover;object-position:30% 42%;background:#5a3a2c}.tt-eg-rzv{width:100%;height:100%;object-fit:cover;object-position:50% 50%}'+
  '.tt-eg-ag{position:absolute;left:0;top:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .4s ease;will-change:transform}.tt-eg-ag.is-on{opacity:1}'+
  '.tt-eg-ag svg{display:block;width:20px;height:20px;filter:drop-shadow(0 2px 3px rgba(15,15,16,.25));transition:transform .12s ease}'+
  '.tt-eg-ag span{position:absolute;left:14px;top:18px;white-space:nowrap;padding:3px 8px;border-radius:999px;background:#0f0f10;color:#fff;font-size:11px;line-height:1.3;font-weight:500;letter-spacing:0;box-shadow:0 6px 14px -6px rgba(15,15,16,.5)}'+
  '.tt-eg-wr svg{width:22px;height:22px;transform-origin:50% 8%}.tt-eg-wr.is-press svg{transform:scale(.86)}.tt-eg-wr span{left:17px;top:20px}'+
  '[data-api=text-list]{height:auto!important;min-height:1.4em}'+
  '.tt-eg-p{position:relative!important;margin:0;transition:none}.tt-eg-p.is-out{filter:blur(6px);opacity:0;transform:translate3d(0,-.25em,0);transition:filter .5s ease,opacity .5s ease,transform .5s cubic-bezier(.4,0,.2,1)}'+
  '.tt-eg-caret{display:inline-block;width:1.5px;height:1.05em;margin-left:1px;vertical-align:-.15em;border-radius:1px;background:#0f0f10;animation:tt-eg-b 1s steps(1) infinite}.tt-eg-p.is-typing .tt-eg-caret{animation:none}'+
  '@keyframes tt-eg-b{50%{opacity:0}}'+
  '[data-api=send]{transition:transform .14s ease,filter .14s ease}[data-api=send].is-press{transform:scale(.88);filter:brightness(1.12)}';
d.head.appendChild(st);

function placeMk(){if(!mk||!btn)return;var a=bg.getBoundingClientRect(),b=btn.getBoundingClientRect();
  var mobile=matchMedia('(max-width:767px)').matches;
  mk.style.left=(mobile?Math.min(b.right-a.left-20-14-mk.lastChild.offsetWidth,b.left-a.left+b.width*.58):b.right-a.left+2-4.5/24*20)+'px';
  mk.style.top=(mobile?b.bottom-a.top+6:b.top-a.top+b.height*.62-2.8/24*20)+'px';mk.classList.add('is-on');}
placeMk();addEventListener('load',placeMk);addEventListener('resize',placeMk);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(placeMk);

// questions real teams ask about their brand in AI answers
var Q=['Why does ChatGPT recommend my competitor and not us?','Which Reddit threads is Perplexity citing in my niche?','Did our share of voice drop after the last Gemini update?',
  'What do LLMs say about our pricing vs HubSpot?','Which prompts did we lose to Semrush this week?','Why does Perplexity call our product expensive?',
  'Which G2 reviews are hurting our AI answers?','Are we mentioned when people ask for Ahrefs alternatives?','What sources does Claude trust for CRM software?',
  'How do we get into Google AI Overviews for our category?','Gemini still lists our old pricing. How do we fix it?','Write a LinkedIn post that gets us cited by ChatGPT'];
var lists=[].slice.call(g.querySelectorAll('[data-api=list]')).map(function(l){return [].slice.call(l.querySelectorAll('[data-api=card]')).map(function(c){return {el:c,t:c.style.transform,f:c.style.filter};});});
function showList(L){L.forEach(function(o,j){var dl=j*70+'ms';o.el.style.transition='opacity .5s ease '+dl+',filter .5s ease '+dl+',transform .6s cubic-bezier(.2,0,0,1) '+dl;o.el.style.filter='blur(0px)';o.el.style.opacity='1';o.el.style.transform='none';});}
function hideList(L){L.forEach(function(o){o.el.style.transition='opacity .35s ease,filter .35s ease,transform .35s ease';o.el.style.filter=o.f;o.el.style.opacity='0';o.el.style.transform=o.t;});}

if(!inp||!tlist||!send||!wr)return floatLogos();
if(still){TX.textContent=Q[0];CA.style.display='none';if(lists[0])showList(lists[0]);wr.remove();return floatLogos();}

// the Writer agent's pointer: a critically damped spring towards its target (caret or send button)
var HS=22,TIPX=10.95/24*HS,TIPY=1.85/24*HS,mode='caret',x=null,y=null,vx=0,vy=0,vis=false,raf=0,lt=0;
function target(){var i=inp.getBoundingClientRect(),r;
  if(mode==='send'){r=send.getBoundingClientRect();return [r.left+r.width*.52-i.left,r.top+r.height*.55-i.top];}
  r=CA.getBoundingClientRect();return [r.right-i.left+3,r.bottom-i.top+1];}
function frame(now){raf=0;var dt=lt?Math.min(.05,(now-lt)/1000):0;lt=now;var t=target();
  if(x===null){x=t[0];y=t[1];}
  var k=mode==='send'?90:150,c=2*Math.sqrt(k);vx+=(k*(t[0]-x)-c*vx)*dt;vy+=(k*(t[1]-y)-c*vy)*dt;x+=vx*dt;y+=vy*dt;
  wr.style.transform='translate3d('+(x-TIPX).toFixed(2)+'px,'+(y-TIPY).toFixed(2)+'px,0)';
  if(vis)raf=requestAnimationFrame(frame);}
function near(){var t=target();return Math.hypot(t[0]-x,t[1]-y)<1.5&&Math.hypot(vx,vy)<20;}
function sleep(ms){return new Promise(function(res){(function chk(){if(!vis||d.hidden){setTimeout(chk,150);return;}setTimeout(res,ms);})();});}
function until(fn,max){var t0=Date.now();return new Promise(function(res){(function chk(){if(fn()||Date.now()-t0>max)res();else setTimeout(chk,40);})();});}

async function loop(){var q=0;wr.classList.add('is-on');
  for(;;){var s=Q[q%Q.length],L=lists[q%lists.length]||[];
    P.classList.remove('is-out');P.classList.add('is-typing');mode='caret';
    for(var i=0;i<s.length;i++){TX.textContent=s.slice(0,i+1);var ch=s[i];
      await sleep(ch===' '?70+Math.random()*60:/[,.?]/.test(ch)?160:34+Math.random()*46);}
    P.classList.remove('is-typing');await sleep(520);
    mode='send';await until(near,1400);await sleep(120);
    wr.classList.add('is-press');send.classList.add('is-press');await sleep(150);
    wr.classList.remove('is-press');send.classList.remove('is-press');
    P.classList.add('is-out');await sleep(80);showList(L);await sleep(460);
    TX.textContent='';P.classList.remove('is-out');P.style.transition='none';void P.offsetWidth;P.style.transition='';
    mode='caret';await sleep(2600);hideList(L);await sleep(520);q++;}}

if(window.IntersectionObserver)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf){lt=0;raf=requestAnimationFrame(frame);}},{threshold:.1}).observe(inp);
else{vis=true;raf=requestAnimationFrame(frame);}
loop();
floatLogos();

// "Works with": each logo floats on its own sine, no sideways move, no rotation, no scale.
// 7.5px of travel for a 644px wide reference, so it scales with the row; periods 6.05 / 6.63 / 6.42 / 6.73 / 7.06s.
function floatLogos(){var wrapL=g.querySelector('.api_integration__wrap'),logos=[].slice.call(g.querySelectorAll('[data-api=logo]'));
  if(!wrapL||!logos.length||still)return;
  var T=[6.05,6.63,6.42,6.73,7.06],PH=[0,Math.PI,0,Math.PI,0],amp=0,t0=performance.now(),on=false,id=0;
  logos.forEach(function(l){l.style.translate='none';l.style.transform='translate3d(0,0,0)';l.style.willChange='transform';});
  function size(){amp=wrapL.getBoundingClientRect().width*7.5/644;}size();addEventListener('resize',size);
  function fr(now){id=0;var t=(now-t0)/1000;logos.forEach(function(l,i){l.style.transform='translate3d(0,'+(-amp*Math.sin(2*Math.PI*t/T[i%5]+PH[i%5])).toFixed(2)+'px,0)';});if(on)id=requestAnimationFrame(fr);}
  if(window.IntersectionObserver)new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!id)id=requestAnimationFrame(fr);}).observe(wrapL);else{on=true;id=requestAnimationFrame(fr);}}
})();
