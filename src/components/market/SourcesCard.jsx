import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card, Empty, Favicon, pct } from "@/components/market/parts";
import SourceDetail from "@/components/market/SourceDetail";

// The landing "Top Sources" tiles on top, then one pill per site that opens its citations.
export default function SourcesCard({ sources }) {
  const [open, setOpen] = useState(null);
  const max = Math.max(1, ...sources.map((s) => s.share || 0));
  return (
    <Card title="Top Sources" sub="Sites most often cited in AI answers">
      {sources.length ? (
        <>
          <div className="mk-tiles" aria-hidden="true">
            {sources.slice(0, 6).map((s) => <span key={s.key} className="mk-tile"><Favicon src={s.logo} /></span>)}
          </div>
          <ul className="mk-pills">
            {sources.map((s, k) => (
              <li key={s.key} data-open={open === s.key || undefined}>
                <button type="button" className="mk-pill mk-pill-btn" style={{ "--w": `${((s.share || 0) / max) * 100}%`, "--k": k }}
                  aria-expanded={open === s.key} onClick={() => setOpen(open === s.key ? null : s.key)}>
                  <Favicon src={s.logo} />
                  <span className="mk-name">{s.name}</span>
                  <span className="mk-num">{pct(s.share)}</span>
                  <ChevronDown className="mk-chev" aria-hidden="true" />
                </button>
                {open === s.key && <SourceDetail s={s} />}
              </li>
            ))}
          </ul>
        </>
      ) : <Empty>No cited source on this period yet.</Empty>}
    </Card>
  );
}