import { createFileRoute } from "@tanstack/react-router";
import { useResults } from "@/components/results/useResults";
import { overviewStrip } from "@/components/results/hero-kpis";
import ResultsHero from "@/components/results/ResultsHero";
import QuestionsCard from "@/components/results/QuestionsCard";
import GoalsCard from "@/components/results/GoalsCard";
import CoverageCard from "@/components/results/CoverageCard";
import InterventionsCard from "@/components/results/InterventionsCard";
import CrawlersCard from "@/components/results/CrawlersCard";
import ResultsSkeleton from "@/components/results/ResultsSkeleton";
import ViewFoot from "@/components/results/ViewFoot";

export const Route = createFileRoute("/workspace/results/")({
  head: () => ({ meta: [{ title: "Results · UseWok" }] }),
  component: Overview,
});

// Overview is the AI Search view: how assistants answer about the brand. Google Search has its own tab.
// DataFast's order: head chart, the working cards, then topics and goals side by side, the crawlers last.
function Overview() {
  const q = useResults();
  if (!q.data) return <ResultsSkeleton error={q.error?.message} />;
  const d = q.data;
  return (
    <div className="rs-view" data-busy={q.isFetching || undefined}>
      <ResultsHero d={d} items={overviewStrip(d)} />
      <div className="mk-grid rs-grid">
        <InterventionsCard rows={d.interventions} brand={d.brand} />
        <CoverageCard d={d} />
      </div>
      <div className="mk-grid rs-grid rs-half">
        <QuestionsCard d={d} />
        <GoalsCard d={d} />
      </div>
      <CrawlersCard crawlers={d.crawlers} from={d.from} />
      <ViewFoot d={d} extra={`${d.ai.observations.toLocaleString("en-US")} AI answers`} />
    </div>
  );
}