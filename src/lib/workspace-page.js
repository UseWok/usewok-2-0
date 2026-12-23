import {folderReference} from '@/lib/folder-reference';
import {previewMode} from '@/lib/preview-mode';
// Every address of the workspace (/workspace, /fr/<slug>…) gets exactly the same page and wiring.

// Requested refinements: round idea button, rounder "Invite a friend" corners,
// and an idea panel that always stays inside the screen edges (safe areas included).
const WORKSPACE_SNIPPET =
  "<style>" +
  // horizontal tab and chip rails: room on both ends so the first and last pill keep their full ring and shadow
    // max-width follows the negative margins, so a rail whose tabs fit never scrolls them into its edge fade
  // line tabs (content drawer: Details, Performance… Folders): the updated reference gives the row 44px and lets the
  // tab fill it, so the active line sits under the row's border with more room between it and the label
  '[data-slot=tabs-list][data-variant=line]{height:2.75rem!important}' +
  '[data-slot=tabs-list][data-variant=line]>[data-slot=tabs-trigger]{height:100%!important}' +
  '[data-slot=tabs-list][data-variant=line]>[data-slot=tabs-trigger]::after{border-top-left-radius:var(--radius-sm,4px);border-top-right-radius:var(--radius-sm,4px);transform-origin:left}' +
  ".t-scroll-fade-x{padding-inline:6px;margin-inline:-6px;scroll-padding-inline:6px;max-width:calc(100% + 12px)!important}" +
  '[data-testid="page idea button"]{border-radius:9999px!important;aspect-ratio:1/1}' +
  // scrolling past the top or the bottom never drags the whole interface (no rubber-band of the page itself)
  "html,body{overscroll-behavior-y:none}" +
  '[data-testid="home referral button"]{border-radius:0.75rem!important}' +
  '[data-testid="usage quota agent credits"]{display:none!important}' +
  // Desktop rail: the section buttons have exactly the provided component's size (52px zones, 10px apart).
  "@media (min-width:768px){.sidebar-nav{gap:calc(var(--spacing,.25rem)*2.5)!important}.sidebar-nav-link{min-height:52px!important}.sidebar-nav-zone{height:52px!important}}" +
  '[data-testid="home referral button"]:hover{background-color:color-mix(in oklch,var(--foreground) 3%,transparent)!important}' +
  // "Submit an idea" and "Friend referral" are the reference components as captured: their own layout and motion (tt-ref-ui.css).
  // Phones, bottom navigation: the bar never moves or shows a grey band when pressed; only the icon reacts.
  "@media (max-width:767px){aside[data-sidebar=sidebar],aside[data-sidebar=sidebar]:active{transform:none!important;translate:none!important;scale:none!important}" +
  '[data-testid^="workspace nav "]{-webkit-tap-highlight-color:transparent!important;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;background:transparent!important;box-shadow:none!important;outline:0!important;transform:none!important;scale:none!important}' +
  '[data-testid^="workspace nav "]::before,[data-testid^="workspace nav "]::after{display:none!important}' +
  '[data-testid^="workspace nav "] svg{transition:transform .32s cubic-bezier(.34,1.56,.64,1);transform-origin:center}' +
  '[data-testid^="workspace nav "]:active svg{transform:scale(.82);transition-duration:.12s}' +
  '[data-testid^="workspace nav "][data-active=true] svg{animation:ttNavPop .42s cubic-bezier(.34,1.56,.64,1)}}' +
  "@keyframes ttNavPop{0%{transform:scale(.8)}55%{transform:scale(1.14) translateY(-1px)}100%{transform:none}}" +
  "@media (prefers-reduced-motion:reduce){[data-testid^=\"workspace nav \"] svg{animation:none!important;transition:none!important}}" +

  "html.tt-theme-anim,html.tt-theme-anim *,html.tt-theme-anim *::before,html.tt-theme-anim *::after{transition:background-color .38s cubic-bezier(.22,1,.36,1),color .38s cubic-bezier(.22,1,.36,1),border-color .38s cubic-bezier(.22,1,.36,1),fill .38s,stroke .38s,box-shadow .38s!important}" +
  "@media (prefers-reduced-motion:reduce){html.tt-theme-anim *{transition:none!important}}" +
  'html.dark :is(.tt-ex-lt:has(img[src*="/models/"]),.tt-ex-vq__m,.tt-ex-pile img,.tt-ex-ci,.tt-ex-pi,.tt-pd-pile img,.tt-pd-lg,.tt-pd-ml,.tt-pd-av,.tt-xp-e[data-on],.tt-exs-e__im img,.tt-rp-sr img){background-color:var(--muted)!important}' +
  '[data-tt-ref2][data-testid="workspace upgrade dialog"]{--brand:inherit;--brand-hover:inherit;--brand-ink:inherit;--brand-foreground:inherit;--color-brand:var(--brand);--plan-accent:var(--brand);width:calc(100% - 2rem)!important;max-width:calc(var(--spacing,.25rem)*110)!important;max-height:calc(var(--app-dvh,100dvh) - 2rem)!important}@media(min-width:40rem){[data-tt-ref2][data-testid="workspace upgrade dialog"]{max-width:var(--container-6xl,72rem)!important}}'+
  '[data-tt-ref2][role=dialog] .bg-brand-solid{background-color:var(--brand)!important;color:var(--brand-foreground)!important}[data-tt-ref2][role=dialog] button.bg-brand-solid:hover{background-color:var(--brand-hover)!important}'+
  '.tt-home-calendar [data-testid="tracker calendar live data"]>div.grid{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important}.tt-home-calendar button[data-st-day]{height:clamp(72px,12vw,144px);overflow:hidden}.tt-home-calendar [data-st-day]:nth-child(7n){border-right:0}.tt-home-calendar [data-st-chip]{max-width:100%;overflow:hidden}@media(max-width:640px){.tt-home-calendar button[data-st-day]{padding:4px}.tt-home-calendar [data-st-chip]{height:6px;background:var(--brand);opacity:.75}.tt-home-calendar [data-st-chip]>*{display:none}}'+
  '[data-tt-ref2] .plan-card[data-recommended=true]{--plan-accent:var(--brand,#7c5cff);--plan-accent-safe:var(--brand,#7c5cff);background:linear-gradient(150deg,color-mix(in oklab,var(--popover),var(--plan-accent-safe) 15%),color-mix(in oklab,var(--popover),white 3%) 80%)!important;box-shadow:0 0 0 1.5px color-mix(in oklab,var(--plan-accent-safe),white 24%)!important}'+
  "</style>" +
  // Switching between light and dark fades the colours smoothly instead of flipping at once.
  "<script>(function(){var H=document.documentElement,dark=H.classList.contains('dark'),t;new MutationObserver(function(){var now=H.classList.contains('dark');if(now===dark)return;dark=now;" +
  "H.classList.add('tt-theme-anim');clearTimeout(t);t=setTimeout(function(){H.classList.remove('tt-theme-anim');},450);}).observe(H,{attributes:true,attributeFilter:['class']});})();</script>";

// Runs before the saved page paints: real accounts only (no demo access), the account's own identity
// (tt-account.js), and the page's original loading screen (tt-wsload.js) shown in the dark theme.
const DARK_BG = "oklch(14.5% 0 0)";
const WORKSPACE_HEAD =
  '<link rel="stylesheet" href="/tt-df-tv3.css?v=14"><link rel="preload" href="/tt-parts/parts.html?v=5" as="fetch" crossorigin="anonymous">' +
  '<script>document.documentElement.setAttribute("data-uw-explorer-boot","");</script>' +
  `<style>html[data-tt-loading]{background:${DARK_BG}!important}#tt-wsl{--background:${DARK_BG};--foreground:oklch(98.5% 0 0)}` +
  '#tt-view-explorer [data-explorer-results]>:not(.tt-ex),#tt-view-explorer [data-slot=search-bar-visual-search],[data-uw-explorer-boot] #tt-view-explorer [data-slot=entity-tabs]{display:none!important}</style>' +
  // Opening /<language>/<slug> directly: that language and that workspace are selected before the page reads them.
  "<script>(function(){try{var m=location.pathname.match(/^\\/(en|fr|es|de|it|pt|nl|zh)\\/([a-z0-9-]{1,64})(?:\\/([a-z]{2,24}))?$/);if(!m)return;window.ttUrlSlug=m[2];" +
  // /<language>/<slug>/<page>: that page is the one restored once the workspace is ready
  "if(m[3]){try{sessionStorage.setItem('tt-nav',JSON.stringify({view:m[3],modal:null}));}catch(e){}}" +
  "if((localStorage.getItem('tt-lang')||'en').slice(0,2)!==m[1])localStorage.setItem('tt-lang',m[1]);" +
  "var ws=JSON.parse(localStorage.getItem('tt-ws')||'null');if(ws&&ws.list){var w=ws.list.filter(function(x){return x.slug===m[2];})[0];if(w&&ws.cur!==w.id){ws.cur=w.id;localStorage.setItem('tt-ws',JSON.stringify(ws));}}}catch(e){}})();</script>" +
  // The address always shows the language and the workspace's slug (or its cloud identifier): /en/<slug>, /fr/<slug>…
  "<script>window.ttLangUrl=function(){try{if(document.documentElement.hasAttribute('data-tt-boot'))return;var U=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,l=(localStorage.getItem('tt-lang')||'en').slice(0,2),ws=JSON.parse(localStorage.getItem('tt-ws')||'null')||{},w=(ws.list||[]).filter(function(x){return x.id===ws.cur;})[0]||{},own=localStorage.getItem('tt-wsid')||'';" +
  "var candidate=String(w.slug||''),id=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidate)&&candidate.length<=48?candidate:U.test(w.id||'')?w.id:/^u-/.test(w.id||'')&&U.test(own)?own:'';" +
  "var v=window.ttState?ttState.view:(location.pathname.split('/')[3]||''),pg=v&&v!=='home'&&/^[a-z]{2,24}$/.test(v)?'/'+v:'';" +
  "var p=/^(en|fr|es|de|it|pt|nl|zh)$/.test(l)&&id?'/'+l+'/'+id+pg:'/obsolete';if(location.pathname!==p)history.replaceState(history.state,'',p+location.search+location.hash);}catch(e){}};" +
  // the address follows the open page: /<language>/<workspace>/<page>
  "(function(){var last=null;setInterval(function(){var s=window.ttState;if(!s||document.documentElement.hasAttribute('data-tt-loading')||document.documentElement.hasAttribute('data-tt-boot')||s.view===last)return;last=s.view;window.ttLangUrl();},150);})();</script>" +
  // Tooltips (idea lightbulb included) are kept inside the screen, whatever their length or language.
  "<script>window.ttClampTip=function(t,cx){try{var w=t.getBoundingClientRect().width,m=8,vw=document.documentElement.clientWidth,half=w/2,x=Math.min(Math.max(cx,m+half),vw-m-half);t.style.left=x+'px';t.style.setProperty('--tt-tip-arrow',Math.max(5,Math.min(w-5,cx-(x-half)))+'px');}catch(e){}};</script>" +
  '<script src="/tt-micons.js?v=1" defer></script><script src="/tt-voice.js?v=1" defer></script><script src="/tt-squad.js?v=1"></script><link rel="stylesheet" href="/tt-home-cards.css?v=15"><link rel="stylesheet" href="/tt-home-finish.css?v=6"><script src="/tt-home-picker.js?v=2" defer></script><script src="/tt-home-impact.js?v=5" defer></script><script src="/tt-home-cards-views.js?v=15" defer></script><script src="/tt-home-cards.js?v=15" defer></script><script src="/tt-home-ideas.js?v=1" defer></script><script src="/tt-usage.js?v=2" defer></script><script src="/tt-autopilot.js?v=1" defer></script><script src="/tt-banner.js?v=4" defer></script><link rel="stylesheet" href="/tt-ref-ui.css?v=6"><link rel="stylesheet" href="/tt-ref2.css?v=1"><link rel="stylesheet" href="/tt-settings-v3.css?v=1"><script src="/tt-motion.js?v=1" defer></script><script src="/tt-dark-tip.js?v=3" defer></script><script src="/tt-logo-tone.js?v=3" defer></script><script src="/tt-fit.js?v=1" defer></script><script src="/tt-version.js?v=1" defer></script><script src="/tt-clickguard.js?v=1" defer></script><script src="/tt-keep-nav.js?v=7" defer></script><script src="/tt-int-stack.js?v=1" defer></script><script src="/tt-st-peek.js?v=6" defer></script><script src="/tt-pal-prompt.js?v=1" defer></script><script src="/tt-ui-polish.js?v=2" defer></script><link rel="stylesheet" href="/tt-tips.css?v=3"><script src="/tt-ex-hidden.js?v=2" defer></script><script src="/tt-ex-rowmenu.js?v=1" defer></script><script src="/tt-prompt-edit.js?v=2" defer></script><script src="/tt-set-lang.js?v=2" defer></script><link rel="stylesheet" href="/tt-dialog3.css?v=3"><link rel="stylesheet" href="/tt-int3.css?v=1"><script src="/tt-dialog3.js?v=4" defer></script><script src="/tt-int3.js?v=12" defer></script><script>window.ttLangUrl&&ttLangUrl();</script>';

// The previous workspace opened on its own is for administrators only; the new workspace (/workspace) opens its
// windows from it in a frame, for every account. The page itself holds no account data: each account's data comes
// from the account API, which checks the caller on every request.
const ADMIN_ONLY =
  "<script>(function(){var inApp=false;try{inApp=window.parent!==window&&window.parent.location.origin===location.origin&&/^\\/workspace(\\/|$)/.test(window.parent.location.pathname);}catch(e){}" +
  "if(inApp)return;var st=document.createElement('style');st.textContent='html{visibility:hidden!important}';document.documentElement.appendChild(st);" +
  "function leave(){location.replace('/workspace'+location.search);}" +
  "function check(){var p=window.ttAuthReady;if(!p||!p.then)return leave();p.then(function(s){if(s&&s.user&&s.user.role==='admin')st.remove();else if(s)leave();},leave);}" +
  "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check,{once:true});else check();})();</script>";

export const WORKSPACE_PAGE = { snippet: WORKSPACE_SNIPPET + folderReference + '<link rel="stylesheet" href="/tt-workspace-dialogs.css?v=1"><link rel="stylesheet" href="/tt-boards.css?v=6"><script defer src="/tt-board-tools.js?v=3"></script><script defer src="/tt-folder-items.js?v=1"></script><script defer src="/tt-folders.js?v=6"></script><script defer src="/tt-demo-tour.js?v=3"></script><script>if(location.hash.indexOf("#zz-")===0)setTimeout(function(){var k=location.hash.slice(4);if(k==="run"){var z=document.createElement("script");z.src="/zz-probe.js?"+Date.now();document.body.appendChild(z);return;}if(k==="help"||k==="refs"){ttGo({modal:"account"});setTimeout(function(){document.querySelector("[data-testid=\\"account menu "+(k==="help"?"help":"referrals")+"\\"]").click();},700);return;}if(k!=="probe"){ttGo({modal:k});return;}setTimeout(function(){var pts=[[40,110],[40,170],[40,240],[480,330],[300,560],[620,560],[40,862],[860,90],[790,383]],o=pts.map(function(p){var e=document.elementFromPoint(p[0],p[1]),s=[];for(var i=0;e&&i<4;i++,e=e.parentElement)s.push(e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(typeof e.className==="string"&&e.className?"."+e.className.trim().split(/\\s+/).slice(0,2).join("."):"")+(e.getAttribute("data-testid")?"["+e.getAttribute("data-testid")+"]":""));return p.join(",")+" "+s.join(" < ");});var b=document.createElement("pre");b.style.cssText="position:fixed;z-index:2147483647;left:0;top:0;right:0;max-height:100vh;overflow:auto;background:#fff;color:#000;font:11px/1.35 monospace;padding:8px;white-space:pre-wrap;pointer-events:none";b.textContent="ERR:\\n"+(window.__zzErr||[]).join("\\n")+"\\n\\nTOP:\\n"+o.join("\\n");document.body.appendChild(b);},1500);},7000)</script>', headSnippet: '<script>window.__zzErr=[];addEventListener("error",function(e){__zzErr.push((e.message||"res "+(e.target&&(e.target.src||e.target.href)))+" @"+String(e.filename||"").split("/").pop()+":"+e.lineno)},true);addEventListener("unhandledrejection",function(e){__zzErr.push("rej "+(e.reason&&e.reason.message||e.reason))});</script>' + previewMode + WORKSPACE_HEAD + ADMIN_ONLY, version: 'w113' };