import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/invite")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/invite.html"),
    },
  },
});
