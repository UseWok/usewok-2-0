import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { when } from "@/components/results/format";
import { platformName } from "@/components/results/content-platforms";
import PlatformMark from "@/components/results/PlatformMark";
import AgentMark from "@/components/team/AgentMark";

// One action of the team on a single line: where it went, its title, its date, and the arrow that opens it: the live
// page when there is one, the calendar for what is coming, otherwise the agent who did it.
export default function InterventionRow({ r, agent, next, brand }) {
  const own = r.platform === "audit" || r.platform === "agent";
  const where = own ? agent.name : `${agent.name} · ${platformName(r.platform)}`;
  const inner = (
    <>
      <span className="iv-logo" title={where}>{own ? <AgentMark k={agent.glyph} /> : <PlatformMark platform={r.platform} brand={brand} />}</span>
      <span className="iv-t" title={r.title}>{r.title}</span>
      {next ? <span className="iv-tag">{r.status}</span> : r.first && <span className="iv-tag">First</span>}
      <span className="iv-when">{when(r.at)}</span>
      {r.proof ? <ArrowUpRight className="iv-go" aria-hidden="true" /> : <ChevronRight className="iv-go" aria-hidden="true" />}
    </>
  );
  if (r.proof) return <a className="iv-row" href={r.proof} target="_blank" rel="noopener noreferrer">{inner}</a>;
  if (next) return <Link className="iv-row" to="/workspace/results/calendar">{inner}</Link>;
  return <Link className="iv-row" to="/workspace/team/$agent" params={{ agent: agent.key }}>{inner}</Link>;
}