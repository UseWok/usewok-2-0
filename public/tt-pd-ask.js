(function(){
// Ask UseWok AI, without leaving the page: a dark composer rises from the bottom of the screen.
// Writing, speaking or adding an image lifts it a little; from three characters (or a finished dictation, or an image)
// its options unfold underneath. Sending turns it into a chat sheet, right where you are.
// Dictation and images use the search palette's own components: the white thread and the shaped thumbnails.
var d=document,P=null,ctx=null,imgs=[],busy=null,rec=null,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var I={plus:S('<path d="M9 3.75v10.5M3.75 9h10.5"/>'),mic:S('<rect x="6.75" y="2.25" width="4.5" height="8.5" rx="2.25"/><path d="M4 8.5a5 5 0 0 0 10 0M9 13.5v2.25"/>'),
  up:S('<path d="M9 14.25V3.75M4.5 8.25L9 3.75l4.5 4.5"/>'),check:'<svg viewBox="0 0 24 24" width=16 height=16 fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x:S('<path d="M13.25 4.75l-8.5 8.5M4.75 4.75l8.5 8.5"/>'),min:S('<path d="M4.5 7.5L9 12l4.5-4.5"/>'),spark:S('<path d="M9 2.25l1.4 4.1 4.1 1.4-4.1 1.4L9 13.25l-1.4-4.1-4.1-1.4 4.1-1.4z"/>'),
  ctx:S('<path d="M2.75 13.25l3.5-4.5 3 2.5 6-7.5"/>'),web:S('<circle cx="9" cy="9" r="6.75"/><path d="M2.25 9h13.5M9 2.25a10.5 10.5 0 0 1 0 13.5M9 2.25a10.5 10.5 0 0 0 0 13.5"/>'),
  deep:S('<path d="M3 15l4.5-4.5M10.5 3.75l3.75 3.75-5.25 5.25-3.75-3.75z"/>')};
var OPTS=[['ctx','This prompt',I.ctx,1],['web','Web search',I.web,0],['deep','Deep analysis',I.deep,0]];
function q(s){return P.querySelector(s);}
// two icons in one button that morph into each other, as in the search palette
function duo(a,b){return '<span data-tt-ico>'+a.replace('<svg','<svg data-a')+b.replace('<svg','<svg data-b data-hide')+'</span>';}
function swap(btn,on){if(!btn)return;var a=btn.querySelector('svg[data-a]'),b=btn.querySelector('svg[data-b]');a.toggleAttribute('data-hide',on);b.toggleAttribute('data-hide',!on);}

function build(host){P=d.createElement('div');P.className='tt-pa';P.setAttribute('role','dialog');P.setAttribute('aria-label','Ask UseWok AI');
  P.innerHTML='<div class=tt-pa__sh><div class=tt-pa__hd><span class=tt-pa__ttl>'+I.spark+'<b>UseWok AI</b><span></span></span><button type=button class=tt-pa__ib data-pa=min aria-label=Minimise>'+I.min+'</button><button type=button class=tt-pa__ib data-pa=close aria-label=Close>'+I.x+'</button></div>'+
    '<div class=tt-pa__log aria-live=polite></div>'+
    '<form class=tt-pa__in><div class=tt-collapse data-pa-imgs><div><div class=tt-imgs-inner></div></div></div>'+
      '<div class=tt-collapse data-pa-voice><div><div class=tt-voice-wrap><canvas></canvas></div></div></div>'+
      '<div class=tt-pa__row><button type=button class=tt-pa__ib data-pa=img aria-label="Add an image">'+I.plus+'</button>'+
      '<textarea rows=1 placeholder="Ask anything about this prompt…" aria-label="Message UseWok AI"></textarea>'+
      (SR?'<button type=button class=tt-pa__ib data-pa=mic aria-label=Dictate>'+duo(I.mic,I.x)+'</button>':'')+
      '<button type=submit class=tt-pa__send aria-label=Send disabled>'+duo(I.up,I.check)+'</button></div>'+
      '<div class=tt-pa__op><div><div class=tt-pa__ops>'+OPTS.map(function(o){return '<button type=button class=tt-pa__chip data-op='+o[0]+' aria-pressed='+(o[3]?'true':'false')+'>'+o[2]+'<span>'+o[1]+'</span></button>';}).join('')+
      '<span class=tt-pa__kb><kbd>Enter</kbd> to send</span></div></div></div><input type=file accept="image/*" multiple hidden></form></div>';
  host.appendChild(P);
  var ta=q('textarea'),fi=q('input[type=file]');
  ta.addEventListener('input',function(){grow();sync();});
  ta.addEventListener('focus',sync);ta.addEventListener('blur',function(){setTimeout(sync,0);});
  ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}});
  q('form').addEventListener('submit',function(e){e.preventDefault();submit();});
  // pressing a button never takes the focus from the field, so the composer stays exactly under the pointer
  P.addEventListener('mousedown',function(e){if(e.target.closest('button'))e.preventDefault();});
  fi.addEventListener('change',function(){addFiles(fi.files);fi.value='';});
  P.addEventListener('paste',function(e){var f=e.clipboardData&&e.clipboardData.files;if(f&&f.length){e.preventDefault();addFiles(f);}});
  P.addEventListener('dragover',function(e){e.preventDefault();});
  P.addEventListener('drop',function(e){e.preventDefault();if(e.dataTransfer)addFiles(e.dataTransfer.files);});
  P.addEventListener('click',function(e){var th=e.target.closest('.tt-thumb');if(th){if(th.__rm)th.__rm();return;}
    var b=e.target.closest('[data-pa],[data-op]');if(!b)return;
    if(b.hasAttribute('data-op')){if(b.dataset.op==='web'&&b.getAttribute('aria-pressed')!=='true'&&!confirm('Send your questions to Bright Data and ChatGPT for web search? Do not include private information.'))return;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');return;}
    var k=b.getAttribute('data-pa');if(k==='close')close();else if(k==='min')P.toggleAttribute('data-min');else if(k==='img')fi.click();else if(k==='mic'){if(rec)voiceOff(false);else voiceOn();}});}
function submit(){if(rec)voiceOff(true);else send();}
function grow(){var ta=q('textarea');ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,132)+'px';}

// ---------- images: the palette's thumbnails, shaped like the picture; a click removes one ----------
function readImg(f){return new Promise(function(res){var fr=new FileReader();fr.onerror=function(){res('');};fr.onload=function(){var u=String(fr.result),im=new Image();
  im.onload=function(){var k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=d.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.86));};im.onerror=function(){res(u);};im.src=u;};fr.readAsDataURL(f);});}
function addFiles(list){var fs=[].filter.call(list||[],function(f){return /^image\//.test(f.type);}).slice(0,Math.max(0,3-imgs.length));if(!fs.length)return;
  Promise.all(fs.map(readImg)).then(function(us){if(!P)return;us.forEach(function(u){if(u&&imgs.length<3)imgs.push(u);});thumbs();sync(true);q('textarea').focus({preventScroll:true});});}
function thumbs(){var box=q('.tt-imgs-inner');box.innerHTML='';
  imgs.forEach(function(u){var b=d.createElement('button');b.type='button';b.className='tt-thumb';b.setAttribute('aria-label','Remove image');
    b.innerHTML='<img alt="" src="'+u+'"><span class=tt-x><svg width=16 height=16 viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=2.2 stroke-linecap=round><path d="M4 4l8 8M12 4l-8 8"/></svg></span>';
    var ig=b.querySelector('img');ig.onload=function(){var k=ig.naturalWidth/ig.naturalHeight||1;k=Math.max(9/16,Math.min(16/9,k));b.style.width=Math.round(76*k)+'px';};
    b.__rm=function(){if(b.hasAttribute('data-out'))return;b.setAttribute('data-out','');
      setTimeout(function(){imgs=imgs.filter(function(x){return x!==u;});b.remove();row();sync();},300);};
    box.appendChild(b);});row();}
function row(){if(P)q('[data-pa-imgs]').toggleAttribute('data-on',imgs.length>0);}

var shown=false;
// lift: writing, speaking or an image. options: three characters, a finished dictation, or an image.
function sync(dict){if(!P)return;var v=q('textarea').value.trim(),f=d.activeElement===q('textarea');
  P.toggleAttribute('data-lift',f||!!v||!!rec||imgs.length>0||P.hasAttribute('data-chat'));
  if(v.length>=3||imgs.length||dict===true)shown=true;if(!v&&!imgs.length&&!rec)shown=false;
  P.toggleAttribute('data-opts',shown&&!rec&&!P.hasAttribute('data-chat'));
  q('.tt-pa__send').disabled=!busy&&!rec&&!v&&!imgs.length;}

// ---------- dictation: the palette's white thread, drawn from the real microphone level ----------
function tidy(s){s=s.replace(/\s+/g,' ').replace(/\s+([,.!?;:])/g,'$1').trim();return s?s.charAt(0).toUpperCase()+s.slice(1):s;}
function voiceOn(){if(rec||!SR)return;var ta=q('textarea'),before=ta.value,fin='',it='',r=new SR();
  r.lang=window.ttLangTag||navigator.language||'en-US';r.continuous=true;r.interimResults=true;
  rec={r:r,before:before,hist:[],last:performance.now(),spoke:false};
  r.onresult=function(e){it='';for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=(fin?' ':'')+t.trim();else it+=t;}
    ta.value=tidy((before?before+' ':'')+fin+(it?' '+it:''));grow();if(rec){rec.last=performance.now();rec.spoke=true;}};
  r.onend=function(){if(!rec||rec.r!==r)return;if(!rec.cancel){ta.value=tidy((before?before+' ':'')+fin+(it&&!fin?' '+it:''));if(!ta.value.trim())ta.value=before;grow();}voiceEnd();};
  try{r.start();}catch(e){}
  var mb=q('[data-pa=mic]'),sb=q('.tt-pa__send');P.setAttribute('data-rec','');q('[data-pa-voice]').setAttribute('data-on','');swap(mb,true);swap(sb,true);
  mb.setAttribute('aria-label','Cancel dictation');sb.setAttribute('aria-label','Done');sync();
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){
    if(!rec){s.getTracks().forEach(function(t){t.stop();});return;}
    var ac=new (window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.2;ac.createMediaStreamSource(s).connect(an);
    rec.stream=s;rec.ac=ac;rec.an=an;rec.buf=new Float32Array(an.fftSize);}).catch(function(){});
  draw();}
// done keeps what was said; cancel puts the field back as it was
function voiceOff(ok){if(!rec)return;var R=rec;
  if(ok){R.ok=true;try{R.r.stop();}catch(e){voiceEnd();}setTimeout(function(){if(rec===R)voiceEnd();},2500);}
  else{R.cancel=true;if(P){q('textarea').value=R.before;grow();}try{R.r.abort();}catch(e){}voiceEnd();}}
function voiceEnd(){if(!rec)return;var R=rec;rec=null;cancelAnimationFrame(R.raf);if(R.stream)R.stream.getTracks().forEach(function(t){t.stop();});if(R.ac)R.ac.close();
  if(!P)return;var mb=q('[data-pa=mic]'),sb=q('.tt-pa__send');P.removeAttribute('data-rec');q('[data-pa-voice]').removeAttribute('data-on');swap(mb,false);swap(sb,false);
  mb.setAttribute('aria-label','Dictate');sb.setAttribute('aria-label','Send');sync(!R.cancel&&!!q('textarea').value.trim());q('textarea').focus({preventScroll:true});}
function draw(){if(!rec||!P)return;var R=rec,cv=q('[data-pa-voice] canvas'),dpr=window.devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  var lvl=0;if(R.an){R.an.getFloatTimeDomainData(R.buf);var s=0;for(var i=0;i<R.buf.length;i++)s+=R.buf[i]*R.buf[i];lvl=Math.min(1,Math.sqrt(s/R.buf.length)*9);}
  var now=performance.now();if(lvl>.12){R.last=now;R.spoke=true;}
  if(R.spoke&&!R.ok&&now-R.last>2200){voiceOff(true);return;}
  var step=3,max=Math.floor(w/step);R.hist.push(lvl);if(R.hist.length>max)R.hist.shift();
  var mid=h/2,n=R.hist.length,py=0,g=c.createLinearGradient(0,0,w,0);
  g.addColorStop(0,'rgba(250,250,250,0)');g.addColorStop(.18,'rgba(250,250,250,.55)');g.addColorStop(1,'rgba(250,250,250,.95)');
  c.strokeStyle=g;c.lineWidth=1.6;c.lineCap='round';c.lineJoin='round';c.beginPath();
  for(var k=0;k<n;k++){var x=k*step,y=mid+Math.sin(k*.9+now/90)*R.hist[k]*(h/2-4);if(!k)c.moveTo(x,y);else{var px=(k-1)*step;c.quadraticCurveTo(px,py,(px+x)/2,(y+py)/2);}py=y;}
  c.stroke();c.fillStyle='#fafafa';c.beginPath();c.arc((n-1)*step,mid+Math.sin((n-1)*.9+now/90)*R.hist[n-1]*(h/2-4),2.2,0,Math.PI*2);c.fill();
  R.raf=requestAnimationFrame(draw);}

// ---------- chat ----------
function bubble(t,ims){var u=d.createElement('div');u.className='tt-pa__u';u.innerHTML=(ims.length?'<span class=tt-pa__ui>'+ims.map(function(x){return '<img src="'+x+'" alt="">';}).join('')+'</span>':'')+(t?'<span class=tt-pa__ub>'+esc(t)+'</span>':'');return u;}
var ERR={free_limit:'**You’ve used your 3 free questions for today.** Choose a plan to keep chatting with UseWok AI without limits.',credits:'**UseWok AI is out of credits right now.** Your workspace has used all of its AI credits. They refill automatically at the start of the next cycle, or you can upgrade your plan to keep going.',
  other:'**I couldn’t reach UseWok AI.** Something went wrong on our side. Please try again in a moment.'};
function send(){if(busy){stopRun();return;}var ta=q('textarea'),t=ta.value.trim();if(!t&&!imgs.length)return;
  var ims=imgs.slice(),log=q('.tt-pa__log');imgs=[];thumbs();ta.value='';grow();
  if(!P.hasAttribute('data-chat')){P.setAttribute('data-chat','');q('.tt-pa__ttl span').textContent=ctx.p.t;}P.removeAttribute('data-min');
  log.appendChild(bubble(t,ims));var a=d.createElement('div');a.className='tt-pa__a';
  a.innerHTML='<div class=tt-pa__think><span class=tt-pa__orb></span><span class=tt-pa__shim>Reading this prompt’s answers</span></div><div class=tt-pa__md></div>';log.appendChild(a);pin();
  var on=function(k){return q('[data-op='+k+']').getAttribute('aria-pressed')==='true';},D=ctx.D,p=ctx.p;
  var pre=on('ctx')?'Context (Explorer, brand '+D.brand+'): prompt "'+p.t+'", '+D.intent[p.intent]+' intent, ~'+p.vol+' asks/month, cited by '+p.cited+'/'+D.models.length+' assistants, average rank '+(p.rank||'none')+', leader '+p.lead.n+'.'+(on('web')?' Use fresh web knowledge.':'')+(on('deep')?' Give a thorough, structured analysis.':'')+'\n\n':'';
  var msg=(pre+(t||'')+(ims.length?'\n\n[The user attached '+ims.length+' image'+(ims.length>1?'s':'')+']':'')).slice(0,4000);
  var steps=['Reading this prompt’s answers','Comparing '+(p.rivals.length+1)+' brands','Writing'],si=0,j={a:a,iv:setInterval(function(){si=Math.min(steps.length-1,si+1);var s=a.querySelector('.tt-pa__shim');if(s)s.textContent=steps[si];},1100)};
  j.ctl=window.AbortController?new AbortController():null;busy=j;P.setAttribute('data-busy','');q('.tt-pa__send').setAttribute('data-stop','');q('.tt-pa__send').setAttribute('aria-label','Stop');sync();
  fetch('/api/ai-chat',{method:'POST',headers:{'Content-Type':'application/json',authorization:'Bearer '+(window.ttToken?.()||'')},body:JSON.stringify({messages:[{role:'user',content:msg}],ws:window.ttWS?.cur()?.id,agent:'research',webQuery:on('web')?t.slice(0,1500):''}),signal:j.ctl&&j.ctl.signal})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(x){return {ok:r.ok,j:x};});})
    .then(function(res){if(busy!==j)return;write(j,res.j.error==='search_unverified'?'A web search could not be verified. No answer was generated.':res.ok&&res.j.answer?String(res.j.answer):ERR[res.j&&(res.j.error==='credits'||res.j.error==='free_limit')?res.j.error:'other']);})
    .catch(function(){if(busy===j)write(j,ERR.other);});}
function write(j,txt){clearInterval(j.iv);var a=j.a,md=window.ttAI&&ttAI.md,el=a.querySelector('.tt-pa__md');a.querySelector('.tt-pa__think').remove();
  el.innerHTML=md?md(txt):'<p>'+esc(txt)+'</p>';var b=ctx.D.brand;if(b)el.innerHTML=el.innerHTML.split(esc(b)).join('<mark>'+esc(b)+'</mark>');
  el.classList.add('tt-pa__in-md');done();pin();}
function stopRun(){if(!busy)return;var j=busy;if(j.ctl)j.ctl.abort();clearInterval(j.iv);var th=j.a.querySelector('.tt-pa__think');if(th)th.innerHTML='<span class=tt-pa__mu>Stopped</span>';done();}
function done(){busy=null;if(!P)return;P.removeAttribute('data-busy');var sb=q('.tt-pa__send');sb.removeAttribute('data-stop');sb.setAttribute('aria-label','Send');sync();}
function pin(){var l=q('.tt-pa__log');requestAnimationFrame(function(){l.scrollTo({top:l.scrollHeight,behavior:'smooth'});});}

function open(host,c){if(P&&P.parentNode===host){q('textarea').focus();return;}close(true);ctx=c;imgs=[];shown=false;build(host);
  requestAnimationFrame(function(){if(!P)return;P.setAttribute('data-on','');setTimeout(function(){P&&q('textarea').focus({preventScroll:true});},180);});}
function close(now){if(!P)return;stopRun();voiceOff(false);var p=P;P=null;if(now){p.remove();return;}p.removeAttribute('data-on');p.setAttribute('data-out','');setTimeout(function(){p.remove();},260);}
// a click anywhere outside the composer puts it away, as long as no conversation has started
addEventListener('pointerdown',function(e){if(!P||!P.hasAttribute('data-on')||P.hasAttribute('data-chat'))return;var t=e.target;
  if(P.contains(t)||(t.closest&&t.closest('[data-v=ai]')))return;close();},true);
window.ttPdAsk={open:open,close:close,isOpen:function(){return !!P;}};

var css='.tt-pa{--pa-bg:#121214;--pa-fg:#f4f4f5;--pa-mu:#a1a1aa;--pa-ln:rgb(255 255 255/.08);position:absolute;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));z-index:20;width:min(680px,calc(100% - 32px));translate:-50% 0;color:var(--pa-fg);font-size:14px;pointer-events:none}'+
'.tt-pa__sh{pointer-events:auto;display:flex;flex-direction:column;max-height:min(72vh,660px);border-radius:20px;background:var(--pa-bg);box-shadow:0 0 0 1px rgb(255 255 255/.07),0 24px 60px -18px rgb(0 0 0/.55),0 2px 6px rgb(0 0 0/.2);overflow:hidden;'+
  'opacity:0;transform:translateY(calc(100% + 24px)) scale(.98);transition:opacity .22s ease,transform .5s cubic-bezier(.22,1.2,.36,1),box-shadow .3s ease}'+
'.tt-pa[data-on] .tt-pa__sh{opacity:1;transform:none}'+
'.tt-pa[data-lift] .tt-pa__sh{transform:translateY(-8px);box-shadow:0 0 0 1px rgb(255 255 255/.1),0 0 0 4px color-mix(in oklch,var(--brand,#a594ff) 14%,transparent),0 32px 70px -20px rgb(0 0 0/.6)}'+
'.tt-pa[data-out] .tt-pa__sh{opacity:0;transform:translateY(40px) scale(.98);transition:opacity .18s ease,transform .26s cubic-bezier(.4,0,1,1)}'+
'.tt-pa__hd{display:none;align-items:center;gap:4px;padding:10px 10px 10px 16px;border-bottom:1px solid var(--pa-ln)}'+
'.tt-pa[data-chat] .tt-pa__hd{display:flex;animation:ttPaFd .25s ease both}'+
'.tt-pa__ttl{flex:1;min-width:0;display:flex;align-items:center;gap:8px;font-size:13px}.tt-pa__ttl svg{flex:none;color:var(--brand,#a594ff)}.tt-pa__ttl b{flex:none;font-weight:600}'+
'.tt-pa__ttl span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--pa-mu)}'+
'.tt-pa__log{display:none;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:20px 20px 32px;scrollbar-width:thin}'+
'.tt-pa[data-chat] .tt-pa__log{display:flex;flex-direction:column;gap:18px;height:min(52vh,460px)}'+
'.tt-pa[data-chat][data-min] .tt-pa__log,.tt-pa[data-chat][data-min] .tt-pa__in{display:none}.tt-pa[data-min] [data-pa=min] svg{rotate:180deg}'+
'.tt-pa__u{align-self:flex-end;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:82%;animation:ttPaUp .32s cubic-bezier(.22,1,.36,1) both}'+
'.tt-pa__ub{padding:9px 13px;border-radius:16px 16px 4px 16px;background:rgb(255 255 255/.09);line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}'+
'.tt-pa__ui{display:flex;gap:6px}.tt-pa__ui img{width:64px;height:64px;border-radius:10px;object-fit:cover}'+
'.tt-pa__a{animation:ttPaUp .32s cubic-bezier(.22,1,.36,1) .08s both}'+
'.tt-pa__think{display:flex;align-items:center;gap:10px;color:var(--pa-mu);font-size:13px}'+
'.tt-pa__orb{flex:none;width:14px;height:14px;border-radius:50%;background:conic-gradient(from 0deg,var(--brand,#a594ff),#6d28d9,#d9a8f8,var(--brand,#a594ff));animation:ttPaSpin 1.1s linear infinite;box-shadow:0 0 12px color-mix(in oklch,var(--brand,#a594ff) 60%,transparent)}'+
'.tt-pa__shim{background:linear-gradient(90deg,var(--pa-mu) 0%,#fff 50%,var(--pa-mu) 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ttPaSh 1.4s linear infinite}'+
'.tt-pa__mu{color:var(--pa-mu)}'+
'.tt-pa__md{line-height:1.6;overflow-wrap:anywhere}.tt-pa__md>*{margin:0 0 10px}.tt-pa__md>:last-child{margin-bottom:0}.tt-pa__md h1,.tt-pa__md h2,.tt-pa__md h3{font-size:14px;font-weight:600}'+
'.tt-pa__md ul,.tt-pa__md ol{padding-left:20px}.tt-pa__md strong{font-weight:600;color:#fff}.tt-pa__md mark{padding:0 2px;border-radius:4px;background:color-mix(in oklch,var(--brand,#a594ff) 32%,transparent);color:inherit}'+
'.tt-pa__md table{width:100%;border-collapse:collapse;font-size:13px}.tt-pa__md th,.tt-pa__md td{padding:6px 8px;border-bottom:1px solid var(--pa-ln);text-align:left}.tt-pa__md code{padding:1px 5px;border-radius:5px;background:rgb(255 255 255/.08)}'+
'.tt-pa__in-md>*{animation:ttPaUp .4s cubic-bezier(.22,1,.36,1) both}.tt-pa__in-md>*:nth-child(2){animation-delay:.06s}.tt-pa__in-md>*:nth-child(3){animation-delay:.12s}.tt-pa__in-md>*:nth-child(n+4){animation-delay:.18s}'+
'.tt-pa__in{display:flex;flex-direction:column;padding:8px}.tt-pa[data-chat] .tt-pa__in{border-top:1px solid var(--pa-ln)}'+
'.tt-pa .tt-imgs-inner{padding:6px 6px 8px}.tt-pa .tt-voice-wrap{padding:4px 10px 2px}'+
'.tt-pa__row{display:flex;align-items:flex-end;gap:4px}'+
'.tt-pa textarea{flex:1;min-width:0;height:36px;max-height:132px;padding:8px 6px;border:0;outline:0;resize:none;background:transparent;color:inherit;font:inherit;line-height:20px;scrollbar-width:none;transition:opacity .2s}'+
'.tt-pa textarea::placeholder{color:#71717a}.tt-pa[data-rec] textarea{opacity:.6}'+
'.tt-pa__ib{all:unset;box-sizing:border-box;flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:12px;color:var(--pa-mu);cursor:pointer;transition:background-color .15s,color .15s,scale .12s}'+
'.tt-pa__ib:hover{background:rgb(255 255 255/.08);color:#fff}.tt-pa__ib:active{scale:.92}.tt-pa__ib:focus-visible{box-shadow:0 0 0 2px var(--brand,#a594ff)}'+
'.tt-pa[data-rec] [data-pa=mic]{color:#fff}'+
'.tt-pa__send{all:unset;box-sizing:border-box;flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#fff;color:#0b0b0c;cursor:pointer;transition:opacity .15s,scale .12s,background-color .15s}'+
'.tt-pa .tt-pa__send svg{stroke:currentColor!important;color:inherit!important}'+
'.tt-pa__send:disabled{opacity:1!important;background:rgb(255 255 255/.1)!important;color:rgb(255 255 255/.38)!important;cursor:default}.tt-pa__send:not(:disabled){background:#fff!important;color:#0b0b0c!important}.tt-pa__send:not(:disabled):hover{background:#e4e4e7}.tt-pa__send:not(:disabled):active{scale:.92}.tt-pa__send:focus-visible{box-shadow:0 0 0 2px var(--brand,#a594ff)}'+
'.tt-pa__send [data-tt-ico]::after{content:"";grid-area:1/1;width:10px;height:10px;border-radius:2.5px;background:currentColor;opacity:0;scale:.5;transition:opacity .2s ease,scale .26s cubic-bezier(.22,1,.36,1)}'+
'.tt-pa__send[data-stop] [data-tt-ico]>svg{opacity:0!important;transform:scale(.5)}.tt-pa__send[data-stop] [data-tt-ico]::after{opacity:1;scale:1}'+
'.tt-pa__op{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s cubic-bezier(.22,1,.36,1)}.tt-pa__op>div{min-height:0;overflow:hidden}'+
'.tt-pa[data-opts] .tt-pa__op{grid-template-rows:1fr}'+
'.tt-pa__ops{display:flex;align-items:center;gap:6px;padding:8px 4px 2px;opacity:0;translate:0 -4px;transition:opacity .2s ease,translate .3s cubic-bezier(.22,1,.36,1)}.tt-pa[data-opts] .tt-pa__ops{opacity:1;translate:0 0;transition-delay:.06s}'+
'.tt-pa__chip{all:unset;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;font-size:12.5px;font-weight:500;color:var(--pa-mu);box-shadow:inset 0 0 0 1px rgb(255 255 255/.1);cursor:pointer;white-space:nowrap;transition:background-color .15s,color .15s,box-shadow .15s,scale .12s}'+
'.tt-pa__chip svg{width:14px;height:14px}.tt-pa__chip:hover{background:rgb(255 255 255/.06);color:#fff}.tt-pa__chip:active{scale:.96}'+
'.tt-pa__chip[aria-pressed=true]{background:color-mix(in oklch,var(--brand,#a594ff) 18%,transparent);color:#fff;box-shadow:inset 0 0 0 1px color-mix(in oklch,var(--brand,#a594ff) 45%,transparent)}'+
'.tt-pa__kb{margin-left:auto;font-size:11.5px;color:#71717a;white-space:nowrap}.tt-pa__kb kbd{padding:1px 5px;border-radius:5px;font:inherit;background:rgb(255 255 255/.08);color:var(--pa-mu)}'+
'@keyframes ttPaUp{from{opacity:0;translate:0 8px}}@keyframes ttPaFd{from{opacity:0}}@keyframes ttPaSpin{to{rotate:360deg}}@keyframes ttPaSh{to{background-position:-200% 0}}'+
'@media (max-width:767px){.tt-pa{width:calc(100% - 16px);bottom:calc(12px + env(safe-area-inset-bottom))}.tt-pa__sh{border-radius:22px;max-height:82dvh}.tt-pa[data-chat] .tt-pa__log{height:min(58dvh,520px)}'+
  '.tt-pa__ops{overflow-x:auto;scrollbar-width:none}.tt-pa__kb{display:none}.tt-pa textarea{font-size:16px}}'+
'@media (prefers-reduced-motion:reduce){.tt-pa *{animation:none!important;transition-duration:1ms!important}}';
var st=d.createElement('style');st.id='tt-pa-css';st.textContent=css;d.head.appendChild(st);
})();
