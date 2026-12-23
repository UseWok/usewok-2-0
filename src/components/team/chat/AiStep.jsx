import { AiIcon } from "@/components/team/chat/ai-icons";

// One thing the agent did while it worked, as plain text under the chevron: a line with its icon, the sources it
// read listed under it, or one sentence of its thinking. No boxes.
export default function AiStep({ s, live, anim }) {
  const cls = anim ? " tt-ai-item" : "";
  if (s.k === "note") return <p className={"tt-ai-note" + cls}>{s.t}</p>;
  if (s.k === "inspect") {
    const rows = (s.rows || []).map((r) => [r.t, r.sub, r.v].filter(Boolean).join(" · "));
    return (
      <div className={"tt-ai-step tt-ai-src" + cls}>
        <AiIcon name="list" />
        <span><span>{s.t}</span>{rows.length > 0 && <small>{rows.join(", ")}</small>}</span>
      </div>
    );
  }
  return (
    <div className={"tt-ai-step" + cls}>
      <AiIcon name={s.i} /><span className={live ? "tt-ai-shim" : undefined}>{s.t}</span>
    </div>
  );
}