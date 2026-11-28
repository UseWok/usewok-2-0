import { createFileRoute } from "@tanstack/react-router";
import { serveWorkspacePreview, workspacePreviewAuthorized } from "@/lib/workspace-preview.server";
import { WORKSPACE_SNIPPET, WORKSPACE_HEAD, workspaceHtml } from "./workspace";

const PREVIEW_ACCESS = {
  redirect: null,
  completed: true,
  step: 10,
  answers: {},
  language: "en",
  admin: false,
  workspaceId: "00000000-0000-0000-0000-000000000001",
};

const PREVIEW_HEAD =
  WORKSPACE_HEAD.replace(
    '<script src="/tt-gate.js?v=3"></script>',
    `<script>window.ttInitialAccess=${JSON.stringify(PREVIEW_ACCESS).replace(/</g, "\\u003c")};window.ttAuthReady=Promise.resolve(window.ttInitialAccess);try{localStorage.setItem('tt-lang','en');}catch(e){}</script>`,
  );

export const Route = createFileRoute("/preview/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => {
        if (!workspacePreviewAuthorized(request)) return new Response("Not found", { status: 404 });
        return serveWorkspacePreview(request, {
          html: workspaceHtml,
          snippet: WORKSPACE_SNIPPET,
          headSnippet: PREVIEW_HEAD,
          version: "preview-w1",
        });
      },
    },
  },
});