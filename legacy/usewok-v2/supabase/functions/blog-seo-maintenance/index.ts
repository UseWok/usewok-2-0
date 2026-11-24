// Automatic blog SEO maintenance — runs every day and after every article publish.
// 1. Reads which article addresses Google already knows (Search Console clicks/impressions + URL Inspection).
// 2. Merges duplicate articles: the indexed address is kept, otherwise the newest; older copies are
//    deleted and redirected to the kept address, which receives the newest published text.
// 3. Removes random endings from addresses Google has never seen (old address redirects).
// 4. Re-submits the sitemap to Google (and Bing when connected) and pings IndexNow when anything changed.
// Never deletes or renames anything when Search Console cannot be read: unknown is never "not indexed".
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { notifySearchConsole } from "../_shared/search-console.ts";
import { planDuplicates, planSlugCleanups, postUrl, redirectKey, IMPORTER_SUBDOMAIN } from "../_shared/blog-dedupe.js";
import { cleanupApproved } from "../_shared/seo-cleanup-approval.js";

const GSC = "https://connector-gateway.lovable.dev/google_search_console";
const BING = "https://connector-gateway.lovable.dev/bing_webmaster_tools";
const SITEMAP = "https://usewok.com/sitemap.xml";
const INSPECT_LIMIT = 150;
const REINSPECT_DAYS = 5;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

type Info = { indexed: boolean; impressions: number; coverage?: string | null };

function gscHeaders() {
  const lovable = Deno.env.get("LOVABLE_API_KEY");
  const conn = Deno.env.get("GOOGLE_SEARCH_CONSOLE_API_KEY");
  return lovable && conn ? { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" } : null;
}

/** The verified whole-domain property covers usewok.com and every client subdomain. */
async function domainProperty(headers: Record<string, string>) {
  const r = await fetch(`${GSC}/webmasters/v3/sites`, { headers });
  if (!r.ok) throw new Error(`sites [${r.status}] ${await r.text()}`);
  const { siteEntry = [] } = await r.json() as { siteEntry?: { siteUrl: string; permissionLevel?: string }[] };
  const site = siteEntry.find((s) => s.siteUrl === "sc-domain:usewok.com" && s.permissionLevel !== "siteUnverifiedUser");
  if (!site) throw new Error("No verified whole-domain Search Console property for usewok.com");
  return site.siteUrl;
}

async function impressionsByUrl(headers: Record<string, string>, siteUrl: string) {
  const end = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const start = new Date(Date.now() - 480 * 864e5).toISOString().slice(0, 10);
  const r = await fetch(`${GSC}/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
    method: "POST", headers, body: JSON.stringify({ startDate: start, endDate: end, dimensions: ["page"], rowLimit: 25000 }),
  });
  if (!r.ok) throw new Error(`searchAnalytics [${r.status}] ${await r.text()}`);
  const { rows = [] } = await r.json() as { rows?: { keys: string[]; impressions: number }[] };
  const map = new Map<string, number>();
  for (const row of rows) {
    const url = row.keys[0].replace(/\/+$/, "").replace("://www.", "://");
    map.set(url, (map.get(url) ?? 0) + row.impressions);
  }
  return map;
}

async function inspect(headers: Record<string, string>, siteUrl: string, url: string) {
  const r = await fetch(`${GSC}/v1/urlInspection/index:inspect`, {
    method: "POST", headers, body: JSON.stringify({ inspectionUrl: url, siteUrl }),
  });
  if (r.status === 429 || r.status === 403) throw new Error(`inspection stopped [${r.status}]`);
  if (!r.ok) return null;
  const data = await r.json();
  const s = data?.inspectionResult?.indexStatusResult ?? {};
  return { indexed: s.verdict === "PASS", coverage: (s.coverageState as string) ?? null };
}

async function pingBing(changed: boolean) {
  const lovable = Deno.env.get("LOVABLE_API_KEY");
  const conn = Deno.env.get("BING_WEBMASTER_TOOLS_API_KEY");
  if (!lovable || !conn || !changed) return { ok: false, detail: conn ? "unchanged" : "Bing Webmaster Tools not connected" };
  const headers = { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" };
  try {
    const sites = await fetch(`${BING}/GetUserSites`, { headers });
    if (!sites.ok) return { ok: false, detail: `sites [${sites.status}]` };
    const list = ((await sites.json()).d ?? []) as { Url: string; IsVerified?: boolean }[];
    const site = list.find((s) => s.IsVerified && /^https?:\/\/(www\.)?usewok\.com\/?$/i.test(s.Url));
    if (!site) return { ok: false, detail: "usewok.com not verified in Bing" };
    const r = await fetch(`${BING}/SubmitFeed`, { method: "POST", headers, body: JSON.stringify({ siteUrl: site.Url, feedUrl: SITEMAP }) });
    return r.ok ? { ok: true } : { ok: false, detail: `submit [${r.status}] ${await r.text()}` };
  } catch (e) {
    return { ok: false, detail: String(e) };
  }
}

// deno-lint-ignore no-explicit-any
async function authorized(req: Request, db: any) {
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (token && token === Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) return "publish";
  if (token) {
    const { data } = await db.auth.getUser(token);
    if (data?.user) {
      const { data: isAdmin } = await db.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      if (isAdmin) return "admin";
    }
  }
  return authenticateCronRequest(req) ? null : "schedule";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const trigger = await authorized(req, db);
  if (!trigger) return json({ error: "Unauthorized" }, 401);

  const body = await req.json().catch(() => ({}));
  // Staff preview: computes the exact plan without changing any article.
  const dryRun = body?.dry_run === true && trigger === "admin";
  const summary: Record<string, unknown> = { trigger, dry_run: dryRun, merged: [], renamed: [], errors: [] };
  const errors = summary.errors as string[];
  try {
    const { data: posts, error } = await db.from("blog_posts")
      .select("id,slug,title,status,content,content_hash,intro,excerpt,cover_image_url,cover_image_alt,cover_image_width,cover_image_height,tags,category,meta_title,meta_description,published_at,updated_at,publication_id,publications(subdomain,active)")
      .limit(5000);
    if (error) throw new Error(error.message);
    // deno-lint-ignore no-explicit-any
    const all = (posts ?? []) as any[];

    const headers = gscHeaders();
    if (!headers) throw new Error("Search Console not connected: nothing is merged or renamed");
    const siteUrl = await domainProperty(headers);
    const impressions = await impressionsByUrl(headers, siteUrl);

    const { data: cached } = await db.from("seo_index_status").select("url,indexed,coverage_state,inspected_at");
    const cache = new Map((cached ?? []).map((c: { url: string }) => [c.url, c]));
    const index = new Map<string, Info>();
    const bySlug = new Map<string, number>();
    for (const [url, n] of impressions) {
      const u = new URL(url);
      if (!/(^|\.)usewok\.com$/.test(u.hostname)) continue;
      const parts = u.pathname.split("/").filter(Boolean);
      const slug = u.hostname === "usewok.com" ? (parts[0] === "blog" && parts.length === 2 ? parts[1] : null) : parts.length === 1 ? parts[0] : null;
      if (slug) bySlug.set(slug, (bySlug.get(slug) ?? 0) + n);
    }
    for (const p of all) {
      const url = postUrl(p);
      // deno-lint-ignore no-explicit-any
      const c: any = cache.get(url);
      // An article moved between usewok.com/blog and a client subdomain keeps the history of its slug.
      index.set(url, { indexed: !!c?.indexed, impressions: bySlug.get(p.slug) ?? impressions.get(url) ?? 0, coverage: c?.coverage_state ?? null });
    }

    // Inspect duplicate candidates first, then addresses with random endings, oldest checks first.
    const groupsBefore = planDuplicates(all, index);
    const dupUrls = groupsBefore.flatMap((g) => [g.keeper, ...g.remove]).map((p) => postUrl(p));
    const suffixUrls = all.filter((p) => p.status === "published" && p.publications?.subdomain !== IMPORTER_SUBDOMAIN).map((p) => postUrl(p));
    const fresh = (url: string) => {
      // deno-lint-ignore no-explicit-any
      const c: any = cache.get(url);
      return c?.inspected_at && Date.now() - Date.parse(c.inspected_at) < REINSPECT_DAYS * 864e5;
    };
    const queue = [...new Set([...dupUrls, ...suffixUrls])].filter((u) => !fresh(u) && !(index.get(u)?.impressions)).slice(0, INSPECT_LIMIT);
    const inspected = new Set<string>([...cache.keys()].filter(fresh));
    const inspectedNow = new Set<string>();
    let inspections = 0;
    try {
      const started = Date.now();
      for (let i = 0; i < queue.length && Date.now() - started < 80_000; i += 10) {
        const batch = queue.slice(i, i + 10);
        const results = await Promise.all(batch.map((url) => inspect(headers, siteUrl, url)));
        batch.forEach((url, k) => {
          const result = results[k];
          if (!result) return;
          inspections++;
          inspected.add(url);
          inspectedNow.add(url);
          const info = index.get(url)!;
          index.set(url, { ...info, indexed: result.indexed, coverage: result.coverage });
        });
      }
    } catch (e) {
      errors.push(String(e));
    }
    summary.inspections = inspections;

    const now = new Date().toISOString();
    const statusRows = all.map((p) => {
      const url = postUrl(p);
      const info = index.get(url)!;
      return { url, post_id: p.id, indexed: info.indexed || info.impressions > 0, coverage_state: info.coverage ?? null, impressions: info.impressions, updated_at: now, ...(inspectedNow.has(url) ? { inspected_at: now } : {}) };
    });
    for (let i = 0; i < statusRows.length; i += 500) await db.from("seo_index_status").upsert(statusRows.slice(i, i + 500), { onConflict: "url", defaultToNull: false });

    const redirect = async (fromUrl: string, toUrl: string, reason: string) => {
      if (fromUrl === toUrl) return;
      await db.from("blog_redirects").upsert({ ...redirectKey(fromUrl), to_url: toUrl, reason }, { onConflict: "from_host,from_path" });
      // Older redirects that pointed at the removed address now point straight at the kept one.
      await db.from("blog_redirects").update({ to_url: toUrl }).eq("to_url", fromUrl);
      // A kept address must never itself redirect.
      await db.from("blog_redirects").delete().match(redirectKey(toUrl));
    };

    const duplicatePlan = planDuplicates(all, index);
    const { data: rr } = await db.from("blog_redirects").select("from_path");
    const renamePlan = planSlugCleanups(all, index, [...all.map((p) => p.slug), ...(rr ?? []).map((r: { from_path: string }) => r.from_path.split("/").pop() || "")], inspected);
    const approvalPlan = {
      removed_urls: duplicatePlan.flatMap(g => g.remove.map(p => postUrl(p))),
      renamed_urls: renamePlan.map(r => `${postUrl(r.post, r.from)} => ${postUrl(r.post, r.to)}`),
    };
    summary.proposed_cleanup = approvalPlan;
    const allowCleanup = cleanupApproved(trigger, body, approvalPlan);
    summary.cleanup_requires_approval = !allowCleanup;
    if (dryRun) return json(summary);

    if (allowCleanup) {

    // 2. Duplicates
    const removed = new Set<string>();
    for (const plan of duplicatePlan) {
      const keeperUrl = postUrl(plan.keeper);
      const patch: Record<string, unknown> = { updated_at: now };
      if (plan.source) {
        for (const f of ["title", "content", "content_hash", "intro", "excerpt", "cover_image_url", "cover_image_alt", "cover_image_width", "cover_image_height", "tags", "category", "meta_title", "meta_description"]) patch[f] = plan.source[f];
      }
      if (plan.publish && plan.keeper.status !== "published") {
        patch.status = "published";
        patch.published_at = plan.keeper.published_at || plan.source?.published_at || now;
      }
      const ids = plan.remove.map((p) => p.id);
      // Delete first: the kept row may receive a title/hash the removed rows still hold.
      const { error: delError } = await db.from("blog_posts").delete().in("id", ids);
      if (delError) { errors.push(`delete ${plan.keeper.slug}: ${delError.message}`); continue; }
      if (Object.keys(patch).length > 1) {
        const { error: upError } = await db.from("blog_posts").update(patch).eq("id", plan.keeper.id);
        if (upError) errors.push(`update ${plan.keeper.slug}: ${upError.message}`);
      }
      for (const p of plan.remove) {
        removed.add(p.id);
        await redirect(postUrl(p), keeperUrl, "duplicate");
        await db.from("seo_index_status").delete().eq("url", postUrl(p));
      }
      (summary.merged as unknown[]).push({ kept: keeperUrl, removed: plan.remove.map((p) => postUrl(p)) });
    }

    // 3. Clean addresses
    const remaining = all.filter((p) => !removed.has(p.id));
    const { data: redirectRows } = await db.from("blog_redirects").select("from_path");
    const taken = [...all.map((p) => p.slug), ...(redirectRows ?? []).map((r: { from_path: string }) => r.from_path.split("/").pop()!)];
    for (const plan of planSlugCleanups(remaining, index, taken, inspected)) {
      const { error: renameError } = await db.from("blog_posts").update({ slug: plan.to, updated_at: now }).eq("id", plan.post.id).eq("slug", plan.from);
      if (renameError) { errors.push(`rename ${plan.from}: ${renameError.message}`); continue; }
      const from = postUrl(plan.post, plan.from);
      const to = postUrl(plan.post, plan.to);
      await redirect(from, to, "clean_address");
      await db.from("seo_index_status").update({ url: to }).eq("url", from);
      (summary.renamed as unknown[]).push({ from, to });
    }
    }

    // 4. Search engines
    const changed = (summary.merged as unknown[]).length + (summary.renamed as unknown[]).length > 0;
    const recent = all.some((p) => p.status === "published" && Date.now() - Date.parse(p.updated_at || p.published_at || 0) < 864e5);
    if (changed || recent || trigger === "publish") {
      summary.google = await notifySearchConsole();
      summary.bing = await pingBing(true);
    } else summary.bing = await pingBing(false);
  } catch (e) {
    errors.push(String((e as Error).message ?? e));
  }
  await db.from("seo_maintenance_runs").insert({ trigger, summary });
  return json(summary, errors.length && !(summary.merged as unknown[]).length ? 207 : 200);
});
