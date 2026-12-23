import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page.js";
import { WORKSPACE_PAGE } from "@/lib/workspace-page";

export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/workspace.html", WORKSPACE_PAGE),
    },
  },
});