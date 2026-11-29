(function(){
// Onboarding: profile → looking for → business → team (one page, animated steps), then the plan
// page, then the "preparing your workspace" page. Answers are kept locally and reused by the workspace.
var d=document,KEY='tt-onb';
function init(access){if(!access){location.replace('/login');return;}
// onboarding not finished yet: login, get started and the workspace send back here until "Enter the app"
try{localStorage.setItem('tt-onb-pending','1');}catch(e){}
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function txt(b){return b.textContent.replace(/\s+/g,' ').trim();}
function btn(label,r){return qa('button',r).filter(function(b){return txt(b)===label;})[0];}
var S=access.answers||{},cloudStep=access.step||0,queue=Promise.resolve(),timer=0;
function persist(action){clearTimeout(timer);var body=JSON.stringify({answers:S,step:cloudStep,action:action||'save'});queue=queue.catch(function(){}).then(function(){return fetch('/api/onboarding',{method:'POST',headers:{authorization:'Bearer '+ttToken(),'content-type':'application/json'},body:body}).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to save onboarding');return v;});});});return queue;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));if(S.name)localStorage.setItem('tt-display-name',S.name);}catch(e){}clearTimeout(timer);timer=setTimeout(function(){persist().catch(function(){});},300);}
function go(p){if(p.indexOf('onboarding-plan')>=0)cloudStep=4;save();persist(p.indexOf('onboarding-ready')>=0?'plan':'save').then(function(){location.href=p.replace('.html','');}).catch(function(e){alert(e.message);location.reload();});}
// moving between the questionnaire, the packs and the last page: a soft cross-fade instead of a blank flash,
// the next page fetched in advance, and a small spinner on the button while it opens
var vt=d.createElement('style');vt.textContent='@view-transition{navigation:auto}::view-transition-group(root){animation-duration:.28s}::view-transition-old(root),::view-transition-new(root){animation-timing-function:cubic-bezier(.22,1,.36,1)}'+
  '.tt-onb-spin{display:inline-block;width:14px;height:14px;margin-left:8px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;opacity:.85;vertical-align:-2px;animation:ttOnbSpin .7s linear infinite}@keyframes ttOnbSpin{to{rotate:360deg}}'+
  '@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}';d.head.appendChild(vt);
function pre(p){var l=d.createElement('link');l.rel='prefetch';l.as='document';l.href=p;d.head.appendChild(l);}
function busy(b){if(!b||b.hasAttribute('data-busy'))return false;b.setAttribute('data-busy','');b.setAttribute('aria-busy','true');b.style.pointerEvents='none';
  var s=d.createElement('span');s.className='tt-onb-spin';s.setAttribute('aria-hidden','true');b.appendChild(s);return true;}
function goBusy(b,p){if(b&&!busy(b))return;requestAnimationFrame(function(){setTimeout(function(){go(p);},60);});}
function setOn(b,on){b.classList.toggle('border-transparent',!on);b.classList.toggle('border-foreground',on);}
// the sign-in account's own photo (Google or other provider), even a generic one
function gpic(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(!/^sb-.+-auth-token$/.test(k))continue;
  var o=JSON.parse(localStorage.getItem(k)||'{}'),u=(o&&(o.user||(o.currentSession&&o.currentSession.user)))||{},m=u.user_metadata||{};
  var p=m.avatar_url||m.picture||'';if(p)return String(p);}}catch(e){}return '';}
// no picture yet: the same letter tile as a workspace without a logo (H, AV…), in the same violet
function initials(n){var w=String(n||'').trim().split(/\s+/),t=((w[0]||'').charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase()||'U';
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#31294c"/><text x="32" y="'+(t.length>1?40:41)+'" text-anchor="middle" font-family="Inter,system-ui,-apple-system,sans-serif" font-size="'+(t.length>1?23:26)+'" font-weight="700" letter-spacing="-.3" fill="#cbbdff">'+t.replace(/[<&]/g,'')+'</text></svg>');}
// Cloud progress is authoritative; never clear an incomplete questionnaire on refresh.
try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}

var form=q('[data-testid="signup form"]'),idx=form&&+form.getAttribute('data-step-index');
if(q('[data-testid="signup prepare"]'))ready();else if(idx===4)plans();else if(form)steps();

// ---------- steps 1 to 4 ----------
function steps(){
  var fs=q('fieldset',form),panels=qa(':scope>.t-panel-step',fs).slice(0,4),h1=q('h1',form),main=form.closest('main');
  var TITLES=['Tell us about you','What are you looking for?','What best describes your business?','About your team'];
  var back=btn('Back',main),next=btn('Continue',main),fill=q('[data-slot=progress-bar-fill]',main),track=q('[data-slot=progress-bar-track]',main);
  var p0=panels[0],nameIn=q('input[maxlength="32"]',p0),cTrig=q('[data-testid=country]',p0),dTrig=q('[data-testid="phone dial code"]',p0),tel=q('input[type=tel]',p0);
  var av=q('[data-slot=avatar-image]',p0),file=q('input[type=file]',p0),rm=btn('Remove',p0);
  var prev=q('[data-testid="signup preview"]'),pName=prev&&q('.signup-foil__card .truncate',prev),pAv=prev&&q('.signup-foil__card img',prev),aTpl=prev&&q('[data-answer]',prev),aBox=aTpl&&aTpl.parentNode;
  if(aTpl)aTpl.remove();
  var bizG=q('[role=radiogroup]',panels[2]),subWrap=q('h2',panels[2]);subWrap=subWrap&&subWrap.parentNode;
  var teamG=qa('[role=radiogroup]',panels[3]),lookG=q('[role=group]',panels[1]);
  // the brand AI answers are checked for: its name and its website, same fields as Name
  var brIn=null,siteIn=null,fieldTpl=nameIn&&nameIn.parentNode;
  if(fieldTpl&&panels[2]&&panels[2].firstElementChild){var grid=d.createElement('div');grid.className='grid gap-4 sm:grid-cols-2';
    var mk=function(id,lab,ph,type){var f=fieldTpl.cloneNode(true),l=q('label',f),i=q('input',f);l.setAttribute('for',id);l.textContent=lab;i.id=id;i.value='';i.placeholder=ph;i.type=type;i.maxLength=80;i.autocomplete='off';grid.appendChild(f);return i;};
    brIn=mk('tt-onb-brand','Brand or company name','Acme','text');siteIn=mk('tt-onb-site','Website','acme.com','url');
    brIn.value=S.brand||'';siteIn.value=S.site||'';panels[2].firstElementChild.insertBefore(grid,panels[2].firstElementChild.firstChild);
    siteIn.addEventListener('blur',function(){siteIn.toggleAttribute('aria-invalid',!!siteIn.value.trim()&&!siteOk());});}
  function siteOk(){return /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test((siteIn&&siteIn.value||'').trim());}
  // start from a clean form, then restore saved answers
  qa('button[role=radio]',fs).forEach(function(b){radio(b,false);});
  qa('button[aria-pressed]',fs).forEach(function(b){b.setAttribute('aria-pressed','false');setOn(b,false);});
  function radio(b,on){b.setAttribute('aria-checked',on?'true':'false');b.toggleAttribute('data-checked',on);b.toggleAttribute('data-unchecked',!on);setOn(b,on);
    var i=b.nextElementSibling;if(i&&i.tagName==='INPUT')i.checked=on;}
  function pick(g,label){qa('button[role=radio]',g).forEach(function(b){radio(b,txt(b)===label);});}
  function picked(g){var b=g&&q('button[aria-checked=true]',g);return b?txt(b):'';}
  function pressed(g){return g?qa('button[aria-pressed=true]',g).map(txt):[];}
  function press(g,list){qa('button[aria-pressed]',g).forEach(function(b){var on=list.indexOf(txt(b))>-1;b.setAttribute('aria-pressed',on?'true':'false');setOn(b,on);});}
  if(S.biz)pick(bizG,S.biz);if(S.team)pick(teamG[0],S.team);if(S.role)pick(teamG[1],S.role);
  if(S.look)press(lookG,S.look);if(S.sub&&subWrap)press(subWrap,S.sub);
  if(nameIn){nameIn.value=S.name||localStorage.getItem('tt-display-name')||'';}
  if(tel)tel.value=S.phone||'';
  function setFlag(trig,c,label){var f=q('span[aria-hidden]',trig);if(f){f.setAttribute('data-tt-flag','');f.innerHTML='<img alt="" src="'+ttCountry.flag(c[0])+'">';}
    var t=q(label?'.tabular-nums':'.truncate',trig);if(t)t.textContent=label?'+'+c[2]:c[1];}
  function country(c){S.country=c[0];setFlag(cTrig,c);if(!S.dialSet)dial(c);
    var pf=pName&&pName.nextElementSibling;if(pf){pf.setAttribute('data-tt-flag','');pf.innerHTML='<img alt="" src="'+ttCountry.flag(c[0])+'">';}}
  function dial(c){S.dial=c[0];setFlag(dTrig,c,1);if(tel)tel.style.paddingInlineStart=(q('[data-slot=input-start-adornment]',p0).offsetWidth+10)+'px';}
  if(window.ttCountry){country(ttCountry.find(S.country||'fr'));if(S.dial)dial(ttCountry.find(S.dial));
    cTrig.addEventListener('click',function(e){e.preventDefault();ttCountry.open(cTrig,S.country,function(c){country(c);sync();});});
    dTrig.addEventListener('click',function(e){e.preventDefault();ttCountry.open(dTrig,S.dial,function(c){S.dialSet=1;dial(c);sync();},1);});}
  function avatar(){var src=S.avatar||gpic()||initials(S.name);if(av)av.src=src;if(pAv)pAv.src=src;if(rm)rm.style.visibility=S.avatar?'':'hidden';}
  if(file)file.addEventListener('change',function(){var f=file.files&&file.files[0];if(!f)return;var fr=new FileReader(),im=new Image();
    im.onload=function(){var c=d.createElement('canvas'),k=Math.min(im.naturalWidth,im.naturalHeight);c.width=c.height=256;c.getContext('2d').drawImage(im,(im.naturalWidth-k)/2,(im.naturalHeight-k)/2,k,k,0,0,256,256);
      S.avatar=c.toDataURL('image/jpeg',.86);avatar();save();};fr.onload=function(){im.src=String(fr.result);};fr.readAsDataURL(f);file.value='';});
  if(rm)rm.addEventListener('click',function(e){e.preventDefault();S.avatar='';avatar();save();});
  var cur=0;
  function valid(i){if(i===0)return !!(nameIn&&nameIn.value.trim());if(i===1)return pressed(lookG).length>0;
    if(i===2){var b=picked(bizG);if(brIn&&(!brIn.value.trim()||!siteOk()))return false;return !!b&&(b!=='Marketing agency'||!subWrap||pressed(subWrap).length>0);}
    return !!picked(teamG[0])&&!!picked(teamG[1]);}
  function sync(){S.name=nameIn?nameIn.value.trim():'';S.phone=tel?tel.value.trim():'';S.look=pressed(lookG);S.biz=picked(bizG);S.sub=subWrap?pressed(subWrap):[];S.team=picked(teamG[0]);S.role=picked(teamG[1]);
    if(brIn){S.brand=brIn.value.trim();S.site=siteIn.value.trim();if(siteOk())siteIn.removeAttribute('aria-invalid');}
    if(subWrap)subWrap.hidden=S.biz!=='Marketing agency';
    next.disabled=!valid(cur);if(pName)pName.textContent=S.name||'Your name';if(!S.avatar)avatar();
    // every answer shows on the card on the right, in the order of the questions
    if(aBox){aBox.innerHTML='';S.look.concat([S.biz],S.biz==='Marketing agency'?S.sub:[],[S.role]).filter(Boolean).forEach(function(a){var x=aTpl.cloneNode(false);x.setAttribute('data-answer',a);x.textContent=a;aBox.appendChild(x);});}
    save();}
  function show(i,first){cur=i;cloudStep=i;panels.forEach(function(p,k){var on=k===i;p.setAttribute('data-step-state',on?'active':'inactive');p.setAttribute('data-step-direction',k<i?'leading':'trailing');
      if(on){p.removeAttribute('inert');p.removeAttribute('aria-hidden');}else{p.setAttribute('inert','');p.setAttribute('aria-hidden','true');}});
    h1.textContent=TITLES[i];form.setAttribute('data-step-index',i);var pc=(i+1)/5*100;
    if(fill)fill.style.transform='translateX(calc(-100% + max('+pc+'%,2px)))';if(track){track.setAttribute('aria-valuenow',i+1);track.setAttribute('aria-valuetext',pc+'%');}
    back.style.visibility=i?'':'hidden';sync();try{history.replaceState(null,'','#'+i);}catch(e){}
    if(!first&&i===0&&nameIn&&matchMedia('(pointer:fine)').matches)setTimeout(function(){nameIn.focus();},60);
    if(!first)h1.focus({preventScroll:true});}
  fs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!fs.contains(b))return;
    if(b.getAttribute('role')==='radio'){e.preventDefault();pick(b.closest('[role=radiogroup]'),txt(b));sync();return;}
    if(b.hasAttribute('aria-pressed')){e.preventDefault();var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');setOn(b,on);sync();}});
  fs.addEventListener('keydown',function(e){var b=e.target.closest&&e.target.closest('button[role=radio]');if(!b||!/^Arrow/.test(e.key))return;e.preventDefault();
    var all=qa('button[role=radio]',b.closest('[role=radiogroup]')),k=(all.indexOf(b)+(/Right|Down/.test(e.key)?1:all.length-1))%all.length;all[k].focus();pick(b.closest('[role=radiogroup]'),txt(all[k]));sync();});
  fs.addEventListener('input',sync);
  if(nameIn)nameIn.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();next.click();}});
  next.addEventListener('click',function(e){e.preventDefault();if(next.disabled)return;sync();if(cur<3)show(cur+1);else goBusy(next,'/onboarding-plan.html');});
  pre('/onboarding-plan.html');
  back.addEventListener('click',function(e){e.preventDefault();if(cur>0)show(cur-1);});
  show(Math.min(cloudStep,3),true);avatar();
}

// ---------- plan ----------
function plans(){
  var PRICES={starter:[89,189,499],professional:[169,349,999],business:[299,629,1799]},NOTE='One-time payment',main=form.closest('main');
  var tabs=qa('[aria-label="Billing period"] [role=radio]',form),ON=tabs[0].className,OFF=tabs[1].className;
  function roll(wrap,val){var digits=String(val).split(''),cols=qa(':scope > span.inline-block',wrap),tpl=cols[0];
    while(cols.length<digits.length){var c=tpl.cloneNode(true);c.firstChild.style.transform='translateY(0em)';cols[cols.length-1].after(c);cols.push(c);}
    while(cols.length>digits.length)cols.shift().remove();
    var sr=q('.sr-only',wrap);if(sr)sr.textContent='€'+val;void wrap.offsetWidth;
    cols.forEach(function(c,i){c.firstChild.style.transitionDelay=(40*(i+1))+'ms';c.firstChild.style.transform='translateY(-'+digits[i]+'em)';});}
  function period(i){tabs.forEach(function(b,k){b.className=k===i?ON:OFF;b.setAttribute('aria-checked',k===i?'true':'false');});
    Object.keys(PRICES).forEach(function(k){var sec=q('[data-testid="billing plan '+k+'"]',form);if(!sec)return;var w=q('.sr-only',sec);w=w&&w.parentNode;if(w)roll(w,PRICES[k][i]);
      qa('span',sec).forEach(function(x){if(!x.children.length&&/^\//.test(txt(x)))x.textContent='/ one time';});
      var box=q('[class*="@container/price"]',sec),ps=box?qa(':scope > p',box):[];if(ps.length>1)ps[ps.length-1].textContent=NOTE;});
    // struck-through reference price and "Save x%", exactly as on the pricing page
    if(window.ttPlansPer)ttPlansPer(i);
    S.period=i;try{localStorage.setItem('tt-period',i);}catch(e){}save();}
  // the plan page uses the site's orange, like the landing page, never the workspace violet
  var oc=d.createElement('style');oc.textContent=':root,:root.dark,.dark,html{--brand:#ff6a00!important;--brand-foreground:#fff!important;--brand-hover:#ff8a2b!important;--brand-ink:#ff8a2b!important;--brand-solid:#ff6a00!important;--brand-solid-hover:#ff7a1a!important;--brand-solid-foreground:#fff!important;--brand-tint:color-mix(in srgb,#ff6a00 14%,transparent)!important}';
  d.head.appendChild(oc);
  tabs.forEach(function(b,i){b.addEventListener('click',function(e){e.preventDefault();period(i);});});
  var sv=0;try{sv=+localStorage.getItem('tt-period')||0;}catch(e){}period(sv>=0&&sv<3?sv:0);
  qa('[data-testid^="billing plan "]',form).forEach(function(sec){var b=btn('Choose plan',sec);if(b)b.addEventListener('click',function(e){e.preventDefault();S.plan=sec.getAttribute('data-testid').replace('billing plan ','');goBusy(b,'/onboarding-ready.html');});});
  pre('/onboarding-ready.html');
  // Download the workspace while the visitor chooses a pack, rather than starting only on the final page.
  pre('/workspace');
  var bk=btn('Back',main),dl=btn('Decide later',main);
  if(bk)bk.addEventListener('click',function(e){e.preventDefault();go('/onboarding.html#3');});
  if(dl)dl.addEventListener('click',function(e){e.preventDefault();S.plan='';goBusy(dl,'/onboarding-ready.html');});
}

// ---------- preparing the workspace ----------
function ready(){
  var main=q('[data-testid="signup prepare"]'),enter=btn('Enter the app',main);
  qa('button[aria-pressed]',main).forEach(function(b){b.setAttribute('aria-pressed','false');setOn(b,false);
    b.addEventListener('click',function(e){e.preventDefault();var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');setOn(b,on);});});
  // the workspace starts loading as soon as this page appears; "Enter the app" stays greyed until it is ready,
  // then a click plays the workspace loading screen (dark theme) for one second and opens it from cache
  var WS='/workspace',ok=false;
  if(enter){enter.setAttribute('aria-disabled','true');enter.style.opacity='.5';enter.style.cursor='default';enter.style.transition='opacity .3s ease';}
  var target=WS+(S.plan?'?modal=upgrade':''),want=false;
  // Chrome/Edge: once the workspace is downloaded, it is also fully built in the background (prerender),
  // so "Enter the app" swaps to a page that is already displayed. Other browsers open it from cache as before.
  function prerender(){try{if(!(HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')))return;
    var sr=d.createElement('script');sr.type='speculationrules';sr.textContent=JSON.stringify({prerender:[{source:'list',urls:[target],eagerness:'immediate'}]});d.head.appendChild(sr);}catch(e){}}
  var cacheReady=false,scanReady=false,fallback=false,deadline=false,pollTimer=0,started=false;
  var note=null,retry=null,spin=null,label=null,oldWidth='',oldHeight='',oldPosition='';
  if(enter){
    oldWidth=enter.style.width;oldHeight=enter.style.height;
    enter.style.width=enter.getBoundingClientRect().width+'px';
    enter.style.height=enter.getBoundingClientRect().height+'px';
    label=d.createDocumentFragment();while(enter.firstChild)label.appendChild(enter.firstChild);
    enter.setAttribute('aria-label','Loading workspace');
    spin=d.createElement('span');spin.className='tt-onb-spin';spin.style.marginLeft='0';spin.style.verticalAlign='middle';spin.setAttribute('aria-hidden','true');enter.appendChild(spin);
    enter.setAttribute('aria-busy','true');
    var host=enter.parentNode;oldPosition=host.style.position;
    if(getComputedStyle(host).position==='static')host.style.position='relative';
    note=d.createElement('div');note.className='text-xs text-muted-foreground font-light';
    note.style.cssText='position:absolute;top:100%;left:0;width:100%;text-align:center;padding-top:4px';
    note.setAttribute('role','status');host.appendChild(note);
  }
  // ten short progress lines under the button while the first analysis runs (French when chosen, English otherwise)
  var PH=(function(){try{return localStorage.getItem('tt-lang')==='fr';}catch(e){return false;}})()?
    ['Découverte de votre marque…','Recherche de vos forces…','Exploration de votre secteur…','Analyse de vos concurrents…','Test des requêtes clés…','Vérification de votre visibilité…','Mesure de votre impact…','Détection des opportunités…','Création de votre stratégie…','Finalisation de votre espace…']:
    ['Discovering your brand…','Finding your strengths…','Exploring your market…','Analyzing your competitors…','Testing key searches…','Checking your visibility…','Measuring your impact…','Spotting opportunities…','Building your strategy…','Finalizing your workspace…'];
  var phI=0,phT=0;
  function phrase(){if(ok||!note||retry)return;note.style.transition='opacity .35s ease';note.style.opacity='0';
    setTimeout(function(){if(ok||retry)return;note.textContent=PH[phI];note.style.opacity='1';if(phI<PH.length-1){phI++;phT=setTimeout(phrase,2200);}},350);}
  if(note){note.textContent=PH[0];phI=1;phT=setTimeout(phrase,2200);}
  function message(text,canRetry){if(!text&&!canRetry)return;clearTimeout(phT);
    if(!note)return;note.style.opacity='1';note.textContent=text;
    if(canRetry){retry=d.createElement('button');retry.type='button';retry.className='text-xs text-muted-foreground font-light';
      retry.style.cssText='margin-left:8px;text-decoration:underline';retry.textContent='Retry';
      retry.addEventListener('click',retryScan);note.appendChild(retry);}
  }
  function unlock(){if(ok||!cacheReady||(!scanReady&&!(fallback&&deadline)))return;ok=true;clearTimeout(pollTimer);clearTimeout(phT);
    if(note){note.remove();enter.parentNode.style.position=oldPosition;}
    if(enter){enter.textContent='';enter.appendChild(label);enter.style.width=oldWidth;enter.style.height=oldHeight;enter.removeAttribute('aria-busy');enter.removeAttribute('aria-label');}
    prerender();if(enter){enter.removeAttribute('aria-disabled');enter.style.opacity='';enter.style.cursor='';}if(want)open();}
  function unavailable(){fallback=true;clearTimeout(pollTimer);unlock();}
  function scanRequest(method){
    return Promise.resolve().then(function(){
      var token=window.ttToken&&window.ttToken();if(!token)throw new Error('Unavailable');
      var options={method:method,cache:'no-store',headers:{authorization:'Bearer '+token}};
      if(method==='POST'){
        var url=String(S.site||'').trim();if(!url)throw new Error('Missing website');
        if(!/^https?:\/\//i.test(url))url='https://'+url;
        options.headers['content-type']='application/json';options.body=JSON.stringify({url:url});
      }
      var controller=new AbortController(),timeout=setTimeout(function(){controller.abort();},10000);
      options.signal=controller.signal;
      return fetch('/api/scan',options).then(function(r){if(!r.ok)throw new Error('Unavailable');return r.json();})
        .finally(function(){clearTimeout(timeout);});
    });
  }
  function poll(){
    if(ok)return;
    scanRequest('GET').then(function(v){
      if(ok)return;
      if(v.status==='completed'){scanReady=true;message('',false);unlock();return;}
      if(v.status==='failed'){clearTimeout(pollTimer);if(spin)spin.hidden=true;
        message('The initial scan failed. Please retry.',true);return;}
      if(v.status!=='queued'&&v.status!=='running'){
        if(v.status==='missing'&&!started){started=true;setTimeout(function(){scanRequest('POST').catch(function(){});},5000);}
        else{unavailable();return;}
      }
      var p=v.progress,progress=p&&typeof p.done==='number'&&typeof p.total==='number'&&isFinite(p.done)&&isFinite(p.total);
      message('',false);
      pollTimer=setTimeout(poll,2000);
    }).catch(unavailable);
  }
  function retryScan(e){
    e.preventDefault();if(retry&&retry.disabled)return;want=false;
    if(!String(S.site||'').trim()){message('The confirmed website is missing. Please return to onboarding.',true);return;}
    if(retry)retry.disabled=true;if(spin)spin.hidden=false;
    message('Retrying scan...',false);
    scanRequest('POST').then(function(){fallback=false;poll();}).catch(function(){
      if(spin)spin.hidden=true;message('Unable to retry the scan. Please try again.',true);
    });
  }
  setTimeout(function(){deadline=true;unlock();},20000);
  poll();
  function warm(){return fetch(WS,{credentials:'same-origin'}).then(function(r){return r.text();}).then(function(h){
      var src=[],re=/<(?:script|link)\b[^>]*?(?:src|href)=["']?(\/tt-[^"'\s>]+)/g,m;while((m=re.exec(h)))if(src.indexOf(m[1])<0)src.push(m[1]);
      return Promise.all(src.slice(0,200).map(function(u){return fetch(u,{credentials:'same-origin'}).then(function(r){return r.blob();}).catch(function(){});}));});}
  var lw=new Promise(function(r){if(window.ttWsLoad)return r();var sc=d.createElement('script');sc.src='/tt-wsload.js?v=9';sc.onload=sc.onerror=function(){r();};d.head.appendChild(sc);});
  Promise.race([Promise.all([warm(),lw]),new Promise(function(r){setTimeout(r,20000);})]).then(function(){cacheReady=true;unlock();},function(){cacheReady=true;unlock();});
  // a click while it is still getting ready is kept: the workspace opens by itself as soon as it is ready
  if(enter)enter.addEventListener('click',function(e){e.preventDefault();if(enter.hasAttribute('data-busy'))return;if(!ok){want=true;return;}open();});
  function open(){if(!enter||enter.hasAttribute('data-busy'))return;enter.setAttribute('data-busy','');
    S.heard=qa('button[aria-pressed=true]',main).map(txt);S.done=1;save();
    persist('complete').then(function(a){try{localStorage.removeItem('tt-onb-pending');}catch(x){}location.replace(a.redirect||target);}).catch(function(e){enter.removeAttribute('data-busy');alert(e.message);});
  }
}
}
function show(){d.documentElement.classList.add('tt-onb-ready');}
if(window.ttAuthReady)window.ttAuthReady.then(function(a){try{init(a);}finally{if(a)requestAnimationFrame(show);}},show);else location.replace('/login');
})();
