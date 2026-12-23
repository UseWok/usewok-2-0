import * as Popover from "@radix-ui/react-popover";
import { Info } from "lucide-react";
import VisibilityChart from "@/components/market/VisibilityChart";
import { Card, Delta, Empty } from "@/components/market/parts";
import { dayLabel } from "@/components/market/chart-path";

function Scope({ scope, days }) {
  const rows = [
    ["Period", `${dayLabel(scope.from)} – ${dayLabel(scope.to)} · ${days} days`],
    ["Market", scope.market], ["Language", scope.language],
    ["Engines", scope.engines.join(", ") || "–"], ["Observations", `${scope.observations.toLocaleString("en-US")} valid answers`],
  ];
  return (
    <Popover.Root>
      <Popover.Trigger className="mk-ghost" aria-label="Data scope"><Info aria-hidden="true" /></Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className="ws2-menu mk-pop" side="bottom" align="end" sideOffset={6}>
          <dl className="mk-scope-list">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default function VisibilityCard({ data, days, setDays, isBrand }) {
  const { headline, series, scope } = data;
  return (
    <Card
      className="mk-vis"
      title="AI Visibility"
      sub={isBrand ? "Your brand’s presence across monitored AI answers" : `${data.focus}’s presence across monitored AI answers`}
      aside={
        <div className="mk-tools">
          <Scope scope={scope} days={days} />
          <div className="mk-seg" role="group" aria-label="Period">
            {[30, 90].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{d}d</button>)}
          </div>
        </div>
      }
    >
      <div className="mk-kpi"><strong>{headline.v == null ? "–" : `${Math.round(headline.v)} %`}</strong><Delta v={headline.d} unit=" points" /></div>
      {series.points.length > 1
        ? <div className="mk-bleed"><VisibilityChart key={`${days}${data.focus}`} points={series.points} markers={series.markers} days={days} day0={data.day0} /></div>
        : <Empty>No AI answers observed on this period yet.</Empty>}
    </Card>
  );
}