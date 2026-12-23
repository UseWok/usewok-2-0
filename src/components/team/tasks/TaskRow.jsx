import { useState } from "react";
import { Play, RotateCw, X } from "lucide-react";
import { AiIcon } from "@/components/team/chat/ai-icons";

const LABEL = { planned: "Planned", running: "Working", done: "Done", waiting: "Needs you", failed: "Stopped" };

// One task: its state, its title, and on a click everything the agent really did, with the pages it read.
export default function TaskRow({ t, onRun, onRemove, busy }) {
  const [open, setOpen] = useState(false);
  const more = t.steps.length > 0 || t.summary || t.why, can = ["planned", "failed", "waiting"].includes(t.status);
  return (
    <li className="tk" data-s={t.status}>
      <div className="tk-r">
        <button type="button" className="tk-b" aria-expanded={open} disabled={!more} onClick={() => setOpen(!open)}>
          <i className="tk-dot" aria-hidden="true" /><span className={t.status === "running" ? "tm-shim" : undefined}>{t.title}</span>
        </button>
        {t.first && <em>First time</em>}
        <small>{LABEL[t.status]}</small>
        {can && <button type="button" className="tk-ib" disabled={busy} aria-label={t.status === "planned" ? "Start" : "Try again"} title={t.status === "planned" ? "Start" : "Try again"} onClick={() => onRun(t.id)}>{t.status === "planned" ? <Play /> : <RotateCw />}</button>}
        {t.status !== "running" && <button type="button" className="tk-ib" aria-label="Remove" title="Remove" onClick={() => onRemove(t.id)}><X /></button>}
      </div>
      {open && (
        <div className="tk-d">
          <p>{t.summary || t.why}</p>
          {t.steps.length > 0 && (
            <ul>{t.steps.map((s, i) => (
              <li key={i} data-bad={s.error ? "" : undefined}>
                <AiIcon name={s.error ? "stop" : s.icon} />
                <div>{s.text}{s.error && <small>{s.error}</small>}
                  {s.links?.length > 0 && <span className="tk-ln">{s.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" title={l.title}>{new URL(l.url).hostname.replace(/^www\./, "")}</a>)}</span>}
                </div>
              </li>
            ))}</ul>
          )}
        </div>
      )}
    </li>
  );
}