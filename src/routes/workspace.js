import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page.js";
import { WORKSPACE_PAGE } from "@/lib/workspace-page";

// The workspace every account opens. The React one (/obsolete, administrators only) frames it for its windows.
export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/workspace.html", WORKSPACE_PAGE),
    },
  },
});