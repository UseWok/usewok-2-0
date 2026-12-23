import { num } from "@/components/results/format";

// DataFast's ranked rows: each row filled up to its share, the others fading on hover, and the hovered row's figure
// sliding left to reveal its share of the total. rows: [{ key, label, icon, title, clicks, impressions }].
export default function DfRows({ rows, metric, fmt = num }) {
  const max = rows[0]?.[metric] || 1, total = rows.reduce((s, r) => s + (r[metric] || 0), 0);
  return (
    <ul className="rs-rank-list df-rows" role="tabpanel">
      {rows.map((r, k) => (
        <li key={r.key} title={r.title || r.label} style={{ "--w": `${((r[metric] || 0) / max) * 100}%`, "--k": k }}>
          <span className="rs-rank-n">
            {typeof r.icon === "string" ? <img className={r.icon.includes("flagcdn.com") ? "df-ic df-flag" : "df-ic"} src={r.icon} alt="" width="18" height="18" loading="lazy" decoding="async" /> : r.icon}
            <span>{r.label}</span>{r.tag}
          </span>
          <span className="df-v">
            <small>{r.share ?? (total ? `${(((r[metric] || 0) / total) * 100).toFixed(1).replace(/\.0$/, "")}%` : "–")}</small>
            <b>{r.value ?? fmt(r[metric])}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}