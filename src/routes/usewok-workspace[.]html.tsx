import { createFileRoute } from "@tanstack/react-router";

// The raw saved page was the demo snapshot: its old address now opens the signed-in, per-account workspace.
export const Route = createFileRoute("/usewok-workspace.html")({
  server: {
    handlers: {
      GET: ({ request }) => Response.redirect(new URL("/workspace" + new URL(request.url).search, request.url), 301),
    },
  },
});
