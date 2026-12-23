import { createFileRoute } from "@tanstack/react-router";
import { ArticleInput, FIELDS } from "@/lib/editorial-schema";

export const Route = createFileRoute("/api/v1/articles/$ref")({
  server: {
    handlers: {
      OPTIONS: async () => { const { CORS } = await import("@/lib/server/admin-api.server"); return new Response(null, { status: 204, headers: CORS }); },
      GET: async ({ request, params }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const a = await api.findArticle(params.ref);
        return a ? api.ok(await api.view(request, a)) : api.fail(404, "not_found", "No article with this id or slug.");
      },
      PATCH: async ({ request, params }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const cur = await api.findArticle(params.ref);
        if (!cur) return api.fail(404, "not_found", "No article with this id or slug.");
        const { json } = await api.readJson(request);
        if (!json) return api.fail(400, "invalid_json", "Body must be a JSON object.");
        const unknown = Object.keys(json).filter((k) => !FIELDS.includes(k));
        if (unknown.length) return api.fail(400, "unknown_fields", "Unknown fields: " + unknown.join(", ") + ". Allowed: " + FIELDS.join(", "));
        const merged = Object.fromEntries(FIELDS.map((k) => [k, k in json ? json[k] : (cur as Record<string, unknown>)[k]]));
        const parsed = ArticleInput.safeParse({ ...merged, id: cur.id });
        if (!parsed.success) return api.fail(400, "invalid", parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
        const { saveArticle } = await import("@/lib/editorial.server");
        const r = await saveArticle(parsed.data);
        const res = "error" in r ? api.fail(r.status, r.error === "slug_taken" ? "slug_taken" : "save_failed", r.error) : api.ok(await api.view(request, r.article));
        await api.audit(c, request, res.status, cur.id);
        return res;
      },
      DELETE: async ({ request, params }) => {
        const api = await import("@/lib/server/admin-api.server");
        const c = await api.authorize(request); if (c instanceof Response) return c;
        const cur = await api.findArticle(params.ref);
        if (!cur) return api.fail(404, "not_found", "No article with this id or slug.");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("editorial_articles").delete().eq("id", cur.id);
        (await import("@/lib/editorial.server")).clearArticleCache();
        const res = error ? api.fail(500, "delete_failed", error.message) : api.ok({ deleted: cur.id });
        await api.audit(c, request, res.status, cur.id);
        return res;
      },
    },
  },
});
