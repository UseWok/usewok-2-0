import { Check } from "lucide-react";
import { KNOWLEDGE } from "@/components/team/team-model";
import { memState } from "@/components/team/memory-score";

const LABEL = { confirmed: "confirmed", auto: "found by your team", missing: "missing" };

// The head of the Memory page: one segment per memory, coloured by its state, and one button to confirm everything the
// team already found.
export default function MemoryHero({ score, onOpen, onConfirmAll, pending }) {
  return (
    <header className="mm-hero">
      <div className="mm-top">
        <h1>{score.pct}%<small>of your memory is complete</small></h1>
        {score.auto > 0 && <button type="button" className="tm-act" data-main="" disabled={pending} onClick={onConfirmAll}><Check aria-hidden="true" />{pending ? "Confirming…" : `Confirm all ${score.auto}`}</button>}
      </div>
      <div className="mm-segs">
        {KNOWLEDGE.map((k, i) => {
          const s = memState(score.by[k.key]);
          return <button key={k.key} type="button" data-s={s} style={{ "--k": i }} title={`${k.label}: ${LABEL[s]}`} aria-label={`${k.label}: ${LABEL[s]}`} onClick={() => onOpen(k.key)} />;
        })}
      </div>
      <ul className="mm-mix">{["confirmed", "auto", "missing"].map((s) => <li key={s} data-s={s}><i />{score[s]} {LABEL[s]}</li>)}</ul>
    </header>
  );
}