import { createFileRoute } from "@tanstack/react-router";

// Former address of the workspace home.
export const Route = createFileRoute("/next")({
  server: {
    handlers: {
      GET: ({ request }) => Response.redirect(new URL("/workspace" + new URL(request.url).search, request.url), 301),
    },
  },
});
