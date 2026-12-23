(function(){
// Site menu on phones and tablets: the real sign-in and start buttons under the links, a still and clean
// list (no hover slide, no grey press box, no focus frame), a black close button and violet icons.
// The bar itself (top place, compact place, blur, menu window) is styled by tt-nav.css.
var d=document,de=d.documentElement;
if(!d.querySelector('link[href^="/tt-nav.css"]')){var lk=d.createElement('link');lk.rel='stylesheet';lk.href='/tt-nav.css?v=4';d.head.appendChild(lk);}
// The saved pages keep the smooth-scroll "scrolling" state they were saved in; it blocked clicks in frames
// (the chat launcher) and nothing on the pages uses it.
de.classList.remove('lenis-scrolling','lenis-stopped');
// Looping decorations (radar circles, marquees, glows) pause while their section is off screen, so
// scrolling, also during loading, only pays for what is visible.
if('IntersectionObserver' in window){var ps=d.createElement('style');ps.textContent='.tt-off,.tt-off *{animation-play-state:paused!important}';d.head.appendChild(ps);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('tt-off',!e.isIntersecting);});},{rootMargin:'300px 0px'});
  [].forEach.call(d.querySelectorAll('main section,footer'),function(s){io.observe(s);});}
var hd=d.querySelector('.header'),nw=d.querySelector('.header .nav_wrap'),mb=d.querySelector('.header .menu-button'),ct=d.querySelector('.nav_menu_container');

// ---------- bar state: compact with blur once the first content line is about to reach the bar ----------
if(hd&&nw){
  var mark=[].filter.call(d.querySelectorAll('main .text-s.weight-500'),function(x){return /^Trusted by \d/.test(x.textContent.trim());})[0],lim=8;
  mark=mark?mark.parentNode:null;
  var measure=function(){var el=mark&&mark.getBoundingClientRect().height?mark:d.querySelector('main h1');
    lim=el?Math.max(8,el.getBoundingClientRect().top+pageYOffset-nw.getBoundingClientRect().bottom-12):8;};
  var frame=0,state=function(){if(frame)return;frame=requestAnimationFrame(function(){frame=0;
    // a small margin before switching back stops the bar from flickering between its two places on fast or bouncy scrolls
    var y=Math.max(0,pageYOffset),on=de.hasAttribute('data-tt-scrolled'),next=on?y>=Math.max(0,lim-24):y>=lim;if(next!==on)de.toggleAttribute('data-tt-scrolled',next);});};
  measure();state();
  // the bar never animates into place while the page loads
  requestAnimationFrame(function(){requestAnimationFrame(function(){de.setAttribute('data-tt-navready','');});});
  addEventListener('scroll',state,{passive:true});
  addEventListener('resize',function(){measure();state();fit();});
  addEventListener('load',function(){measure();state();});
}

// ---------- menu window: the cross sits as far from the window's top edge as from its right edge ----------
// Measured from the bar's top place (where the bar goes while the menu is open), so the window is placed once
// and nothing moves a second time.
function fit(){
  if(!hd||!nw||!mb||!ct||innerWidth>991)return;
  var cs=getComputedStyle(hd),fs=parseFloat(cs.fontSize)||16,
    an=hd.querySelector(':scope>[data-announce]'),
    padTop=an&&an.offsetHeight?0:(parseFloat(cs.getPropertyValue('--tt-pad-y'))||1)*fs,
    padX=(parseFloat(cs.getPropertyValue('--tt-pad-x'))||1.25)*fs,
    h=hd.getBoundingClientRect(),n=nw.getBoundingClientRect(),b=mb.getBoundingClientRect(),
    navTop=(n.top-h.top)-parseFloat(cs.paddingTop)+padTop,
    btnTop=navTop+(b.top-n.top),
    gap=padX+(n.right-b.right)-(parseFloat(getComputedStyle(ct).right)||0);
  ct.style.setProperty('top',Math.max(0,btnTop-gap).toFixed(2)+'px','important');
}
fit();

var box=d.querySelector('.nav_button_wrap.cc-mobile');if(!box)return;
var css='@media screen and (max-width:991px){'+
'.nav_menu_container .navlink{-webkit-tap-highlight-color:transparent;outline:none!important;box-shadow:none!important}'+
'.nav_menu_container .navlink::after,.nav_menu_container .navlink::before{display:none!important}'+
'.nav_menu_container .navlink_text,.nav_menu_container .navlink:hover .navlink_text{transform:none!important;text-shadow:none!important;transition:none!important}'+
'.nav_menu_container .nav_menu__icon img{filter:hue-rotate(135deg) saturate(1.05)}'+
'body[data-nav-status=open] .header .menu-button{background:#0a0a0a!important;color:#fff!important;outline-color:transparent!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent}'+
'.header .menu-button::before,.header .menu-button::after{display:none!important}'+
'.nav_button_wrap.cc-mobile{flex-direction:column!important;align-items:stretch!important;gap:.625em!important;margin-top:0}'+
// the sign-in button is the soft grey one, as in the menu of the reference design
'.nav_button_wrap.cc-mobile a[data-ph-action=login]{--btn-text-color:currentColor;--btn-bg-color:color-mix(in srgb,currentColor 4%,transparent);--btn-outline-color:transparent;--btn-text-weight:500;--btn-shadow:none}'+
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
'body[data-nav-status=open] .nav_menu_container{box-sizing:border-box!important;max-height:calc(100dvh - 16px)!important;margin-bottom:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important;border-radius:18px!important}'+
'body[data-nav-status=open] .menu_bg{touch-action:none!important}'+
'}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
var fr=/^fr/i.test(d.documentElement.lang||''),T=[fr?'Se connecter':'Log in',fr?'Commencer gratuitement':'Start now for free'];
// the same buttons as the rest of the site: the bar's sign-in button and the page's main start button
var login=d.querySelector('.nav_button_row .nav_button_wrap a[data-ph-action=login]');
var go=[].filter.call(d.querySelectorAll('main a.btn_wrap'),function(a){return a.querySelector('.btn_icon')&&/start/i.test(a.textContent);})[0]||d.querySelector('.nav_button_row .nav_button_wrap a[data-ph-action=start]');
function real(a,txt){var c=a.cloneNode(true);['data-size','data-tt-tone','style','id'].forEach(function(k){c.removeAttribute(k);});var s=c.querySelector('.btn_text_span');if(s)s.textContent=txt;return c;}
box.innerHTML='';
if(login&&go){var lg=real(login,T[0]),sz=go.getAttribute('data-size');if(sz)lg.setAttribute('data-size',sz);lg.setAttribute('data-wf--interactive-button--settings-variant','neutral');box.appendChild(lg);box.appendChild(real(go,T[1]));}
else box.innerHTML='<a class="tt-mb tt-mb--in" href="/login">'+T[0]+'</a><a class="tt-mb tt-mb--go" href="/signup">'+T[1]+'</a>';

function isOpen(){return d.body.getAttribute('data-nav-status')==='open';}
// placed in the same frame the menu opens, before anything is drawn
new MutationObserver(function(){
  if(!isOpen())return;fit();
  if(ct&&!ct._pre){ct._pre=1;[].forEach.call(ct.querySelectorAll('a[href$=".html"]'),function(a){var l=d.createElement('link');l.rel='prefetch';l.as='document';l.href=a.getAttribute('href');d.head.appendChild(l);});}
}).observe(d.body,{attributes:true,attributeFilter:['data-nav-status']});
// a link closes the menu while the next page loads
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.nav_menu_container a[href]');if(!a||!mb||!isOpen()||a.closest('[data-mega=trigger]'))return;
  var h=a.getAttribute('href');if(h&&h.charAt(0)!=='#')mb.click();},true);
// a tap must not leave a focus frame on the link it opened
d.addEventListener('pointerup',function(e){var t=e.target.closest&&e.target.closest('.nav_menu_container .navlink');if(t)setTimeout(function(){t.blur();},0);},true);
})();
