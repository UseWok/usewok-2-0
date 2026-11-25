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

export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/usewok-workspace.html", { snippet: WORKSPACE_SNIPPET, version: "w1" }),
    },
  },
});
