import { dayLabel } from "@/components/market/chart-path";

export const num = (v) => (v == null ? "–" : Math.round(v).toLocaleString("en-US"));
export const pctv = (v) => (v == null ? "–" : `${Math.round(v)}%`);
export const range = (from, to) => `${dayLabel(from)} – ${dayLabel(to)}`;
export const when = (iso) => (iso ? dayLabel(iso) : "–");
export const relDelta = (cur, prev) => (cur == null || !prev ? null : ((cur - prev) / prev) * 100);

/** Search Console state in one sentence, for every metric that needs it. */
export function gscMissing(g, loading) {
  if (loading) return "Reading Google Search Console…";
  if (!g?.connected) return "Connect Google Search Console in Integrations to see this figure.";
  if (g.pick) return "Pick the Search Console property to read in Integrations.";
  return g.error || "Search Console returned no data for this period.";
}