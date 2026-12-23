import { Search } from "lucide-react";

const pct = (v) => (v == null ? "–" : `${Math.round(v)}%`);

// Left pane: every question of the period, searchable and filtered by topic, with the assistants that answered it
// (full colour when they named the brand) and the brand's visibility in its answers.
export default function PromptList({ rows, loading, query, onQuery, topics, topic, onTopic, sel, onSel, onWarm }) {
  return (
    <div className="pd-list">
      <label className="pd-search">
        <Search aria-hidden="true" />
        <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search questions" aria-label="Search questions" />
      </label>
      {topics.length > 1 && (
        <div className="pd-chips" role="group" aria-label="Topic">
          {["All", ...topics].map((t) => (
            <button key={t} type="button" aria-pressed={(topic || "All") === t} onClick={() => onTopic(t === "All" ? null : t)}>{t}</button>
          ))}
        </div>
      )}
      <ul className="pd-rows" role="listbox" aria-label="Questions">
        {loading && Array.from({ length: 7 }, (_, k) => <li key={k} className="pd-sk" aria-hidden="true"><i /><i /></li>)}
        {!loading && !rows.length && <li className="pd-none">No question matches.</li>}
        {rows.map((r, k) => (
          <li key={r.k} style={{ "--k": Math.min(k, 12) }}>
            <button type="button" role="option" aria-selected={sel === r.k} className="pd-row" onClick={() => onSel(r.k)} onPointerEnter={() => onWarm(r.k)} onFocus={() => onWarm(r.k)}>
              <span className="pd-row-q">{r.k}</span>
              <span className="pd-row-m">
                <span className="pd-engs">
                  {r.engines.map((e) => <img key={e.k} src={e.logo} alt={e.name} title={`${e.name}: ${e.named ? "names you" : "does not name you"}`} data-off={!e.named || undefined} />)}
                </span>
                <b className="pd-row-v" style={{ "--v": Math.min(1, (r.rate || 0) / 100) }}>{pct(r.rate)}</b>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}