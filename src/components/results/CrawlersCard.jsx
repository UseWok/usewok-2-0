import { useEffect, useState } from "react";
import { Bot, Search, Sparkles, BrainCircuit } from "lucide-react";
import { crawlerLines } from "@/components/results/crawler-lines";
import NumberRoll from "@/components/results/NumberRoll";
import LinesCard from "@/components/results/LinesCard";
import BotPicker from "@/components/results/BotPicker";

const TABS = [["userQuery", "AI answers", Sparkles], ["search", "Indexing", Search], ["training", "Training", BrainCircuit]];
const avg = (L) => (L.length ? Math.round(L.reduce((a, c) => a + (c.now || 0), 0) / L.length) : null);
const KEY = "rs-bots";

// DataFast's #ai-crawls card: the dashboard tabs (icon, label, rolling count) on the left, the "Crawlers" button on the
// right, then the lines (2fr) and the ranked crawlers (1fr). Eight crawlers at most, the most relevant by default; the
// Crawlers button opens the black window listing every real crawler of the tab's kind.
export default function CrawlersCard({ crawlers, from }) {
  const [t, setT] = useState("userQuery");
  const [chosen, setChosen] = useState({});
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setChosen(JSON.parse(localStorage.getItem(KEY) || "{}") || {}); } catch { /* none saved */ } }, []);
  const tabs = crawlers?.tabs || {};
  const all = tabs[t] || [];
  const mine = (chosen[t] || []).filter((k) => all.some((r) => r.k === k));
  const shown = mine.length ? mine.map((k) => all.find((r) => r.k === k)) : all.filter((r) => r.pick !== false).slice(0, 8);
  const apply = (sel) => {
    const next = { ...chosen, [t]: sel };
    setChosen(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full */ }
  };
  const head = (
    <div className="df-tabs" role="tablist" aria-label="AI crawlers">
      {TABS.map(([k, l, Icon]) => {
        const v = avg(tabs[k] || []);
        return (
          <button key={k} type="button" role="tab" aria-selected={t === k} className="df-tab" onClick={() => setT(k)}>
            {t === k && <span className="df-tab-ind" />}
            <Icon aria-hidden="true" /><span>{l}</span>
            {v != null && <small><NumberRoll value={`${v}%`} /></small>}
          </button>
        );
      })}
    </div>
  );
  const aside = (
    <button type="button" className="df-pill rs-bot-btn" disabled={!all.length} onClick={() => setOpen(true)}>
      <Bot aria-hidden="true" />Crawlers{all.length > 0 && ` · ${shown.length}/${all.length}`}
    </button>
  );
  return (
    <>
      <LinesCard key={t} label="AI crawlers" head={head} aside={aside} series={crawlerLines(shown)} from={from} pct
        fmt={(v) => `${Math.round(v)}%`} empty={crawlers ? "No crawler of this kind is checked by the audit." : "Run the site audit to see which AI crawlers can reach the site."} />
      <BotPicker open={open} onOpenChange={setOpen} kind={TABS.find((x) => x[0] === t)[1]} rows={all} chosen={shown.map((r) => r.k)} onApply={apply} />
    </>
  );
}