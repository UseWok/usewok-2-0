import { createFileRoute } from "@tanstack/react-router";
import { accountPage } from "@/lib/account-page.server";
import { WORKSPACE_HEAD, WORKSPACE_SNIPPET, workspaceHtml } from "./workspace";

// /fr/<workspace id> (and the other interface languages) opens the same workspace as /workspace.
export const Route = createFileRoute("/$lang/$ws")({
  server: {
    handlers: {
      GET: ({ request, params }) => {
        if (!/^(en|fr|es|de|it|pt|nl|zh)$/.test(params.lang) || !/^[\w-]{1,64}$/.test(params.ws)) {
          return new Response("Not found", { status: 404 });
        }
        return accountPage(request, "/_snapshots/workspace.html", 'workspace', { html: workspaceHtml, snippet: WORKSPACE_SNIPPET, headSnippet: WORKSPACE_HEAD, version: "w17" });
      },
    },
  },
});
