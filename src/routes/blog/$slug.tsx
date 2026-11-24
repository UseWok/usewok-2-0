import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/blog/$slug")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/blog-post.html"),
    },
  },
});
