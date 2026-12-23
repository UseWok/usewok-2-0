import { createFileRoute } from "@tanstack/react-router";

// Former addresses of the workspace pages: each one opens the same page at its new address.
export const Route = createFileRoute("/next/$")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        return Response.redirect(new URL(url.pathname.replace(/^\/next/, "/workspace") + url.search, request.url), 301);
      },
    },
  },
});
