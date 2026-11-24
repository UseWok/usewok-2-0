// Clean article addresses: "best-x-for-y", then "best-x-for-y-2" only on a real collision.
// Addresses used by redirects stay reserved so an old link never points at a new article.
import { freeSlug, slugify } from "./blog-dedupe.js";

// deno-lint-ignore no-explicit-any
export async function uniqueSlug(db: any, title: string, wanted?: string | null) {
  const base = slugify(wanted || title) || "article";
  const { data: posts } = await db.from("blog_posts").select("slug").ilike("slug", `${base.replace(/[\\%_]/g, (m: string) => `\\${m}`)}%`).limit(1000);
  const { data: redirects } = await db.from("blog_redirects").select("from_path").ilike("from_path", `%/${base}%`).limit(1000);
  const taken = [
    ...(posts ?? []).map((p: { slug: string }) => p.slug),
    ...(redirects ?? []).map((r: { from_path: string }) => r.from_path.split("/").pop()),
  ];
  return freeSlug(base, taken);
}

/** Starts the automatic SEO maintenance in the background (duplicates, redirects, sitemap). */
export function scheduleSeoMaintenance(trigger: string) {
  const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/blog-seo-maintenance`;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!key) return;
  const task = fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ trigger }),
  }).then((r) => r.body?.cancel()).catch((e) => console.error("SEO maintenance trigger failed", String(e)));
  // deno-lint-ignore no-explicit-any
  const runtime = (globalThis as any).EdgeRuntime;
  if (runtime?.waitUntil) runtime.waitUntil(task);
}
