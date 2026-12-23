import { createFileRoute } from "@tanstack/react-router";
import { useResults } from "@/components/results/useResults";
import { socialKpis } from "@/components/results/view-kpis";
import StripCard from "@/components/results/StripCard";
import LibraryCard from "@/components/results/LibraryCard";
import ResultsSkeleton from "@/components/results/ResultsSkeleton";
import ViewFoot from "@/components/results/ViewFoot";

export const Route = createFileRoute("/workspace/results/social")({
  head: () => ({ meta: [{ title: "Social · Results · UseWok" }] }),
  component: SocialView,
});

// Social: the publishing figures, then every article and post of the workspace in one library.
function SocialView() {
  const q = useResults();
  if (!q.data) return <ResultsSkeleton error={q.error?.message} />;
  const d = q.data;
  return (
    <div className="rs-view" data-busy={q.isFetching || undefined}>
      <StripCard items={socialKpis(d)} />
      <LibraryCard library={d.library} brand={d.brand} />
      <ViewFoot d={d} extra={`${d.library.counts.all} contents`} />
    </div>
  );
}