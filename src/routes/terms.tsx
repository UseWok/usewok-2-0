import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/terms")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/terms-of-service.html"),
    },
  },
});
