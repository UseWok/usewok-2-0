// A heat grid: each row (a site, a brand) across the columns (assistants, channels), deeper violet where it is stronger.
export default function MatrixViz({ v }) {
  return (
    <div className="tm-mx" style={{ "--c": v.cols.length }} role="table" aria-label={v.title}>
      <div className="tm-mx-r tm-mx-hd" role="row"><span role="columnheader" />{v.cols.map((c) => <span key={c} role="columnheader">{c}</span>)}</div>
      {v.rows.map((r, k) => (
        <div key={r.name} className="tm-mx-r" role="row" style={{ "--k": k }}>
          <span className="tm-mx-n" role="rowheader">{r.domain && <img src={`/api/logo?domain=${encodeURIComponent(r.domain)}`} alt="" loading="lazy" />}{r.name}</span>
          {r.cells.map((x, j) => (
            <span key={j} role="cell" className="tm-mx-c" data-hi={x >= 55 || undefined} style={{ "--a": x / 100, "--j": j }} title={`${r.name} · ${v.cols[j]}: ${x}%`}>{x}</span>
          ))}
        </div>
      ))}
    </div>
  );
}