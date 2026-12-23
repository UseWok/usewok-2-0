import TrendViz from "@/components/team/strategy/TrendViz";
import ShareViz from "@/components/team/strategy/ShareViz";
import PagesViz from "@/components/team/strategy/PagesViz";
import PlanViz from "@/components/team/strategy/PlanViz";
import ControlViz from "@/components/team/strategy/ControlViz";
import KpiViz from "@/components/team/strategy/KpiViz";
import FunnelViz from "@/components/team/strategy/FunnelViz";
import MatrixViz from "@/components/team/strategy/MatrixViz";

// One drawing per entry of the visual inventory (viz/inventory.js).
const VIZ = { trend: TrendViz, share: ShareViz, pages: PagesViz, plan: PlanViz, control: ControlViz, kpis: KpiViz, funnel: FunnelViz, matrix: MatrixViz };

// A visual of the inventory in its card, in a strategy section or inside an agent's answer (compact).
export default function StrategyViz({ v, compact }) {
  const V = VIZ[v.type];
  if (!V) return null;
  return (
    <figure className="tm-viz" data-compact={compact || undefined}>
      {v.title && <header><h3>{v.title}</h3>{v.sub && <small>{v.sub}</small>}</header>}
      <V v={v} h={compact ? 200 : undefined} />
      {v.type === "trend" && <p className="tm-viz-key"><span><i data-k="l" />Measured</span>{v.bars && <span><i data-k="b" />Searches</span>}{v.forecast && <span><i data-k="f" />Forecast</span>}{v.marks && <span><i data-k="m" />Content shipped</span>}</p>}
      {v.foot && <figcaption>Source · {v.foot}</figcaption>}
    </figure>
  );
}