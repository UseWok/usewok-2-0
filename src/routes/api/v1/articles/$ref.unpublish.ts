import { createFileRoute } from "@tanstack/react-router";
import { ArticleInput } from "@/lib/editorial-schema";

export const Route = createFileRoute("/api/v1/articles/$ref/unpublish")({
  server: {
    handlers: {
      OPTIONS: async () => { const { CORS } = await import("@/lib/server/admin-api.server"); return new Response(null, { status: 204, headers: CORS }); },
      POST: async ({ request, params }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const { text, json } = await api.readJson(request);
        if (!json) return api.fail(400, "invalid_json", "Body must be a JSON object (or empty).");
        const res = await api.idempotent(request, text, async () => {
          const cur = await api.findArticle(params.ref);
          if (!cur) return api.fail(404, "not_found", "No article with this id or slug.");
          const publish = false as boolean;
          const at = typeof json["at"] === "string" ? json["at"] : null;
          if (at && Number.isNaN(Date.parse(at))) return api.fail(400, "invalid", "at must be an ISO date-time.");
          const status = !publish ? "draft" : at && Date.parse(at) > Date.now() ? "scheduled" : "published";
          if (publish && !cur.title.trim()) return api.fail(400, "missing_title", "Set a title before publishing.");
          if (cur.status === status && (status !== "scheduled" || cur.published_at === new Date(at!).toISOString())) return api.ok({ ...(await api.view(request, cur)), unchanged: true });
          const parsed = ArticleInput.safeParse({ ...cur, status, published_at: status === "draft" ? cur.published_at : at ? new Date(at).toISOString() : cur.status === "published" ? cur.published_at : null });
          if (!parsed.success) return api.fail(400, "invalid", parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
          const { saveArticle } = await import("@/lib/editorial.server");
          const r = await saveArticle(parsed.data);
          return "error" in r ? api.fail(r.status, "save_failed", r.error) : api.ok(await api.view(request, r.article));
        });
        await api.audit(c, request, res.status, params.ref);
        return res;
      },
    },
  },
});
