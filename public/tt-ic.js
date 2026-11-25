// Support chat (bottom right): the same messenger as the workspace, on every site page.
(function(){if(document.getElementById('tt-ic-css'))return;var s=document.createElement('style');s.id='tt-ic-css';s.textContent="#tt-ic{position:fixed;z-index:2147483002;right:20px;bottom:84px;width:min(400px,calc(100vw - 40px));height:min(704px,calc(100% - 104px));border-radius:16px;overflow:hidden;background:#fff;box-shadow:rgba(9,14,21,0.16) 0px 5px 40px 0px;transform-origin:bottom right;display:none}\n#tt-ic[data-on]{display:block;animation:ttIcIn 250ms cubic-bezier(0,1,1,1)}\n#tt-ic[data-out]{display:block;pointer-events:none;animation:ttIcOut 200ms cubic-bezier(.4,0,1,1) forwards}\n@keyframes ttIcIn{0%{opacity:0;transform:scale(0)}40%{opacity:1}100%{transform:scale(1)}}\n@keyframes ttIcOut{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.5)}}\n#tt-ic iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;visibility:hidden;transition:opacity .15s ease,visibility 0s linear .15s}\n#tt-ic iframe[data-cur]{opacity:1;visibility:visible;transition:opacity .15s ease}\n.intercom-lightweight-app-launcher[aria-expanded=true] .intercom-lightweight-app-launcher-icon-open{opacity:0;transform:rotate(30deg) scale(0)}\n.intercom-lightweight-app-launcher[aria-expanded=true] .intercom-lightweight-app-launcher-icon-minimize{opacity:1;transform:rotate(0deg) scale(1)}\n#tt-ic{transition:width .3s cubic-bezier(.16,1,.3,1),height .3s cubic-bezier(.16,1,.3,1)}\n#tt-ic[data-expanded]{width:min(688px,calc(100% - 40px));height:calc(100% - 104px)}\n@media (max-width:450px){#tt-ic{right:0;bottom:0;width:100%;height:100%;border-radius:0}}\nhtml [data-tt-out] [data-base-ui-portal]>*{animation:ttMOut .1s ease-in forwards!important;pointer-events:none!important}\nhtml [data-tt-out] [role=dialog][role],html [data-tt-out] [role=menu][role]{animation:ttMZOut .1s cubic-bezier(.4,0,1,1) forwards!important}\nhtml.dark [data-testid=\"usage buy tracker pack\"]{transition:box-shadow .15s ease,scale .15s ease!important}\nhtml.dark [data-testid=\"usage buy tracker pack\"]:hover{background-color:color-mix(in oklch,var(--secondary),var(--foreground) 6%)!important}\nhtml [data-tt-in] [role=dialog][role]{animation:ttMZIn .2s cubic-bezier(.16,1,.3,1)!important}\n@keyframes ttMOut{to{opacity:0}}@keyframes ttMZOut{to{opacity:0;scale:.95}}@keyframes ttMZIn{from{opacity:0;scale:.95}to{opacity:1;scale:1}}\n@media (prefers-reduced-motion:reduce){#tt-ic[data-on],#tt-ic[data-out],html [data-tt-out] [data-base-ui-portal]>*,html [data-tt-in] [role=dialog][role]{animation-duration:1ms!important}}";document.head.appendChild(s);})();
(function(){
  var L=document.querySelector('.intercom-lightweight-app-launcher');if(!L||document.getElementById('tt-ic'))return;
  var icMin=L.querySelector('.intercom-lightweight-app-launcher-icon-minimize');if(icMin)icMin.classList.remove('sf-hidden');
  var ART=[
    {c:'Integrations: Claude, ChatGPT and API',t:'Connect UseWok to Claude, ChatGPT or n8n (MCP and API)',b:'Open Settings, then MCP. Pick your tool and follow the steps: paste the UseWok MCP URL, then authorize with your UseWok account.\nFor n8n or your own scripts, create a key in Settings, then API, and send it in the Authorization header of each request.'},
    {c:'Plans and billing',t:'Cancel or pause your UseWok subscription',b:'Open Settings, then Billing, and choose Manage subscription to pause or cancel.\nYour plan stays active until the end of the current billing period, and your folders and saved items are kept.'},
    {c:'Getting started',t:'Get started with UseWok: find your way around',b:'Home shows your recent searches and shortcuts. Explorer lets you search shops, ads, advertisers and emails. Folders keeps everything you save.\nUse the search bar on Home to look up any store, or open Explorer to filter by niche, country and growth.'},
    {c:'Plans and billing',t:'Change your UseWok plan (upgrade, downgrade, billing period)',b:'Open Settings, then Billing, and click Choose a pack. Pick Monthly, 3 months or Yearly at the top: 3 months saves 30% and Yearly saves up to 50%.\nUpgrades apply right away. Downgrades take effect at the end of the current period.'},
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
  var KEY='tt-help-msgs2',msgs=[],blobs={},expanded=false;
  try{msgs=JSON.parse(localStorage.getItem(KEY)||'[]')||[];}catch(e){}
  var T0;try{T0=+localStorage.getItem('tt-help-t0');}catch(e){}if(!T0){T0=Date.now()-7200000;try{localStorage.setItem('tt-help-t0',String(T0));}catch(e){}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(msgs.map(function(m){var c={};for(var k in m)c[k]=m[k];if(c.audio)c.audio='';if(c.files)c.files=c.files.map(function(f){var o={n:f.n,u:''};if(f.img)o.img=f.img;return o;});return c;})));}catch(e){}}
  function ago(d){var m=Math.max(1,Math.round((Date.now()-d)/60000));return m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d';}
  function first(){var n='';var i=document.querySelector('#settings-profile-display-name input');if(i)n=i.value||'';try{n=localStorage.getItem('tt-display-name')||n;}catch(e){}return (n.trim().split(/\s+/)[0])||'Antoine';}
  var W=document.createElement('div');W.id='tt-ic';W.className='notranslate';W.setAttribute('translate','no');W.setAttribute('role','dialog');W.setAttribute('aria-label','UseWok Messenger');
  var F={};['home','msgs','conv','help'].forEach(function(k){var f=document.createElement('iframe');f.title='Intercom live chat';f.src='/ic/'+k+'.html?v=4';f.setAttribute('allow','microphone; clipboard-write');F[k]=f;W.appendChild(f);});
  F.home.setAttribute('data-cur','');document.body.appendChild(W);
  function call(k,fn,arg){var w=F[k].contentWindow;if(w&&w[fn]){w[fn](arg);return;}F[k].addEventListener('load',function(){var x=F[k].contentWindow;if(x&&x[fn])x[fn](arg);},{once:true});}
  var cur='home',open=false,ot,rt;
  function go(v,o){var k=v==='messages'?'msgs':v;if(!F[k])k='home';Object.keys(F).forEach(function(x){F[x].toggleAttribute('data-cur',x===k);});cur=k;call(k,'icShow',o);}
  function rerender(){call('conv','icRender');call('home','icRefresh');call('msgs','icRefresh');}
  function toggle(v){var nv=v===undefined?!open:!!v;if(nv===open)return;open=nv;clearTimeout(ot);
    L.setAttribute('aria-expanded',open?'true':'false');L.setAttribute('aria-label',open?'Close Intercom Messenger':'Open Intercom Messenger');
    if(open){W.removeAttribute('data-out');W.setAttribute('data-on','');rerender();go(cur);}
    else{W.removeAttribute('data-on');W.setAttribute('data-out','');ot=setTimeout(function(){W.removeAttribute('data-out');},200);}}
  var BASE={f:'them',n:'Steven',t:'Hi, just checking in... is everything good on your end?',d:T0};
  window.ttIC={close:function(){toggle(false);},open:function(v,o){toggle(true);go(v||'home',o);},go:go,arts:function(){return ART;},msgs:function(){return msgs;},blobs:function(){return blobs;},
    last:function(){return msgs.length?msgs[msgs.length-1]:BASE;},ago:ago,name:first,
    preview:function(m){if(m.voice)return 'Voice message';if(!m.t&&m.files&&m.files.length)return m.files.map(function(f){return f.n;}).join(', ');return m.t;},
    avatar:function(){var i=document.querySelector('[data-testid="sidebar account trigger"] [data-slot=avatar] img');return i?i.src:'';},expanded:function(){return expanded;},expand:function(){expanded=!expanded;W.toggleAttribute('data-expanded',expanded);return expanded;},
    add:function(f,t,x){var m={f:f,t:t||'',d:Date.now()};if(x){if(x.files&&x.files.length)m.files=x.files;if(x.voice){m.voice=x.voice;m.audio=x.audio;}}if(f==='them')m.n='Steven';
      msgs.push(m);save();rerender();
      if(f==='me'){clearTimeout(rt);rt=setTimeout(function(){msgs.push({f:'them',n:'Steven',t:'Thanks for your message! Someone from the team will get back to you here in a few hours.',d:Date.now()});save();rerender();},1400);}}};
  L.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();toggle();},true);
  L.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
  window.addEventListener('keydown',function(e){if(e.key==='Escape'&&open&&!document.documentElement.hasAttribute('data-modal-open'))toggle(false);});
  document.addEventListener('click',function(e){if(open&&!W.contains(e.target)&&!L.contains(e.target))toggle(false);});
})();
(function(){
// Opens the support chat on its own once, after the visitor came from "Contact support" and created an account:
// only inside the workspace, never on the site pages.
var K='tt-open-support';function f(){try{if(!localStorage.getItem(K)||!window.ttIC)return;if(!/^\/(workspace|usewok-workspace\.html|(en|fr|es|de|it|pt|nl|zh)\/[\w-]+)\/?$/.test(location.pathname))return;localStorage.removeItem(K);}catch(e){return;}
  setTimeout(function(){window.ttIC.open('conv');},1200);}
if(document.readyState==='complete')f();else addEventListener('load',f);
})();
