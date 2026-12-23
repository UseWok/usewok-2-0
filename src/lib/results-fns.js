import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const member = (context, ws) => import("@/lib/ws-member.server").then((m) => m.member(context, ws));

const DAY = 864e5;
const Input = z.object({ ws: z.string().min(1).max(64), days: z.union([z.literal(7), z.literal(30), z.literal(90)]) });
const names = (type, code, fallback) => { try { return new Intl.DisplayNames(["en"], { type }).of(code) || fallback; } catch { return fallback; } };

/** Everything the Results views show from stored records (fast: database reads only). */
export const getResults = createServerFn({ method: "GET" }).middleware([requireUser]).validator(Input)
  .handler(async ({ context, data }) => {
    const [{ ws, profile }, { siteDomain }, ai, act] = await Promise.all([
      member(context, data.ws), import("@/lib/home-metrics-payload.server"), import("@/lib/results-ai.server"), import("@/lib/results.server"),
    ]);
    const e = context.getBase44().asServiceRole.entities, now = Date.now();
    const since = new Date(Math.floor(now / DAY) * DAY - 2 * data.days * DAY).toISOString();
    const read = (demo) => e.ScanObservation.filter({ workspace_id: ws.id, is_demo: demo ? true : { $ne: true }, observed_at: { $gte: since } }, "-observed_at", 3000);
    // the demonstration figures of an empty website are for platform administrators only: a customer sees real data
    const demo = context.user.role === "admin", mine = (L) => (demo ? L : L.filter((r) => !r.is_demo));
    const [real, contents, pubs, audits, integrations, history, crawl, trail, firsts] = await Promise.all([
      read(false),
      e.Content.filter({ workspace_id: ws.id }, "-updated_date", 200).then(mine),
      e.Publication.filter({ workspace_id: ws.id }, "-created_date", 300).then(mine),
      e.SiteAudit.filter({ workspace_id: ws.id, status: "ok" }, "-checked_at", 2),
      e.Integration.filter({ workspace_id: ws.id }, "-connected_at", 100),
      // the audits of the period plus the one before it, only what the crawler chart reads
      e.SiteAudit.filter({ workspace_id: ws.id, status: "ok" }, { sort: "-checked_at", limit: data.days + 1, fields: ["checked_at", "crawl", "pages"] }).then((p) => (p.items || p).filter((a) => a.crawl?.length)),
      import("@/lib/results-crawl.server"),
      // the audits of the period, only the figures the Pages discovered / Technical issues resolved charts read
      e.SiteAudit.filter({ workspace_id: ws.id, status: "ok" }, { sort: "-checked_at", limit: data.days + 1, fields: ["checked_at", "pages_found", "pages_crawled", "errors", "warnings", "notices"] }).then((p) => p.items || p),
      // what the agents completed for the first time on this website
      e.AgentTask.filter({ workspace_id: ws.id, first: true, status: "done" }, "-finished_at", 8),
    ]);
    let rows = real, sample = false;
    if (!rows.length && demo) { rows = await read(true); sample = rows.length > 0; }
    const brand = siteDomain(profile, ws), country = (ws.priority_countries || [])[0];
    return {
      brand, sample, days: data.days,
      from: new Date(Math.floor(now / DAY) * DAY - (data.days - 1) * DAY).toISOString(), to: new Date(now).toISOString(),
      market: country ? names("region", country.toUpperCase(), country.toUpperCase()) : "All markets",
      language: names("language", profile?.language || "en", "English"),
      connected: [...new Set(integrations.map((i) => i.provider))],
      ai: ai.buildAi({ rows, brand, days: data.days, now, audit: audits[0] }),
      interventions: act.buildInterventions({ contents, pubs, audits, firsts, now }),
      social: act.buildSocial({ pubs, contents, days: data.days, now }),
      calendar: act.buildCalendar({ pubs, contents }),
      library: act.buildLibrary({ contents, pubs }),
      crawlers: (!sample && crawl.crawlSeries(history, data.days, now)) || (!demo ? null : crawl.sampleSeries(await import("@/lib/ai-bots.server").then((m) => m.AI_BOTS.map((c, i) => ({ ...c, status: i % 9 === 4 ? "blocked" : i % 7 === 3 ? "partial" : "allowed" }))), data.days)),
      audit: audits[0] ? { at: audits[0].checked_at, found: audits[0].pages_found ?? null, crawled: audits[0].pages_crawled ?? null, fixed: act.fixedIssues(audits) } : null,
      auditDaily: act.auditDaily(trail, data.days, now, sample),
    };
  });

/** Google Search Console figures for the same period, read live from the team's own connection. */
export const getSearch = createServerFn({ method: "GET" }).middleware([requireUser]).validator(Input)
  .handler(async ({ context, data }) => {
    const [{ ws, profile }, { siteDomain }, { googleData }, { accessToken }] = await Promise.all([
      member(context, data.ws), import("@/lib/home-metrics-payload.server"), import("@/lib/search-console.server"), import("@/lib/oauth-providers.server"),
    ]);
    const db = context.getBase44().asServiceRole.entities.Integration;
    const [row] = await db.filter({ workspace_id: ws.id, provider: "gsc" }, "-connected_at", 1);
    if (!row) return { connected: false };
    if (!row.config?.site) return { connected: true, pick: true };
    let g;
    try { g = await googleData(await accessToken(db, row), row.config.site, data.days); }
    catch (err) { return { connected: true, error: err.status === 401 || err.status === 403 ? "Google refused the connection. Connect Search Console again." : err.message || "Search Console could not be read." }; }
    if (!g.site) return { connected: true, pick: true };
    const sum = (a, k) => a.reduce((s, r) => s + (r[k] || 0), 0);
    const clicks = sum(g.daily, "clicks"), impressions = sum(g.daily, "impressions");
    const word = siteDomain(profile, ws).split(".")[0].toLowerCase();
    const posW = g.queries.reduce((s, q) => s + q.position * q.impressions, 0), impQ = sum(g.queries, "impressions");
    const pages = g.pages.filter((p) => p.before != null);
    return {
      connected: true, site: g.site, from: g.from, to: g.to,
      clicks, impressions, ctr: impressions ? (clicks / impressions) * 100 : null, position: impQ ? posW / impQ : null,
      prev: g.previous ? { clicks: g.previous.clicks, impressions: g.previous.impressions } : null,
      nonBranded: sum(g.queries.filter((q) => !q.k.toLowerCase().includes(word)), "clicks"),
      top3: g.queries.filter((q) => q.position > 0 && q.position <= 3).length,
      top10: g.queries.filter((q) => q.position > 0 && q.position <= 10).length,
      growingCount: pages.filter((p) => p.clicks > p.before).length,
      decliningCount: pages.filter((p) => p.clicks < p.before).length,
      growing: pages.filter((p) => p.clicks > p.before).sort((a, b) => (b.clicks - b.before) - (a.clicks - a.before)).slice(0, 5).map((p) => ({ k: p.k, clicks: p.clicks, before: p.before })),
      declining: pages.filter((p) => p.clicks < p.before).sort((a, b) => (a.clicks - a.before) - (b.clicks - b.before)).slice(0, 5).map((p) => ({ k: p.k, clicks: p.clicks, before: p.before })),
      daily: g.daily.map((d) => ({ d: d.d, clicks: d.clicks, impressions: d.impressions, ctr: d.impressions ? (d.clicks / d.impressions) * 100 : null, position: d.position || null, nonBranded: d.nonBranded ?? null, top10: d.top10 ?? null, top3: d.top3 ?? null })),
      queries: [...g.queries].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 50).map((q) => ({ k: q.k, clicks: q.clicks, impressions: q.impressions, position: q.position })),
      pages: [...g.pages].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 50).map((p) => ({ k: p.k, clicks: p.clicks, impressions: p.impressions, position: p.position })),
      countries: g.countries.map((r) => ({ k: String(r.k).toLowerCase(), clicks: r.clicks, impressions: r.impressions })),
      devices: g.devices.map((r) => ({ k: String(r.k).toUpperCase(), clicks: r.clicks, impressions: r.impressions })),
      surfaces: g.surfaces || [],
    };
  });