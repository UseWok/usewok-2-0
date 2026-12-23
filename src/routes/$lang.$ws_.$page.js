import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page.js";
import { WORKSPACE_PAGE } from "@/lib/workspace-page";
import { notFoundPage } from "@/lib/not-found-page";

// /fr/<workspace>/<page> (explorer, strategist, defense…) opens the workspace on that page, so a shared link
// lands exactly where it was copied. The page's own state follows in the query (?mode=…).
export const Route = createFileRoute("/$lang/$ws_/$page")({
  server: {
    handlers: {
      GET: ({ request, params }) => {
        if (!/^(en|fr|es|de|it|pt|nl|zh)$/.test(params.lang) || !/^[\w-]{1,64}$/.test(params.ws) || !/^[a-z]{2,24}$/.test(params.page)) {
          return notFoundPage();
        }
        return serveStaticPage(request, "/workspace.html", WORKSPACE_PAGE);
      },
    },
  },
});