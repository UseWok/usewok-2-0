import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";
import { pricingJsonLd } from "@/lib/ai-facts";

export const Route = createFileRoute("/pricing")({
  server: {
    handlers: {
      GET: ({ request }) =>
        serveStaticPage(request, "/pricing.html", { headSnippet: '<meta name="robots" content="index, follow"><script src="/tt-keep-scroll.js?v=1"></script>', jsonLd: pricingJsonLd, version: "p3" }),
    },
  },
});