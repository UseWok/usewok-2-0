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
        serveStaticPage(request, "/landing.html", { snippet: DIRECTORY_BADGES + '<style>@media(max-width:767px){.hero_tag__list{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:100%;justify-content:center;column-gap:.5em;row-gap:.625em}.hero_tag__list>.hero_tag{min-width:0;white-space:normal;justify-content:center}.hero_tag__list>.hero_tag:nth-child(2){grid-column:1/-1;grid-row:2;justify-self:center}.hero_tag__list>.hero_tag:nth-child(3){grid-column:2;grid-row:1}.hero_tag__list .text-s{white-space:normal;line-height:1.3}}</style><script src="/tt-mobile-testimonial.js?v=2" defer></script>', version: `${SNIPPET_VERSION}-badges4` }),
    },
  },
});
