import { useMemo, useState } from "react";
import KpiStrip from "@/components/results/KpiStrip";
import HeroChart from "@/components/results/HeroChart";
import { heroMarkers } from "@/components/results/hero-chart";
import { useWs2 } from "@/components/ws2/Ws2Provider";

// One card: the figures on top, the chart of the selected one below (DataFast's dashboard head).
export default function ResultsHero({ d, items }) {
  const [series, setSeries] = useState("v");
  const { dark } = useWs2();
  const markers = useMemo(() => heroMarkers(d, dark), [d, dark]);
  return (
    <section className="mk-card rs-hero">
      <KpiStrip items={items} series={series} onSeries={setSeries} />
      {d.ai.observations ? <HeroChart d={d} series={series} markers={markers} /> : <p className="mk-empty">No AI answer stored on this period yet.</p>}
    </section>
  );
}