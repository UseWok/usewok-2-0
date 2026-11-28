import { createFileRoute } from "@tanstack/react-router";
import { accountPage } from "@/lib/account-page.server";
import workspaceHtml from '@/static/workspace.html?raw';

// Requested refinements: round idea button, rounder "Invite a friend" corners,
// and an idea panel that always stays inside the screen edges (safe areas included).
const WORKSPACE_SNIPPET =
  "<style>" +
  '[data-testid="page idea button"]{border-radius:9999px!important;aspect-ratio:1/1}' +
  '[data-testid="home referral button"]{border-radius:0.75rem!important}' +
  '[data-testid="home referral button"]:hover{background-color:color-mix(in oklch,var(--foreground) 3%,transparent)!important}' +
  '[data-testid="feature request dialog"]{max-width:min(440px,calc(100vw - 1rem - env(safe-area-inset-left) - env(safe-area-inset-right)))!important;' +
  "max-height:calc(100dvh - 1rem - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;" +
  "right:max(0.5rem,env(safe-area-inset-right))!important;bottom:max(0.5rem,env(safe-area-inset-bottom),var(--mobile-content-bottom,0px))!important}" +
  // Uploaded account-menu brief: dimensions and radii only; colors, actions, icons and flags stay untouched.
  '#tt-portal-account [data-testid="account menu"]{width:280px!important;box-sizing:border-box!important;padding:8px!important;border-radius:16px!important;max-height:min(var(--available-height,70vh),640px)!important;overflow-y:auto!important}' +
  '#tt-portal-account [data-slot="dropdown-menu-content"]:not([data-testid="account menu"]){width:296px!important;box-sizing:border-box!important;padding:8px!important;border-radius:16px!important;overflow-y:auto!important}' +
  '#tt-portal-account [role="menuitem"]{width:100%!important;box-sizing:border-box!important;min-height:32px!important;gap:12px!important;padding:6px 8px!important;border-radius:8px!important;font-size:13px!important;line-height:20px!important;font-weight:400!important}' +
  '#tt-portal-account [role="menuitem"]:not([data-tt-lang]) svg{width:14px!important;height:14px!important;flex:0 0 14px!important}' +
  '#tt-portal-account [data-tt-lang]>span:first-child{width:16px!important;height:16px!important;flex:0 0 16px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;margin:0!important}' +
  '#tt-portal-account [data-tt-lang] span[aria-hidden="true"]{width:16px!important;height:16px!important;display:block!important;overflow:hidden!important;border-radius:999px!important;margin:0!important}' +
  '#tt-portal-account [data-tt-lang] span[aria-hidden="true"] svg{width:16px!important;height:16px!important;display:block!important}' +
  '#tt-portal-account [role="separator"]{height:1px!important;margin:6px 8px!important}' +
  // Workspace-only refinements: lavender Upgrade pack hover, soft red Sign out hover, rounder purchase buttons,
  // a slightly taller profile popover, a darker/2px shorter Monthly selector, purple promo badges.
  '[data-testid="account menu upgrade plan"]:hover,[data-testid="account menu upgrade plan"][data-highlighted]{background-color:color-mix(in oklch,var(--color-brand,#6d5dfc) 7%,transparent)!important}' +
  '[data-testid="logout-button"]:hover,[data-testid="logout-button"][data-highlighted]{background-color:color-mix(in oklch,#ef4444 7%,transparent)!important}' +
  '.tt-choose-pack{border-radius:20px!important}' +
  '#tt-portal-account [data-testid="account menu"]{padding-bottom:8px!important}' +
  '[data-testid="billing-period-tabs"]{box-shadow:inset 0 0 0 999px rgba(120,120,120,.06)!important;padding-top:3px!important;padding-bottom:3px!important}' +
  '[data-testid="billing-period-tabs"] [role="tab"] span.rounded-md:not([data-testid]){background-color:color-mix(in oklch,var(--color-brand,#6d5dfc) 12%,transparent)!important;color:var(--color-brand,#6d5dfc)!important}' +
  "</style>";

// Runs before the saved page paints: real accounts only (no demo access), the account's own identity
// (tt-account.js), and the page's original loading screen (tt-wsload.js) shown in the dark theme.
// Inside the Lovable editor frame the session lives in the editor, so the gate is skipped there.
// Prerendered from the onboarding's last step (Chrome), the onboarding check waits until the page is really opened.
const DARK_BG = "oklch(14.5% 0 0)";
const WORKSPACE_HEAD =
  `<style>html[data-tt-loading]{background:${DARK_BG}!important}` +
  `#tt-wsl{--background:${DARK_BG};--foreground:oklch(98.5% 0 0)}</style>` +
  "<script>navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',function(e){var d=e.data||{};if(d.type==='uw-auth'&&d.status&&d.status!==200)location.replace(d.location||'/login');});</script>" +
  "<script>(function(){try{sessionStorage.setItem('tt-wsl-once','1');}catch(e){}" +
  `var H=document.documentElement;H.style.background='${DARK_BG}';addEventListener('load',function(){H.style.background='';});})();</script>` +
  // Tooltips (idea lightbulb included) are kept inside the screen, whatever their length or language.
    // The address always shows the language and the workspace's own cloud identifier (/en/<uuid>, /fr/<uuid>…).
  "<script>window.ttLangUrl=function(){try{var U=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,l=(localStorage.getItem('tt-lang')||'en').slice(0,2),ws=JSON.parse(localStorage.getItem('tt-ws')||'null')||{},w=(ws.list||[]).filter(function(x){return x.id===ws.cur;})[0]||{},own=localStorage.getItem('tt-wsid')||'';" +
  "var candidate=String(w.slug||''),id=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidate)&&candidate.length<=48?candidate:U.test(w.id||'')?w.id:/^u-/.test(w.id||'')&&U.test(own)?own:'';" +
  "var p=/^(en|fr|es|de|it|pt|nl|zh)$/.test(l)&&id?'/'+l+'/'+id:'/workspace';if(location.pathname!==p)history.replaceState(history.state,'',p+location.search+location.hash);}catch(e){}};</script>" +
  "<script>window.ttClampTip=function(t,cx){try{var w=t.getBoundingClientRect().width,m=8,vw=document.documentElement.clientWidth,half=w/2,x=Math.min(Math.max(cx,m+half),vw-m-half);t.style.left=x+'px';t.style.setProperty('--tt-tip-arrow',Math.max(5,Math.min(w-5,cx-(x-half)))+'px');}catch(e){}};</script>" +
  '<script src="/tt-gate.js?v=3"></script><script src="/tt-account.js?v=6"></script><script src="/tt-workspaces.js?v=1" defer></script><script src="/tt-security.js?v=4" defer></script><script src="/tt-insights.js?v=1" defer></script><script src="/tt-usage.js?v=1" defer></script><script>window.ttLangUrl&&ttLangUrl();</script>';

export { WORKSPACE_SNIPPET, WORKSPACE_HEAD };
export { workspaceHtml };

export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => accountPage(request, "/_snapshots/workspace.html", 'workspace', { html: workspaceHtml, snippet: WORKSPACE_SNIPPET, headSnippet: WORKSPACE_HEAD, version: "w26" }),
    },
  },
});
