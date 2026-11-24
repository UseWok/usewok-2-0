import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/workspace")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/usewok-workspace.html"),
    },
  },
});
