import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMarket } from "@/lib/market-fns";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import MarketBar from "@/components/market/MarketBar";
import VisibilityCard from "@/components/market/VisibilityCard";
import PlatformsCard from "@/components/market/PlatformsCard";
import DemandCard from "@/components/market/DemandCard";
import SourcesCard from "@/components/market/SourcesCard";
import ComparisonCard from "@/components/market/ComparisonCard";
import GapsCard from "@/components/market/GapsCard";
import MarketSkeleton from "@/components/market/MarketSkeleton";
import marketCss from "@/styles/market.css?url";

export const Route = createFileRoute("/workspace/market")({
  validateSearch: (s) => ({
    days: s.days === 90 || s.days === "90" ? 90 : undefined,
    focus: typeof s.focus === "string" && s.focus.length <= 120 ? s.focus : undefined,
  }),
  head: () => ({ meta: [{ title: "Market · UseWok" }], links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" }, { rel: "stylesheet", href: marketCss }] }),
  component: MarketPage,
});

function MarketPage() {
  const { current } = useWs2();
  const search = Route.useSearch();
  const days = search.days || 30;
  const navigate = useNavigate({ from: Route.fullPath });
  const fetchMarket = useServerFn(getMarket);
  const ws = current?.id;
  const q = useQuery({
    queryKey: ["mk", ws, search.focus || "", days], enabled: !!ws, staleTime: 5 * 60e3, placeholderData: keepPreviousData,
    queryFn: () => fetchMarket({ data: { ws, focus: search.focus, days } }),
  });
  const set = (patch) => navigate({ search: (s) => ({ ...s, ...patch }), replace: true });
  const data = q.data;

  if (!data) return <MarketSkeleton error={q.error?.message} />;
  const isBrand = data.focus === data.brand;
  return (
    <div className="mk" data-busy={q.isFetching || undefined}>
      <h1 className="sr-only">Market</h1>
      <MarketBar ws={ws} data={data} onPick={(d) => set({ focus: d && d !== data.brand ? d : undefined })} />
      <div className="mk-grid">
        <VisibilityCard data={data} days={days} setDays={(d) => set({ days: d === 90 ? 90 : undefined })} isBrand={isBrand} />
        <PlatformsCard platforms={data.platforms} />
        <DemandCard ws={ws} topics={data.gaps.length ? data.gaps.map((g) => g.prompt) : data.topics} />
        <SourcesCard sources={data.sources} />
      </div>
      <ComparisonCard rows={data.comparison} focus={data.focus} />
      <GapsCard gaps={data.gaps} focus={data.focus} />
      <p className="mk-foot">
        Across monitored AI answers · {data.scope.language} · {data.scope.market} · Last {days} days
      </p>
    </div>
  );
}