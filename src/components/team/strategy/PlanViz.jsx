import AgentAvatar from "@/components/team/AgentAvatar";
import { AGENT } from "@/components/team/team-model";

// The plan as lanes over the weeks: each priority's span, how much of it is done, its agents and today's line.
export default function PlanViz({ v }) {
  const pct = (w) => `${(w / v.weeks) * 100}%`;
  return (
    <div className="tm-pl" style={{ "--n": v.weeks }}>
      <div className="tm-pl-head">
        {Array.from({ length: v.weeks }, (_, i) => <span key={i}>W{i + 1}</span>)}
        <em className="tm-pl-today" style={{ left: pct(v.now) }}>Today</em>
      </div>
      {v.lanes.map((l, k) => (
        <div key={k} className="tm-pl-row" style={{ "--k": k }}>
          <div className="tm-pl-t"><span className="tm-faces">{l.agents.map((a) => AGENT[a] && <AgentAvatar key={a} agent={AGENT[a]} size={20} />)}</span><b>{l.t}</b><small>{Math.round(l.done * 100)}%</small></div>
          <div className="tm-pl-track">
            <span className="tm-pl-bar" style={{ left: pct(l.a), width: pct(l.b - l.a), "--p": l.done }}><i /></span>
            <span className="tm-pl-now" style={{ left: pct(v.now) }} />
          </div>
        </div>
      ))}
    </div>
  );
}