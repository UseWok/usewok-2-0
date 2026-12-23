// One mission as a line of the original Defense briefing (tt-dfs-bi): the agent's mark, the mission, who and when,
// and the ghost workflow button.
export default function ActivityRow({ m, a, H, state, onOpen }) {
  const live = m.status === "live";
  const t = m.status === "scheduled" ? m.start : m.end || m.start;
  const icon = window.ttDfIcons.svg(a.k);
  return (
    <div className="tt-dfs-bi">
      <span className="tt-dfs-bi-ic" data-live={live || undefined} data-bad={m.status === "failed" || undefined} data-dfa-host="" data-anim={live ? "loop" : undefined}
        dangerouslySetInnerHTML={{ __html: icon }} />
      <div>
        <b>{m.title}</b>
        <small className="tabular-nums">{a.n} · {live ? `since ${H.hm(t)}` : m.status === "done" || m.status === "scheduled" ? H.hm(t) : `${state} · ${H.hm(t)}`}</small>
      </div>
      <button type="button" className="tt-dfs-go tt-dfs-go-s" title="Open workflow" aria-label={`Open the workflow of ${m.title}`} onClick={onOpen}
        dangerouslySetInnerHTML={{ __html: `${window.ttDfCard.icons.flow}<span>Open workflow</span>` }} />
    </div>
  );
}