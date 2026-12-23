import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page.js";
import { WORKSPACE_PAGE } from "@/lib/workspace-page";

// The previous workspace. The new one (/workspace) opens its windows from it; opened on its own it is for administrators only.
export const Route = createFileRoute("/obsolete")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/workspace.html", WORKSPACE_PAGE),
    },
  },
});