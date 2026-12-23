import AgentAvatar from "@/components/team/AgentAvatar";
import Reveal from "@/components/team/strategy/Reveal";
import KpiViz from "@/components/team/strategy/KpiViz";
import TrendViz from "@/components/team/strategy/TrendViz";
import { AGENTS } from "@/components/team/team-model";

// The top of the strategy: the promise, who prepared it, then one DataFast-style card with the headline figures and the
// curve the plan is built to move (measured, then forecast to the target, with the contents that moved it).
export default function StrategyHero({ doc }) {
  return (
    <header className="tm-hero2">
      <span className="tm-kick">Strategy · re-assessed every Monday</span>
      <h1>{doc.title.map((t, i) => (i === 1 ? <em key={i}>{t}</em> : t))}</h1>
      <p className="tm-lede">{doc.lede}</p>
      <div className="tm-by">
        <span className="tm-faces">{AGENTS.map((a) => <AgentAvatar key={a.key} agent={a} size={26} />)}</span>
        <span>Prepared by {AGENTS.map((a) => a.name).join(", ").replace(/, ([^,]*)$/, " and $1")}</span>
      </div>
      <Reveal className="tm-hero2-card">
        <KpiViz v={{ items: doc.kpis }} />
        {doc.hero && (
          <div className="tm-hero2-chart">
            <TrendViz v={doc.hero} />
            <p className="tm-viz-key"><span><i data-k="l" />Measured</span>{doc.hero.forecast && <span><i data-k="f" />Forecast</span>}{doc.hero.bars && <span><i data-k="b" />Buyer searches</span>}{doc.hero.marks && <span><i data-k="m" />Content shipped</span>}</p>
          </div>
        )}
      </Reveal>
    </header>
  );
}