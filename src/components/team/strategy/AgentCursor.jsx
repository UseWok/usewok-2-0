// One agent's cursor, the landing page's agent cursor exactly: black arrow with a white outline, black pill label.
const ARROW = "M4.5 2.8v16.4c0 .5.6.8 1 .4l3.7-3.5 2.6 5.6c.2.4.6.5 1 .4l1.8-.8c.4-.2.5-.6.4-1l-2.6-5.5h5.1c.5 0 .8-.6.4-1L5.5 2.4c-.4-.4-1-.1-1 .4z";

export default function AgentCursor({ c }) {
  return (
    <div className="tm-agc" data-on={c.on || undefined} style={{ transform: `translate(${c.x}px, ${c.y}px)` }} aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d={ARROW} /></svg>
      <span><b>{c.name}</b>{c.label && <i>{c.label}</i>}</span>
    </div>
  );
}