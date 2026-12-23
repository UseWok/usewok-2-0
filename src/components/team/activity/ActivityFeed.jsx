import AgentAvatar from "@/components/team/AgentAvatar";
import StatusChip from "@/components/team/StatusChip";
import { AGENT, AGENTS } from "@/components/team/team-model";
import { clock, dayOf, isLive } from "@/components/team/team-format";

const when = (at) => (dayOf(at) === "Today" ? clock(at) : `${dayOf(at)} · ${clock(at)}`);

// One list, no sections: the workflows the team is running or about to run first (the live ones shimmer), then
// everything it completed, newest first. A completed line opens its workflow.
export default function ActivityFeed({ team, items, onOpen }) {
  const next = AGENTS.map((a) => ({ a, w: team.agents[a.key] })).filter(({ w }) => w && w.state !== "Waiting")
    .sort((x, y) => Number(isLive(y.w.state)) - Number(isLive(x.w.state)));
  return (
    <ol className="tm-feed">
      {next.map(({ a, w }, i) => (
        <li key={`n-${a.key}`} data-next style={{ "--k": i }}>
          <AgentAvatar agent={a} size={32} />
          <div className="tm-feed-bd">
            <b className={isLive(w.state) ? "tm-shim" : undefined}>{w.current}</b>
            <small>{a.name} · {a.role}</small>
          </div>
          <StatusChip status={w.state} />
        </li>
      ))}
      {items.map((e, i) => (
        <li key={e.id} style={{ "--k": next.length + i }}>
          <AgentAvatar agent={AGENT[e.agent]} size={32} />
          <button type="button" className="tm-feed-bd" onClick={() => onOpen(e.id)}>
            <b>{e.text}</b>
            {e.detail && <small>{e.detail}</small>}
          </button>
          <time>{when(e.at)}</time>
        </li>
      ))}
    </ol>
  );
}