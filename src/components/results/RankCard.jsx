import { useState } from "react";
import { Empty } from "@/components/market/parts";
import RivalBand from "@/components/results/RivalBand";
import "@/styles/results-cards.css";

// DataFast's ranked lists: sliding tabs on the left, the measure on the right, each row filled up to its share,
// the hovered row's figure sliding left to reveal its detail.
// onRow(tabKey, row): rows open something on click (keyboard too).
export default function RankCard({ tabs, label, onRow }) {
  const [t, setT] = useState(0);
  const tab = tabs[t], max = Math.max(1, ...tab.rows.map((r) => (r.bar || 0) + (r.rival?.gap || 0)));
  return (
    <section className="mk-card rs-rank df-card" aria-label={label}>
      <header className="rs-rank-hd">
        <div className="df-tabs" role="tablist" aria-label={label}>
          {tabs.map((x, k) => (
            <button key={x.key} type="button" role="tab" aria-selected={k === t} className="df-tab" onClick={() => setT(k)}>
              {k === t && <span className="df-tab-ind" />}<span>{x.label}</span>{x.count != null && <small>{x.count}</small>}
            </button>
          ))}
        </div>
        <span className="rs-rank-m">{tab.metric}</span>
      </header>
      <div className="df-body" key={tab.key}>
        {tab.hint && tab.rows.length > 0 && <p className="rs-rank-hint">{tab.hint}</p>}
        {tab.rows.length ? (
          <ul className="rs-rank-list df-rows" role="tabpanel">
            {tab.rows.map((r, k) => (
              <li key={r.key} title={r.title} data-vs={r.rival ? "" : undefined} style={{ "--w": `${((r.bar || 0) / max) * 100}%`, "--r": `${((r.rival?.gap || 0) / max) * 100}%`, "--k": k }}
                {...(onRow && { role: "button", tabIndex: 0, "data-open": "", onClick: () => onRow(tab.key, r),
                  onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onRow(tab.key, r); } } })}>
                {r.rival && <RivalBand rival={r.rival} />}
                <span className="rs-rank-n">{r.icon}<span>{r.label}</span>{r.tag}</span>
                <span className="df-v">
                  {r.sub && <small>{r.sub}</small>}
                  <b>{r.value}</b>
                </span>
              </li>
            ))}
          </ul>
        ) : <Empty>{tab.empty}</Empty>}
      </div>
    </section>
  );
}