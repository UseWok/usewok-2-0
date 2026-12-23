import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page.js";
import { WORKSPACE_PAGE } from "@/lib/workspace-page";
import { notFoundPage } from "@/lib/not-found-page";

// /fr/<workspace id> (and the other interface languages) opens the same workspace as /workspace.
export const Route = createFileRoute("/$lang/$ws")({
  server: {
    handlers: {
      GET: ({ request, params }) => {
        if (!/^(en|fr|es|de|it|pt|nl|zh)$/.test(params.lang) || !/^[\w-]{1,64}$/.test(params.ws)) {
          return notFoundPage();
        }
        return serveStaticPage(request, "/workspace.html", WORKSPACE_PAGE);
      },
    },
  },
});