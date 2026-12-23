import { useMemo, useState } from "react";
import { useResults, useSearchData } from "@/components/results/useResults";
import { googleStrip } from "@/components/results/strip-kpis";
import { gscMissing } from "@/components/results/format";
import { geoData } from "@/components/results/geo-data";
import { sampleSearch } from "@/components/results/sample-search";
import { sampleExtras } from "@/components/results/sample-google";
import { sourceTabs, placeTabs, pageTabs, techTabs } from "@/components/results/google-tabs";
import StripCard from "@/components/results/StripCard";
import GoogleChart from "@/components/results/GoogleChart";
import GeoCard from "@/components/results/GeoCard";
import DfCard from "@/components/results/DfCard";
import ResultsSkeleton from "@/components/results/ResultsSkeleton";
import ViewFoot from "@/components/results/ViewFoot";
import GoogleModes from "@/components/results/GoogleModes";

// Google Search: Search Console figures and their daily chart, then DataFast's four cards: sources, locations,
// pages and technology. `demo` fills every card with the demo dataset, whatever is connected.
export default function GoogleBoard({ demo = false }) {
  const q = useResults(), g = useSearchData();
  const [series, setSeries] = useState("clicks");
  const live = !demo && g.data?.connected && g.data.clicks != null;
  const sample = demo || (!live && !g.isLoading && !g.data?.connected && q.data?.sample);
  const d = useMemo(() => (q.data && demo ? { ...q.data, sample: true } : q.data), [q.data, demo]);
  const gd = useMemo(() => (sample && d ? sampleSearch(d) : g.data), [sample, d, g.data]);
  const extra = useMemo(() => (sample ? sampleExtras(gd) : null), [sample, gd]);
  if (!d) return <ResultsSkeleton error={q.error?.message} />;
  const loading = !demo && g.isLoading;
  const ok = live || sample, geo = geoData(d, demo ? null : g.data, loading);
  const none = gscMissing(g.data, loading);
  const data = ok ? gd : null;
  return (
    <div className="rs-view" data-busy={q.isFetching || (!demo && g.isFetching) || undefined}>
      <GoogleModes demo={demo} />
      <StripCard items={googleStrip(d, gd, loading)} series={series} onSeries={setSeries}>
        {ok || series === "found" || series === "resolved" ? <GoogleChart d={d} g={gd} series={series} /> : <p className="mk-empty">{none}</p>}
      </StripCard>
      <div className="mk-grid rs-grid rs-half">
        <DfCard label="Sources" initial={1} tabs={sourceTabs(data, d, extra).map((t) => (ok ? t : { ...t, rows: [], empty: none }))} />
        <GeoCard geo={geo} places={placeTabs(extra)} />
      </div>
      <div className="mk-grid rs-grid rs-half">
        <DfCard label="Pages" initial={1} tabs={pageTabs(data, extra).map((t) => (ok ? t : { ...t, rows: [], empty: none }))} />
        <DfCard label="Technology" tabs={techTabs(geo, extra)} />
      </div>
      <ViewFoot d={d} extra={demo ? "Demo data · Google Search Console" : live ? `Search Console · ${gd.site}` : "Google Search Console"} />
    </div>
  );
}