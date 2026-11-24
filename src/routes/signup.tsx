import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/signup")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/signup.html"),
    },
  },
});
