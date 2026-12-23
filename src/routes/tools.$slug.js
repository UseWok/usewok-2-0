import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";
import { notFoundPage } from "@/lib/not-found-page";
import { TOOL_BY_SLUG } from "@/lib/free-tools";
import { toolPage } from "@/lib/free-tools-page";

export const Route = createFileRoute("/tools/$slug")({
  server: {
    handlers: {
      GET: ({ request, params }) => {
        const tool = Object.hasOwn(TOOL_BY_SLUG, params.slug) ? TOOL_BY_SLUG[params.slug] : null;
        return tool ? serveStaticPage(request, "/contact.html", toolPage(tool)) : notFoundPage();
      },
    },
  },
});