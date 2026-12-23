import { Bar, Card, Delta, Favicon, pct } from "@/components/market/parts";

export default function ComparisonCard({ rows, focus }) {
  const max = Math.max(1, ...rows.map((r) => r.v || 0));
  return (
    <Card title="Competitive Comparison" sub="AI visibility for your brand and key competitors">
      <table className="mk-table">
        <thead><tr><th>Brand</th><th className="mk-w">Observed visibility</th><th className="mk-r">Change</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.domain} data-focus={r.domain === focus || undefined}>
              <td><span className="mk-brand"><Favicon domain={r.domain} />{r.domain}{r.brand && <em>You</em>}</span></td>
              <td className="mk-w"><span className="mk-barcell"><Bar v={r.v} max={max} rival={!r.brand} /><span className="mk-num">{pct(r.v)}</span></span></td>
              <td className="mk-r"><Delta v={r.d} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}