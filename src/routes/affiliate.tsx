import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/affiliate")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/affiliate.html"),
    },
  },
});
