import { useState } from "react";
import OvTabs from "@/components/results/OvTabs";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import { aiLogo } from "@/components/market/ai-logo";
import "@/styles/results-cards.css";
import "@/styles/results-overview.css";

const ENGINES = [
  { k: "chatgpt", n: "ChatGPT", logo: "/models/chatgpt.png" }, { k: "gemini", n: "Gemini", logo: "/models/gemini.png" },
  { k: "perplexity", n: "Perplexity", logo: "/models/perplexity.png" }, { k: "google", n: "Google", logo: "/models/google.png" },
];
const TABS = [{ key: "topics", label: "Topics" }, { key: "platforms", label: "AI platforms" }];
const avg = (cells) => { const m = cells.filter((c) => c?.n); return m.length ? Math.round(m.reduce((a, c) => a + (c.rate || 0), 0) / m.length) : null; };
const byV = (a, b) => (b.v ?? -1) - (a.v ?? -1);
// answers that named the brand (h) out of the answers observed (n)
const count = (cells) => cells.reduce((a, c) => ({ h: a.h + Math.round(((c?.n || 0) * (c?.rate || 0)) / 100), n: a.n + (c?.n || 0) }), { h: 0, n: 0 });

// Market coverage as a DataFast card: topics (or platforms) ranked by how often AI cites the brand, each row filled
// to its share; a topic shows its four platforms as logos, bright where coverage is strong.
export default function CoverageCard({ d }) {
  const { dark } = useWs2();
  const [t, setT] = useState(0);
  const rows = d.ai.coverage, cells = rows.flatMap((r) => r.cells);
  const strong = cells.filter((c) => c.level === "strong").length;
  const list = t === 0
    ? rows.map((r) => ({ key: r.topic, label: r.topic, v: avg(r.cells), cells: r.cells, ...count(r.cells) })).sort(byV)
    : ENGINES.map((e, k) => { const c = rows.map((r) => r.cells[k]).filter(Boolean); return { key: e.k, label: e.n, logo: e.logo, v: avg(c), ...count(c), sub: `strong on ${c.filter((x) => x.level === "strong").length} of ${c.length} topics` }; }).sort(byV);
  const max = Math.max(1, ...list.map((r) => r.v || 0));
  return (
    <section className="mk-card rs-rank df-card ov-card" aria-label="Market coverage">
      <OvTabs label="Market coverage" tabs={TABS} t={t} setT={setT} aside={<span className="ov-sum" data-tip="Topic and AI platform pairs where you are named often"><b>{strong}</b> of {cells.length} strong</span>} />
        <p className="rs-rank-hint">{t === 0 ? "How many AI answers named you, per buyer topic." : "How many AI answers named you, per assistant."}</p>
      <div className="df-body" key={t}>
        {!list.length ? <p className="mk-empty">Coverage appears after the first scan.</p> : (
          <ul className="rs-rank-list df-rows" role="tabpanel">
            {list.map((r, k) => (
              <li key={r.key} title={r.label} data-none={!r.v || undefined} style={{ "--w": `${((r.v || 0) / max) * 100}%`, "--k": k }}>
                <span className="rs-rank-n">
                  {r.logo && <img className="df-ic" src={aiLogo(r.logo, dark)} alt="" width="18" height="18" decoding="async" />}
                  <span>{r.label}</span>
                </span>
                {r.cells && (
                  <span className="ov-lv" aria-hidden="true">
                    {r.cells.map((c, i) => <img key={c.engine || i} src={aiLogo(ENGINES[i].logo, dark)} alt="" width="14" height="14" data-level={c.level} />)}
                  </span>
                )}
                <span className="df-v"><small>{r.sub || (r.v == null ? "no answer yet" : `${r.v}% of answers`)}</small><b>{r.n ? `${r.h} of ${r.n}` : "–"}</b></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}