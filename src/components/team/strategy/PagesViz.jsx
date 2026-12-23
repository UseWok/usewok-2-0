// Before / after per page: the grey bar before the fixes, the violet one since, and the change.
export default function PagesViz({ v }) {
  const max = Math.max(...v.rows.flatMap((r) => [r.before, r.after]), 1);
  return (
    <ul className="tm-pg">
      {v.rows.map((r, k) => {
        const d = Math.round(((r.after - r.before) / r.before) * 100);
        return (
          <li key={r.page} style={{ "--k": k }}>
            <div className="tm-pg-h"><code>{r.page}</code><em data-up={d > 0 || undefined}>{d > 0 ? "+" : ""}{d}%</em></div>
            <div className="tm-pg-b"><i style={{ "--w": `${(r.before / max) * 100}%` }} /><span>{r.before.toLocaleString("en-US")}</span></div>
            <div className="tm-pg-b" data-after><i style={{ "--w": `${(r.after / max) * 100}%` }} /><span>{r.after.toLocaleString("en-US")}</span></div>
          </li>
        );
      })}
      <li className="tm-pg-key"><span><i />Before</span><span data-after><i />Since the fixes</span></li>
    </ul>
  );
}