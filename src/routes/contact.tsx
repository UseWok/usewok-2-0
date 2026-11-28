import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/contact")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/contact.html"),
    },
  },
});
