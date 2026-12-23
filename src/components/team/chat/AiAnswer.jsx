import { useEffect, useRef, useState } from "react";
import AiStep from "@/components/team/chat/AiStep";
import { AiIcon } from "@/components/team/chat/ai-icons";
import { md, reveal, worked } from "@/components/team/chat/ai-md";
import StrategyViz from "@/components/team/strategy/StrategyViz";

// One answer, exactly like the workspace AI chat: "Thinking" shimmers while the steps appear one by one, then the
// label turns into "Worked for 6s", the steps fold away and the text is revealed word by word. Copy, this answer's own
// workflow and Regenerate come once it is written.
export default function AiAnswer({ m, last, onDone, onRegen, pin, onFlow }) {
  const box = useRef(null);
  const [open, setOpen] = useState(m.phase === "live");
  const [copied, setCopied] = useState(false);
  const isLive = m.phase === "live";

  useEffect(() => {
    if (m.phase === "done" && box.current) box.current.innerHTML = md(m.t);
    if (m.phase === "live" && box.current) box.current.innerHTML = "";
  }, [m.phase, m.t]);

  useEffect(() => {
    if (m.phase !== "reveal") return;
    let end = null;
    const a = setTimeout(() => setOpen(false), 260);
    const b = setTimeout(() => { end = reveal(box.current, m.t, pin, () => onDone(m.id)); }, 440);
    return () => { clearTimeout(a); clearTimeout(b); end?.(); };
  }, [m.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (isLive) pin(); }, [m.steps.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const copy = () => { navigator.clipboard?.writeText(m.t || ""); setCopied(true); setTimeout(() => setCopied(false), 1400); };
  const shim = isLive ? "Thinking" : m.working ? "Working" : null;
  const label = shim ? null : m.label || (m.err === "stopped" ? "Stopped" : worked(m.secs));
  return (
    <div className="tt-ai-a tt-ai-in" data-live={isLive || undefined} data-open={open || undefined} data-done={m.phase === "done" || undefined}>
      <button type="button" className="tt-ai-disc" aria-expanded={open} disabled={isLive || !m.steps.length} onClick={() => setOpen((o) => !o)}>
        <span key={label || "live"} className={"tt-ai-disc__l" + (label ? " tt-ai-swap" : "")}>{label || <span className="tt-ai-shim">{shim}</span>}</span>
        <AiIcon name="chev" />
      </button>
      <div className="tt-ai-act"><div><div className="tt-ai-act__st">
        {m.steps.map((s, i) => <AiStep key={i} s={s} anim={m.phase !== "done"} live={(isLive || m.working) && i === m.steps.length - 1 && s.k !== "note"} />)}
      </div></div></div>
      <div className="tt-ai-md" ref={box} />
      {m.phase === "done" && m.viz && <div className="tm-ai-viz"><StrategyViz v={m.viz} compact /></div>}
      <div className="tt-ai-tools">
        {!(m.err && m.err !== "stopped") && <button type="button" className="tt-ai__ib" aria-label="Copy" title="Copy" onClick={copy}><AiIcon name={copied ? "check" : "copy"} /></button>}
        <button type="button" className="tt-ai__ib" aria-label="Open this answer's workflow" title="Workflow" onClick={() => onFlow(m)}><AiIcon name="flow" /></button>
        {last && <button type="button" className="tt-ai__ib" aria-label="Regenerate" title="Regenerate" onClick={() => onRegen(m.id)}><AiIcon name="regen" /></button>}
      </div>
    </div>
  );
}