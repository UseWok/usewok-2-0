import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Bar, Card, Empty, Favicon, pct } from "@/components/market/parts";
import GapDetail from "@/components/market/GapDetail";

const TONE = { Done: "is-done", "In progress": "is-on", "In preparation": "is-prep" };

// The buyer questions where a competitor is ahead: both brands on the same scale, and where the team's work stands.
export default function GapsCard({ gaps, focus }) {
  const [open, setOpen] = useState(null);
  return (
    <Card title="Competitive Gaps" sub="Buyer questions where a competitor is named more often">
      {gaps.length ? (
        <ul className="mk-gp">
          {gaps.map((g) => {
            const on = open === g.prompt;
            return (
              <li key={g.prompt} data-open={on || undefined}>
                <button type="button" className="mk-gp-b" aria-expanded={on} onClick={() => setOpen(on ? null : g.prompt)}>
                  <span className="mk-gp-q">{g.prompt}</span>
                  <span className="mk-gp-v">
                    <span title={focus}><Favicon domain={focus} /><Bar v={g.focus} /><span className="mk-num">{pct(g.focus)}</span></span>
                    <span title={g.rival}><Favicon domain={g.rival} /><Bar v={g.rivalV} rival /><span className="mk-num">{pct(g.rivalV)}</span></span>
                  </span>
                  <span className={`mk-tag ${TONE[g.intervention] || ""}`}>{g.intervention}</span>
                  <ChevronDown className="mk-chev" aria-hidden="true" />
                </button>
                {on && <GapDetail g={g} />}
              </li>
            );
          })}
        </ul>
      ) : <Empty>No question where a competitor is ahead on this period.</Empty>}
    </Card>
  );
}