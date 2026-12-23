import { googleKpis } from "@/components/results/view-kpis";
import { num } from "@/components/results/format";

const KEEP = ["clicks", "impr", "ctr", "pos", "nb", "t10", "idx", "fix"];
const SERIES = { clicks: "clicks", impr: "impressions", ctr: "ctr", pos: "position", nb: "nonBranded", t10: "top10" };

// the two audit figures open their own chart as soon as the period has an audit trail (a sample one on sample data)
function auditTile(m, d) {
  const t = d.auditDaily, last = t?.at(-1);
  if (!last || last.found == null) return m;
  const series = m.key === "idx" ? "found" : "resolved";
  if (m.v != null) return { ...m, series };
  const v = m.key === "idx" ? last.found : last.resolved;
  return { ...m, series, v, display: num(v), note: m.key === "idx" ? `${num(last.crawled)} crawled` : m.note, evidence: m.key === "fix" ? "Verified by the latest audit" : m.evidence };
}

/** Google strip: the eight figures that matter; every figure opens its own daily chart. */
export const googleStrip = (d, g, loading) =>
  KEEP.map((k) => googleKpis(d, g, loading).find((m) => m.key === k))
    .map((m) => (SERIES[m.key] ? { ...m, series: SERIES[m.key] } : m.key === "idx" || m.key === "fix" ? auditTile(m, d) : m));

const cap = (s) => String(s || "").replace(/^./, (c) => c.toUpperCase());

/** Social: posts published per network. */
export const networkTabs = (s) => [{
  key: "net", label: "Networks", metric: "Posts", empty: "No social post published on this period.",
  rows: s.networks.map((n) => ({ key: n.platform, label: cap(n.platform), bar: n.n, value: num(n.n) })),
}];