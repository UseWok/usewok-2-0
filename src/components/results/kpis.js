import { gscMissing, num, pctv, range, relDelta } from "@/components/results/format";

// The four Overview figures. Every one carries its source, period and method; absent data stays absent.
export function overviewKpis(d, g, gLoading) {
  const period = `${range(d.from, d.to)} · ${d.days} days`;
  const gsc = g?.connected && g.clicks != null;
  const vis = d.ai.visibility;
  return [
    {
      key: "conv", label: "Qualified conversions", v: null, short: "No conversion source",
      source: "GA4, PostHog or CRM", period, method: "Conversion events marked as qualified, counted over the period.",
      missing: "No analytics or CRM is connected to this website yet, so no conversion is counted.",
    },
    {
      key: "organic", label: "Organic traffic", v: gsc ? g.clicks : null, display: num(g?.clicks), d: gsc ? relDelta(g.clicks, g.prev?.clicks) : null, unit: "%",
      short: gLoading ? "Loading…" : g?.connected ? "Search Console not readable" : "Search Console not connected",
      source: "Google Search Console", period: gsc ? range(g.from, g.to) : period,
      method: "Clicks from Google organic results (final data, about two days late).", missing: gscMissing(g, gLoading),
    },
    {
      key: "ai", label: "AI visibility", v: vis.v, display: pctv(vis.v), d: vis.d, unit: " pts", note: `${num(vis.n)} answers`,
      short: "No valid answers", source: "UseWok AI answer scans", period,
      method: "Valid answers naming the brand ÷ valid answers observed.", missing: "No valid AI answer was stored for this period.",
    },
    {
      key: "ref", label: "Referring domains", v: null, short: "No backlink source",
      source: "Backlink index", period, method: "Distinct external domains with at least one link to the site.",
      missing: "No backlink index is connected yet, so referring domains are not counted.",
    },
  ];
}