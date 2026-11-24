import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/privacy")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/privacy-policy.html"),
    },
  },
});
