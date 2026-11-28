(function(){
// Site menu on phones and tablets: the real sign-in and start buttons under the links, a still and clean
// list (no hover slide, no grey press box, no focus frame), a black close button and violet icons.
var d=document,de=d.documentElement;
var box=d.querySelector('.nav_button_wrap.cc-mobile');if(!box)return;
var css='@media screen and (max-width:991px){'+
'.nav_menu_container .navlink{-webkit-tap-highlight-color:transparent;outline:none!important;box-shadow:none!important}'+
'.nav_menu_container .navlink::after,.nav_menu_container .navlink::before{display:none!important}'+
'.nav_menu_container .navlink_text,.nav_menu_container .navlink:hover .navlink_text{transform:none!important;text-shadow:none!important;transition:none!important}'+
'.nav_menu_container .nav_menu__icon img{filter:hue-rotate(135deg) saturate(1.05)}'+
'body[data-nav-status=open] .header .menu-button{background:#0a0a0a!important;color:#fff!important;outline-color:transparent!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent}'+
'.header .menu-button::before,.header .menu-button::after{display:none!important}'+
'.nav_button_wrap.cc-mobile{flex-direction:column!important;align-items:stretch!important;gap:.625em!important;margin-top:1em}'+
'.nav_button_wrap.cc-mobile .btn_wrap{display:flex;align-items:center;justify-content:center;width:100%;min-height:3em;-webkit-tap-highlight-color:transparent}'+
'.nav_button_wrap.cc-mobile .btn_inner{justify-content:center}'+
'.tt-mb{display:flex;align-items:center;justify-content:center;position:relative;height:3.25em;border-radius:1.125em;font-size:1em;font-weight:500;line-height:1;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:transform .15s ease,background-color .15s ease}'+
'.tt-mb:active{transform:scale(.985)}'+
'.tt-mb--in{background:color-mix(in srgb,var(--neutral--dark,#0a0a0a) 6%,transparent);color:var(--neutral--dark,#0a0a0a)}'+
'.tt-mb--in:hover{background:color-mix(in srgb,var(--neutral--dark,#0a0a0a) 9%,transparent)}'+
'.tt-mb--go{background:linear-gradient(90deg,#b4a6ff 0%,#9583ff 55%,#7d68f2 100%);color:#fff;font-weight:600;box-shadow:0 .9em 2em -.9em rgba(125,104,242,.7),inset 0 1px 0 rgba(255,255,255,.3)}'+
'.tt-mb--go:hover{filter:brightness(1.04)}'+
// Keep the open panel inside the phone viewport and make the panel itself the only scroller.
'html:has(body[data-nav-status=open]),body[data-nav-status=open]{overflow:hidden!important;overscroll-behavior:none!important}'+
'body[data-nav-status=open] .nav_menu_outer{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;transform:none!important;overflow:hidden!important}'+
'body[data-nav-status=open] .nav_menu_container{box-sizing:border-box!important;max-height:calc(100dvh - 16px)!important;margin-bottom:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important;border-radius:18px!important}'+
'body[data-nav-status=open] .menu_bg{touch-action:none!important}'+
'}'+
// phones, at the very top of the page: no blur under the bar, and the bar sits a hair closer to the centre
'@media screen and (max-width:767px),screen and (min-width:768px) and (max-width:991px) and (orientation:portrait){'+
'html[data-tt-top] .header_bg{visibility:hidden}'+
'.header .nav_wrap{transition:padding .35s cubic-bezier(.32,.72,0,1)}'+
'html[data-tt-top] body[data-nav-status=closed] .header .nav_wrap{padding-left:.625em;padding-right:.625em}'+
'}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
var fr=/^fr/i.test(d.documentElement.lang||''),T=[fr?'Se connecter':'Log in',fr?'Commencer gratuitement':'Start now for free'];
// the same buttons as the rest of the site: the bar's sign-in button and the page's main start button
var login=d.querySelector('.nav_button_row .nav_button_wrap a[data-ph-action=login]');
var go=[].filter.call(d.querySelectorAll('main a.btn_wrap'),function(a){return a.querySelector('.btn_icon')&&/start/i.test(a.textContent);})[0]||d.querySelector('.nav_button_row .nav_button_wrap a[data-ph-action=start]');
function real(a,txt){var c=a.cloneNode(true);['data-size','data-tt-tone','style','id'].forEach(function(k){c.removeAttribute(k);});var s=c.querySelector('.btn_text_span');if(s)s.textContent=txt;return c;}
box.innerHTML='';
if(login&&go){var lg=real(login,T[0]),sz=go.getAttribute('data-size');if(sz)lg.setAttribute('data-size',sz);box.appendChild(lg);box.appendChild(real(go,T[1]));}
else box.innerHTML='<a class="tt-mb tt-mb--in" href="/login">'+T[0]+'</a><a class="tt-mb tt-mb--go" href="/signup.html">'+T[1]+'</a>';

var mb=d.querySelector('.header .menu-button'),hd=d.querySelector('.header'),ct=d.querySelector('.nav_menu_container'),pad=null;
function isOpen(){return d.body.getAttribute('data-nav-status')==='open';}
function centre(){if(!ct||!mb||!isOpen())return;mb.style.translate='';
  var c=ct.getBoundingClientRect(),ty=new DOMMatrix(getComputedStyle(ct).transform).m42,b=mb.getBoundingClientRect(),gt=b.top-(c.top-ty),gr=c.right-b.right;
  if(gt>0&&gt<40)mb.style.translate=(gr-gt).toFixed(1)+'px 0';}
// the close button keeps the bar's padding, then sits at the same distance from the top and the right edge of the menu
if(mb&&hd){mb.addEventListener('pointerdown',function(){if(!isOpen()){var c=getComputedStyle(hd);pad=[c.paddingLeft,c.paddingRight];}},true);
  new MutationObserver(function(){mb.style.translate='';
    if(isOpen()){if(ct&&!ct._pre){ct._pre=1;[].forEach.call(ct.querySelectorAll('a[href$=".html"]'),function(a){var l=d.createElement('link');l.rel='prefetch';l.as='document';l.href=a.getAttribute('href');d.head.appendChild(l);});}
      if(!pad){var cs=getComputedStyle(hd);pad=[cs.paddingLeft,cs.paddingRight];}hd.style.setProperty('padding-left',pad[0],'important');hd.style.setProperty('padding-right',pad[1],'important');
      centre();setTimeout(centre,450);}
    else{pad=null;hd.style.removeProperty('padding-left');hd.style.removeProperty('padding-right');}}).observe(d.body,{attributes:true,attributeFilter:['data-nav-status']});}
// a link closes the menu while the next page loads
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.nav_menu_container a[href]');if(!a||!mb||!isOpen()||a.closest('[data-mega=trigger]'))return;
  var h=a.getAttribute('href');if(h&&h.charAt(0)!=='#')mb.click();},true);
// a tap must not leave a focus frame on the link it opened
d.addEventListener('pointerup',function(e){var t=e.target.closest&&e.target.closest('.nav_menu_container .navlink');if(t)setTimeout(function(){t.blur();},0);},true);

// phones: the blur under the bar only switches on, at once, just before the "Trusted by" line reaches the bar
var pill=[].filter.call(d.querySelectorAll('main .text-s.weight-500'),function(x){return /^Trusted by \d/.test(x.textContent.trim());})[0];
if(pill&&hd){pill=pill.parentNode;var nw=d.querySelector('.header .nav_wrap')||hd,mq=matchMedia('(max-width:767px), (min-width:768px) and (max-width:991px) and (orientation:portrait)'),lim=8;
  function measure(){lim=Math.max(8,pill.getBoundingClientRect().top+pageYOffset-nw.getBoundingClientRect().bottom-12);}
  function top(){de.toggleAttribute('data-tt-top',mq.matches&&pageYOffset<lim);}
  measure();top();addEventListener('scroll',top,{passive:true});
  addEventListener('resize',function(){measure();top();});addEventListener('load',function(){measure();top();});}
})();
