import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/blog/")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const url = new URL(request.url);
        if (url.pathname !== "/blog" && url.pathname.endsWith("/")) {
          // The saved editorial script only recognises the canonical listing path.
          url.pathname = "/blog";
          return Response.redirect(url.toString(), 308);
        }
        return serveStaticPage(request, "/blog.html", { dynamic: async (path) => (await import("@/lib/editorial.server")).editorialTransform(path) });
      },
    },
  },
});