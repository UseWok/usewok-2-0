import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage, SNIPPET_VERSION } from "@/lib/static-page";
import { DIRECTORY_BADGES } from "@/lib/directory-badges";
import { HOME_TITLE, HOME_DESCRIPTION } from '@/lib/public-page-seo';

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: HOME_TITLE }, { name: 'description', content: HOME_DESCRIPTION },
    { property: 'og:title', content: HOME_TITLE }, { property: 'og:description', content: HOME_DESCRIPTION },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: HOME_TITLE }, { name: 'twitter:description', content: HOME_DESCRIPTION },
  ] }),
  server: {
    handlers: {
      GET: ({ request }) =>
        serveStaticPage(request, "/landing.html", { snippet: DIRECTORY_BADGES + '<script src="/tt-mobile-testimonial.js?v=2" defer></script>', version: `${SNIPPET_VERSION}-badges5` }),
    },
  },
});
