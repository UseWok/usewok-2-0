import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";

export const Route = createFileRoute("/onboarding")({
  server: {
    handlers: {
      GET: ({ request }) => serveStaticPage(request, "/onboarding.html"),
    },
  },
});
