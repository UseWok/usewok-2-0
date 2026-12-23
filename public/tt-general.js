(function(){
var d=document,de=d.documentElement,P=d.getElementById('tt-portal-settings-general');if(!P||!window.ttWS)return;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}

var st=d.createElement('style');st.textContent=
'html.dark [data-slot=button][data-variant=outline]{background-color:var(--secondary)!important;transition:box-shadow .15s ease,scale .15s ease,background-color .15s ease!important}'+
'html.dark [data-slot=button][data-variant=outline]:hover{background-color:color-mix(in oklch,var(--secondary),var(--foreground) 6%)!important}'+
'[data-slot=switch-track]{transition:background-color .2s ease!important}'+
'[data-slot=switch][data-checked] [data-slot=switch-track]{background-color:var(--brand-solid)!important}'+
// one single offset for the thumb, so it keeps the same 2px inset on every side, off and on
'[data-slot=switch][data-size=default] [data-slot=switch-thumb]{translate:none!important;transform:translateX(2px)!important;transition:transform .24s cubic-bezier(.3,.7,.25,1),background-color .2s ease!important}'+
'[data-slot=switch][data-size=default] [data-slot=switch-thumb][data-checked]{transform:translateX(calc(3.125rem - 2rem - 2px))!important}'+
'html.dark [data-slot=switch-thumb][data-checked]{background-color:var(--background)!important}'+
// pressed, the thumb stretches toward the free side only, so it never pokes out of the track
'@media (min-width:768px){[data-slot=switch][data-size=default] [data-slot=switch-thumb]{transition:transform .24s cubic-bezier(.3,.7,.25,1),width .18s ease,background-color .2s ease!important}'+
'[data-slot=switch][data-size=default]:active [data-slot=switch-thumb]{width:2.25rem!important}'+
'[data-slot=switch][data-size=default]:active [data-slot=switch-thumb][data-checked]{transform:translateX(calc(3.125rem - 2.25rem - 2px))!important}}'+
// phone only: the thumb keeps its size and glides from side to side, no press shrink, no squash
'@media (max-width:767px){'+
'[data-slot=switch]{scale:1!important}[data-slot=switch-track]{overflow:hidden}'+
'[data-slot=switch][data-size=default] [data-slot=switch-thumb]{flex:none!important;width:2rem!important;height:1rem!important;will-change:transform}'+
'html.dark [data-slot=switch-thumb]:not([data-checked]){background-color:var(--foreground)!important}'+
'html.dark [data-slot=switch]:not([data-checked]) [data-slot=switch-track]{background-color:color-mix(in oklch,var(--foreground) 16%,transparent)!important}}'+
'[data-slot=switch]{cursor:pointer}'+
'[data-testid="workspace logo picker"] img{width:100%;height:100%;object-fit:cover;display:block}'+
'.tt-lg-wrap{position:relative;display:inline-flex;flex:none}'+
'.tt-lg-x{all:unset;box-sizing:border-box;position:absolute;top:-6px;right:-6px;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--foreground);color:var(--background);cursor:pointer;box-shadow:0 0 0 2px var(--popover,var(--background));transition:scale .12s ease,opacity .15s ease}'+
'.tt-lg-x:hover{opacity:.85}.tt-lg-x:active{scale:.9}.tt-lg-x:focus-visible{box-shadow:0 0 0 2px var(--ring)}.tt-lg-x svg{width:10px;height:10px}'+
// a workspace without an image: its initials, centred, on a clean violet tile (light and dark surfaces)
'[data-tt-ini]{display:grid!important;place-items:center!important;background:#efeafe!important;background-image:none!important;color:#6d3fe0!important;font-weight:700!important;letter-spacing:-.01em;text-align:center}'+
'html.dark [data-tt-ini],.surface-inverted [data-tt-ini],#tt-ws-sub [data-tt-ini]{background:rgb(139 108 255/.24)!important;color:#cbbdff!important}'+
// no more blurring of names or emails: the setting is gone
'#settings-general-hide-personal-information{display:none!important}'+
'.tt-inline-spin{display:inline-block;width:12px;height:12px;box-sizing:border-box;border:1.5px solid color-mix(in oklch,var(--muted-foreground) 28%,transparent);border-top-color:var(--foreground);border-radius:50%;animation:ttInlineSpin .7s linear infinite;vertical-align:-2px;margin-right:6px}'+
'@keyframes ttInlineSpin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.tt-inline-spin{animation-duration:1.4s}}';
d.head.appendChild(st);

// ---------- status line under an input ----------
function msg(i,t,bad){var s=i.parentNode.querySelector('[role="status"]');if(!s)return;s.textContent=t||'';s.style.opacity=t?'1':'0';s.classList.add('text-caption');
  s.classList.toggle('text-destructive',!!bad);s.classList.toggle('text-muted-foreground',!bad);
  if(bad)i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid');clearTimeout(i.__t);if(t&&!bad)i.__t=setTimeout(function(){s.textContent='';},2000);}

// ---------- image ----------
var pick=q('[data-testid="workspace logo picker"]',P),up=q('[data-testid="workspace logo upload"]',P),fi=q('#settings-general-workspace-logo input[type=file]',P);
var rm=up.cloneNode(true);rm.setAttribute('data-testid','workspace logo remove');rm.textContent='Remove';up.parentNode.appendChild(rm);
// a small cross on the image removes it too
var lw=d.createElement('span');lw.className='tt-lg-wrap';pick.parentNode.insertBefore(lw,pick);lw.appendChild(pick);
var rx=d.createElement('button');rx.type='button';rx.className='tt-lg-x';rx.setAttribute('data-testid','workspace logo remove');rx.setAttribute('aria-label','Remove the workspace image');rx.title='Remove';
rx.innerHTML='<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5"/></svg>';lw.appendChild(rx);
function renderLogo(anim){var w=ttWS.cur();pick.toggleAttribute('data-tt-ini',!w.logo);if(w.logo){pick.innerHTML='<img alt="" src="'+w.logo+'">';rm.style.display='';rx.style.display='';up.textContent='Change image';}
  else{pick.textContent=ttWS.ini(w.name);rm.style.display='none';rx.style.display='none';up.textContent='Add an image';}
  d.dispatchEvent(new Event('tt:workspace-logo'));
  if(anim&&pick.firstChild&&pick.firstChild.animate)pick.firstChild.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});}
// the page allows self and data: images only, so the file is read as a data URL (a blob: preview is blocked)
function toSquare(file){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=rej;fr.onload=function(){var im=new Image();
  im.onload=function(){var s=Math.min(im.naturalWidth,im.naturalHeight),c=d.createElement('canvas');c.width=c.height=256;
    c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,256,256);res(c.toDataURL('image/png'));};
  im.onerror=rej;im.src=String(fr.result);};fr.readAsDataURL(file);});}
fi.addEventListener('change',function(){var f=fi.files&&fi.files[0];fi.value='';if(!f||!/^image\//.test(f.type))return;
  toSquare(f).then(function(url){ttWS.cur().logo=url;ttWS.save();renderLogo(true);ttWS.render&&ttWS.render();});});
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-testid="workspace logo upload"],[data-testid="workspace logo picker"],[data-testid="workspace logo remove"]');if(!t||!P.contains(t))return;
  e.preventDefault();e.stopPropagation();
  if(t===rm||t===rx){delete ttWS.cur().logo;ttWS.save();renderLogo(true);ttWS.render&&ttWS.render();return;}
  fi.click();},true);

// ---------- title and slug ----------
var tIn=q('#settings-general-workspace-name input',P),sIn=q('#settings-general-workspace-slug input',P),sDesc=q('#settings-general-workspace-slug label',P).parentNode.querySelector('p');
sIn.setAttribute('maxlength','48');tIn.setAttribute('maxlength','64');
function url(){var l='en';try{l=(localStorage.getItem('tt-lang')||'en').slice(0,2);}catch(e){}sDesc.textContent=location.host+'/'+l+'/'+(sIn.value||ttWS.cur().slug);}
function busy(i,on,label){i.readOnly=on;i.setAttribute('aria-busy',on?'true':'false');var status=i.parentNode.querySelector('[role="status"]');if(on&&status)status.innerHTML='<span class="tt-inline-spin" aria-hidden="true"></span>'+label;}
function errorText(e){return e.message==='slug_taken'?'This slug is already used.':e.message==='slug_reserved'?'This slug is reserved.':e.message==='invalid'?'Use 3–48 lowercase letters, numbers and hyphens.':'Unable to save. Please try again.';}
function saveField(i,kind){if(i.__saving)return;var w=ttWS.cur(),isTitle=kind==='name',v=i.value.trim();if(isTitle&&!v){msg(i,'Title is required.',1);return;}
  if(!isTitle){v=v.replace(/^-+|-+$/g,'');i.value=v;url();if(!vS())return;}
  var before=isTitle?w.name:(w.slug||w.id);if(v===before){msg(i,'');return;}
  var body={id:w.id};body[kind]=v;i.__saving=true;busy(i,true,'Saving');i.removeAttribute('aria-invalid');
  (window.ttWorkspaceApi?window.ttWorkspaceApi('PATCH',body):Promise.reject(new Error('failed'))).then(function(res){var confirmed=res.workspace;if(!confirmed)throw new Error('failed');var value=isTitle?confirmed.name:(confirmed.slug||confirmed.id);
    if(isTitle)w.name=value;else w.slug=value;i.value=value;ttWS.save();ttWS.render&&ttWS.render();if(!isTitle&&window.ttLangUrl)ttLangUrl();url();renderLogo();msg(i,'Saved');})
  .catch(function(e){i.value=before;if(!isTitle)url();msg(i,errorText(e),1);})
  .finally(function(){i.__saving=false;busy(i,false,'');});
}
function saveT(){saveField(tIn,'name');}
function vS(){var v=sIn.value;if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)||v.length<3||v.length>48){msg(sIn,'Use 3–48 lowercase letters, numbers and hyphens.',1);return false;}if(ttWS.taken(v,ttWS.cur().id)){msg(sIn,'This slug is already used.',1);return false;}msg(sIn,'');return true;}
function saveS(){saveField(sIn,'slug');}
// the slug follows the title as you type, until you write one yourself
var autoS=true;
function freeSlug(base){var s=base.slice(0,48)||'workspace',k=2;while(ttWS.taken(s,ttWS.cur().id))s=base.slice(0,44)+'-'+(k++);return s;}
tIn.addEventListener('input',function(){if(tIn.value.trim())msg(tIn,'');if(autoS&&tIn.value.trim()){sIn.value=freeSlug(ttWS.slugify(tIn.value.trim()));url();if(sIn.getAttribute('aria-invalid'))vS();}});
sIn.addEventListener('input',function(){autoS=!sIn.value;});
tIn.addEventListener('blur',function(){if(autoS&&sIn.value!==ttWS.cur().slug)saveS();});
sIn.addEventListener('input',function(){sIn.value=sIn.value.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'').replace(/-{2,}/g,'-');url();if(sIn.getAttribute('aria-invalid'))vS();});
tIn.addEventListener('blur',saveT);sIn.addEventListener('blur',saveS);
[tIn,sIn].forEach(function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();i.blur();}});});

// ---------- switches + hide personal information ----------
var pi=q('#settings-general-hide-personal-information [role=switch]',P);
function setSw(sw,on){sw.setAttribute('aria-checked',on?'true':'false');[sw].concat(qa('[data-slot=switch-track],[data-slot=switch-thumb]',sw)).forEach(function(el){el.toggleAttribute('data-checked',on);el.toggleAttribute('data-unchecked',!on);});}
function names(){var n=[],dn=q('#settings-profile-display-name input');if(dn&&dn.value.trim())n.push(dn.value.trim());n.push('Antoine Valton');return n;}
var EM=/[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
function mark(){if(!de.hasAttribute('data-tt-hide-pi'))return;var ns=names(),w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT),n;
  while((n=w.nextNode())){var p=n.parentNode,v=n.nodeValue;if(!p||!v.trim()||/^(SCRIPT|STYLE|TEMPLATE)$/.test(p.tagName)||p.closest('#tt-ai,template'))continue;
    if(EM.test(v)||ns.some(function(x){return v.indexOf(x)>=0||v.trim()===x.split(' ')[0];}))p.setAttribute('data-tt-pi','');}}
function setPI(on){setSw(pi,on);de.toggleAttribute('data-tt-hide-pi',on);try{localStorage.setItem('tt-hide-pi',on?'1':'');}catch(e){}mark();}
addEventListener('click',function(e){var sw=e.target.closest&&e.target.closest('[data-slot=switch]');if(!sw||sw.hasAttribute('data-st-best'))return;e.preventDefault();e.stopPropagation();
  var on=sw.getAttribute('aria-checked')!=='true';if(sw===pi)setPI(on);else setSw(sw,on);},true);
addEventListener('keydown',function(e){var sw=e.target.closest&&e.target.closest('[data-slot=switch]');if(!sw||sw.hasAttribute('data-st-best')||(e.key!==' '&&e.key!=='Enter'))return;e.preventDefault();sw.click();},true);
var mt;new MutationObserver(function(){if(!de.hasAttribute('data-tt-hide-pi'))return;clearTimeout(mt);mt=setTimeout(mark,120);}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
try{localStorage.removeItem('tt-hide-pi');}catch(e){}de.removeAttribute('data-tt-hide-pi');

// ---------- refresh when General opens ----------
function fill(){var w=ttWS.cur();tIn.value=w.name;sIn.value=w.slug||ttWS.slugify(w.name);autoS=!w.slug||w.slug===ttWS.slugify(w.name);url();msg(tIn,'');msg(sIn,'');renderLogo();}
new MutationObserver(function(){if(P.style.display!=='none')fill();}).observe(P,{attributes:true,attributeFilter:['style']});
fill();
})();
