import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/pricing")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/pricing.html"),
    },
  },
});
