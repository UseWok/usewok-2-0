// Support chat (bottom right): the same messenger as the workspace, on every site page.
(function(){if(document.getElementById('tt-ic-css'))return;var s=document.createElement('style');s.id='tt-ic-css';s.textContent="#tt-ic{position:fixed;z-index:2147483002;right:20px;bottom:84px;width:min(400px,calc(100vw - 40px));height:min(704px,calc(100% - 104px));border-radius:16px;overflow:hidden;background:#fff;box-shadow:rgba(9,14,21,0.16) 0px 5px 40px 0px;transform-origin:bottom right;display:none}\n#tt-ic[data-on]{display:block;animation:ttIcIn 250ms cubic-bezier(0,1,1,1)}\n#tt-ic[data-out]{display:block;pointer-events:none;animation:ttIcOut 200ms cubic-bezier(.4,0,1,1) forwards}\n@media (max-width:767px){html:not([data-tt-ai]) .intercom-lightweight-app{display:block!important;visibility:visible!important}html:not([data-tt-ai]) .intercom-lightweight-app-launcher{display:block!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;right:16px!important;bottom:calc(var(--mobile-content-bottom,env(safe-area-inset-bottom,0px)) + 4px)!important;z-index:2147483001!important}#tt-ic{bottom:calc(var(--mobile-content-bottom,env(safe-area-inset-bottom,0px)) + 76px)}}\n@keyframes ttIcIn{0%{opacity:0;transform:scale(0)}40%{opacity:1}100%{transform:scale(1)}}\n@keyframes ttIcOut{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.5)}}\n#tt-ic,#tt-ic iframe,.intercom-lightweight-app-launcher{-webkit-tap-highlight-color:transparent;outline:none;user-select:none;-webkit-user-select:none}#tt-ic iframe{background:#fff;color-scheme:light;position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;visibility:hidden;transition:opacity .15s ease,visibility 0s linear .15s}\n#tt-ic iframe[data-cur]{opacity:1;visibility:visible;transition:opacity .15s ease}\n.intercom-lightweight-app-launcher[aria-expanded=true] .intercom-lightweight-app-launcher-icon-open{opacity:0;transform:rotate(30deg) scale(0)}\n.intercom-lightweight-app-launcher[aria-expanded=true] .intercom-lightweight-app-launcher-icon-minimize{opacity:1;transform:rotate(0deg) scale(1)}\n#tt-ic{transition:width .3s cubic-bezier(.16,1,.3,1),height .3s cubic-bezier(.16,1,.3,1)}\n#tt-ic[data-expanded]{width:min(688px,calc(100% - 40px));height:calc(100% - 104px)}\n@media (max-width:450px){#tt-ic{right:0;bottom:0;width:100%;height:100%;border-radius:0}}\nhtml [data-tt-out]:not([data-tt-ref],#tt-portal-account) [data-base-ui-portal]>*{animation:ttMOut .1s ease-in forwards!important;pointer-events:none!important}\nhtml [data-tt-out]:not([data-tt-ref],#tt-portal-account) [role=dialog][role],html [data-tt-out]:not([data-tt-ref],#tt-portal-account) [role=menu][role]{animation:ttMZOut .1s cubic-bezier(.4,0,1,1) forwards!important}\nhtml.dark [data-testid=\"usage buy tracker pack\"]{transition:box-shadow .15s ease,scale .15s ease!important}\nhtml.dark [data-testid=\"usage buy tracker pack\"]:hover{background-color:color-mix(in oklch,var(--secondary),var(--foreground) 6%)!important}\nhtml [data-tt-in]:not([data-tt-ref],#tt-portal-account) [role=dialog][role]{animation:ttMZIn .2s cubic-bezier(.16,1,.3,1)!important}\n@keyframes ttMOut{to{opacity:0}}@keyframes ttMZOut{to{opacity:0;scale:.95}}@keyframes ttMZIn{from{opacity:0;scale:.95}to{opacity:1;scale:1}}\n@media (prefers-reduced-motion:reduce){#tt-ic[data-on],#tt-ic[data-out],html [data-tt-out]:not([data-tt-ref],#tt-portal-account) [data-base-ui-portal]>*,html [data-tt-in]:not([data-tt-ref],#tt-portal-account) [role=dialog][role]{animation-duration:1ms!important}}";document.head.appendChild(s);})();
(function(){
  var L=document.querySelector('.intercom-lightweight-app-launcher');if(!L||document.getElementById('tt-ic'))return;
  var icMin=L.querySelector('.intercom-lightweight-app-launcher-icon-minimize');if(icMin)icMin.classList.remove('sf-hidden');
  var ART=[
    {c:'Integrations: Claude, ChatGPT and API',t:'Connect UseWok to Claude, ChatGPT or n8n (MCP and API)',b:'Open Settings, then MCP. Pick your tool and follow the steps: paste the UseWok MCP URL, then authorize with your UseWok account.\nFor n8n or your own scripts, create a key in Settings, then API, and send it in the Authorization header of each request.'},
    {c:'Plans and billing',t:'Cancel or pause your UseWok subscription',b:'Open Settings, then Billing, and choose Manage subscription to pause or cancel.\nYour plan stays active until the end of the current billing period, and your folders and saved items are kept.'},
    {c:'Getting started',t:'Get started with UseWok: find your way around',b:'Home shows your recent searches and shortcuts. Explorer lets you search shops, ads, advertisers and emails. Folders keeps everything you save.\nUse the search bar on Home to look up any store, or open Explorer to filter by niche, country and growth.'},
    {c:'Plans and billing',t:'Change your UseWok plan (upgrade, downgrade, billing period)',b:'Open Settings, then Billing, and click Choose a plan. Pick Monthly, 3 months or Yearly at the top: 3 months saves 30% and Yearly saves up to 50%.\nUpgrades apply right away. Downgrades take effect at the end of the current period.'},
    {c:'Getting started',t:'Install the UseWok Chrome extension',b:'Click Extension in the sidebar, add it to Chrome, then pin it to your toolbar.\nOpen any store and click the UseWok icon to see its traffic, ads and best-sellers without leaving the page.'},
    {c:'Getting started',t:'What is a Look up?',b:'Each shop you open in Explorer uses one Look up. Opening the same shop again within 24 hours is free.\nYour Look up balance comes back every week. You can see what is left in the account menu.'},
    {c:'Getting started',t:'Save shops and ads into folders',b:'Click the bookmark icon on any shop, ad or email to save it. Choose an existing folder or create a new one.\nOpen Folders in the sidebar to sort, filter and share what you saved.'},
    {c:'Features',t:'Explorer: search and filter shops',b:'Explorer lists more than a million shops. Filter by niche, country, traffic, ad activity and growth, then sort by revenue or visits.\nOpen any shop to see its full analytics.'},
    {c:'Features',t:'AI Strategist: your agents plan the month',b:'Four agents find the questions where AI assistants recommend a rival, write the answer and schedule it on your blog, Medium or Substack, with social echoes.\nOpen AI Strategist to see the month and replay how each article was built.'},
    {c:'Features',t:'Ads library: find winning ads',b:'Search Meta, TikTok and Google ads by keyword, brand or landing page. Filter by days active and format to spot the creatives that keep running.'},
    {c:'Account and team',t:'Invite members to your workspace',b:'Open Settings, then Members, and enter their email. They get an invite to join your workspace.\nBusiness plans include 3 seats. Extra seats are billed per member.'},
    {c:'Account and team',t:'Change your name or username',b:'Open Settings, then Profile. Display name and username can each be up to 32 characters. Click Update to save.'},
    {c:'Account and team',t:'Close your account',b:'Open Settings, then General, and scroll to Danger zone. Closing your account deletes your workspace and saved items for good.'},
    {c:'Troubleshooting',t:'A UseWok page is blank, slow or shows an error: what to try',b:'Refresh the page, then try a private window to rule out extensions. Make sure your browser is up to date.\nIf it still happens, send us the page link and a screenshot from the chat and we will look into it.'},
    {c:'Troubleshooting',t:'The Chrome extension does not show any data',b:'Check that you are signed in to UseWok in the same browser, then reload the store page. Some stores block third-party scripts: try another product page.'},
    {c:'Affiliate program',t:'Join the UseWok affiliate program',b:'Open Referrals & deals from the account menu to get your link. You earn a share of every paid plan you refer.'},
    {c:'Affiliate program',t:'When are affiliate payouts sent?',b:'Payouts are sent at the start of each month for the previous month, once your balance reaches the minimum amount.'}
  ];
  // Conversations live in the cloud, private to each account; nothing is invented or stored only on this device.
  var threads=[],cur=null,draft=[],blobs={},expanded=false,sending=0,poll=0;
  var FOUNDER_AVATAR='/ic/antoine.jpg';
  // a visitor who is not signed in gets a random key kept on this device; their conversations follow it
  function gid(make){var g='';try{g=localStorage.getItem('tt-ic-guest')||'';if(!/^[a-f0-9]{32}$/.test(g)){g='';if(make){var a=crypto.getRandomValues(new Uint8Array(16));for(var i=0;i<16;i++)g+=('0'+a[i].toString(16)).slice(-2);localStorage.setItem('tt-ic-guest',g);}}}catch(e){}return g;}
  var claimTried=false;
  function tok(){try{if(window.ttToken)return ttToken();for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var r=localStorage.getItem(k)||'';if(r.indexOf('base64-')===0)r=atob(r.slice(7));var o=JSON.parse(r);if(o&&o.access_token)return o.access_token;}}}catch(e){}return '';}
  function map(m){var x={f:m.sender==='admin'?'them':'me',t:m.body||'',d:Date.parse(m.created_at)||Date.now()};if(m.kind==='joined'){x.ev=1;x.f='ev';}if(m.sender==='admin'){x.n=m.author||'UseWok Team';x.av=/\/__l5e\//.test(m.avatar_url||'')?FOUNDER_AVATAR:(m.avatar_url||'/logo.png');}
    if(m.files&&m.files.length)x.files=m.files.map(function(f){var o={n:f.n,u:''};if(f.img)o.img=f.img;return o;});return x;}
  function thr(id){return threads.filter(function(t){return t.id===id;})[0]||null;}
  function curMsgs(){var t=thr(cur);return t?t.msgs:draft;}
  function setThreads(list){threads=(list||[]).map(function(t){var ra=Date.parse(t.admin_read_at)||0;return {id:t.id,msgs:(t.messages||[]).map(map).map(function(x){if(x.f==='me')x.seen=ra>=x.d;return x;}),d:Date.parse(t.updated_at)||0,ur:Date.parse(t.user_read_at)||0};});}
  function api(method,body){var t=tok(),g=t?'':gid(method==='POST');if(!t&&!g)return Promise.reject(new Error('signin'));
    var h={'content-type':'application/json'};if(t)h.authorization='Bearer '+t;else h['x-tt-guest']=g;
    return fetch('/api/support',{method:method,headers:h,body:body?JSON.stringify(body):undefined})
      .then(function(r){if(!r.ok)throw new Error(r.status===401?'signin':'failed');return r.json();});}
  function got(j){if(sending)return;setThreads(j.threads);if(cur&&!thr(cur))cur=null;rerender();notify();}
  function load(){if(!tok()&&!gid())return;
    // right after creating an account, the conversation started as a visitor moves into it
    if(tok()&&gid()&&!claimTried){claimTried=true;api('POST',{action:'claim',guest:gid()}).then(function(j){if(j.claimed){try{localStorage.removeItem('tt-ic-guest');}catch(e){}}got(j);}).catch(function(){});return;}
    api('GET').then(got).catch(function(){});}
  function note(t){curMsgs().push({f:'them',n:'UseWok',t:t,d:Date.now()});rerender();}
  function ago(d){var m=Math.max(1,Math.round((Date.now()-d)/60000));return m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d';}
  function first(){var n='';try{n=localStorage.getItem('tt-display-name')||'';}catch(e){}return (n.trim().split(/\s+/)[0])||'there';}
  var W=document.createElement('div');W.id='tt-ic';W.className='notranslate';W.setAttribute('translate','no');W.setAttribute('role','dialog');W.setAttribute('aria-label','UseWok Messenger');
  var F={};['home','msgs','conv','help'].forEach(function(k){var f=document.createElement('iframe');f.title='Intercom live chat';f.setAttribute('data-src','/ic/'+k+'.html?v=13');f.setAttribute('allow','microphone; clipboard-write');F[k]=f;W.appendChild(f);});
  F.home.setAttribute('data-cur','');document.body.appendChild(W);
  // ---------- skeleton: shown over a page until it has really drawn, so nothing jumps or flashes while it loads ----------
  var skst=document.createElement('style');skst.textContent=
    '.tt-ic-sk{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;gap:14px;padding:20px;background:#fff;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s ease,visibility 0s linear .18s}'+
    '.tt-ic-sk[data-on]{opacity:1;visibility:visible;transition:none}'+
    '.tt-ic-sk i{display:block;border-radius:8px;background:linear-gradient(90deg,#f1f1f3 0%,#f7f7f9 40%,#f1f1f3 80%);background-size:200% 100%;animation:ttIcSk 1.2s ease-in-out infinite}'+
    '.tt-ic-sk .r{display:flex;align-items:center;gap:12px}.tt-ic-sk .c{flex:1;display:flex;flex-direction:column;gap:8px}'+
    '@keyframes ttIcSk{from{background-position:100% 0}to{background-position:-100% 0}}@media (prefers-reduced-motion:reduce){.tt-ic-sk i{animation:none}}';
  document.head.appendChild(skst);
  function skb(w,h,r){return '<i style="width:'+w+';height:'+h+'px'+(r?';border-radius:'+r:'')+'"></i>';}
  function skRow(){return '<div class=r>'+skb('40px',40,'50%')+'<div class=c>'+skb('55%',12)+skb('80%',10)+'</div></div>';}
  var SKH={home:skb('32px',32,'50%')+skb('60%',22)+skb('45%',22)+'<div style="height:8px"></div>'+skb('100%',64,'12px')+skb('100%',120,'12px'),
    msgs:skb('40%',18)+'<div style="height:6px"></div>'+[0,1,2,3,4].map(skRow).join(''),
    help:skb('35%',18)+skb('100%',40,'10px')+[0,1,2,3,4,5].map(function(){return skb('100%',44,'10px');}).join(''),
    conv:'<div class=r>'+skb('32px',32,'50%')+skb('40%',14)+'</div><div style="flex:1"></div>'+skb('62%',40,'14px')+'<div style="align-self:flex-end;width:55%">'+skb('100%',40,'14px')+'</div>'+skb('48%',40,'14px')+skb('100%',44,'12px')};
  var SKEL={};Object.keys(F).forEach(function(k){var s=document.createElement('div');s.className='tt-ic-sk';s.setAttribute('aria-hidden','true');s.innerHTML=SKH[k]||SKH.home;SKEL[k]=s;W.appendChild(s);
    // a page counts as drawn two frames after its document loaded, once its own script painted it
    F[k].addEventListener('load',function(){if(!F[k].srcdoc)return;requestAnimationFrame(function(){requestAnimationFrame(function(){F[k].__ready=1;skSync();});});});});
  function skSync(){Object.keys(SKEL).forEach(function(k){SKEL[k].toggleAttribute('data-on',F[k].hasAttribute('data-cur')&&!F[k].__ready);});}
  // the messenger pages are versioned files: fetched once in the background, then opening a view is instant
  var PRE={};function page(k){return PRE[k]||(PRE[k]=Promise.all([fetch(F[k].getAttribute('data-src')).then(function(r){if(!r.ok)throw 0;return r.text();}),fetch('/ic/ic.css?v=11').then(function(r){return r.ok?r.text():'';})]));}
  (window.requestIdleCallback||function(c){setTimeout(c,1500);})(function(){['home','conv','msgs'].forEach(function(k){page(k).catch(function(){delete PRE[k];});});});
  function call(k,fn,arg){var f=F[k];if(!f)return;var run=function(){var x=f.contentWindow;if(x&&x[fn])x[fn](arg);};
    if(!f.__ld){if(k!==curV)return;f.__ld=1;f.addEventListener('load',run,{once:true});
      // the host refuses to show its own pages inside a frame, so the page is written into the frame directly
      // its stylesheet is written in too, at the top: a late stylesheet showed the logo at full size (a blue band)
      page(k).then(function(x){
        var css='<style>'+x[1]+'</style>',h=x[0].replace(/\/__l5e\/assets-v1\/[\w-]+\/antoine-valton-founder\.png/g,FOUNDER_AVATAR),re=/<link rel=stylesheet href="\/ic\/ic\.css[^"]*">/;
        // same place as the stylesheet link (so the same styles win), but parsed with the page instead of arriving late
        if(x[1])h=re.test(h)?h.replace(re,function(){return css;}):h.replace(/<\/head>/i,function(m){return css+m;});
        h=h.replace(/<head(\s[^>]*)?>/i,function(m){return m+'<style>.ic-hd-av,.ic-av-l{width:32px;height:32px;object-fit:cover}</style>';});
        f.srcdoc=h;},function(){f.__ld=0;delete PRE[k];skSync();});return;}
    var w=f.contentWindow;if(w&&w[fn]){w[fn](arg);return;}f.addEventListener('load',run,{once:true});}
  // the messenger reopens where it was left (Home, Messages, Help or the open conversation), even after a reload
  var SK='tt-ic-last',curV='home',open=false,ot,rt;
  try{var sv=JSON.parse(localStorage.getItem(SK)||'null');if(sv&&F[sv.v]){curV=sv.v;cur=sv.t||null;}}catch(e){}
  function remember(){try{localStorage.setItem(SK,JSON.stringify({v:curV,t:cur}));}catch(e){}}
  function go(v,o){var k=v==='messages'?'msgs':v;if(!F[k])k='home';Object.keys(F).forEach(function(x){F[x].toggleAttribute('data-cur',x===k);});curV=k;remember();skSync();call(k,'icShow',o);if(open&&k==='conv'&&cur)markSeen(cur);}
  function rerender(){call('conv','icRender');call('home','icRefresh');call('msgs','icRefresh');if(open&&curV==='conv'&&cur)markSeen(cur);}
  // ---------- new replies: badge on the launcher and a notification card, until the reply is read ----------
  var SEEN='tt-ic-seen',HID='tt-ic-hidden',WEEK=7*864e5;
  function getJ(k){try{return JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){return {};}}
  function setJ(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  // seen is saved on the account too, so a reply read on one device is no longer new on the others
  function markSeen(id){var s=getJ(SEEN),t=thr(id),last=t&&t.msgs.length?t.msgs[t.msgs.length-1].d:Date.now();
    if(t&&t.ur<last){t.ur=Date.now();api('POST',{action:'seen',thread:id}).catch(function(){});}
    if((s[id]||0)>=last)return;s[id]=last;setJ(SEEN,s);notify();}
  function unread(){var s=getJ(SEEN),out=[];threads.forEach(function(t){var seen=Math.max(s[t.id]||0,t.ur||0);t.msgs.forEach(function(m){if(m.f==='them'&&!m.ev&&m.d>seen&&Date.now()-m.d<WEEK)out.push({t:t.id,m:m});});});
    return out.sort(function(a,b){return b.m.d-a.m.d;});}
  var nst=document.createElement('style');nst.textContent=
    '.tt-ic-badge{position:absolute;top:-3px;right:-3px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:999px;background:#ef4444;color:#fff;font:600 11px/20px Inter,ui-sans-serif,system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff;transform:scale(0);transition:transform .25s cubic-bezier(.34,1.56,.64,1);pointer-events:none}'+
    '.tt-ic-badge[data-on]{transform:scale(1)}'+
    '.tt-ic-toast{position:fixed;z-index:2147483002;right:20px;bottom:84px;width:min(340px,calc(100vw - 40px));font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#fafafa;background:rgba(14,14,16,.92);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4);border-radius:18px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 18px 48px -12px rgba(0,0,0,.55);opacity:0;transform:translateY(14px) scale(.97);transition:opacity .25s ease,transform .35s cubic-bezier(.16,1,.3,1)}'+
    '.tt-ic-toast{pointer-events:none}.tt-ic-toast[data-on]{opacity:1;transform:none;pointer-events:auto}'+
    '.tt-ic-toast-b{all:unset;box-sizing:border-box;display:flex;gap:12px;width:100%;padding:16px 40px 16px 16px;cursor:pointer;border-radius:inherit}'+
    '.tt-ic-toast-b:focus-visible{outline:2px solid #7c5cff;outline-offset:2px}'+
    '.tt-ic-toast-b img{width:40px;height:40px;flex:0 0 40px;border-radius:50%;object-fit:cover;background:#1c1c1f}'+
    '.tt-ic-toast-c{display:flex;flex-direction:column;gap:3px;min-width:0}'+
    '.tt-ic-toast-h{display:flex;align-items:baseline;gap:8px}.tt-ic-toast-h b{font-size:14px;font-weight:600}.tt-ic-toast-h i{font-style:normal;font-size:12px;color:rgba(255,255,255,.45)}'+
    '.tt-ic-toast-t{font-size:14px;line-height:1.45;color:rgba(255,255,255,.8);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}'+
    '.tt-ic-toast-r{margin-top:6px;font-size:12.5px;font-weight:600;color:#a594ff}'+
    '.tt-ic-toast-x{all:unset;position:absolute;top:12px;right:12px;width:24px;height:24px;display:grid;place-items:center;border-radius:8px;color:rgba(255,255,255,.55);cursor:pointer;transition:background .15s,color .15s}'+
    '.tt-ic-toast-x:hover{background:rgba(255,255,255,.08);color:#fff}'+
    '@media (prefers-reduced-motion:reduce){.tt-ic-toast,.tt-ic-badge{transition:none}}';
  document.head.appendChild(nst);
  var badge=document.createElement('span');badge.className='tt-ic-badge';badge.setAttribute('aria-hidden','true');L.appendChild(badge);
  var toast=null;
  function notify(){var u=unread();badge.textContent=u.length>9?'9+':String(u.length);badge.toggleAttribute('data-on',u.length>0);
    L.setAttribute('aria-label',(open?'Close':'Open')+' Intercom Messenger'+(u.length?' ('+u.length+' new)':''));
    var top=u[0],hidden=+(localStorage.getItem(HID)||0);
    if(open||!top||top.m.d<=hidden){hideToast();return;}
    if(toast&&toast._d===top.m.d)return;hideToast(true);showToast(top);chime(top.m.d);}
  // A soft two-tone glass chime, synthesised (no audio file): quiet, short, played once per new reply.
  var AC=null,SND='tt-ic-snd',pend=0;
  function ctx(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();}return AC;}
  function tone(a,t,f,g,len){var o=a.createOscillator(),o2=a.createOscillator(),v=a.createGain(),lp=a.createBiquadFilter();
    o.type='sine';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.005;lp.type='lowpass';lp.frequency.value=5200;
    var v2=a.createGain();v2.gain.value=.18;o.connect(v);o2.connect(v2);v2.connect(v);v.connect(lp);lp.connect(a.destination);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05);}
  function ring(){var a=ctx();if(!a||a.state!=='running')return false;var t=a.currentTime+.02;tone(a,t,1046.5,.045,.55);tone(a,t+.085,1567.98,.035,.9);return true;}
  function chime(d){var last=+(localStorage.getItem(SND)||0);if(d<=last)return;try{localStorage.setItem(SND,String(d));}catch(e){}
    var a=ctx();if(a&&a.state==='suspended')a.resume().then(function(){if(!ring())pend=d;},function(){pend=d;});else if(!ring())pend=d;}
  // browsers only allow sound after the visitor interacts with the page: a reply that arrived before that rings on the first touch
  ['pointerdown','keydown'].forEach(function(ev){document.addEventListener(ev,function(){var a=ctx();if(!a)return;if(a.state==='suspended')a.resume().then(function(){if(pend&&toast){pend=0;ring();}});else if(pend&&toast){pend=0;ring();}},{capture:true,passive:true});});
  function hideToast(now){if(!toast)return;var t=toast;toast=null;if(now){t.remove();return;}t.removeAttribute('data-on');setTimeout(function(){t.remove();},260);}
  function showToast(u){var m=u.m,el=document.createElement('div');el.className='tt-ic-toast notranslate';el.setAttribute('translate','no');el.setAttribute('role','status');el.setAttribute('aria-live','polite');el._d=m.d;
    el.innerHTML='<button type=button class=tt-ic-toast-x aria-label="Dismiss"><svg width=12 height=12 viewBox="0 0 14 14" fill=none><path d="M10.5 3.5L3.5 10.5M10.5 10.5L3.5 3.5" stroke=currentColor stroke-width=1.6 stroke-linecap=round /></svg></button>'+
      '<button type=button class=tt-ic-toast-b><img width=40 height=40 alt="" src="'+esc(m.av||'/logo.png')+'"><span class=tt-ic-toast-c><span class=tt-ic-toast-h><b>'+esc(m.n||'UseWok Team')+'</b><i>'+esc(ago(m.d))+'</i></span><span class=tt-ic-toast-t>'+esc(m.t||'Sent you a file')+'</span><span class=tt-ic-toast-r>Reply</span></span></button>';
    document.body.appendChild(el);toast=el;requestAnimationFrame(function(){requestAnimationFrame(function(){el.setAttribute('data-on','');});});
    el.querySelector('.tt-ic-toast-x').addEventListener('click',function(e){e.stopPropagation();try{localStorage.setItem(HID,String(m.d));}catch(x){}hideToast();});
    el.querySelector('.tt-ic-toast-b').addEventListener('click',function(e){e.stopPropagation();cur=u.t;draft=[];remember();hideToast(true);toggle(true);go('conv');});}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  // replies are checked in the background while the messenger is closed (and the tab is visible)
  setTimeout(load,1200);setInterval(function(){if(!open&&document.visibilityState==='visible')load();},30000);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!open)load();});
  window.addEventListener('storage',function(e){if(e.key===SEEN||e.key===HID)notify();});
  function toggle(v){var nv=v===undefined?!open:!!v;if(nv===open)return;open=nv;clearTimeout(ot);
    L.setAttribute('aria-expanded',open?'true':'false');L.setAttribute('aria-label',open?'Close Intercom Messenger':'Open Intercom Messenger');
    if(open){hideToast();W.removeAttribute('data-out');W.setAttribute('data-on','');rerender();go(curV);load();clearInterval(poll);poll=setInterval(load,15000);}
    else{clearInterval(poll);W.removeAttribute('data-on');W.setAttribute('data-out','');ot=setTimeout(function(){W.removeAttribute('data-out');},200);}}
  window.ttIC={close:function(){toggle(false);},open:function(v,o){toggle(true);go(v||'home',o);},go:go,arts:function(){return ART;},msgs:curMsgs,blobs:function(){return blobs;},
    threads:function(){return threads;},select:function(id){cur=id;draft=[];remember();},newConv:function(){cur=null;draft=[];remember();},
    last:function(t){var m=((t||threads[0]||{}).msgs||[]).filter(function(x){return !x.ev;});return m.length?m[m.length-1]:null;},ago:ago,name:first,
    preview:function(m){if(m.voice)return 'Voice message';if(!m.t&&m.files&&m.files.length)return m.files.map(function(f){return f.n;}).join(', ');return m.t;},
    avatar:function(){var i=document.querySelector('[data-testid="sidebar account trigger"] [data-slot=avatar] img');return i?i.src:'';},founderAvatar:function(){return FOUNDER_AVATAR;},
    gifs:function(q){var t=tok();if(!t)return Promise.reject(new Error('signin'));return fetch('/api/gifs?q='+encodeURIComponent(q||''),{headers:{authorization:'Bearer '+t}}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'failed');return j.gifs||[];});});},
    expanded:function(){return expanded;},expand:function(){expanded=!expanded;W.toggleAttribute('data-expanded',expanded);return expanded;},
    add:function(f,t,x){var m={f:f,t:t||'',d:Date.now()};if(x){if(x.files&&x.files.length)m.files=x.files;if(x.voice){m.voice=x.voice;m.audio=x.audio;}}
      var list=curMsgs();list.push(m);rerender();if(f!=='me')return;
      var body=(t||'').trim()||(m.voice?'Voice message':'');
      var files=(m.files||[]).map(function(fl){var o={n:fl.n};if(fl.img)o.img=fl.img;return o;});
      sending++;api('POST',{thread:cur,body:body,files:files}).then(function(j){sending--;cur=j.thread;draft=[];remember();setThreads(j.threads);rerender();},
        function(e){sending--;var i=list.indexOf(m);if(i>=0)list.splice(i,1);if(!(e&&e.message==='signin'))note('Your message was not sent. Please try again.');});}};
  L.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();toggle();},true);
  L.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
  window.addEventListener('keydown',function(e){if(e.key==='Escape'&&open&&!document.documentElement.hasAttribute('data-modal-open'))toggle(false);});
  document.addEventListener('click',function(e){if(open&&!W.contains(e.target)&&!L.contains(e.target)&&!(e.target.closest&&e.target.closest('.tt-ic-toast')))toggle(false);});
})();
(function(){
// Opens the support chat on its own once, after the visitor came from "Contact support" and created an account:
// only inside the workspace, never on the site pages.
var K='tt-open-support';function f(){try{if(!localStorage.getItem(K)||!window.ttIC)return;if(!/^\/(workspace|usewok-workspace\.html|(en|fr|es|de|it|pt|nl|zh)\/[\w-]+)\/?$/.test(location.pathname))return;localStorage.removeItem(K);}catch(e){return;}
  setTimeout(function(){window.ttIC.open('conv');},1200);}
if(document.readyState==='complete')f();else addEventListener('load',f);
})();
