import { createFileRoute } from "@tanstack/react-router";

// Old address of the workspace: always the signed-in, per-account workspace.
export const Route = createFileRoute("/dashboard")({
  server: {
    handlers: {
      GET: ({ request }) =>
        Response.redirect(new URL("/workspace" + new URL(request.url).search, request.url), 301),
    },
  },
});