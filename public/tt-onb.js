(function(){
// Onboarding: profile → looking for → business → team (one page, animated steps), then the plan
// page, then the "preparing your workspace" page. Answers are kept locally and reused by the workspace.
var d=document,KEY='tt-onb';
// Returns false when the visitor is sent elsewhere: the page must then never be shown, not even for a frame.
function init(access){if(!access){window.ttOnbLeaving=true;location.replace('/login');return false;}
if(access.redirect&&access.redirect!==location.pathname){window.ttOnbLeaving=true;location.replace(access.redirect);return false;}
// onboarding not finished yet: login, get started and the workspace send back here until "Enter the app"
try{localStorage.setItem('tt-onb-pending','1');if(!localStorage.getItem('tt-welcome-ts'))localStorage.setItem('tt-welcome-ts',String(Date.now()));}catch(e){}
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function txt(b){return b.textContent.replace(/\s+/g,' ').trim();}
function btn(label,r){return qa('button',r).filter(function(b){return txt(b)===label;})[0];}
var S=access.answers||{},cloudStep=access.step||0,queue=Promise.resolve(),timer=0;
function persist(action){clearTimeout(timer);var body=JSON.stringify({answers:S,step:cloudStep,action:action||'save'});queue=queue.catch(function(){}).then(function(){return fetch('/api/onboarding',{method:'POST',headers:{authorization:'Bearer '+ttToken(),'content-type':'application/json'},body:body}).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to save onboarding');return v;});});});return queue;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));if(S.name)localStorage.setItem('tt-display-name',S.name);}catch(e){}clearTimeout(timer);timer=setTimeout(function(){persist().catch(function(){});},300);}
function go(p){if(p.indexOf('onboarding-plan')>=0)cloudStep=4;else if(p.indexOf('onboarding-ready')>=0)cloudStep=5;else if(p.indexOf('#3')>=0)cloudStep=3;save();persist(p.indexOf('onboarding-ready')>=0?'plan':'save').then(function(){location.href=p.replace('','');}).catch(function(e){alert(e.message);location.reload();});}
// moving between the questionnaire, the packs and the last page: a soft cross-fade instead of a blank flash,
// the next page fetched in advance, and a small spinner on the button while it opens
var vt=d.createElement('style');vt.textContent='@view-transition{navigation:auto}::view-transition-group(root){animation-duration:.28s}::view-transition-old(root),::view-transition-new(root){animation-timing-function:cubic-bezier(.22,1,.36,1)}'+
  '.tt-onb-spin{display:inline-block;width:14px;height:14px;margin-left:8px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;opacity:.85;vertical-align:-2px;animation:ttOnbSpin .7s linear infinite}@keyframes ttOnbSpin{to{rotate:360deg}}'+
  // progress line under "Enter the app": a soft light sweep across the words, each line blurring in and out
  '.tt-onb-note{font-size:12.5px;line-height:18px;font-weight:450;letter-spacing:-.003em;font-feature-settings:"ss01","cv11";white-space:nowrap;'+
  'background:linear-gradient(90deg,color-mix(in srgb,var(--muted-foreground) 70%,transparent) 0%,color-mix(in srgb,var(--muted-foreground) 70%,transparent) 38%,var(--foreground) 50%,color-mix(in srgb,var(--muted-foreground) 70%,transparent) 62%,color-mix(in srgb,var(--muted-foreground) 70%,transparent) 100%);'+
  'background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ttOnbSweep 2.4s linear infinite;'+
  'transition:opacity .45s cubic-bezier(.22,1,.36,1),filter .45s cubic-bezier(.22,1,.36,1),transform .45s cubic-bezier(.22,1,.36,1)}'+
  '.tt-onb-note[data-out]{opacity:0;filter:blur(4px);transform:translateY(3px)}.tt-onb-note[data-err]{animation:none;background:none;color:var(--muted-foreground)}'+
  '@keyframes ttOnbSweep{from{background-position:100% 0}to{background-position:-150% 0}}'+
  '@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}.tt-onb-note{animation:none;background:none;color:var(--muted-foreground);transition:opacity .2s}.tt-onb-note[data-out]{filter:none;transform:none}}';d.head.appendChild(vt);
function pre(p){var l=d.createElement('link');l.rel='prefetch';l.as='document';l.href=p;d.head.appendChild(l);}
function busy(b){if(!b||b.hasAttribute('data-busy'))return false;b.setAttribute('data-busy','');b.setAttribute('aria-busy','true');b.style.pointerEvents='none';
  var s=d.createElement('span');s.className='tt-onb-spin';s.setAttribute('aria-hidden','true');b.appendChild(s);return true;}
function goBusy(b,p){if(b&&!busy(b))return;requestAnimationFrame(function(){setTimeout(function(){go(p);},60);});}
function setOn(b,on){b.classList.toggle('border-transparent',!on);b.classList.toggle('border-foreground',on);}
// the sign-in account's own photo (Google or other provider), even a generic one
// read only from the session verified by the server for this account, never from other entries left in the browser
function gpic(){try{var s=window.ttSession&&ttSession(),u=s&&s.user;if(!u||!access.user||u.id!==access.user.id)return '';
  var m=u.user_metadata||{};return String(m.avatar_url||m.picture||'');}catch(e){return '';}}
function paintAvatar(img,src,name){const next=src||initials(name);if(img.dataset.profileSrc===next)return;img.dataset.profileSrc=next;img.referrerPolicy='no-referrer';img.onerror=()=>{img.onerror=null;img.src=initials(name);};img.src=next;}
// no picture yet: the same letter tile as a workspace without a logo (H, AV…), in the same violet
// The tile colour follows the number of letters typed, in a fixed cycle of six:
// 1 orange, 2 light blue, 3 green, 4 red, 5 soft pink, 6 violet, then 7 starts again at orange.
var TILE=[['#4a2c18','#ffc08f'],['#173a4d','#a9ddff'],['#1b3f29','#a3e8b6'],['#4b1c20','#ffa8a8'],['#46233f','#f6b6dc'],['#31294c','#cbbdff']];
function initials(n){var s=String(n||'').trim(),w=s.split(/\s+/),t=((w[0]||'').charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase()||'U';
  var len=Array.from(s.replace(/\s+/g,'')).length,c=len?TILE[(len-1)%6]:TILE[5];
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="'+c[0]+'"/><text x="32" y="'+(t.length>1?40:41)+'" text-anchor="middle" font-family="Inter,system-ui,-apple-system,sans-serif" font-size="'+(t.length>1?23:26)+'" font-weight="700" letter-spacing="-.3" fill="'+c[1]+'">'+t.replace(/[<&]/g,'')+'</text></svg>');}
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
  if(nameIn){nameIn.value=S.name||access.name||'';}
  if(tel)tel.value=S.phone||'';
  function setFlag(trig,c,label){var f=q('span[aria-hidden]',trig);if(f){f.setAttribute('data-tt-flag','');f.innerHTML='<img alt="" src="'+ttCountry.flag(c[0])+'">';}
    var t=q(label?'.tabular-nums':'.truncate',trig);if(t)t.textContent=label?'+'+c[2]:c[1];}
  function country(c){S.country=c[0];setFlag(cTrig,c);if(!S.dialSet)dial(c);
    var pf=pName&&pName.nextElementSibling;if(pf){pf.setAttribute('data-tt-flag','');pf.innerHTML='<img alt="" src="'+ttCountry.flag(c[0])+'">';}}
  function dial(c){S.dial=c[0];setFlag(dTrig,c,1);if(tel)tel.style.paddingInlineStart=(q('[data-slot=input-start-adornment]',p0).offsetWidth+10)+'px';}
  // with no saved answer, the flag follows the site language (English by default)
  var LC={en:'us',fr:'fr',es:'es',de:'de',it:'it',pt:'pt',nl:'nl',zh:'cn'},lc=(window.ttLangCode||d.documentElement.lang||'en').slice(0,2);
  if(window.ttCountry){country(ttCountry.find(S.country||LC[lc]||'us'));if(S.dial)dial(ttCountry.find(S.dial));
    cTrig.addEventListener('click',function(e){e.preventDefault();ttCountry.open(cTrig,S.country,function(c){country(c);sync();});});
    dTrig.addEventListener('click',function(e){e.preventDefault();ttCountry.open(dTrig,S.dial,function(c){S.dialSet=1;dial(c);sync();},1);});}
  function avatar(){const src=S.avatar??gpic();[av,pAv].filter(Boolean).forEach(i=>paintAvatar(i,src,S.name));if(rm)rm.style.visibility=src?'':'hidden';}
  if(file)file.addEventListener('change',function(){var f=file.files&&file.files[0];if(!f)return;var fr=new FileReader(),im=new Image();
    im.onload=function(){var c=d.createElement('canvas'),k=Math.min(im.naturalWidth,im.naturalHeight);c.width=c.height=256;c.getContext('2d').drawImage(im,(im.naturalWidth-k)/2,(im.naturalHeight-k)/2,k,k,0,0,256,256);
      S.avatar=c.toDataURL('image/jpeg',.86);avatar();save();};fr.onload=function(){im.src=String(fr.result);};fr.readAsDataURL(f);file.value='';});
  if(rm)rm.addEventListener('click',function(e){e.preventDefault();S.avatar='';avatar();save();});
  // accounts made with an email code set their password here (tt-onb-pass.js)
  var PW=window.ttOnbPass?ttOnbPass.mount(fieldTpl,tel||nameIn,function(){sync();}):null;
  var cur=0;
  function valid(i){if(i===0)return !!(nameIn&&nameIn.value.trim())&&(!PW||PW.ok());if(i===1)return pressed(lookG).length>0;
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
  next.addEventListener('click',function(e){e.preventDefault();if(next.disabled)return;sync();
    if(cur===0&&PW&&PW.need){if(!busy(next))return;PW.commit().then(function(){show(1);},function(){}).then(function(){next.removeAttribute('data-busy');next.removeAttribute('aria-busy');next.style.pointerEvents='';var s=q('.tt-onb-spin',next);if(s)s.remove();});return;}
    // the website is confirmed: the live session (ten questions to three assistants) starts now, so its answers
    // are ready by the last page
    if(cur===2&&window.ttOnbLive&&S.site)ttOnbLive.start(S.site,S.brand);
    if(cur<3)show(cur+1);else goBusy(next,'/onboarding-plan');});
  pre('/onboarding-plan');
  back.addEventListener('click',function(e){e.preventDefault();if(cur>0)show(cur-1);});
  show(Math.min(cloudStep,3),true);avatar();
}

// ---------- plan ----------
function plans(){
  // the account's own picture (or its letter tile) replaces the saved page's placeholder
  qa('[data-slot=avatar-image]').forEach(function(i){paintAvatar(i,S.avatar??gpic(),S.name||access.name);});
  // price per month for each billing period, in the visitor's currency (shared with the pricing page)
  var UP=window.uwPricing,SYM=UP?UP.symbol:'$',NOTES=['billed monthly','billed quarterly','billed yearly'],main=form.closest('main');
  // same promo-adjusted prices as the pricing page and the workspace (tt-plans.js)
  var TP=window.ttPlans,PRICES=TP?{starter:TP.starter.price,professional:TP.pro.price,business:TP.business.price}:UP?{starter:UP.plans.starter.per,professional:UP.plans.pro.per,business:UP.plans.business.per}:{starter:[89,75,62],professional:[169,143,118],business:[299,254,209]};
  var tabs=qa('[aria-label="Billing period"] [role=radio]',form),ON=tabs[0].className,OFF=tabs[1].className;
  // subscription periods: Monthly, Quarterly (-15%), Yearly (-30%)
  [['Monthly'],['Quarterly','-15%'],['Yearly','-30%']].forEach(function(l,i){var b=tabs[i];if(!b)return;var t=[].filter.call(b.childNodes,function(n){return n.nodeType===3;})[0];if(t)t.nodeValue=l[0];var s=q('span',b);if(s&&l[1])s.textContent=l[1];});
  function roll(wrap,val){var digits=String(val).split(''),cols=qa(':scope > span.inline-block',wrap),tpl=cols[0];
    while(cols.length<digits.length){var c=tpl.cloneNode(true);c.firstChild.style.transform='translateY(0em)';cols[cols.length-1].after(c);cols.push(c);}
    while(cols.length>digits.length)cols.shift().remove();
    var sr=q('.sr-only',wrap);if(sr)sr.textContent=SYM+val;
    var sy=q(':scope > span[aria-hidden]:not(.inline-block)',wrap);if(sy)sy.textContent=SYM;void wrap.offsetWidth;
    cols.forEach(function(c,i){c.firstChild.style.transitionDelay=(40*(i+1))+'ms';c.firstChild.style.transform='translateY(-'+digits[i]+'em)';});}
  function period(i){tabs.forEach(function(b,k){b.className=k===i?ON:OFF;b.setAttribute('aria-checked',k===i?'true':'false');});
    Object.keys(PRICES).forEach(function(k){var sec=q('[data-testid="billing plan '+k+'"]',form);if(!sec)return;var w=q('.sr-only',sec);w=w&&w.parentNode;if(w)roll(w,PRICES[k][i]);
      qa('span',sec).forEach(function(x){if(!x.children.length&&/^\//.test(txt(x)))x.textContent='/ mo';});
      var box=q('[class*="@container/price"]',sec),ps=box?qa(':scope > p',box):[];if(ps.length>1)ps[ps.length-1].textContent=NOTES[i]||NOTES[0];});
    // struck-through reference price and "Save x%", exactly as on the pricing page
    if(window.ttPlansPer)ttPlansPer(i);
    S.period=i;try{localStorage.setItem('tt-period',i);}catch(e){}save();}
  var oc=d.createElement('style');oc.textContent='main[data-testid="signup steps"]{--brand:#7c5cff;--brand-foreground:#fff;--brand-hover:#694be0;--brand-ink:#a594ff;--brand-solid:var(--brand);--brand-solid-hover:var(--brand-hover);--brand-solid-foreground:#fff;--brand-tint:color-mix(in srgb,var(--brand) 14%,transparent)}';
  // phones: the plans scroll with the page instead of inside a small box
  oc.textContent+='@media (max-width:767px){main[data-testid="signup steps"]{align-items:flex-start!important;padding-top:4.5rem!important}'+
    'main[data-testid="signup steps"]>div>div.rounded-3xl{height:auto!important;padding:.5rem!important}'+
    'main[data-testid="signup steps"]>div>div.rounded-3xl>div{padding-left:.75rem!important;padding-right:.75rem!important}'+
    'main[data-testid="signup steps"] .t-scroll-fade-y{overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important;margin-right:0!important;padding-right:0!important}'+
    'main[data-testid="signup steps"] [aria-label="Billing period"]{max-width:100%;overflow-x:auto;scrollbar-width:none}}';
  d.head.appendChild(oc);
  tabs.forEach(function(b,i){b.addEventListener('click',function(e){e.preventDefault();period(i);});});
  var sv=0;try{sv=+localStorage.getItem('tt-period')||0;}catch(e){}period(sv>=0&&sv<3?sv:0);
  qa('[data-testid^="billing plan "]',form).forEach(function(sec){var b=btn('Choose plan',sec);if(b)b.addEventListener('click',function(e){e.preventDefault();S.plan=sec.getAttribute('data-testid').replace('billing plan ','');goBusy(b,'/onboarding-ready');});});
  pre('/onboarding-ready');
  // Download the workspace while the visitor chooses a pack, rather than starting only on the final page.
  pre('/workspace');
  var bk=btn('Back',main),dl=btn('Decide later',main);
  if(bk)bk.addEventListener('click',function(e){e.preventDefault();go('/onboarding.html#3');});
  if(dl)dl.addEventListener('click',function(e){e.preventDefault();S.plan='';goBusy(dl,'/onboarding-ready');});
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
  // Do not run workspace authentication before the completion write has finished.
  var cacheReady=false,scanReady=false,deadline=false,pollTimer=0,started=false;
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
    note=d.createElement('div');note.className='tt-onb-note';
    note.style.cssText='position:absolute;top:100%;left:0;width:100%;text-align:center;padding-top:10px';
    note.setAttribute('role','status');host.appendChild(note);
  }
  // ten short progress lines under the button while the first analysis runs (French when chosen, English otherwise)
  var PH=(function(){try{return localStorage.getItem('tt-lang')==='fr';}catch(e){return false;}})()?
    ['Lecture de votre site','Cartographie de votre marché','Identification de vos concurrents','Interrogation des assistants IA','Mesure de vos recommandations','Repérage de vos gains rapides','Rédaction de votre stratégie','Préparation de votre espace']:
    ['Reading your website','Mapping your market','Identifying your competitors','Asking AI assistants','Measuring your recommendations','Spotting your quickest wins','Drafting your strategy','Preparing your workspace'];
  var phI=0,phT=0;
  function phrase(){if(ok||!note||retry)return;note.setAttribute('data-out','');
    setTimeout(function(){if(ok||retry)return;note.textContent=PH[phI];note.removeAttribute('data-out');if(phI<PH.length-1){phI++;phT=setTimeout(phrase,2600);}},450);}
  if(note){note.textContent=PH[0];phI=1;phT=setTimeout(phrase,2600);}
  function message(text,canRetry){if(!text&&!canRetry)return;clearTimeout(phT);
    if(!note)return;note.removeAttribute('data-out');note.setAttribute('data-err','');note.textContent=text;
    if(canRetry){retry=d.createElement('button');retry.type='button';retry.className='text-xs text-muted-foreground font-light';
      retry.style.cssText='margin-left:8px;text-decoration:underline';retry.textContent='Retry';
      retry.addEventListener('click',retryScan);note.appendChild(retry);}
  }
  // the live session plays in the frame; "Enter the app" waits for its answers (5 minutes at most)
  var liveReady=!window.ttOnbLive,frame=q('.aspect-video',main);
  if(window.ttOnbLive&&frame){ttOnbLive.mount(frame,{site:S.site,brand:S.brand,
    onProgress:function(t){if(ok||retry||!note)return;clearTimeout(phT);note.removeAttribute('data-out');note.textContent=t;},
    onReady:function(){if(liveReady)return;liveReady=true;unlock();}});
    setTimeout(function(){liveReady=true;unlock();},300000);}else liveReady=true;
  function unlock(){if(ok||!cacheReady||!liveReady||(!scanReady&&!deadline))return;ok=true;clearTimeout(pollTimer);clearTimeout(phT);
    if(note){note.remove();enter.parentNode.style.position=oldPosition;}
    if(enter){enter.textContent='';enter.appendChild(label);enter.style.width=oldWidth;enter.style.height=oldHeight;enter.removeAttribute('aria-busy');enter.removeAttribute('aria-label');enter.removeAttribute('aria-disabled');enter.style.opacity='';enter.style.cursor='';}if(want)open();}
  function unavailable(){clearTimeout(pollTimer);unlock();}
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
    scanRequest('POST').then(function(){poll();}).catch(function(){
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
    persist('complete').then(function(a){if(!a.completed)throw new Error('Onboarding was not saved. Please try again.');try{localStorage.removeItem('tt-onb-pending');}catch(x){}location.replace(a.redirect||target);}).catch(function(e){enter.removeAttribute('data-busy');alert(e.message);});
  }
}
}
function show(){d.documentElement.classList.add('tt-onb-ready');}
// the session script may still be on its way: wait for it rather than treating the visitor as signed out
function boot(n){if(window.ttAuthReady){window.ttAuthReady.then(function(a){var stay=true;try{stay=init(a)!==false;}finally{if(a&&stay)requestAnimationFrame(show);}},show);return;}
  if(n>100){window.ttOnbLeaving=true;location.replace('/login');return;}setTimeout(function(){boot(n+1);},50);}
boot(0);
})();
