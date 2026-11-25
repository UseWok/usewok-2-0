import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage, SNIPPET_VERSION } from "@/lib/static-page";
import { DIRECTORY_BADGES } from "@/lib/directory-badges";

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: ({ request }) =>
        serveStaticPage(request, "/landing.html", { snippet: DIRECTORY_BADGES, version: `${SNIPPET_VERSION}-badges1` }),
    },
  },
});
