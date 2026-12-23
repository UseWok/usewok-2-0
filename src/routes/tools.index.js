import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";
import { toolsIndex } from "@/lib/free-tools-page";

export const Route = createFileRoute("/tools/")({
  server: { handlers: { GET: ({ request }) => serveStaticPage(request, "/contact.html", toolsIndex()) } },
});