import { useMemo, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import DfRows from "@/components/results/DfRows";
import DonutChart from "@/components/results/DonutChart";
import "@/styles/results-cards.css";

const METRICS = { clicks: "Clicks", impressions: "Impressions" };

// DataFast's dashboard card: sliding tabs on the left, the measure switch on the right, a 24rem body.
// tabs: [{ key, label, rows, empty, donut?, render?({ metric }) }]; initial: the tab open by default.
export default function DfCard({ label, tabs, initial = 0 }) {
  const [t, setT] = useState(initial);
  const [metric, setMetric] = useState("clicks");
  const tab = tabs[t];
  const rows = useMemo(() => (tab.rows || []).filter((r) => (r[metric] || 0) > 0).sort((a, b) => b[metric] - a[metric]), [tab, metric]);
  return (
    <section className="mk-card rs-rank df-card" aria-label={label}>
      <header className="rs-rank-hd">
        <div className="df-tabs" role="tablist" aria-label={label}>
          {tabs.map((x, k) => (
            <button key={x.key} type="button" role="tab" aria-selected={k === t} className="df-tab" onClick={() => setT(k)}>
              {k === t && <span className="df-tab-ind" />}<span>{x.label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="rs-rank-m rs-geo-m" onClick={() => setMetric(metric === "clicks" ? "impressions" : "clicks")}>
          {METRICS[metric]}<ChevronsUpDown aria-hidden="true" />
        </button>
      </header>
      <div className="df-body" key={`${tab.key}${metric}`}>
        {tab.render ? tab.render({ metric, rows })
          : !rows.length ? <p className="mk-empty">{tab.empty}</p>
          : tab.donut ? <DonutChart rows={rows} metric={metric} />
          : <DfRows rows={rows} metric={metric} />}
      </div>
    </section>
  );
}