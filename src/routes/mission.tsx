import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/mission")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/mission.html"),
    },
  },
});
