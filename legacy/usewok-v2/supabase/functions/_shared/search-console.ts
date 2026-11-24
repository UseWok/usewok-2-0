// Tells search engines that articles changed, with no manual step:
// - Google Search Console: re-submits the sitemap (Google offers no instant-index API for articles).
// - IndexNow (Bing, Yandex, Seznam, Naver; Bing feeds ChatGPT/Copilot search): pushes the exact
//   URLs of recently published articles, on every host (main blog and publication subdomains).
// Never throws: publishing must succeed even if a search engine is unreachable.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const GATEWAY = "https://connector-gateway.lovable.dev/google_search_console";
const TARGET = "https://usewok.com/";
const SITEMAP = "https://usewok.com/sitemap.xml";
// Public by design: IndexNow verifies ownership by fetching https://<host>/<key>.txt (public/).
const INDEXNOW_KEY = "497aa4f53636fe369f2f2ef8dd69b3ba";

async function pingGoogle(): Promise<{ ok: boolean; detail?: string }> {
  const lovable = Deno.env.get("LOVABLE_API_KEY");
  const conn = Deno.env.get("GOOGLE_SEARCH_CONSOLE_API_KEY");
  if (!lovable || !conn) return { ok: false, detail: "Search Console not connected" };
  const headers = { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": conn };
  try {
    const list = await fetch(`${GATEWAY}/webmasters/v3/sites`, { headers });
    if (!list.ok) return { ok: false, detail: `sites [${list.status}] ${await list.text()}` };
    const { siteEntry = [] } = await list.json() as { siteEntry?: { siteUrl: string; permissionLevel?: string }[] };
    const verified = siteEntry.filter((s) => s.permissionLevel !== "siteUnverifiedUser");
    const site = verified.find((s) => s.siteUrl === TARGET) ??
      verified.find((s) => s.siteUrl === "sc-domain:usewok.com");
    if (!site) return { ok: false, detail: "No verified property for usewok.com" };
    const r = await fetch(
      `${GATEWAY}/webmasters/v3/sites/${encodeURIComponent(site.siteUrl)}/sitemaps/${encodeURIComponent(SITEMAP)}`,
      { method: "PUT", headers },
    );
    if (!r.ok) return { ok: false, detail: `submit [${r.status}] ${await r.text()}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, detail: String(e) };
  }
}

// deno-lint-ignore no-explicit-any
function urlOf(post: any) {
  const sub = post.publications?.active ? post.publications.subdomain : null;
  return sub ? `https://${sub}.usewok.com/${post.slug}` : `https://usewok.com/blog/${post.slug}`;
}

/** Pushes every article published or updated in the last 3 days to IndexNow, grouped by host. */
export async function pingIndexNow(): Promise<{ ok: boolean; detail?: string; urls?: string[] }> {
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const since = new Date(Date.now() - 3 * 864e5).toISOString();
    const now = new Date().toISOString();
    const { data, error } = await db.from("blog_posts")
      .select("slug,publications(subdomain,active)")
      .eq("status", "published").lte("published_at", now)
      .or(`published_at.gte.${since},updated_at.gte.${since}`)
      .limit(500);
    if (error) return { ok: false, detail: error.message };
    const byHost = new Map<string, string[]>([["usewok.com", ["https://usewok.com/blog"]]]);
    for (const post of data ?? []) {
      const url = urlOf(post);
      const host = new URL(url).host;
      byHost.set(host, [...(byHost.get(host) ?? []), url]);
    }
    const results = await Promise.all([...byHost].map(async ([host, urlList]) => {
      const r = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`, urlList }),
      });
      return r.ok || r.status === 202 ? null : `${host} [${r.status}]`;
    }));
    const failed = results.filter(Boolean);
    const urls = [...byHost.values()].flat();
    return failed.length ? { ok: false, detail: failed.join(", "), urls } : { ok: true, urls };
  } catch (e) {
    return { ok: false, detail: String(e) };
  }
}

/** Submits recent main-site URLs directly to Bing Webmaster Tools (daily quota is small, so cap at 10). */
async function pingBing(urls: string[]): Promise<{ ok: boolean; detail?: string }> {
  const lovable = Deno.env.get("LOVABLE_API_KEY");
  const conn = Deno.env.get("BING_WEBMASTER_TOOLS_API_KEY");
  if (!lovable || !conn) return { ok: false, detail: "Bing not connected" };
  const urlList = urls.filter((u) => u.startsWith(TARGET)).slice(0, 10);
  if (!urlList.length) return { ok: true };
  try {
    const r = await fetch("https://connector-gateway.lovable.dev/bing_webmaster_tools/SubmitUrlBatch", {
      method: "POST",
      headers: { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": conn, "Content-Type": "application/json" },
      body: JSON.stringify({ siteUrl: TARGET, urlList }),
    });
    return r.ok ? { ok: true } : { ok: false, detail: `bing [${r.status}] ${await r.text()}` };
  } catch (e) {
    return { ok: false, detail: String(e) };
  }
}

export async function notifySearchConsole(): Promise<{ ok: boolean; detail?: string; indexnow?: { ok: boolean; detail?: string }; bing?: { ok: boolean; detail?: string } }> {
  const [google, indexnow] = await Promise.all([pingGoogle(), pingIndexNow()]);
  if (!indexnow.ok) console.error("IndexNow ping failed:", indexnow.detail);
  const bing = await pingBing(indexnow.urls ?? []);
  if (!bing.ok) console.error("Bing submit failed:", bing.detail);
  return { ...google, indexnow: { ok: indexnow.ok, detail: indexnow.detail }, bing };
}
