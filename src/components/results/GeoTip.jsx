import { num } from "@/components/results/format";
import ChartTip, { TipRow } from "@/components/results/ChartTip";

// The map's window, beside the hovered country.
export default function GeoTip({ anchor, on, c, row, total, metric }) {
  const open = !!(on && c);
  const v = row?.[metric] || 0;
  return (
    <ChartTip anchor={anchor} open={open} x={on?.x || 0} y={on?.y || 0}>
      {open && (
        <>
          <p className="ctip__h">{c.a2 && <img className="ctip__flag" src={`https://flagcdn.com/w40/${c.a2}.png`} alt="" width="14" height="10" />}{c.name}</p>
          {row ? (
            <>
              <TipRow color="#a594ff" name="Clicks" value={num(row.clicks)} />
              <TipRow color="#e78468" name="Impressions" value={num(row.impressions)} />
              <TipRow name={`Share of ${metric}`} value={total ? `${((v / total) * 100).toFixed(1)}%` : "–"} />
            </>
          ) : <TipRow name={`No ${metric} on this period`} value="" />}
        </>
      )}
    </ChartTip>
  );
}