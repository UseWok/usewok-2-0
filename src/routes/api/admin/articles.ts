import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ArticleInput } from "@/lib/editorial-schema";
import { adminCaller as supportCaller } from "@/cloud/admin-caller.server";

// Blog & Advertise editor API. Admins only (user_roles), every write is sanitized server-side.
const noStore = { "cache-control": "private, no-store" };
const Article = ArticleInput;
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), article: Article }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
]);

export const Route = createFileRoute("/api/admin/articles")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const { listArticles } = await import("@/lib/editorial.server");
        return Response.json({ articles: await listArticles() }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid", issues: parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message) }, { status: 400, headers: noStore });
        const ed = await import("@/lib/editorial.server");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (parsed.data.action === "delete") {
          const { error } = await supabaseAdmin.from("editorial_articles").delete().eq("id", parsed.data.id);
          if (error) return Response.json({ error: error.message }, { status: 500, headers: noStore });
          ed.clearArticleCache();
          return Response.json({ ok: true }, { headers: noStore });
        }
        const r = await ed.saveArticle(parsed.data.article);
        if ("error" in r) return Response.json({ error: r.error === "slug_taken" ? "Ce slug est déjà utilisé." : r.error }, { status: r.status, headers: noStore });
        return Response.json({ article: r.article }, { headers: noStore });
      },
    },
  },
});
