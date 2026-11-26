import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { supportCaller } from "@/lib/support.server";

// Blog & Advertise editor API. Admins only (user_roles), every write is sanitized server-side.
const noStore = { "cache-control": "private, no-store" };
const Article = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().max(220).default(""),
  edition: z.enum(["blog", "advertise"]),
  scope: z.string().max(80).regex(/^[a-z0-9-]*$/).default("main"),
  title: z.string().max(300).default(""),
  excerpt: z.string().max(1000).default(""),
  body: z.string().max(600_000).default(""),
  category: z.string().max(80).default(""),
  author: z.string().max(120).default(""),
  cover: z.string().max(2000).default(""),
  thumb: z.string().max(2000).default(""),
  status: z.enum(["draft", "published", "scheduled"]),
  published_at: z.string().datetime({ offset: true }).nullable().default(null),
  seo_title: z.string().max(300).default(""),
  meta_description: z.string().max(400).default(""),
  canonical_url: z.string().max(2000).default(""),
  og_image: z.string().max(2000).default(""),
  sponsored: z.boolean().default(false),
});
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), article: Article }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
]);
const url = (s: string) => (!s || /^https:\/\//.test(s) || s.startsWith("/") ? s : "");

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
        const a = parsed.data.article;
        if (a.status === "scheduled" && !a.published_at) return Response.json({ error: "Choisissez une date de publication." }, { status: 400, headers: noStore });
        const row = {
          ...a,
          slug: ed.slugify(a.slug || a.title),
          scope: a.scope || "main",
          body: ed.cleanBody(a.body, a.sponsored),
          cover: url(a.cover), thumb: url(a.thumb), og_image: url(a.og_image), canonical_url: url(a.canonical_url),
          published_at: a.status === "published" && !a.published_at ? new Date().toISOString() : a.published_at,
          updated_at: new Date().toISOString(),
        };
        const { id, ...fields } = row;
        const q = id
          ? supabaseAdmin.from("editorial_articles").update(fields).eq("id", id).select("*").single()
          : supabaseAdmin.from("editorial_articles").insert(fields).select("*").single();
        const { data, error } = await q;
        if (error) return Response.json({ error: error.code === "23505" ? "Ce slug est déjà utilisé." : error.message }, { status: error.code === "23505" ? 409 : 500, headers: noStore });
        ed.clearArticleCache();
        return Response.json({ article: data }, { headers: noStore });
      },
    },
  },
});
