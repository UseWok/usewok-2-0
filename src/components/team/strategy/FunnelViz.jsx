// From the buyer's question to the result: each step as a centred bar, today in violet, the target as a dashed outline.
export default function FunnelViz({ v }) {
  const targets = v.rows.some((r) => r.target != null && r.target !== r.now);
  return (
    <ol className="tm-fn">
      {v.rows.map((r, k) => (
        <li key={r.label} style={{ "--k": k, "--n": `${Math.max(2, r.now)}%`, "--t": `${Math.max(2, r.target ?? r.now)}%` }}>
          <div className="tm-fn-h">
            <span>{r.label}</span>
            <b>{r.now}%{r.target != null && r.target !== r.now && <em>→ {r.target}%</em>}</b>
          </div>
          <div className="tm-fn-b"><i className="tm-fn-t" /><i className="tm-fn-n" /></div>
        </li>
      ))}
      {targets && <li className="tm-fn-key"><span><i />Today</span><span data-t><i />Target</span></li>}
    </ol>
  );
}