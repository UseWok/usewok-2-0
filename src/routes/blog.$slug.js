import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/blog/$slug")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        if (url.pathname.endsWith("/")) {
          // Manual addresses often keep a trailing slash; the saved article script only accepts the canonical path.
          url.pathname = url.pathname.replace(/\/+$/, "");
          return Response.redirect(url.toString(), 308);
        }
        return serveStaticPage(request, "/blog-post.html", { dynamic: async (path) => (await import("@/lib/editorial.server")).editorialTransform(path) });
      },
    },
  },
});