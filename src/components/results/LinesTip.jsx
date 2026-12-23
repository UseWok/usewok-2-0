import ChartTip, { TipRow } from "@/components/results/ChartTip";

// The multi-line chart's window: the day, then every item of that day, highest first.
export default function LinesTip({ anchor, open, series, i, day, x, y, fmt }) {
  const rows = open ? series.filter((s) => s.vals[i] != null).sort((a, b) => b.vals[i] - a.vals[i]).slice(0, 7) : [];
  return (
    <ChartTip anchor={anchor} open={open} x={x} y={y}>
      {open && (
        <>
          <p className="ctip__h">{day}</p>
          {rows.length ? rows.map((s) => <TipRow key={s.k} color={s.color} name={s.label} value={fmt(s.vals[i])} />) : <TipRow name="No data that day" value="" />}
        </>
      )}
    </ChartTip>
  );
}