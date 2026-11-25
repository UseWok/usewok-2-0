import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

// Requested refinements: round idea button, rounder "Invite a friend" corners,
// and an idea panel that always stays inside the screen edges (safe areas included).
const WORKSPACE_SNIPPET =
  "<style>" +
  '[data-testid="page idea button"]{border-radius:9999px!important;aspect-ratio:1/1}' +
  '[data-testid="home referral button"]{border-radius:0.75rem!important}' +
  '[data-testid="feature request dialog"]{max-width:min(440px,calc(100vw - 1rem - env(safe-area-inset-left) - env(safe-area-inset-right)))!important;' +
  "max-height:calc(100dvh - 1rem - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;" +
  "right:max(0.5rem,env(safe-area-inset-right))!important;bottom:max(0.5rem,env(safe-area-inset-bottom),var(--mobile-content-bottom,0px))!important}" +
  "</style>";

// Runs before the 3.4 MB page paints: real accounts only (no demo access), the account's own identity
// (tt-account.js), and the page's original loading screen (tt-wsload.js) shown in the dark theme.
// Inside the Lovable editor frame the session lives in the editor, so the gate is skipped there.
const DARK_BG = "oklch(14.5% 0 0)";
const WORKSPACE_HEAD =
  `<style>html[data-tt-loading]{background:${DARK_BG}!important}` +
  `#tt-wsl{--background:${DARK_BG};--foreground:oklch(98.5% 0 0)}</style>` +
  "<script>(function(){try{var f=window.parent!==window,ok=f;if(!ok){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)&&localStorage.getItem(k)){ok=true;break;}}}" +
  "if(!ok){location.replace('/login');return;}if(!f&&localStorage.getItem('tt-onb-pending')){location.replace('/onboarding');return;}sessionStorage.setItem('tt-wsl-once','1');}catch(e){}" +
  `var H=document.documentElement;H.style.background='${DARK_BG}';addEventListener('load',function(){H.style.background='';});})();</script>` +
  '<script src="/tt-session.js?v=1"></script><script src="/tt-account.js?v=3"></script>';

export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/_snapshots/workspace.html", { snippet: WORKSPACE_SNIPPET, headSnippet: WORKSPACE_HEAD, version: "w8" }),
    },
  },
});
