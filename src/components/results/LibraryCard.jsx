import { useState } from "react";
import ContentTile from "@/components/results/ContentTile";

const TABS = [["all", "All"], ["article", "Articles"], ["post", "Posts"]];
const STEP = 12;

// Social: every article and post in one place, as the landing's publishing cards.
export default function LibraryCard({ library, brand }) {
  const [t, setT] = useState("all"), [shown, setShown] = useState(STEP);
  const rows = library.items.filter((c) => t === "all" || (c.kind || "article") === t);
  return (
    <section className="mk-card rs-rank wr-lib" aria-label="Articles and posts">
      <header className="wr-lib-hd">
        <div className="rs-rank-tabs" role="tablist" aria-label="Content type">
          {TABS.map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={t === k} onClick={() => { setT(k); setShown(STEP); }}>
              {l}<small>{library.counts[k]}</small>
            </button>
          ))}
        </div>
        <span className="rs-rank-m">{library.counts.live} live</span>
      </header>
      {rows.length ? (
        <>
          <ul className="wr-grid">
            {rows.slice(0, shown).map((c, k) => <li key={c.id} style={{ "--k": k }}><ContentTile c={c} brand={brand} /></li>)}
          </ul>
          {rows.length > shown && <div className="wr-more"><button type="button" className="mk-ghost" onClick={() => setShown(shown + STEP)}>Show more ({rows.length - shown})</button></div>}
        </>
      ) : <p className="mk-empty">No {t === "all" ? "content" : `${t}s`} yet. Planned, scheduled and published contents appear here.</p>}
    </section>
  );
}