import { createFileRoute } from "@tanstack/react-router";
import { sitePublicConfig } from "@/lib/site-draft.server";

// Public part of the admin settings (prices, running promotion, announcement, news, notifications).
// No promo codes or account data. Cached briefly at the edge.
export const Route = createFileRoute("/api/site-config")({
  server: {
    handlers: {
      GET: async ({ context }) =>
        Response.json(await sitePublicConfig(context), {
          headers: { "cache-control": "no-store" },
        }),
    },
  },
});