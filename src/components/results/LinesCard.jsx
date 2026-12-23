import { useState } from "react";
import LinesChart from "@/components/results/LinesChart";
import "@/styles/results-cards.css";

// DataFast's crawlers card: the lines over time on the left (2/3), the ranked items on the right (1/3). Hovering or
// picking an item brings its line forward. series: [{ k, label, icon, color, vals, value, sub, hint, bar (0-1) }].
// head replaces the title pill (tabs, for instance).
export default function LinesCard({ label, icon, head, metric, series, from, pct, fmt, empty, aside }) {
  const [pick, setPick] = useState(null), [over, setOver] = useState(null);
  const focus = over || pick;
  return (
    <section className="mk-card rs-rank rs-lines" aria-label={label}>
      <header className="rs-rank-hd">
        {head || <div className="rs-rank-tabs"><span className="rs-lines-tt">{icon}{label}</span></div>}
        <span className="rs-rank-m">{aside || metric}</span>
      </header>
      {series.length ? (
        <div className="rs-lines-body">
          <LinesChart series={series} from={from} pct={pct} focus={focus} fmt={fmt} />
          <div className="rs-lines-panel">
            <ul className="rs-lines-list">
              {series.map((s, k) => (
                <li key={s.k} style={{ "--k": k }}>
                  <button type="button" aria-pressed={pick === s.k} data-dim={(focus && focus !== s.k) || undefined} title={s.hint ? `${s.sub} · ${s.hint}` : s.sub}
                    onClick={() => setPick(pick === s.k ? null : s.k)} onPointerEnter={() => setOver(s.k)} onPointerLeave={() => setOver(null)}>
                    <i className="rs-lines-bar" style={{ width: `${Math.max(2, (s.bar || 0) * 100)}%`, background: `color-mix(in srgb, ${s.color} 15%, transparent)` }} />
                    <span className="rs-lines-n"><span className="rs-lines-ic" style={{ "--c": s.color }}>{s.icon}</span><span>{s.label}</span></span>
                    <span className="df-v">{(s.share || s.sub) && <small>{s.share || s.sub}</small>}<b>{s.value}</b></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : <p className="mk-empty">{empty}</p>}
    </section>
  );
}