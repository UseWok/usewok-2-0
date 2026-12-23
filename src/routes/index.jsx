import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage, SNIPPET_VERSION } from "@/lib/static-page";
import { landingJsonLd } from "@/lib/ai-facts";

export const Route = createFileRoute("/")({
  server: {
    handlers: {
      // The answer is returned as it is, including "304 not modified" when the browser already holds the
      // current page: treating that as a failure sent returning visitors to a missing /landing address.
      GET: ({ request }) =>
        serveStaticPage(request, "/landing.html", {
          snippet: '<script src="/tt-mobile-testimonial.js?v=2" defer></script>',
          jsonLd: landingJsonLd,
          version: `${SNIPPET_VERSION}-badges6-ld1`,
        }),
    },
  },
  component: LandingFallback,
});

function LandingFallback() {
  return <div className="min-h-dvh bg-background" aria-busy="true" />;
}