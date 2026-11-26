import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/blog/")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/blog.html", { dynamic: async (p) => (await import("@/lib/editorial.server")).editorialTransform(p) }),
    },
  },
});
