import { num } from "@/components/results/format";
import { V, O } from "@/components/results/landing-chart";
import ChartTip, { TipRow } from "@/components/results/ChartTip";
import AgentGlyph from "@/components/results/agent-glyph";
import { aiLogo } from "@/components/market/ai-logo";

const value = (s, v) => (v == null ? "–" : s.fmt ? s.fmt(v) : s.pct ? `${Math.round(v)}%` : s.dec != null ? `${v.toFixed(1)}${s.dec}` : num(v));
// change of a count against the day before that has a value
function change(s, i) {
  if (!s.raw || s.vals[i] == null) return null;
  let j = i - 1; while (j >= 0 && s.vals[j] == null) j--;
  return j >= 0 && s.vals[j] ? ((s.vals[i] - s.vals[j]) / s.vals[j]) * 100 : null;
}

// The head chart's window: the day, the curve, the previous period, the bars, then what shipped or happened that day.
export default function HeroTip({ anchor, open, s, i, day, x, y, events }) {
  return (
    <ChartTip anchor={anchor} open={open} x={x} y={y}>
      {open && (
        <>
          <p className="ctip__h">{day}</p>
          <TipRow color={V} name={s.label} value={value(s, s.vals[i])} change={change(s, i)} />
          {s.ghost && <TipRow dash name="Previous period" value={num(s.ghost[i])} />}
          <TipRow color={O} name={s.barLabel} value={num(s.bars[i])} />
          {events.length > 0 && (
            <div className="ctip__ev">
              {events.map((e) => (
                <p key={e.id} className="ctip__e">
                  {e.agent ? <svg viewBox="-7 -7 14 14" aria-hidden="true"><AgentGlyph k={e.agent} size={14} /></svg> : <img src={aiLogo(e.disc || e.icon, true)} alt="" />}
                  <span>{e.title}</span>
                </p>
              ))}
            </div>
          )}
        </>
      )}
    </ChartTip>
  );
}