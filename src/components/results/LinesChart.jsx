import { useId, useMemo, useRef, useState } from "react";
import { useSize } from "@/hooks/use-size";
import { dayLabel } from "@/components/market/chart-path";
import { linesGeometry, short } from "@/components/results/lines-chart";
import LinesTip from "@/components/results/LinesTip";
import AgoPill, { ago } from "@/components/results/AgoPill";

// The left side of DataFast's crawlers card: one line per item, the focused one in full colour, the others faded.
// Every line draws from left to right in the same time, so they all land together when the tab changes.
export default function LinesChart({ series, from, pct, focus, fmt }) {
  const id = useId().replace(/:/g, "");
  const box = useRef(null);
  const size = useSize(box), W = Math.round(size?.width || 0), H = Math.round(size?.height || 0);
  const [hover, setHover] = useState(null);
  const g = useMemo(() => (W && H ? linesGeometry(W, H, series, pct) : null), [W, H, series, pct]);
  const iso = (i) => new Date(Date.parse(from) + i * 864e5).toISOString();
  const day = (i) => dayLabel(iso(i));
  const move = (e) => {
    const x = e.clientX - box.current.getBoundingClientRect().left;
    setHover(Math.min(g.n - 1, Math.max(0, Math.round(((x - g.gx0) / (g.gx1 - g.gx0)) * (g.n - 1)))));
  };
  const on = g && hover != null;
  const shown = focus ? series.filter((s) => s.k === focus) : series;
  const top = on ? Math.max(...shown.map((s) => s.vals[hover] ?? -1)) : -1;
  return (
    <div className="rs-ln" ref={box}>
      {g && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Daily evolution per item">
          <g className="rs-ln-t">
            {g.ticks.map((t) => <line key={t.y} x1={g.gx0} x2={g.gx1} y1={t.y} y2={t.y} strokeDasharray="3 3" />)}
            {g.ticks.map((t) => <text key={`v${t.y}`} x={g.gx0 - 8} y={t.y} textAnchor="end" dominantBaseline="central">{pct && t.v ? `${short(t.v)}%` : short(t.v)}</text>)}
            {g.xIdx.map((i) => <text key={i} x={g.X(i)} y={H - 8} textAnchor="middle">{day(i)}</text>)}
          </g>
          <defs><clipPath id={`c${id}`}><rect x="0" y="0" width={on ? g.X(hover) : W} height={H} /></clipPath></defs>
          {on && g.lines.map((l) => <path key={`r${l.k}`} className="rs-ln-rest" d={l.d} data-dim={(focus && focus !== l.k) || undefined} />)}
          <g clipPath={`url(#c${id})`}>
            {g.lines.map((l) => (
              <path key={l.k} className="rs-ln-l" d={l.d} pathLength="1" stroke={l.color} data-dim={(focus && focus !== l.k) || undefined} data-on={focus === l.k || undefined} />
            ))}
          </g>
          {on && <line className="rs-hc-guide" x1={g.X(hover)} x2={g.X(hover)} y1={g.top} y2={g.base} />}
          {on && shown.map((s) => s.vals[hover] != null && (
            <circle key={s.k} className="rs-hc-dot" cx={g.X(hover)} cy={g.Y(s.vals[hover])} r="3.5" fill={s.color} />
          ))}
          <rect x={g.gx0} y="0" width={g.gx1 - g.gx0} height={g.base} fill="transparent" className="rs-hc-hit" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} />
        </svg>
      )}
      {on && <AgoPill x={g.X(hover)} w={W} top={H - 19} label={ago(iso(hover))} />}
      <LinesTip anchor={box} open={!!on} series={shown} i={hover} day={on ? day(hover) : ""} x={on ? g.X(hover) : 0} y={on ? g.Y(Math.max(0, top)) : 0} fmt={fmt} />
    </div>
  );
}