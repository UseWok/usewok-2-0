(function(){
// Friend referral (invites, rewards, apply a code), affiliate page (simulator, FAQ, verification) and menu links.
var d=document;
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function go(p){if(window.ttGo)ttGo(p);}
function setText(el,txt){var w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))if(n.nodeValue.trim()){n.nodeValue=txt;return;}el.appendChild(d.createTextNode(txt));}
function wsId(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return (w&&w.id)||'antoine-valton';}
function ownCodes(){var ws={};try{ws=JSON.parse(localStorage.getItem('tt-ws')||'{}');}catch(e){}var l=(ws.list||[]).map(function(w){return ttRefCode(w.id);});l.push(ttRefCode(wsId()));return l;}
var KEY='tt-referral';
function db(){var x={};try{x=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){}return x;}
function mine(){var x=db(),k=wsId();return x[k]||(x[k]={inv:[],code:null});}
function put(rec){var x=db();x[wsId()]=rec;try{localStorage.setItem(KEY,JSON.stringify(x));}catch(e){}}
var EM=/^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i;
var OK='<svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.75 9.5l3.25 3.25 7.25-7.5"/></svg>';

var st=d.createElement('style');st.textContent=
'.tt-rf-msg{display:flex;align-items:center;gap:6px;margin:0;font-size:var(--ds-text-xs,12px);line-height:16px;color:var(--muted-foreground)}'+
'.tt-rf-msg[hidden]{display:none}.tt-rf-msg[data-tone=err]{color:var(--destructive)}.tt-rf-msg[data-tone=ok]{color:var(--foreground)}.tt-rf-msg svg{flex-shrink:0;color:var(--brand-ink,#6b4ff0)}'+
'.tt-rf-inv{margin-bottom:18px}.tt-rf-inv__h{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-size:var(--ds-text-xs,12px);font-weight:500;color:var(--foreground)}'+
'.tt-rf-inv__h span+span{font-weight:400;color:var(--muted-foreground);font-variant-numeric:tabular-nums}'+
'.tt-rf-inv ul{margin:0;padding:0;list-style:none;border:1px solid var(--border);border-radius:12px;overflow:hidden}'+
'.tt-rf-inv li{display:flex;align-items:center;gap:10px;padding:9px 12px;font-size:var(--ds-text-sm,13px);line-height:18px}.tt-rf-inv li+li{border-top:1px solid var(--border)}'+
'.tt-rf-inv .av{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;flex-shrink:0;font-size:11px;font-weight:600;text-transform:uppercase;background:color-mix(in oklab,var(--brand-ink,#6b4ff0) 12%,transparent);color:var(--brand-ink,#6b4ff0)}'+
'.tt-rf-inv .e{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--foreground)}'+
'.tt-rf-inv .dt{font-size:var(--ds-text-xs,12px);color:var(--muted-foreground);font-variant-numeric:tabular-nums}'+
'.tt-rf-inv .bd{padding:1px 7px;border-radius:999px;font-size:11px;line-height:16px;font-weight:500;border:1px solid var(--border);color:var(--muted-foreground)}'+
'.tt-rf-soon{display:inline-flex;align-items:center;height:18px;margin-left:6px;padding:0 7px;border-radius:999px;font-size:10.5px;font-weight:600;line-height:1;letter-spacing:.01em;background:color-mix(in oklab,var(--foreground) 8%,transparent);color:var(--muted-foreground);vertical-align:middle}'+
'[data-testid="friend referral apply"]>.tt-rf-soon{margin:0 0 10px}'+
'.tt-rf-in{animation:ttRfIn .26s cubic-bezier(.22,1,.36,1)}@keyframes ttRfIn{from{opacity:0;transform:translateY(-4px)}}'+
'#tt-view-affiliate{--slider-track:color-mix(in oklab,var(--foreground) 8%,transparent)}html.dark #tt-view-affiliate{--slider-track:color-mix(in oklab,var(--foreground) 12%,transparent)}'+
'#tt-view-affiliate [data-slot=slider-control]{touch-action:none}'+
'#tt-view-affiliate [data-slot=slider][data-dragging] [data-slot=slider-tooltip]{opacity:1}'+
'#tt-view-affiliate [data-slot=slider][data-dragging] [data-slot=slider-indicator],#tt-view-affiliate [data-slot=slider][data-dragging] [data-slot=slider-thumb]{transition:none!important}'+
'#tt-view-affiliate [data-slot=slider-thumb]:has(input:focus-visible){outline:2px solid var(--ring);outline-offset:2px;border-radius:6px}'+
'#tt-view-affiliate details>summary svg{transition:transform .22s cubic-bezier(.22,1,.36,1)}#tt-view-affiliate details[open]>summary svg{transform:rotate(180deg)}'+
'#tt-view-affiliate details>summary::-webkit-details-marker{display:none}#tt-view-affiliate details>p{overflow:hidden}'+
'#tt-view-affiliate details>summary:hover{color:var(--foreground)}';
d.head.appendChild(st);

function msg(after,cls){var m=after.parentNode.querySelector(':scope>.tt-rf-msg'+(cls?'.'+cls:''));if(!m){m=d.createElement('p');m.className='tt-rf-msg'+(cls?' '+cls:'');m.setAttribute('role','status');m.hidden=true;after.parentNode.insertBefore(m,after.nextSibling);}return m;}
function say(m,tone,txt){m.hidden=!txt;m.setAttribute('data-tone',tone||'');m.innerHTML=(tone==='ok'?OK:'')+'<span></span>';q('span',m).textContent=txt||'';}

function initReferral(){var P=d.getElementById('tt-portal-referral');if(!P||P._tt)return;P._tt=1;
  // ----- send invites -----
  var ii=q('input[aria-label="Send invites"]',P),sb=q('[data-testid="friend referral invites send"]',P),row=ii&&ii.closest('.flex');
  var im=row&&msg(row,'tt-rf-im');
  function parse(){return ii.value.split(/[\s,;]+/).map(function(s){return s.trim().toLowerCase();}).filter(Boolean);}
  function upd(){var l=parse();sb.disabled=!l.length;if(ii.getAttribute('aria-invalid'))ii.removeAttribute('aria-invalid');if(im&&im.getAttribute('data-tone')==='err')say(im,'','');}
  if(ii){ii.type='text';ii.setAttribute('inputmode','email');ii.setAttribute('autocomplete','off');ii.addEventListener('input',upd);
    ii.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();sendInv();}});}
  function sendInv(){var l=parse();if(!l.length)return;var bad=l.filter(function(e){return !EM.test(e);});
    if(bad.length){ii.setAttribute('aria-invalid','true');say(im,'err',bad.length===1?bad[0]+' is not a valid email address.':bad.length+' addresses are not valid. Check them and try again.');return;}
    var me='';try{var ss=window.ttSession&&ttSession();me=String(ss&&ss.user&&ss.user.email||'').toLowerCase();}catch(_){}if(me&&l.indexOf(me)>-1){ii.setAttribute('aria-invalid','true');say(im,'err','You can’t invite your own address.');return;}
    var rec=mine(),have={};rec.inv.forEach(function(x){have[x.e]=1;});var fresh=l.filter(function(e,i){return !have[e]&&l.indexOf(e)===i;});
    if(!fresh.length){say(im,'err',l.length===1?'This friend is already invited.':'These friends are already invited.');return;}
    var now=Date.now();fresh.forEach(function(e){rec.inv.unshift({e:e,ts:now});});put(rec);
    ii.value='';sb.disabled=true;say(im,'','');
    // the small black notification, the window stays open
    var t=fresh.length===1?'Invite saved for '+fresh[0]:fresh.length+' invites saved';if(window.ttToast)ttToast(t);else say(im,'ok',t+'.');
    renderInv(true);}
  if(sb)sb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();sendInv();},true);

  // ----- your referrals -----
  var rp=q('[data-tt-panel=rewards]',P);
  // "Your referrals" lists only real referrals: invites sent stay out of it
  function renderInv(){if(!rp)return;var old=q('.tt-rf-inv',rp);if(old)old.remove();}
  function unusedRenderInv(anim){var rec=mine();if(!rec.inv.length)return;
    var s=d.createElement('section');s.className='tt-rf-inv';
    s.innerHTML='<div class=tt-rf-inv__h><span>Invites sent</span><span>'+rec.inv.length+'</span></div><ul>'+rec.inv.slice(0,8).map(function(x,i){
      return '<li'+(anim&&i===0?' class=tt-rf-in':'')+'><span class=av data-tt-notr>'+esc(x.e.charAt(0))+'</span><span class=e data-tt-notr>'+esc(x.e)+'</span><span class=dt data-tt-notr>'+new Date(x.ts).toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</span><span class=bd>Pending</span></li>';}).join('')+'</ul>';
    var host=rp.firstElementChild||rp;host.insertBefore(s,host.firstChild);}

  // ----- apply a code -----
  var ap=q('[data-testid="friend referral apply"]',P);
  // Apply a code is not open yet: the tab shows it as Coming soon, field and button stay disabled
  if(ap){var ci0=q('input',ap),cb0=q('[data-testid="friend referral apply action"]',ap),bd=q('[data-slot=badge]',ap);
    if(bd)setText(bd,'Coming soon');else if(cb0){var nb=d.createElement('span');nb.className='tt-rf-soon';nb.textContent='Coming soon';ap.insertBefore(nb,ap.firstChild);}
    if(ci0){ci0.disabled=true;ci0.setAttribute('disabled','');ci0.value='';}if(cb0){cb0.disabled=true;cb0.setAttribute('aria-disabled','true');}
    }
  if(false){var badge=q('[data-slot=badge]',ap);if(badge)badge.remove();
    var ci=q('input',ap),cb=q('[data-testid="friend referral apply action"]',ap),crow=ci.closest('.flex'),cm=msg(crow,'tt-rf-cm');
    ci.disabled=false;ci.removeAttribute('disabled');ci.placeholder='e.g. UW7K92MX';ci.setAttribute('autocomplete','off');ci.setAttribute('spellcheck','false');ci.maxLength=12;
    var lock=function(){var c=window.ttInvite&&ttInvite.get();if(c){ci.value=c.code;ci.disabled=true;cb.disabled=true;setText(cb,'Applied');say(cm,'ok','Code '+c.code+' is applied to your account.');}
      else{ci.disabled=false;setText(cb,'Apply');cb.disabled=!ci.value.trim();}};
    ci.addEventListener('input',function(){var p=ci.selectionStart;ci.value=ci.value.toUpperCase().replace(/[^A-Z0-9]/g,'');try{ci.setSelectionRange(p,p);}catch(e){}cb.disabled=!ci.value;ci.removeAttribute('aria-invalid');if(cm.getAttribute('data-tone')==='err')say(cm,'','');});
    ci.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();apply();}});
    cb.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();apply();},true);
    var apply=function(){if(!window.ttInvite||ttInvite.get())return;var c=ci.value.trim().toUpperCase();if(!c)return;
      var err=!ttRefValid(c)?'Enter a valid referral code.':ownCodes().indexOf(c)>-1?'You can’t use your own code.':'';
      if(err){ci.setAttribute('aria-invalid','true');say(cm,'err',err);return;}
      setText(cb,'Checking…');cb.disabled=true;ci.disabled=true;
      ttInvite.apply(c).then(lock,function(error){lock();ci.setAttribute('aria-invalid','true');say(cm,'err',error.message);});};
    P._lock=lock;d.addEventListener('tt-referral',lock);lock();}
  P._render=function(){if(window.ttRefPersonalize)ttRefPersonalize();renderInv();if(P._lock)P._lock();};
  new MutationObserver(function(){if(P.style.display!=='none'&&!P.hasAttribute('data-tt-out'))P._render();}).observe(P,{attributes:true,attributeFilter:['style']});
  P._render();}

// ---------- affiliate page ----------
var RATE=.2,PRICE=299,PER=Math.round(PRICE*RATE);
function money(v){return (window.ttCurrencySymbol||'$')+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
function initAffiliate(){var A=d.getElementById('tt-view-affiliate');if(!A||A._tt)return;A._tt=1;
  var sl=q('[data-testid="affiliate creator simulator"] [data-slot=slider]',A);
  if(sl){var ctl=q('[data-slot=slider-control]',sl),tr=q('[data-slot=slider-track]',sl),ind=q('[data-slot=slider-indicator]',sl),th=q('[data-slot=slider-thumb]',sl),inp=q('input[type=range]',sl),out=q('output',sl);
    var sec=sl.closest('section'),rows=qa(':scope>div',sec),res=rows[rows.length-1],sp=qa('span',res),cnt=sp[0],val=q('.text-display',res);
    var MAX=+inp.max||500,STEP=+inp.step||10;
    if(cnt){cnt.innerHTML='<b data-tt-notr style="font-weight:inherit">0</b> <span>referred sales</span>';}
    var set=function(v){v=Math.max(0,Math.min(MAX,Math.round(v/STEP)*STEP));var p=v/MAX;
      th.style.insetInlineStart=(p*100)+'%';th.style.marginInlineStart=((.5-p)*12)+'px';ind.style.width='calc('+(p*100)+'% + '+((.5-p)*12+6)+'px)';
      inp.value=v;inp.setAttribute('aria-valuenow',v);inp.setAttribute('aria-valuetext',v+' referred sales');if(out)out.textContent=v;
      if(cnt){q('b',cnt).textContent=v;var w=q('span',cnt),t=v===1?'referred sale':'referred sales';if(w.__v!==t){w.__v=t;w.textContent=t;}}
      if(val)val.textContent=money(v*PER);};
    var at=function(x){var r=tr.getBoundingClientRect();return (x-r.left-6)/Math.max(1,r.width-12)*MAX;};
    ctl.addEventListener('pointerdown',function(e){if(e.button)return;e.preventDefault();ctl.setPointerCapture(e.pointerId);sl.setAttribute('data-dragging','');th.setAttribute('data-dragging','');set(at(e.clientX));inp.focus({preventScroll:true});});
    ctl.addEventListener('pointermove',function(e){if(sl.hasAttribute('data-dragging'))set(at(e.clientX));});
    var end=function(){sl.removeAttribute('data-dragging');th.removeAttribute('data-dragging');};ctl.addEventListener('pointerup',end);ctl.addEventListener('pointercancel',end);
    inp.style.position='absolute';inp.style.opacity='0';inp.addEventListener('input',function(){set(+inp.value);});
    set(50);}
  // FAQ: smooth open / close
  qa('details',A).forEach(function(dt){var sm=q('summary',dt),body=q('p',dt);if(!sm||!body)return;
    sm.addEventListener('click',function(e){e.preventDefault();if(dt._a)return;var open=!dt.open;
      var pb=getComputedStyle(body).paddingBottom;
      if(open){dt.open=true;pb=getComputedStyle(body).paddingBottom;var h=body.offsetHeight;dt._a=body.animate([{height:'0px',paddingBottom:'0px',opacity:0},{height:h+'px',paddingBottom:pb,opacity:1}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'});dt._a.onfinish=function(){dt._a=null;};}
      else{var h2=body.offsetHeight;dt._a=body.animate([{height:h2+'px',paddingBottom:pb,opacity:1},{height:'0px',paddingBottom:'0px',opacity:0}],{duration:180,easing:'cubic-bezier(.4,0,1,1)'});dt._a.onfinish=function(){dt.open=false;dt._a=null;};
        var svg=q('svg',sm);if(svg)svg.style.transform='rotate(0deg)';setTimeout(function(){if(svg)svg.style.transform='';},190);}});});}

// ---------- affiliate verification ----------
function initVerify(){var V=d.getElementById('tt-portal-affverify');if(!V||V._tt)return;V._tt=1;
  var w=d.createTreeWalker(V,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){n.nodeValue=n.nodeValue.replace('no the provider application','no affiliate application').replace("Address used on the provider's site",'Address used on your affiliate application').replace('No provider application','No affiliate application').replace('A the provider identity','An affiliate application');}
  var inp=q('[data-testid="affiliate verification email input"]',V),err=q('[data-testid="affiliate verification error"]',V),sub=q('[data-testid="affiliate verification submit"]',V),form=q('form',V);
  var reset=function(){inp.value='';inp.removeAttribute('aria-invalid');err.hidden=true;inp.disabled=false;sub.disabled=false;setText(sub,'Send the link');};reset();
  inp.addEventListener('input',function(){inp.removeAttribute('aria-invalid');err.hidden=true;});
  var send=function(e){e.preventDefault();e.stopPropagation();var v=inp.value.trim();
    if(!EM.test(v)){inp.setAttribute('aria-invalid','true');err.textContent=v?'Enter a valid email address.':'Enter the address you applied with.';err.hidden=false;return;}
    sub.disabled=true;inp.disabled=true;setText(sub,'Link sent');
    setTimeout(function(){go({modal:null});if(window.ttNotif)ttNotif.push({t:'Check '+v+' to confirm your affiliate account',c:'Account',k:'account',read:false,go:null});setTimeout(reset,200);},900);};
  if(form)form.addEventListener('submit',send);sub.addEventListener('click',send,true);
  V.addEventListener('click',function(e){var c=e.target.closest('[data-slot=dialog-footer] button:not([type=submit])');if(c){e.preventDefault();e.stopPropagation();go({modal:null});}},true);}

// ---------- links ----------
addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  if(t.closest('[data-testid="home referral button"]')){e.preventDefault();e.stopPropagation();go({modal:'referral'});}},true);

function init(){initReferral();initAffiliate();initVerify();}
if(window.ttPartsReady)init();else d.addEventListener('tt-parts',init);
})();
