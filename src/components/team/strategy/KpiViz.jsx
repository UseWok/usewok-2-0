import NumberRoll from "@/components/results/NumberRoll";

// Headline figures in a row, the DataFast way: label, the figure rolling in, its change with an arrow.
export default function KpiViz({ v }) {
  return (
    <dl className="tm-kp">
      {v.items.map((it, k) => (
        <div key={it.label} style={{ "--k": k }}>
          <dt>{it.label}</dt>
          <dd><NumberRoll value={String(it.value)} /></dd>
          {it.delta != null && <small data-up={it.delta >= 0 || undefined}>{Math.abs(Math.round(it.delta))}% {it.delta >= 0 ? "↑" : "↓"}</small>}
        </div>
      ))}
    </dl>
  );
}