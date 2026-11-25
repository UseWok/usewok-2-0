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

// Runs before the 3.4 MB page paints: real accounts only (no demo access) and a dark loading screen.
// Inside the Lovable editor frame the session lives in the editor, so the gate is skipped there.
const WORKSPACE_HEAD =
  "<style>html{background:#0b0b0f}#uw-boot{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#0b0b0f;transition:opacity .25s ease}" +
  "#uw-boot.uw-out{opacity:0;pointer-events:none}#uw-boot i{width:28px;height:28px;border-radius:50%;border:2.5px solid rgba(255,255,255,.14);border-top-color:#7d68f2;animation:uwspin .8s linear infinite}" +
  "@keyframes uwspin{to{transform:rotate(360deg)}}</style>" +
  "<script>(function(){try{var f=window.parent!==window,ok=f;if(!ok){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)&&localStorage.getItem(k)){ok=true;break;}}}" +
  "if(!ok){location.replace('/login');return;}}catch(e){}" +
  "var b=document.createElement('div');b.id='uw-boot';b.setAttribute('aria-hidden','true');b.innerHTML='<i></i>';document.documentElement.appendChild(b);" +
  "document.addEventListener('DOMContentLoaded',function(){requestAnimationFrame(function(){document.documentElement.style.background='';b.className='uw-out';setTimeout(function(){b.remove();},300);});});})();</script>";

export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/usewok-workspace.html", { snippet: WORKSPACE_SNIPPET, headSnippet: WORKSPACE_HEAD, version: "w2" }),
    },
  },
});
