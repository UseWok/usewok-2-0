import { useMemo } from "react";
import HeroChart from "@/components/results/HeroChart";
import { heroMarkers } from "@/components/results/hero-chart";
import { useWs2 } from "@/components/ws2/Ws2Provider";

const SPECS = {
  clicks: { line: "clicks", bar: "impressions", label: "Organic clicks", barLabel: "Impressions" },
  impressions: { line: "impressions", bar: "clicks", label: "Impressions", barLabel: "Organic clicks" },
  ctr: { line: "ctr", bar: "clicks", label: "CTR", barLabel: "Organic clicks", dec: "%" },
  position: { line: "position", bar: "clicks", label: "Average position", barLabel: "Organic clicks", dec: "" },
  nonBranded: { line: "nonBranded", bar: "clicks", label: "Non-branded clicks", barLabel: "Organic clicks" },
  top10: { line: "top10", bar: "clicks", label: "Top 10 keywords", barLabel: "Organic clicks" },
  // the two audit figures, from the audit trail of the period
  found: { line: "found", bar: "crawled", label: "Pages discovered", barLabel: "Pages crawled", audit: true },
  resolved: { line: "resolved", bar: "fixed", label: "Technical issues resolved", barLabel: "Resolved that day", audit: true },
};

// Search Console per day, drawn like the AI chart: the selected figure as the line, the other as bars, and every
// article the team shipped on the period riding the top row, exactly as on Overview.
export default function GoogleChart({ d, g, series }) {
  const { dark } = useWs2();
  const spec = SPECS[series] || SPECS.clicks;
  const gsc = useMemo(() => [...(g?.daily || [])].sort((a, b) => a.d.localeCompare(b.d)), [g]);
  const rows = spec.audit ? d.auditDaily || [] : gsc;
  const from = rows[0]?.d;
  const markers = useMemo(() => (from ? heroMarkers({ ...d, from, days: rows.length, ai: null }, dark).filter((m) => m.tile) : []), [d, from, rows.length, dark]);
  if (rows.length < 2) return <p className="mk-empty">{spec.audit ? "No audit on this period yet." : "Search Console has no daily figures on this period yet."}</p>;
  return <HeroChart d={{ ...d, days: rows.length }} rows={rows} from={from} series={series} spec={spec} markers={markers} />;
}