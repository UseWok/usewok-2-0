
(function(){
  function q(s,r){return (r||document).querySelector(s);}
  function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  var portal=document.getElementById('tt-portal-search');
  var pal=q('[data-testid="search-palette"]',portal);
  var input=q('input[aria-label="Explorer search"]',pal);
  var bar=q('[data-keyword-bar]',pal);
  var hint=q('[data-exclude-row] span',pal);var hintText=hint?hint.textContent:'';
  var palMic=q('[data-tt-mic]',pal),palCam=q('[aria-label="Search by image"]',pal);
  var voiceRow=q('[data-tt-voice]',pal),imgsRow=q('[data-tt-imgs]',pal),imgsInner=q('.tt-imgs-inner',pal);
  var canvas=q('canvas',voiceRow);
  var file=document.createElement('input');file.type='file';file.accept='image/*';file.multiple=true;file.style.display='none';document.body.appendChild(file);
  var images=[];var rec=null;

  // ---------- palette ----------
  function homeBar(){var v=document.getElementById('tt-view-home');return v&&v.style.display!=='none'?q('[data-testid="search-bar"]',v):null;}
  function place(){
    var b=homeBar(),vw=window.innerWidth;
    // phones and tablets in portrait: no side padding, the dark card lies exactly over its bar
    var narrow=vw<=1024;pal.style.paddingLeft=pal.style.paddingRight=narrow?'0px':'';
    if(b){var r=b.getBoundingClientRect();
      pal.style.top=(r.top-40+(r.height-44)/2)+'px';pal.style.left=(r.left+r.width/2)+'px';pal.style.width=(narrow?Math.min(r.width+16,vw-16):Math.min(r.width+144,vw))+'px';}
    else if(narrow){pal.style.top='72px';pal.style.left=(vw/2)+'px';pal.style.width=Math.min(640,vw-16)+'px';}
    else{pal.style.top='96px';pal.style.left=(vw/2+40)+'px';pal.style.width='min(912px,100vw)';}
    pal.style.maxHeight='calc(100dvh - '+pal.style.top+' - 16px)';
  }
  function isOpen(){return portal.style.display!=='none';}
  function chatOn(){return document.documentElement.hasAttribute('data-tt-ai');}
  function open(text){if(chatOn()||Date.now()<lockUntil)return;var ai=window.ttState?.view==='home'||!!homeBar();input.enterKeyHint=ai?'send':'search';pal.toggleAttribute('data-tt-ai',ai);input.setAttribute('placeholder',ai?'Ask UseWok AI anything…':'Type a keyword…');
    if(pal.__ht==null)pal.__ht=hintText;hintText=ai?'Press Enter to ask UseWok AI':pal.__ht;if(hint&&!rec)hint.textContent=hintText;if(window.ttAI)window.ttAI.palette(pal,ai);
    place();portal.style.display='contents';document.documentElement.setAttribute('data-modal-open','');
    qa('[data-testid="workspace home search"]').forEach(function(t){t.setAttribute('aria-expanded','true');});
    if(typeof text==='string')input.value=text;setTimeout(function(){input.focus();},20);}
  function close(){portal.style.display='none';document.documentElement.removeAttribute('data-modal-open');
    try{if(document.activeElement===input)input.blur();}catch(e){}
    try{if(rec)stopVoice(false);hideTip();}catch(e){}
    qa('[data-testid="workspace home search"]').forEach(function(t){t.setAttribute('aria-expanded','false');});}
  window.addEventListener('resize',function(){if(isOpen())place();});
  window.ttPal={close:function(){close();},open:function(t){open(t);},input:function(){return input;},isOpen:isOpen};
  // dismissal is wired first, at window capture, so it keeps working whatever happens further down
  // everything drawn inside the palette (input, suggestions, recent chats) counts as inside
  // decided by where the press lands on screen, so no overlay or odd target can keep it open
  function outsidePal(t,e){if(!t||!t.closest||t===file)return false;if(t.closest('[data-testid="search-bar"]')||t.closest('[data-tt-query]'))return false;
    // only what is really drawn counts: the palette frame and its wrapper are wider than the dark card
    // and let presses through, so a tap beside the card lands on the backdrop and closes it
    // decided by where the press lands on screen against the dark card itself, whatever element sits there
    var card=q('[data-palette-panel]',pal);
    if(card&&e&&e.clientX!=null&&(e.clientX||e.clientY)){var r=card.getBoundingClientRect();
      return !(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);}
    return !(card&&card.contains(t));}
  // outside click / Escape always closes, even mid-dictation
  var downOut=false,lockUntil=0;
  function dismiss(){if(!isOpen())return;try{if(rec)stopVoice(false);}catch(e){}rec=null;close();}
  // an outside press closes on release; the click of that same press is swallowed and the palette
  // can't reopen for a moment, so a tap never falls through onto the search bar underneath
  function shut(){dismiss();lockUntil=Date.now()+450;}
  window.addEventListener('pointerdown',function(e){downOut=isOpen()&&outsidePal(e.target,e);},true);
  window.addEventListener('pointercancel',function(){downOut=false;},true);
  window.addEventListener('pointerup',function(){if(downOut&&isOpen())shut();downOut=false;},true);
  window.addEventListener('click',function(e){
    if(isOpen()&&outsidePal(e.target,e))shut();else if(Date.now()>=lockUntil)return;
    e.preventDefault();e.stopImmediatePropagation();},true);
  window.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()){e.stopPropagation();dismiss();}},true);
  // safety nets: the chat opening, the window losing focus or another view showing up always closes it
  // hard rule: the palette and the AI chat never show together, whichever opened last or by which path
  function guard(){if(isOpen()&&chatOn())close();}
  new MutationObserver(guard).observe(document.documentElement,{attributes:true,attributeFilter:['data-tt-ai']});
  new MutationObserver(guard).observe(portal,{attributes:true,attributeFilter:['style']});
  // last resort, independent of any event
  setInterval(guard,300);
  // choosing a picture opens the system file window, which takes the focus: the palette stays open meanwhile
  var picking=false;file.addEventListener('click',function(){picking=true;});
  window.addEventListener('focus',function(){setTimeout(function(){picking=false;},500);});
  window.addEventListener('blur',function(){if(isOpen()&&!rec&&!picking)close();});
  window.addEventListener('pagehide',function(){if(isOpen())close();});
  function sendFromKeyboard(e){
    if(!isOpen()||e.isComposing||e.shiftKey)return;
    if(e.type==='keydown'&&e.key!=='Enter'&&e.keyCode!==13)return;
    if(e.type==='beforeinput'&&!['insertLineBreak','insertParagraph'].includes(e.inputType))return;
    e.preventDefault();e.stopPropagation();if(rec)stopVoice(true);else submit();
  }
  input.addEventListener('beforeinput',sendFromKeyboard,true);
  window.addEventListener('keydown',function(e){if(e.target===input)sendFromKeyboard(e);},true);
  input.addEventListener('keyup',function(e){if(e.key==='Enter'&&!e.shiftKey&&input.value.trim()&&!e.isComposing&&e.keyCode!==229&&isOpen()&&pal.hasAttribute('data-tt-ai')&&!rec){e.preventDefault();submit();}});
  input.addEventListener('search',sendFromKeyboard);
  if(input.form)input.form.addEventListener('submit',sendFromKeyboard,true);
  else {var sendForm=document.createElement('form');sendForm.id='uw-palette-submit';sendForm.hidden=true;document.body.appendChild(sendForm);input.setAttribute('form',sendForm.id);sendForm.onsubmit=function(e){e.preventDefault();sendFromKeyboard(e);};}

  // ---------- recent pills ----------
  var row=q('#tt-view-home [data-testid="workspace home recent shops data"]');
  var tpl=row&&row.children[1]?row.children[1].cloneNode(true):null;
  var SEARCH_ICO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="8" r="5"/><path d="M15.25 15.25l-3.7-3.7"/></svg>';
  var IMG_ICO='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.75" y="2.75" width="12.5" height="12.5" rx="2.5"/><circle cx="6.75" cy="6.75" r="1.25"/><path d="M15.25 11.5l-3.5-3.5-7.5 7.25"/></svg>';
  function makePill(label,isImg){var p=tpl.cloneNode(true);p.setAttribute('aria-label',label);p.setAttribute('data-tt-query',isImg?'':label);
    var tile=q('img',p);if(tile){var box=tile.parentNode;box.innerHTML=isImg?IMG_ICO:SEARCH_ICO;}
    var t=q('.truncate',p);if(t)t.textContent=label;return p;}
  function addRecent(label,isImg,silent){
    if(!row||!tpl)return;
    qa('[data-tt-query]',row).forEach(function(p){if(!isImg&&p.getAttribute('data-tt-query')===label)p.remove();});
    var first=qa(':scope>button',row).map(function(b){return [b,b.getBoundingClientRect().left];});
    var p=makePill(label,isImg);row.insertBefore(p,row.firstChild);
    while(row.children.length>5)row.removeChild(row.lastChild);
    if(silent)return;
    p.classList.add('tt-pill-in');
    first.forEach(function(e){if(!e[0].parentNode)return;var dx=e[1]-e[0].getBoundingClientRect().left;if(!dx)return;
      e[0].animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});});
  }
  var saved=[];try{saved=JSON.parse(localStorage.getItem('tt-recent')||'[]');}catch(e){}
  saved.slice().reverse().forEach(function(s){addRecent(s.l,s.i,true);});
  // the palette never opens on its own: only a click, Cmd/Ctrl+K, or an explicit ?search=1 link
  try{localStorage.removeItem('tt-search');}catch(e){}
  if(/[?&]search=1/.test(location.search)){setTimeout(function(){open();},50);
    // one-shot: a refresh must not reopen it
    try{var u=new URL(location.href);u.searchParams.delete('search');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}catch(e){}}
  function remember(l,i){saved=saved.filter(function(s){return i||s.l!==l;});saved.unshift({l:l,i:i});saved=saved.slice(0,5);try{localStorage.setItem('tt-recent',JSON.stringify(saved));}catch(e){}}

  function submit(){
    var v=input.value.trim(),pp=window.ttPalPrompt&&ttPalPrompt.get();if(!v&&!images.length&&!pp)return;
    if(pp&&window.ttAI){v=(v||'Analyse this prompt and tell me how to get cited first')+'\n\nAttached prompt ('+pp.m+'): “'+pp.t+'”';ttPalPrompt.clear();}
    if(v&&pal.hasAttribute('data-tt-ai')&&window.ttAI){var from=bar.getBoundingClientRect(),ims=images.map(function(im){return im.url;});close();input.value='';images=[];renderImgs();window.ttAI.ask(v,{from:from,imgs:ims,fresh:true});return;}
    var label=v||(images.length>1?images.length+' images':'Image search');
    close();addRecent(label,!v);remember(label,!v);
    input.value='';images.slice().forEach(function(im){URL.revokeObjectURL(im.url);});images=[];renderImgs();
  }

  // ---------- images ----------
  function renderImgs(){
    imgsInner.innerHTML='';
    images.forEach(function(im){var b=document.createElement('button');b.type='button';b.className='tt-thumb';b.setAttribute('aria-label','Remove image');
      b.innerHTML='<img alt="" src="'+im.url+'"><span class="tt-x"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></span>';
      var ig=b.querySelector('img');ig.onload=function(){var k=ig.naturalWidth/ig.naturalHeight||1;k=Math.max(9/16,Math.min(16/9,k));b.style.width=Math.round(76*k)+'px';};
      b.__rm=function(){if(b.hasAttribute('data-out'))return;b.setAttribute('data-out','');
        setTimeout(function(){images=images.filter(function(x){return x!==im;});URL.revokeObjectURL(im.url);b.remove();syncImgRow();},300);};
      imgsInner.appendChild(b);});
    syncImgRow();
  }
  function syncImgRow(){if(images.length)imgsRow.setAttribute('data-on','');else imgsRow.removeAttribute('data-on');}
  // the page allows self and data: images only, so a picked file becomes a data URL, never a blob:
  function readImg(f){return new Promise(function(res){var fr=new FileReader();fr.onerror=function(){res('');};fr.onload=function(){var u=String(fr.result),im=new Image();
    im.onload=function(){var k=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);try{res(c.toDataURL('image/jpeg',.86));}catch(e){res('');}};
    im.onerror=function(){res('');};im.src=u;};fr.readAsDataURL(f);});}
  function addFiles(list){var fs=Array.prototype.filter.call(list||[],function(f){return /^image\//.test(f.type);}).slice(0,Math.max(0,3-images.length));
    if(!fs.length)return;
    Promise.all(fs.map(readImg)).then(function(urls){urls.forEach(function(u){if(u&&images.length<3)images.push({url:u});});renderImgs();input.focus();});}
  file.addEventListener('change',function(){addFiles(file.files);file.value='';});
  pal.addEventListener('paste',function(e){var fs=[];qa.call(null,'x');var it=(e.clipboardData&&e.clipboardData.files)||[];if(it.length){e.preventDefault();addFiles(it);}});
  pal.addEventListener('dragover',function(e){e.preventDefault();});
  pal.addEventListener('drop',function(e){e.preventDefault();if(e.dataTransfer)addFiles(e.dataTransfer.files);});

  // ---------- icons ----------
  var I={
    mic:'<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="size-[18px]"><rect x="9" y="3" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>',
    x:'<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" class="size-[18px]"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    check:'<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  function setupIcons(btn,a,b){var cur=btn.innerHTML;btn.innerHTML='<span data-tt-ico>'+(a||cur).replace('<svg','<svg data-a')+b.replace('<svg','<svg data-b data-hide')+'</span>';}
  setupIcons(palMic,I.mic,I.x);
  setupIcons(palCam,null,I.check+'');
  palCam.classList.add('tt-ok');
  var ico=q('[data-tt-ico]',palCam);var spin=document.createElement('span');spin.className='tt-spin';spin.style.gridArea='1/1';spin.style.display='none';ico.appendChild(spin);
  function swap(btn,on){var a=q('svg[data-a]',btn),b=q('svg[data-b]',btn);if(on){a.setAttribute('data-hide','');b.removeAttribute('data-hide');}else{b.setAttribute('data-hide','');a.removeAttribute('data-hide');}}

  // ---------- voice ----------
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  function flash(msg){if(!hint)return;hint.textContent=msg;clearTimeout(flash.t);flash.t=setTimeout(function(){hint.textContent=hintText;},3600);}
  function tidy(s){s=s.replace(/\s+/g,' ').replace(/\s+([,.!?;:])/g,'$1').trim();if(!s)return s;return s.charAt(0).toUpperCase()+s.slice(1);}
  function startVoice(){
    if(rec)return;
    // the browser's recognition is only a live preview; Whisper (tt-voice.js) writes the final text in the spoken language
    var VOICE=!!(window.ttVoice&&ttVoice.supported);
    if(!SR&&!VOICE){flash('Voice search is not supported in this browser. Try Chrome, Edge or Safari.');return;}
    var before=input.value;var finalTxt='';var interim='';
    var r=SR?new SR():{start:function(){},stop:function(){var me=this;setTimeout(function(){me.onend&&me.onend();});},abort:function(){}};
    r.lang=window.ttVoice?ttVoice.lang():(window.ttLangTag||navigator.language||'en-US');r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
    rec={r:r,before:before,done:false,validating:false,hist:[],lastVoice:performance.now(),spoke:false,vs:VOICE?ttVoice.start():null};
    r.onresult=function(e){interim='';for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)finalTxt+=(finalTxt&&!/\s$/.test(finalTxt)?' ':'')+t.trim();else interim+=t;}
      input.value=tidy((before?before+' ':'')+finalTxt+(interim?' '+interim:''));rec&&(rec.lastVoice=performance.now(),rec.spoke=true);};
    r.onerror=function(e){if(e.error==='not-allowed'||e.error==='service-not-allowed')flash('Microphone access is blocked. Allow it in your browser to use voice search.');else if(e.error==='no-speech')flash('No speech detected.');};
    r.onend=function(){if(!rec||rec.r!==r)return;var R=rec;input.value=tidy((before?before+' ':'')+finalTxt+(interim&&!finalTxt?' '+interim:''));
      if(R.vs&&!R.cancel){var s=R.vs;R.vs=null;R.validating=true;q('svg[data-b]',palCam).setAttribute('data-hide','');spin.style.display='';
        s.finish(finalTxt||interim).then(function(t){if(rec!==R)return;if(t)input.value=tidy((before?before+' ':'')+t);if(!input.value.trim())input.value=before;finish();});return;}
      if(!R.cancel&&!input.value.trim())input.value=before;finish();};
    try{r.start();}catch(e){}
    voiceRow.setAttribute('data-on','');swap(palMic,true);palCam.setAttribute('data-rec','');swap(palCam,true);
    palMic.setAttribute('aria-label','Cancel voice search');palCam.setAttribute('aria-label','Done');hideTip();
    if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
      navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(stream){
        if(!rec){stream.getTracks().forEach(function(t){t.stop();});return;}
        var ac=new (window.AudioContext||window.webkitAudioContext)();var src=ac.createMediaStreamSource(stream);var an=ac.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=0.2;src.connect(an);
        rec.stream=stream;rec.ac=ac;rec.an=an;rec.buf=new Float32Array(an.fftSize);
      }).catch(function(){});
    }
    rec.start=performance.now();draw();
  }
  function stopVoice(validate){
    if(!rec)return;
    if(validate){rec.validating=true;q('svg[data-b]',palCam).setAttribute('data-hide','');spin.style.display='';try{rec.r.stop();}catch(e){finish();}
      var R0=rec;setTimeout(function(){if(rec===R0&&rec.validating)finish();},R0.vs?25000:2500);}
    else{rec.cancel=true;input.value=rec.before;try{rec.r.abort();}catch(e){}finish();}
  }
  function finish(){
    if(!rec)return;var R=rec;rec=null;if(R.vs)R.vs.cancel();
    cancelAnimationFrame(R.raf);if(R.stream)R.stream.getTracks().forEach(function(t){t.stop();});if(R.ac)R.ac.close();
    spin.style.display='none';voiceRow.removeAttribute('data-on');swap(palMic,false);palCam.removeAttribute('data-rec');swap(palCam,false);
    palMic.setAttribute('aria-label','Search by voice');palCam.setAttribute('aria-label','Search by image');
    if(isOpen())input.focus();
  }
  function draw(){
    if(!rec)return;var R=rec;
    var dpr=window.devicePixelRatio||1,w=canvas.clientWidth,h=canvas.clientHeight;
    if(canvas.width!==Math.round(w*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    var ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    var lvl=0;if(R.an){R.an.getFloatTimeDomainData(R.buf);var s=0;for(var i=0;i<R.buf.length;i++)s+=R.buf[i]*R.buf[i];lvl=Math.min(1,Math.sqrt(s/R.buf.length)*9);}
    var now=performance.now();
    if(lvl>0.12){R.lastVoice=now;R.spoke=true;}
    if(R.spoke&&!R.validating&&now-R.lastVoice>2200){stopVoice(true);}
    var step=3,max=Math.floor(w/step);
    R.hist.push(lvl);if(R.hist.length>max)R.hist.shift();
    var mid=h/2,n=R.hist.length,x0=0;
    var g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(250,250,250,0)');g.addColorStop(0.18,'rgba(250,250,250,.55)');g.addColorStop(1,'rgba(250,250,250,.95)');
    ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
    for(var k=0;k<n;k++){var x=x0+k*step;var a=R.hist[k]*(h/2-4);var y=mid+Math.sin(k*0.9+now/90)*a;
      if(k===0)ctx.moveTo(x,y);else{var px=x0+(k-1)*step;ctx.quadraticCurveTo(px,ctx._py||y,(px+x)/2,(y+(ctx._py||y))/2);}ctx._py=y;}
    ctx.stroke();
    var hx=x0+(n-1)*step;ctx.fillStyle='#fafafa';ctx.beginPath();ctx.arc(hx,mid+Math.sin((n-1)*0.9+now/90)*R.hist[n-1]*(h/2-4),2.2,0,Math.PI*2);ctx.fill();
    R.raf=requestAnimationFrame(draw);
  }

  // ---------- tooltip ----------
  var tip=document.createElement('div');tip.id='tt-tip';document.body.appendChild(tip);var tipT;
  function showTip(el){var lab=el.getAttribute('aria-label');if(!lab)return;clearTimeout(tipT);tipT=setTimeout(function(){var r=el.getBoundingClientRect();tip.textContent=lab;tip.style.left=(r.left+r.width/2)+'px';tip.style.top=(r.top-10)+'px';tip.setAttribute('data-on','');ttClampTip(tip,r.left+r.width/2);},250);}
  function hideTip(){clearTimeout(tipT);tip.removeAttribute('data-on');}
  document.addEventListener('mouseover',function(e){var b=e.target.closest&&e.target.closest('[data-tt-mic],[data-slot="search-bar-visual-search"],#explorer-search-palette .tt-ok');if(b)showTip(b);});
  document.addEventListener('mouseout',function(e){var b=e.target.closest&&e.target.closest('[data-tt-mic],[data-slot="search-bar-visual-search"],#explorer-search-palette .tt-ok');if(b&&!b.contains(e.relatedTarget))hideTip();});

  // ---------- clicks ----------
  document.addEventListener('click',function(e){
    var t=e.target;if(!t.closest)return;
    if(t.closest('#tt-ai'))return;
    var hb=t.closest('[data-testid="search-bar"]');
    if(hb&&!t.closest('#tt-portal-search')){e.preventDefault();e.stopPropagation();hideTip();
      if(t.closest('[data-tt-mic]')){open();setTimeout(startVoice,120);}
      else if(t.closest('[data-slot="search-bar-visual-search"]')){open();file.click();}
      else if(isOpen())close();
      else open();
      return;}
    var pill=t.closest('[data-tt-query]');if(pill&&pill.getAttribute('data-tt-query')){e.preventDefault();e.stopPropagation();open(pill.getAttribute('data-tt-query'));return;}
    if(!t.closest('#tt-portal-search'))return;
    e.stopPropagation();
    var th=t.closest('.tt-thumb');if(th){e.preventDefault();if(th.__rm)th.__rm();return;}
    if(t.closest('[data-tt-close]')){e.preventDefault();close();return;}
    if(t.closest('[data-slot="search-palette-veil"]')||t.getAttribute('role')==='presentation'){close();return;}
    if(t.closest('[data-tt-mic]')){e.preventDefault();if(rec)stopVoice(false);else startVoice();return;}
    if(t.closest('.tt-ok')){e.preventDefault();if(rec){if(!rec.validating)stopVoice(true);}else if(images.length<3)file.click();else flash('You can add up to 3 images.');return;}
    var sug=t.closest('[data-tt-suggest]');if(sug&&pal.hasAttribute('data-tt-ai')){e.preventDefault();input.value=sug.getAttribute('data-tt-suggest');submit();return;}
    if(t.closest('[data-tt-allchats]')){e.preventDefault();close();if(window.ttGo)ttGo({modal:'history'});return;}
    if(sug){e.preventDefault();input.value=sug.getAttribute('data-tt-suggest');input.focus();input.setSelectionRange(input.value.length,input.value.length);return;}
    var opt=t.closest('[data-destination="shops"]');if(opt){e.preventDefault();var v=input.value;close();var ex=q('[data-testid="workspace nav explorer"]');if(ex)ex.click();return;}
    if(t.closest('[data-keyword-bar]')&&!t.closest('.tt-thumb'))input.focus();
  },true);

  document.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();isOpen()?close():open();}});

  // ---------- help submenu ----------
  var accP=document.getElementById('tt-portal-account');var menu=q('[data-testid="account menu"]',accP);
  var help=qa('[role="menuitem"]',menu).filter(function(m){return /^Help/.test(m.textContent.trim());})[0];
  var base=qa('[role="menuitem"]',menu).filter(function(m){return /^Settings/.test(m.textContent.trim());})[0];
  var refT=q('[data-testid="account menu referrals"]',accP);
  function ic(v,o){if(window.ttGo)ttGo({modal:null});if(window.ttIC&&ttIC.open)ttIC.open(v,o);}
  function mkSub(trigger,id,w,items){
    var sub=document.createElement('div');sub.id=id;sub.className='tt-sub';
    var m2=menu.cloneNode(false);m2.removeAttribute('id');m2.removeAttribute('data-testid');m2.style.width=w+'px';m2.style.maxHeight='none';sub.appendChild(m2);
    items.forEach(function(it){
      var n=base.cloneNode(true);n.removeAttribute('id');n.removeAttribute('data-testid');
      var sv=q('svg',n);if(sv){var x=document.createElement('span');x.innerHTML=it[1];sv.parentNode.replaceChild(x.firstChild,sv);}
      var walker=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);var tn;while((tn=walker.nextNode())){if(tn.nodeValue.trim()){tn.nodeValue=it[0];break;}}
      if(it[4]){var lb=q('.flex-1.truncate',n);if(lb){lb.className='tt-sub2';lb.innerHTML='<span class=tt-sub2__t></span><span class=tt-sub2__s></span>';q('.tt-sub2__t',lb).textContent=it[0];n.classList.add('tt-sub2-item');
        var sb=q('.tt-sub2__s',lb);n._sub=function(){var v=it[4]();if(sb.__v!==v){sb.__v=v;sb.innerHTML=v;}};n._sub();(sub._subs||(sub._subs=[])).push(n._sub);}}
      if(it[2]){var bd=document.createElement('span');bd.textContent=it[2];bd.style.cssText='margin-left:auto;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:600;line-height:18px;'+(it[2]==='New'?'background:var(--brand);color:var(--brand-foreground)':'background:rgba(255,255,255,.1);color:inherit;opacity:.8');n.appendChild(bd);}
      n.addEventListener('mouseenter',function(){n.setAttribute('data-highlighted','');});n.addEventListener('mouseleave',function(){n.removeAttribute('data-highlighted');});
      n.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(it[3])it[3](n);});
      m2.appendChild(n);});
    accP.appendChild(sub);
    var ht;
    function on(v){if(v){trigger.setAttribute('data-tt-keep','');trigger.setAttribute('data-highlighted','');}else{trigger.removeAttribute('data-tt-keep');trigger.removeAttribute('data-highlighted');}}
    function showSub(){clearTimeout(ht);if(sub.hasAttribute('data-on'))return;document.dispatchEvent(new CustomEvent('tt-account-submenu',{detail:sub}));(sub._subs||[]).forEach(function(f){f();});var mr=menu.getBoundingClientRect(),hr=trigger.getBoundingClientRect();sub.setAttribute('data-on','');on(1);
      var sh=m2.offsetHeight;sub.style.left=(mr.right-6)+'px';sub.style.top=Math.max(8,Math.min(hr.bottom+6-sh,window.innerHeight-8-sh))+'px';}
    function hideSub(now){clearTimeout(ht);if(now===true){sub.removeAttribute('data-on');on(0);return;}ht=setTimeout(function(){sub.removeAttribute('data-on');on(0);},160);}
    document.addEventListener('tt-account-submenu',function(e){if(e.detail!==sub)hideSub(true);});
    trigger.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')showSub();});trigger.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hideSub();});
    sub.addEventListener('mouseenter',function(){clearTimeout(ht);});sub.addEventListener('mouseleave',hideSub);
    trigger.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();sub.hasAttribute('data-on')?hideSub(true):showSub();});
    qa('[role="menuitem"]',menu).forEach(function(m){if(m!==trigger)m.addEventListener('mouseenter',function(){hideSub(true);});});
    new MutationObserver(function(){if(accP.style.display==='none')hideSub(true);}).observe(accP,{attributes:true,attributeFilter:['style']});
  }
  if(menu&&help&&base){
    var H={help:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="7.25"/><path d="M6.75 6.75a2.25 2.25 0 1 1 3.1 2.08c-.5.22-.85.7-.85 1.25v.17"/><circle cx="9" cy="12.75" r=".4" fill="currentColor"/></svg>',
      tour:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="7.25"/><path d="M7.5 6.4v5.2c0 .35.38.57.68.39l4.2-2.6a.45.45 0 0 0 0-.78l-4.2-2.6a.45.45 0 0 0-.68.39z"/></svg>',
      news:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.25 6.75h2l6-3.5v11.5l-6-3.5h-2a1.5 1.5 0 0 1-1.5-1.5v-1.5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M6.25 11.25l1 3.5"/><path d="M15.25 7.75v2.5"/></svg>',
      status:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15.6 9.4c.4-.6.65-1.3.65-2.1A3.8 3.8 0 0 0 9 5.5a3.8 3.8 0 0 0-7.25 1.8c0 3.9 4.6 6.9 7.25 8.2 1.1-.55 2.5-1.4 3.7-2.5"/><path d="M1.75 9.25h3l1.5-2 2 4 1.5-2h1.5"/></svg>'};
    var shutMenu=function(){if(window.ttGo)ttGo({modal:null});};
    mkSub(help,'tt-help-sub',240,[['Help centre',H.help,0,function(){ic('help');}],['Replay the tour',H.tour,0,function(){shutMenu();if(window.ttWsLoad)ttWsLoad(new Promise(function(r){setTimeout(r,1200);}));}],["What's new",H.news,'New',function(){shutMenu();if(window.ttNews)ttNews.open();else if(window.ttChangelog)ttChangelog.open(null);}],['Status',H.status,0,shutMenu]]);
    if(refT){
      var R={gift:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.25" y="5.25" width="13.5" height="3.5" rx="1"/><path d="M3.75 8.75v5.5a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2v-5.5M9 5.25v11M9 5.25S8.25 2 6 2c-1.24 0-1.75.9-1.75 1.5 0 1.6 4.75 1.75 4.75 1.75ZM9 5.25S9.75 2 12 2c1.24 0 1.75.9 1.75 1.5 0 1.6-4.75 1.75-4.75 1.75Z"/></svg>',
        aff:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.75 15.25h12.5M5 12.5V9M9 12.5V5M13 12.5V7.5"/></svg>',
        tools:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.9 4.35a3.25 3.25 0 0 0 3.9 4.1l1.2 1.2-6.4 6.35a1.77 1.77 0 0 1-2.5-2.5l6.35-6.4"/><path d="M2.75 4.25l2-2 2.5 2.5v1.5h-1.5z"/><path d="M7.25 6.25l2 2"/></svg>',
        copy:'<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 9.5l3.25 3.25 7.25-7.5"/></svg>'};
      var invite=function(n){var ws={};try{ws=JSON.parse(localStorage.getItem('tt-ws')||'{}');}catch(x){}var c=(ws.list||[]).filter(function(w){return w.id===ws.cur;})[0];
        var link='https://app.usewok.io/r/'+((c&&c.slug)||'antoine-valtons-workspace');if(navigator.clipboard)navigator.clipboard.writeText(link);
        var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),tn;while((tn=w.nextNode())){if(tn.nodeValue.trim()){var o=tn.nodeValue;tn.nodeValue='Link copied';clearTimeout(n._t);n._t=setTimeout(function(){tn.nodeValue=o;},1600);break;}}};
      var L24=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';};
      var R2={gift:L24('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'),
        net:L24('<circle cx="12" cy="4.75" r="2.5"/><path d="M12 7.25v9"/><path d="M5 16.25V14a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2.25"/><circle cx="5" cy="18.75" r="2.5"/><circle cx="12" cy="18.75" r="2.5"/><circle cx="19" cy="18.75" r="2.5"/>'),
        tag:L24('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>')};
      var wsName=function(){var c=window.ttWS&&ttWS.cur&&ttWS.cur();return '<span>Workspace</span> <span data-tt-notr>'+String(c&&c.name||'').replace(/[&<>"]/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x];})+'</span>';};
      mkSub(refT,'tt-ref-sub',260,[['Invite a friend',R2.gift,0,function(){ttGo({modal:'referral'});}],['Become an affiliate',R2.net,0,function(){ttGo({view:'affiliate',modal:null});},function(){return '20% per confirmed pack';}],['Free Tools',R2.tag,0,function(){ttGo({view:'freetools',modal:null});}]]);
    }
  }
})();
