import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage, SNIPPET_VERSION } from "@/lib/static-page";
import { DIRECTORY_BADGES } from "@/lib/directory-badges";

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: ({ request }) =>
        serveStaticPage(request, "/landing.html", { snippet: DIRECTORY_BADGES + '<script src="/tt-mobile-testimonial.js?v=2" defer></script>', version: `${SNIPPET_VERSION}-badges4` }),
    },
  },
});
