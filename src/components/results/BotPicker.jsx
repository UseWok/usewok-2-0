import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";
import "@/styles/bot-picker.css";

const MAX = 8;
const STATUS = { allowed: "Open", allow: "Open", partial: "Partly closed", blocked: "Blocked" };

// The black crawler window: every real crawler of the tab's kind, the shown ones ticked, eight at most.
// Nothing changes on the card until Apply.
export default function BotPicker({ open, onOpenChange, kind, rows, chosen, onApply }) {
  const [sel, setSel] = useState(chosen);
  useEffect(() => { if (open) setSel(chosen); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const full = sel.length >= MAX;
  const flip = (k) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : s.length >= MAX ? s : [...s, k]));
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="bp-scrim" />
        <Dialog.Content className="bp" aria-describedby={undefined}>
          <header className="bp-hd">
            <div>
              <Dialog.Title>{kind} crawlers</Dialog.Title>
              <p>Pick up to {MAX} crawlers to follow on the chart.</p>
            </div>
            <span className="bp-count" data-full={full || undefined}>{sel.length}/{MAX}</span>
            <Dialog.Close className="bp-x" aria-label="Close"><X /></Dialog.Close>
          </header>
          <ul className="bp-list">
            {rows.map((r, i) => {
              const on = sel.includes(r.k);
              return (
                <li key={r.k} style={{ "--k": Math.min(i, 14) }}>
                  <button type="button" role="checkbox" aria-checked={on} disabled={!on && full} onClick={() => flip(r.k)}>
                    <img src={r.logo} alt="" width="20" height="20" loading="lazy" decoding="async" />
                    <span className="bp-n"><b>{r.label}</b><small>{r.brand}</small></span>
                    <span className="bp-st" data-s={r.status}>{STATUS[r.status] || "Unknown"}</span>
                    <span className="bp-ck"><Check aria-hidden="true" /></span>
                  </button>
                </li>
              );
            })}
          </ul>
          <footer className="bp-ft">
            <button type="button" className="bp-ghost" onClick={() => setSel(rows.filter((r) => r.pick).map((r) => r.k))}>Most relevant</button>
            <button type="button" className="bp-go" disabled={!sel.length} onClick={() => { onApply(sel); onOpenChange(false); }}>Apply</button>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}