// Ranked bars (the DataFast rows): each brand or site with its logo, its share as a bar, the figure; yours in violet.
export default function ShareViz({ v }) {
  const rows = [...v.rows].sort((a, b) => b.v - a.v), max = Math.max(...rows.map((r) => r.v), 1);
  return (
    <ol className="tm-sh">
      {rows.map((r, k) => (
        <li key={r.name} data-you={r.you || undefined} style={{ "--w": `${(r.v / max) * 100}%`, "--k": k }}>
          <span className="tm-sh-n">{r.domain && <img src={`/api/logo?domain=${encodeURIComponent(r.domain)}`} alt="" loading="lazy" />}<span>{r.name}</span>{r.you && <em>You</em>}</span>
          <span className="tm-sh-b"><i /></span>
          <b>{r.v}%</b>
        </li>
      ))}
    </ol>
  );
}