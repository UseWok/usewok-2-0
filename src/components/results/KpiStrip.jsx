import NumberRoll from "@/components/results/NumberRoll";

const UP = "M8 14a.75.75 0 0 1-.75-.75V4.56L4.03 7.78a.75.75 0 0 1-1.06-1.06l4.5-4.5a.75.75 0 0 1 1.06 0l4.5 4.5a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69A.75.75 0 0 1 8 14Z";
const DOWN = "M8 2a.75.75 0 0 1 .75.75v8.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.22 3.22V2.75A.75.75 0 0 1 8 2Z";

// DataFast's change line: "12%" then its 12px arrow (heroicons micro), red when down, green when up.
function Trend({ v, unit }) {
  const r = Math.round(Math.abs(v) * 10) / 10;
  if (!r) return <span className="rs-trend"><span>±0{unit}</span></span>;
  return (
    <span className={`rs-trend ${v > 0 ? "is-up" : "is-down"}`}>
      <span>{r}{unit}</span>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" clipRule="evenodd" d={v > 0 ? UP : DOWN} /></svg>
    </span>
  );
}

// The DataFast row of figures: label (with its hover underline), big rolling value, change. Figures with a daily series switch the chart.
export default function KpiStrip({ items, series, onSeries }) {
  return (
    <div className="rs-strip" role="group" aria-label="Key figures">
      {items.map((m, k) => {
        const pick = m.series && m.v != null;
        const Tag = pick ? "button" : "div";
        const props = pick ? { type: "button", "aria-pressed": series === m.series, onClick: () => onSeries(m.series) } : {};
        return (
          <Tag key={m.key} className="rs-stat" style={{ "--k": k }} title={[m.source, m.method].filter(Boolean).join(" · ")} {...props}>
            <span className="rs-stat-l"><span>{m.label}</span>{pick && <i aria-hidden="true" />}</span>
            <strong className={m.v == null ? "is-none" : undefined}>{m.v == null ? "–" : <NumberRoll value={m.display} />}</strong>
            <span className="rs-stat-d">
              {m.v == null ? m.short : m.d != null ? <Trend v={m.d} unit={m.unit || ""} /> : m.note || m.evidence || (m.unit ? "No previous period" : "\u00a0")}
            </span>
          </Tag>
        );
      })}
    </div>
  );
}