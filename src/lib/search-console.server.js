// Search performance of a workspace's site, read from its own Google Search Console or Bing Webmaster connection.
// Every figure comes from the provider's API; nothing is estimated. Findings are derived from those figures only.
const DAY = 864e5;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const host = (s) => String(s || "").toLowerCase().replace(/^sc-domain:/, "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");

async function call(url, init, what) {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  if (what === 'Search Console' && (j.error?.errors?.some(e => e.reason === 'accessNotConfigured') || j.error?.details?.some(e => e.reason === 'SERVICE_DISABLED'))) throw new Error('The Google Cloud project for this connection has the Search Console API disabled. Ask the app administrator to enable it, then retry.');
  if (!r.ok) throw Object.assign(new Error(j.error?.message || j.Message || `${what} answered ${r.status}.`), { status: r.status });
  return j;
}

// ---------- Google Search Console ----------
// the properties the connected Google account can read
export async function googleSites(token) {
  const { siteEntry = [] } = await call("https://www.googleapis.com/webmasters/v3/sites", { headers: { authorization: `Bearer ${token}` } }, "Search Console");
  return siteEntry.filter((s) => s.permissionLevel !== "siteUnverifiedUser").map((s) => s.siteUrl);
}

const SURFACES = ["web", "image", "video", "news", "discover"];

// chosen: the property the team picked; without one, the property must be picked first (never guessed)
export async function googleData(token, chosen, days) {
  const auth = { authorization: `Bearer ${token}` };
  const sites = await googleSites(token);
  const site = chosen && sites.includes(chosen) ? { siteUrl: chosen } : null;
  if (!site) return { site: null, sites, pick: true };
  const usable = sites.map((siteUrl) => ({ siteUrl }));
  // Search Console data arrives about two days late
  const end = Date.now() - 2 * DAY, start = end - (days - 1) * DAY, prevEnd = start - DAY, prevStart = prevEnd - (days - 1) * DAY;
  const q = (dimensions, rowLimit, s = start, e = end, type) => call(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site.siteUrl)}/searchAnalytics/query`, {
    method: "POST", headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ startDate: iso(s), endDate: iso(e), dimensions, rowLimit, dataState: "final", ...(type ? { type } : {}) }),
  }, "Search Console").then((j) => j.rows || []);
  // every Google surface the site appeared on (Discover and News answer only for eligible sites, otherwise nothing)
  const surface = (t) => q([], 1, start, end, t).then((r) => r[0] || null).catch(() => null);
  const [daily, pages, countries, devices, queries, prev, prevPages, dayQueries, ...surfaces] = await Promise.all([
    q(["date"], days + 5), q(["page"], 250), q(["country"], 250), q(["device"], 10), q(["query"], 250), q([], 1, prevStart, prevEnd), q(["page"], 250, prevStart, prevEnd),
    q(["date", "query"], 25000).catch(() => []),
    ...SURFACES.map(surface),
  ]);
  // per day: clicks on queries without the brand name, and queries ranking in the top 10 / top 3
  const word = host(site.siteUrl).split(".")[0], perDay = {};
  for (const r of dayQueries) {
    const [d, k] = r.keys || [], p = (perDay[d] ||= { nonBranded: 0, top10: 0, top3: 0 });
    if (!String(k).toLowerCase().includes(word)) p.nonBranded += r.clicks || 0;
    if (r.position > 0 && r.position <= 10) p.top10 += 1;
    if (r.position > 0 && r.position <= 3) p.top3 += 1;
  }
  const row = (r) => ({ k: r.keys?.[0] ?? "", clicks: r.clicks || 0, impressions: r.impressions || 0, ctr: r.ctr || 0, position: r.position || 0 });
  const pm = {};
  prevPages.forEach((r) => { pm[r.keys[0]] = r.clicks || 0; });
  return {
    site: site.siteUrl, sites: usable.map((s) => s.siteUrl), from: iso(start), to: iso(end),
    daily: daily.map((r) => ({ d: r.keys[0], clicks: r.clicks || 0, impressions: r.impressions || 0, ctr: r.ctr || 0, position: r.position || 0, ...(dayQueries.length ? perDay[r.keys[0]] || { nonBranded: 0, top10: 0, top3: 0 } : {}) })),
    previous: prev[0] ? row(prev[0]) : null,
    pages: pages.map((r) => ({ ...row(r), before: pm[r.keys[0]] ?? null })), countries: countries.map(row), devices: devices.map(row), queries: queries.map(row),
    surfaces: SURFACES.map((k, i) => ({ k, clicks: surfaces[i]?.clicks || 0, impressions: surfaces[i]?.impressions || 0 })),
  };
}

// ---------- Bing Webmaster ----------
const bingDate = (s) => { const m = /\/Date\((-?\d+)/.exec(String(s || "")); return m ? Number(m[1]) : Date.parse(s); };
export async function bingSites(key) {
  const result = await call(`https://ssl.bing.com/webmaster/api.svc/json/GetUserSites?apikey=${encodeURIComponent(key)}`, {}, 'Bing Webmaster Tools');
  return (result.d || []).filter(s => s.IsVerified !== false && /^https?:\/\//i.test(s.Url)).map(s => s.Url);
}
export async function bingData(key, site, days) {
  const sites=await bingSites(key);
  const normalized = s => String(s).replace(/\/$/, '');
  site=sites.find(s => normalized(s)===normalized(site));
  if(!site)return {sites,site:null,pick:true};
  const api = (m) => call(`https://ssl.bing.com/webmaster/api.svc/json/${m}?siteUrl=${encodeURIComponent(site)}&apikey=${encodeURIComponent(key)}`, {}, "Bing Webmaster Tools").then((j) => j.d || []);
  const [traffic, pages, queries] = await Promise.all([api("GetRankAndTrafficStats"), api("GetPageStats"), api("GetQueryStats")]);
  const end = Date.parse(iso(Date.now())+'T00:00:00Z'), start = end - (days-1) * DAY, prevStart = start - days * DAY;
  const all = traffic.map((r) => ({ t: bingDate(r.Date), clicks: r.Clicks || 0, impressions: r.Impressions || 0 })).filter((r) => r.t).sort((a, b) => a.t - b.t);
  const cur = all.filter((r) => r.t >= start), old = all.filter((r) => r.t >= prevStart && r.t < start);
  const sum = (L, k) => L.reduce((n, r) => n + r[k], 0);
  // page and query stats cover Bing's own recent window (about six months), not the period picked
  const row = (r) => ({ k: r.Query || "", clicks: r.Clicks || 0, impressions: r.Impressions || 0, ctr: r.Impressions ? (r.Clicks || 0) / r.Impressions : 0, position: r.AvgImpressionPosition || r.AvgClickPosition || 0 });
  const byImp = (a, b) => b.impressions - a.impressions || b.clicks - a.clicks;
  const oc = sum(old, "clicks"), oi = sum(old, "impressions");
  return {
    site, sites, from: iso(start), to: iso(end),
    daily: cur.map((r) => ({ d: iso(r.t), clicks: r.clicks, impressions: r.impressions })),
    previous: old.length ? { clicks: oc, impressions: oi, ctr: oi ? oc / oi : 0, position: 0 } : null,
    pages: pages.map(row).sort(byImp).map((p) => ({ ...p, before: null })), queries: queries.map(row).sort(byImp),
    countries: null, devices: null,
  };
}

// ---------- findings, from the figures above ----------
export function findings(v) {
  const out = [], pct = (x) => Math.round(x * 1000) / 10;
  const near = (v.queries || []).filter((q) => q.position >= 8 && q.position <= 20 && q.impressions >= 50).sort((a, b) => b.impressions - a.impressions);
  if (near.length) out.push({ tone: "up", title: `${near.length} ${near.length === 1 ? "query sits" : "queries sit"} just off page one`, text: `Positions 8 to 20 with real demand. "${near[0].k}" alone shows ${near[0].impressions.toLocaleString("en-US")} times at position ${near[0].position.toFixed(1)}.`, items: near.slice(0, 5).map((q) => q.k) });
  const avgCtr = (v.pages || []).reduce((n, p) => n + p.clicks, 0) / Math.max(1, (v.pages || []).reduce((n, p) => n + p.impressions, 0));
  const weak = (v.pages || []).filter((p) => p.impressions >= 200 && p.position <= 10 && p.ctr < avgCtr / 2).sort((a, b) => b.impressions - a.impressions);
  if (weak.length) out.push({ tone: "warn", title: `${weak.length} ${weak.length === 1 ? "page is" : "pages are"} seen but rarely clicked`, text: `On page one with a click rate under half your average (${pct(avgCtr)}%). Their titles and descriptions are the first thing to rewrite.`, items: weak.slice(0, 5).map((p) => p.k) });
  const lost = (v.pages || []).filter((p) => p.before != null && p.before >= 10 && p.clicks < p.before * 0.6).sort((a, b) => (b.before - b.clicks) - (a.before - a.clicks));
  if (lost.length) out.push({ tone: "down", title: `${lost.length} ${lost.length === 1 ? "page lost" : "pages lost"} over 40% of their clicks`, text: `Compared with the previous period of the same length.`, items: lost.slice(0, 5).map((p) => p.k) });
  const mob = (v.devices || []).find((d) => d.k === "MOBILE"), desk = (v.devices || []).find((d) => d.k === "DESKTOP");
  if (mob && desk && mob.impressions > 100 && desk.impressions > 100 && mob.ctr < desk.ctr * 0.7) out.push({ tone: "warn", title: "Mobile searchers click less than desktop ones", text: `${pct(mob.ctr)}% on mobile against ${pct(desk.ctr)}% on desktop for the same results.` });
  return out;
}