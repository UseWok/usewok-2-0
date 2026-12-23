import { createFileRoute } from "@tanstack/react-router";

const PATHS = [
  "/",
  "/pricing",
  "/signup",
  "/mission",
  "/contact",
  "/affiliate",
  "/privacy",
  "/terms",
  "/invite",
  "/invite/abc-123",
  "/blog",
  "/blog/some-post",
  "/workspace",
  "/onboarding",
  "/onboarding-plan",
  "/onboarding-ready",
  "/en/abc",
  "/dashboard",
  "/sitemap.xml",
];

export const Route = createFileRoute("/api/route-check")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const out = [];
        for (const p of PATHS) {
          try {
            const res = await fetch(origin + p, { redirect: "manual" });
            const body = res.status === 200 ? await res.text() : "";
            const title = /<title[^>]*>([^<]*)<\/title>/i.exec(body);
            out.push({
              p,
              status: res.status,
              loc: res.headers.get("location"),
              title: title ? title[1].trim() : null,
              len: body.length,
            });
          } catch (error) {
            out.push({ p, error: String(error && error.message) });
          }
        }
        return Response.json(out);
      },
    },
  },
});