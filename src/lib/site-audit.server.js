// Technical SEO audit of a workspace's site: reads robots.txt, the sitemap and llms.txt, asks the server as the AI
// crawlers do, crawls up to 24 pages and scores what it found. Two scores, both a severity-weighted share of checks
// passed: the technical health of the site, and its health for AI search (only the checks that affect AI answers).
import { fetchSite } from "@/lib/site-fetch.server";
import { BOTS, CHECKS, analysePage, norm, parseRobots, robotsAllows } from "@/lib/site-audit-checks.server";
import { crawlability } from "@/lib/ai-bots.server";
import { evaluateReadiness } from "@/lib/readiness-checks.server";
import { bare, pool, probeSite, refusedBy, sitemapUrls, textFile } from "@/lib/readiness-probe.server";

const MAX_PAGES = 24;
const SKIP = /\.(pdf|jpe?g|png|gif|webp|avif|svg|ico|zip|gz|mp4|mp3|webm|css|js|json|xml|txt|woff2?|ttf|docx?|xlsx?|pptx?|csv)$/i;
const WEIGHT = { error: 3, warning: 1.5, notice: 0.5 };

export async function runSiteAudit(domain) {
  const started = Date.now();
  const checked_at = new Date().toISOString();
  let home = null, requested = null;
  for (const u of [`https://${domain}/`, `https://www.${domain}/`, `http://${domain}/`]) {
    const r = await fetchSite(u);
    if (r.ok && r.status < 500) { home = r; requested = u; break; }
  }
  if (!home) return { status: "unreachable", domain, checked_at, duration_ms: Date.now() - started };

  const base = new URL(home.url), origin = base.origin, host = bare(base.hostname);
  const [robotsRes, llmsRes, probes, ...live] = await Promise.all([
    fetchSite(origin + "/robots.txt"), fetchSite(origin + "/llms.txt"), probeSite(origin, home.url),
    ...["gptbot", "claudebot", "perplexitybot"].map((ua) => fetchSite(home.url, ua)),
  ]);
  const liveBy = { gptbot: live[0], claudebot: live[1], perplexitybot: live[2] };
  const hasRobots = textFile(robotsRes);
  const robotsBody = hasRobots ? robotsRes.body : "";
  const robots = parseRobots(robotsBody);
  const declared = robots.sitemaps.filter((u) => { try { return bare(new URL(u).hostname) === host; } catch { return false; } });
  const sm = await sitemapUrls(declared.length ? declared : [origin + "/sitemap.xml"], host);
  const inSitemap = sm.urls;

  // the home page first, then the pages it links to (the ones the site puts forward), then the sitemap
  // the readable text of every page read, kept so the AI assistant can fact-check the site without crawling it again
  const texts = [];
  const keep = (r) => {
    const body = r && r.ok && r.status < 400 ? String(r.body || "") : "";
    if (/<html|<body/i.test(body.slice(0, 4000))) {
      const title = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").replace(/\s+/g, " ").trim().slice(0, 200);
      const text = body.replace(/<(script|style|noscript|svg|template|head)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&euro;/g, "€").replace(/\s+/g, " ").trim();
      if (text) texts.push({ url: r.url, title, text: text.slice(0, 6000) });
    }
    return r;
  };
  const first = analysePage(keep(home), requested, robots);
  const linked = (first.links || []).map((h) => { try { return new URL(h, home.url).href; } catch { return null; } })
    .filter((u) => u && /^https?:/.test(u) && bare(new URL(u).hostname) === host && !SKIP.test(new URL(u).pathname));
  const seen = new Set([norm(home.url), norm(requested)]), queue = [];
  for (const u of [...linked, ...inSitemap]) {
    const k = norm(u);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    queue.push(u.split("#")[0]);
  }
  const found = seen.size - (norm(home.url) === norm(requested) ? 0 : 1);
  const rest = await pool(queue.slice(0, MAX_PAGES - 1), 6, async (u) => analysePage(keep(await fetchSite(u)), u, robots));
  const pages = [first, ...rest].filter((p) => !p.skip);
  const html = pages.filter((p) => p.html);

  // duplicates across the crawled pages
  for (const [field, flag] of [["title", "dup_title"], ["desc", "dup_desc"]]) {
    const by = {};
    html.forEach((p) => { const k = String(p[field] || "").toLowerCase(); if (k) (by[k] = by[k] || []).push(p); });
    Object.values(by).forEach((g) => { if (g.length > 1) g.forEach((p) => p.flags.push(flag)); });
  }

  // the AI crawlers: closed by robots.txt, refused by the server, closed on part of the site, or open
  const bots = BOTS.map((b) => {
    const r = b.live && liveBy[b.live];
    const refused = r && r.ok && home.status < 400 && [401, 403, 406, 429, 451, 503].includes(r.status);
    const closed = html.filter((p) => !robotsAllows(robots, b.ua, new URL(p.url).pathname || "/")).length;
    const state = !robotsAllows(robots, b.ua, "/") ? "blocked" : refused ? "refused" : closed ? "partial" : "open";
    return { ua: b.ua, owner: b.owner, use: b.use, logo: b.logo, search: !!b.search, state, code: refused ? r.status : null, closed };
  });

  const facts = {
    https: base.protocol === "https:", robots: hasRobots, sitemap: inSitemap.length, llms: textFile(llmsRes),
    home_status: home.status, home_ms: home.ms, origin,
  };
  const site = {
    home_down: home.status >= 400, no_https: !facts.https, no_robots: !facts.robots, no_sitemap: !facts.sitemap, no_llms: !facts.llms,
    bot_blocked: bots.filter((b) => b.state === "blocked"), bot_refused: bots.filter((b) => b.state === "refused"),
  };

  const issues = [];
  for (const [key, c] of Object.entries(CHECKS)) {
    if (c.scope === "page") {
      const hit = pages.filter((p) => p.flags.includes(key));
      if (hit.length) issues.push({ key, sev: c.sev, ai: !!c.ai, seo: !!c.seo, owner: c.owner, name: c.name, text: c.text(hit.length), count: hit.length, urls: hit.slice(0, 30).map((p) => p.url) });
    } else if (c.scope === "bots") {
      const hit = site[key];
      if (hit.length) issues.push({ key, sev: c.sev, ai: true, seo: false, owner: c.owner, name: c.name, text: c.text(hit.length), count: hit.length, bots: hit.map((b) => b.ua) });
    } else if (site[key]) {
      issues.push({ key, sev: c.sev, ai: !!c.ai, seo: !!c.seo, owner: c.owner, name: c.name, text: c.text(1), count: 1 });
    }
  }

  function score(kind) {
    const unit = Math.max(3, html.length / 3);
    let total = 0, bad = 0;
    for (const [key, c] of Object.entries(CHECKS)) {
      if (!c[kind]) continue;
      const w = WEIGHT[c.sev];
      if (c.scope === "page") {
        const n = key === "http_error" || key === "redirect" ? pages.length : html.length;
        total += w * n;
        bad += w * pages.filter((p) => p.flags.includes(key)).length;
      } else if (c.scope === "bots") {
        total += w * unit;
        bad += w * unit * (site[key].length / BOTS.length);
      } else {
        total += w * unit;
        if (site[key]) bad += w * unit;
      }
    }
    return total ? Math.max(0, Math.round(100 * (1 - bad / total))) : 0;
  }
  const sum = (sev) => issues.filter((i) => i.sev === sev).reduce((s, i) => s + i.count, 0);
  const crawl = crawlability(robots, refusedBy(live, home));
  const readiness = evaluateReadiness({
    robots, robotsBody, hasRobots, declared: declared.length > 0, sitemap: { count: inSitemap.length, lastmods: sm.lastmods },
    probes: { ...probes, llms: facts.llms }, homeRes: home, home: first, html, crawl,
  });

  return {
    status: "ok", domain, checked_at, duration_ms: Date.now() - started,
    health: score("seo"), ai_health: score("ai"),
    pages_found: Math.max(found, pages.length), pages_crawled: pages.length,
    pages_blocked_ai: html.filter((p) => p.ai !== "open").length,
    errors: sum("error"), warnings: sum("warning"), notices: sum("notice"),
    facts, bots, issues, readiness, crawl,
    pages: pages.map((p) => ({
      url: p.url, status: p.status, ms: p.ms, title: p.title || "", words: p.words ?? null, ai: p.ai || null, index: p.index || null,
      closed_to: p.closedTo || [], flags: [...new Set(p.flags)],
    })),
    _texts: texts,
  };
}

// what changed since the previous check of the same site: findings gone, reduced, new or grown
export function auditChanges(now, before) {
  if (!before) return [];
  const a = Object.fromEntries((before.issues || []).map((i) => [i.key, i.count]));
  const b = Object.fromEntries((now.issues || []).map((i) => [i.key, i.count]));
  return Object.keys(CHECKS).filter((k) => (a[k] || 0) !== (b[k] || 0)).map((k) => ({
    key: k, name: CHECKS[k].name, sev: CHECKS[k].sev, ai: !!CHECKS[k].ai, before: a[k] || 0, now: b[k] || 0,
  })).sort((x, y) => (y.before - y.now) - (x.before - x.now));
}