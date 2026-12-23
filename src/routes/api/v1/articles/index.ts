import { createFileRoute } from "@tanstack/react-router";
import { ArticleInput } from "@/lib/editorial-schema";

export const Route = createFileRoute("/api/v1/articles/")({
  server: {
    handlers: {
      OPTIONS: async () => { const { CORS } = await import("@/lib/server/admin-api.server"); return new Response(null, { status: 204, headers: CORS }); },
      GET: async ({ request }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const { listArticles } = await import("@/lib/editorial.server");
        const p = new URL(request.url).searchParams;
        const limit = Math.min(Math.max(Number(p.get("limit")) || 50, 1), 200);
        const rows = (await listArticles()).filter((a) => (!p.get("slug") || a.slug === p.get("slug")) && (!p.get("edition") || a.edition === p.get("edition")) && (!p.get("status") || a.status === p.get("status"))).slice(0, limit);
        const full = p.get("fields") === "full";
        const data = await Promise.all(rows.map((a) => api.view(request, full ? a : { ...a, body: undefined })));
        return api.ok(data);
      },
      POST: async ({ request }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const { text, json } = await api.readJson(request);
        if (!json) return api.fail(400, "invalid_json", "Body must be a JSON object.");
        const res = await api.idempotent(request, text, async () => {
          const parsed = ArticleInput.safeParse({ ...json, id: undefined, status: "draft", published_at: null });
          if (!parsed.success) return api.fail(400, "invalid", parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
          const { saveArticle, slugify } = await import("@/lib/editorial.server");
          if (await api.findArticle(slugify(parsed.data.slug || parsed.data.title))) return api.fail(409, "slug_taken", "An article with this slug exists. GET /articles?slug=... then PATCH it, or choose another slug.");
          const r = await saveArticle(parsed.data);
          if ("error" in r) return api.fail(r.status, r.error === "slug_taken" ? "slug_taken" : "save_failed", r.error);
          return api.ok(await api.view(request, r.article), 201);
        });
        await api.audit(c, request, res.status);
        return res;
      },
    },
  },
});
