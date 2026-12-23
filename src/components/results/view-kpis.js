import { gscMissing, num, pctv, range, relDelta, when } from "@/components/results/format";

const per = (d) => `${range(d.from, d.to)} · ${d.days} days`;
const tile = (key, label, v, display, rest) => ({ key, label, v: v ?? null, display, ...rest });

export function googleKpis(d, g, loading) {
  const ok = g?.connected && g.clicks != null;
  const s = { source: "Google Search Console", period: ok ? range(g.from, g.to) : per(d), missing: gscMissing(g, loading), short: loading ? "Loading…" : g?.connected ? "Not readable" : "Not connected" };
  const v = (x) => (ok ? x : null);
  const a = d.audit, fixed = a ? a.fixed.reduce((n, f) => n + f.fixed, 0) : null;
  return [
    tile("clicks", "Organic clicks", v(g?.clicks), num(g?.clicks), { ...s, d: ok ? relDelta(g.clicks, g.prev?.clicks) : null, unit: "%", method: "Clicks from Google organic results." }),
    tile("impr", "Impressions", v(g?.impressions), num(g?.impressions), { ...s, d: ok ? relDelta(g.impressions, g.prev?.impressions) : null, unit: "%", method: "Times a page of the site appeared in Google results." }),
    tile("pos", "Average position", v(g?.position), g?.position ? g.position.toFixed(1) : "–", { ...s, method: "Impression-weighted mean position over the top 250 queries." }),
    tile("ctr", "CTR", v(g?.ctr), g?.ctr != null ? `${g.ctr.toFixed(1)}%` : "–", { ...s, method: "Clicks ÷ impressions." }),
    tile("nb", "Non-branded clicks", v(g?.nonBranded), num(g?.nonBranded), { ...s, method: `Clicks on queries without the brand name (${d.brand.split(".")[0]}), top 250 queries.` }),
    tile("t3", "Top 3 keywords", v(g?.top3), num(g?.top3), { ...s, method: "Queries with an average position of 3 or better." }),
    tile("t10", "Top 10 keywords", v(g?.top10), num(g?.top10), { ...s, method: "Queries with an average position of 10 or better." }),
    tile("grow", "Growing pages", v(g?.growingCount), num(g?.growingCount), { ...s, method: "Pages with more clicks than in the previous period." }),
    tile("down", "Declining pages", v(g?.decliningCount), num(g?.decliningCount), { ...s, method: "Pages with fewer clicks than in the previous period." }),
    tile("idx", "Pages discovered", a?.found, num(a?.found), { note: a ? `${num(a.crawled)} crawled` : null, source: "UseWok site audit (sitemap and home links)", period: a ? when(a.at) : per(d), method: "Addresses found in the sitemap and the home page links. Google's own index count is not exposed by its API.", short: "No audit yet", missing: "Run the site audit to see what crawlers can discover." }),
    tile("fix", "Technical issues resolved", a ? fixed : null, num(fixed), { evidence: "Verified by the latest audit", source: "UseWok site audit", period: a ? when(a.at) : per(d), method: "Issues found in the previous audit and gone in the latest one.", short: "No audit yet", missing: "Two audits are needed to confirm a fix." }),
  ];
}

export function aiKpis(d) {
  const ai = d.ai, s = { source: "UseWok AI answer scans", period: per(d), short: "Not enough answers", missing: "Not enough valid answers on this period." };
  const absent = (key, label, why) => tile(key, label, null, "–", { ...s, method: why, short: "Not measured yet", missing: why });
  return [
    tile("vis", "Visibility rate", ai.visibility.v, pctv(ai.visibility.v), { ...s, d: ai.visibility.d, unit: " pts", note: `${num(ai.visibility.n)} answers`, method: "Valid answers naming the brand ÷ valid answers observed." }),
    absent("rec", "Recommendation rate", "Answers explicitly recommending the brand ÷ answers evaluated for a recommendation intent. Answers are not yet classified by intent, so this rate is not computed."),
    tile("cit", "Citation rate", ai.citation.v, pctv(ai.citation.v), { ...s, method: "Answers linking to the brand's domain ÷ valid answers observed." }),
    tile("sov", "Share of voice", ai.sov.v, pctv(ai.sov.v), { ...s, method: "Brand mentions ÷ brand and competitor mentions in the same answers." }),
    tile("pos", "Average brand position", ai.position.v, ai.position.v ? `#${ai.position.v}` : "–", { ...s, note: `${num(ai.position.n)} ranked answers`, method: "Mean rank of the brand in answers that name it (1 = first)." }),
    tile("sent", "Brand sentiment", ai.sentiment.v, ai.sentiment.v != null ? `${Math.round(ai.sentiment.v)}/100` : "–", { ...s, method: "Mean tone (0 to 100) of the passages about the brand." }),
    absent("acc", "Factual accuracy", "Answers checked against the brand's own facts. No fact sheet is verified for this website yet."),
    tile("ovl", "Competitor overlap", ai.overlap.v, pctv(ai.overlap.v), { ...s, method: "Answers naming the brand that also name a competitor ÷ answers naming the brand." }),
    absent("ref", "AI referral traffic", "Visits arriving from AI assistants. Needs a connected analytics source (GA4 or PostHog)."),
    tile("bots", "AI crawler accessibility", ai.crawlers ? ai.crawlers.open : null, ai.crawlers ? `${ai.crawlers.open}/${ai.crawlers.total}` : "–", { source: "UseWok site audit", period: ai.crawlers ? when(ai.crawlers.at) : per(d), method: "AI crawlers allowed by robots.txt and answered by the server.", short: "No audit yet", missing: "Run the site audit to check AI crawlers." }),
  ];
}

export function socialKpis(d) {
  const s = d.social, base = { source: "UseWok publications", period: per(d) };
  const absent = (key, label) => tile(key, label, null, "–", { ...base, source: "Connected social platforms", method: "Read from each platform's own statistics.", short: "Not available", missing: "Platform statistics are not read yet for the connected accounts." });
  return [
    tile("pub", "Posts published", s.published, num(s.published), { ...base, note: `${s.scheduled} scheduled`, method: "Social publications that went live on the period." }),
    absent("reach", "Impressions and reach"), absent("eng", "Engagement and clicks"), absent("fol", "New followers"),
    absent("traffic", "Traffic to the site"),
    tile("sign", "Attributable signups", null, "–", { ...base, source: "Analytics with UTM tracking", method: "Signups whose first visit carries the post's tracking link.", short: "Not connected", missing: "Needs analytics with tracked links on each post." }),
  ];
}