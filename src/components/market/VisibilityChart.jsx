import { useId, useRef, useState } from "react";
import { dayLabel, monotone } from "@/components/market/chart-path";
import ChartMarker from "@/components/market/ChartMarker";
import ChartTip, { TipRow } from "@/components/results/ChartTip";
import AgoPill, { ago } from "@/components/results/AgoPill";

// The landing "Live AI" miniature: one lavender curve bleeding edge to edge, soft gradient below, no axis clutter.
// The curve always spans the full width: first observed day on the left edge, last one on the right edge.
// Same proportions as the landing miniature (228×108): the wave fills the height instead of sitting far below.
const W = 800, H = 360, TOP = 18, BASE = 328, END = 14;

// rolling mean so daily noise reads as the landing's smooth waves (the KPI keeps the raw numbers)
const smooth = (pts, half) => pts.map((p, j) => {
  const win = pts.slice(Math.max(0, j - half), j + half + 1);
  return { ...p, s: win.reduce((a, b) => a + b.v, 0) / win.length };
});

export default function VisibilityChart({ points, markers, days, day0 }) {
  const id = useId().replace(/:/g, "");
  const box = useRef(null);
  const [hover, setHover] = useState(null);
  const pts = smooth(points, days <= 30 ? 1 : 3);
  const i0 = pts[0].i, i1 = pts.at(-1).i;
  const lo = Math.min(...pts.map((p) => p.s)), hi = Math.max(...pts.map((p) => p.s));
  const pad = Math.max(2, (hi - lo) * 0.08), min = Math.max(0, lo - pad), max = Math.min(100, hi + pad) || 1;
  const x = (i) => ((i - i0) / Math.max(1, i1 - i0)) * (W - END);
  const y = (v) => BASE - ((v - min) / Math.max(1, max - min)) * (BASE - TOP);
  const xy = pts.map((p) => [x(p.i), y(p.s)]);
  const ly = xy.at(-1)[1].toFixed(2);
  const line = `M${xy[0][0]},${xy[0][1].toFixed(2)}${monotone(xy).join("")}L${W},${ly}`;
  const area = `${line}L${W},${H}L0,${H}Z`;
  const date = (i) => dayLabel(new Date(Date.parse(day0) + i * 864e5).toISOString());
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(i0 + r * (i1 - i0)));
  const at = (i) => pts.reduce((b, p) => (Math.abs(p.i - i) < Math.abs(b.i - i) ? p : b), pts[0]);

  const move = (e) => {
    const r = box.current.getBoundingClientRect();
    setHover(at(i0 + ((e.clientX - r.left) / (r.width * (1 - END / W))) * (i1 - i0)));
  };
  const hp = hover && [x(hover.i), y(hover.s)];

  return (
    <div className="mk-chart-box" ref={box} onPointerMove={move} onPointerLeave={() => setHover(null)}>
      <svg className="mk-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="AI visibility over the period">
        <defs>
          {/* the landing "Live AI" gradient, stop for stop */}
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".05" stopColor="#b8a9ff" stopOpacity=".3" />
            <stop offset=".95" stopColor="#b8a9ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* after the hovered day: the blur and the curve turn grey, the markers fade */}
        <defs><clipPath id={`c${id}`}><rect x="0" y="0" width={hp ? hp[0] : W} height={H} /></clipPath></defs>
        <path className="mk-chart-area" d={area} fill={`url(#g${id})`} clipPath={`url(#c${id})`} />
        {hp && <path className="mk-chart-rest" d={line} />}
        <path className="mk-chart-line" d={line} pathLength="1" clipPath={`url(#c${id})`} />
        {hp && <line className="mk-chart-cross" x1={hp[0]} x2={hp[0]} y1="0" y2={H} />}
        {markers.map((m, k) => { const p = at(m.i); return <ChartMarker key={k} m={m} cx={x(p.i)} cy={y(p.s)} off={!!hover && p.i > hover.i} />; })}
        {hp && <circle className="mk-chart-dot" cx={hp[0]} cy={hp[1]} r="4" />}
      </svg>
      <div className="mk-chart-x" aria-hidden="true">{ticks.map((i, k) => <span key={k}>{date(i)}</span>)}</div>
      {hover && <AgoPill x={(hp[0] / W) * (box.current?.clientWidth || W)} w={box.current?.clientWidth || W} top={(box.current?.clientHeight || H) - 24} label={ago(new Date(Date.parse(day0) + hover.i * 864e5).toISOString())} />}
      <ChartTip anchor={box} open={!!hover} x={hp ? (hp[0] / W) * (box.current?.clientWidth || W) : 0} y={hp ? (hp[1] / H) * (box.current?.querySelector("svg")?.clientHeight || H) : 0}>
        {hover && <><p className="ctip__h">{date(hover.i)}</p><TipRow color="#b8a9ff" name="AI visibility" value={`${Math.round(hover.v)}%`} /></>}
      </ChartTip>
    </div>
  );
}