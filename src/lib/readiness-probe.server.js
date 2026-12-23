// The site files agent readiness reads besides the pages: the sitemap, a missing page, llms files, Markdown on
// request and the agent discovery files under /.well-known/. Also runs the light audit of a competitor's site.
import { fetchSite } from "@/lib/site-fetch.server";
import { analysePage, parseRobots } from "@/lib/site-audit-checks.server";
import { crawlability } from "@/lib/ai-bots.server";
import { evaluateReadiness } from "@/lib/readiness-checks.server";

export const bare = (h) => String(h || "").toLowerCase().replace(/^www\./, "");
export const textFile = (r) => r.ok && r.status === 200 && !/<html|<!doctype/i.test(String(r.body || "").slice(0, 600));
const json = (r) => {
  if (!r.ok || r.status !== 200) return null;
  try {
    return JSON.parse(String(r.body || "").trim());
  } catch {
    return null;
  }
};

export async function pool(items, size, fn) {
  const out = new Array(items.length);
  let at = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (at < items.length) {
      const i = at++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

// the sitemap's addresses on this host, with their <lastmod> dates
export async function sitemapUrls(list, host) {
  const locs = [], lastmods = [];
  const read = async (u) => {
    const r = await fetchSite(u);
    if (!r.ok || r.status !== 200) return null;
    return {
      index: /<sitemapindex/i.test(r.body),
      locs: [...r.body.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\s\]]+)/gi)].map((m) => m[1].replace(/&amp;/g, "&")),
      lastmods: [...r.body.matchAll(/<lastmod>\s*([^<\s]+)/gi)].map((m) => m[1].slice(0, 10)),
    };
  };
  for (const u of list.slice(0, 2)) {
    const s = await read(u);
    if (!s) continue;
    if (!s.index) { locs.push(...s.locs); lastmods.push(...s.lastmods); }
    else for (const child of s.locs.slice(0, 2)) { const c = await read(child); if (c && !c.index) { locs.push(...c.locs); lastmods.push(...c.lastmods); } }
    if (locs.length) break;
  }
  const urls = locs.filter((u) => { try { return bare(new URL(u).hostname) === host; } catch { return false; } });
  return { urls, lastmods };
}

export async function probeSite(origin, homeUrl) {
  const g = (p) => fetchSite(origin + p);
  const [notFound, llmsFull, md, api, mcp1, mcp2, a2a1, a2a2, auth, oas, oid, opr, ucp, wba] = await Promise.all([
    g(`/usewok-agent-check-${Math.random().toString(36).slice(2, 10)}`), g("/llms-full.txt"),
    fetchSite(homeUrl, "browser", "text/markdown, text/plain;q=0.5"),
    g("/.well-known/api-catalog"), g("/.well-known/mcp/server-card.json"), g("/.well-known/mcp.json"),
    g("/.well-known/agent-card.json"), g("/.well-known/agent.json"), g("/auth.md"),
    g("/.well-known/oauth-authorization-server"), g("/.well-known/openid-configuration"), g("/.well-known/oauth-protected-resource"),
    g("/.well-known/ucp"), g("/.well-known/http-message-signatures-directory"),
  ]);
  return {
    notFound: notFound.ok ? notFound.status === 404 || notFound.status === 410 : null,
    llmsFull: textFile(llmsFull),
    markdown: md.ok && md.status === 200 && /markdown/i.test(md.type),
    apiCatalog: !!json(api),
    mcp: !!(json(mcp1) || json(mcp2)),
    a2a: !!(json(a2a1)?.name || json(a2a2)?.name),
    authMd: textFile(auth),
    oauthAs: !!(json(oas)?.issuer || json(oid)?.issuer),
    oauthPr: !!json(opr)?.resource,
    ucp: !!json(ucp),
    wba: !!json(wba)?.keys,
  };
}

// a competitor: its home page, robots.txt, sitemap and site files, scored with the same checks
export async function rivalReadiness(domain) {
  let home = null, requested = null;
  for (const u of [`https://${domain}/`, `https://www.${domain}/`]) {
    const r = await fetchSite(u);
    if (r.ok) { home = r; requested = u; break; }
  }
  if (!home) return { domain, status: "unreachable", level: 0, progress: 0, pass: [] };
  if (home.status >= 400) return { domain, status: "turned_away", level: 0, progress: 0, pass: [] };
  const base = new URL(home.url), origin = base.origin, host = bare(base.hostname);
  const [robotsRes, llmsRes, probes, ...live] = await Promise.all([
    fetchSite(origin + "/robots.txt"), fetchSite(origin + "/llms.txt"), probeSite(origin, home.url),
    ...["gptbot", "claudebot", "perplexitybot"].map((ua) => fetchSite(home.url, ua)),
  ]);
  const hasRobots = textFile(robotsRes);
  const robotsBody = hasRobots ? robotsRes.body : "";
  const robots = parseRobots(robotsBody);
  const declared = robots.sitemaps.filter((u) => { try { return bare(new URL(u).hostname) === host; } catch { return false; } });
  const sm = await sitemapUrls(declared.length ? declared : [origin + "/sitemap.xml"], host);
  const page = analysePage(home, requested, robots);
  const crawl = crawlability(robots, refusedBy(live, home));
  const R = evaluateReadiness({
    robots, robotsBody, hasRobots, declared: declared.length > 0, sitemap: { count: sm.urls.length, lastmods: sm.lastmods },
    probes: { ...probes, llms: textFile(llmsRes) }, homeRes: home, home: page, html: page.html ? [page] : [], crawl,
  });
  return { domain, status: "ok", level: R.level, progress: R.progress, pass: R.checks.filter((c) => c.st === "pass").map((c) => c.key) };
}

// the live crawler tests: a crawler refused while a browser gets the page
export function refusedBy(live, home) {
  const o = {};
  ["gptbot", "claudebot", "perplexitybot"].forEach((k, i) => {
    const r = live[i];
    if (r && r.ok && home.status < 400 && [401, 403, 406, 429, 451, 503].includes(r.status)) o[k] = r.status;
  });
  return o;
}