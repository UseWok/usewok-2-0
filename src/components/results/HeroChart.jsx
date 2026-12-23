import { useId, useMemo, useRef, useState } from "react";
import { useSize } from "@/hooks/use-size";
import { dayLabel } from "@/components/market/chart-path";
import { heroSeries } from "@/components/results/hero-chart";
import { landing, V, O, barPath, outlinePath } from "@/components/results/landing-chart";
import HeroTip from "@/components/results/HeroTip";
import ChartMarks from "@/components/results/ChartMarks";
import ChartTiles from "@/components/results/ChartTiles";
import AgoPill, { ago } from "@/components/results/AgoPill";

const fmt = (v) => (v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(Math.round(v * 10) / 10));
const NONE = [];

// DataFast's head chart in real pixels. Paint order: guides, the orange bars, the violet blur over them, the curve,
// then Home's disc markers over everything. On hover the curve, the bars and the markers after the hovered day turn
// grey or fade, the window glides beside the point and the "N days ago" pill sits on the dates.
export default function HeroChart({ d, series, markers = NONE, rows, from, spec }) {
  const id = useId().replace(/:/g, "");
  const box = useRef(null);
  const W = Math.round(useSize(box)?.width || 0), H = W < 640 ? 336 : 400;
  const [hover, setHover] = useState(null);
  const s = useMemo(() => heroSeries(rows || d.ai.daily, series, d.days, spec), [d, series, rows, spec]);
  const g = useMemo(() => (W ? landing(W, H, s, markers) : null), [W, H, s, markers]);
  const iso = (i) => new Date(Date.parse(from || d.from) + i * 864e5).toISOString();
  const day = (i) => dayLabel(iso(i));
  const move = (e) => {
    const x = e.clientX - box.current.getBoundingClientRect().left;
    setHover(Math.min(g.n - 1, Math.max(0, Math.floor((x - g.gx0) / g.step))));
  };
  const on = g && hover != null;
  const hy = on ? (s.vals[hover] != null ? g.Y(s.vals[hover]) : g.lineAt(hover) ?? g.base) : 0;
  const cut = on ? g.X(hover) : W;
  const greyEnd = on && cut < g.end?.[0];
  const glow = g?.line ? g.line + (g.carry ? g.carry.slice(g.carry.indexOf("L")) : "") : "";
  const events = on ? [...g.marks.flatMap((m) => m.items), ...g.tiles.flatMap((t) => t.items)].filter((t) => t.i === hover) : NONE;

  return (
    <div className="rs-hc">
      <div className="rs-hc-box" ref={box} style={{ height: H }}>
        {g && (
          <svg className="rs-hc-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${s.label} and ${s.barLabel.toLowerCase()} per day`}>
            <defs>
              <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
                {[[0, 0.4], [0.2, 0.19], [0.4, 0.07], [0.5, 0.035], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor={V} stopOpacity={a} />)}
              </linearGradient>
              <clipPath id={`c${id}`}><rect className="rs-hc-clip" x="0" y="-1000" width={cut} height="10000" /></clipPath>
              {g.area && <clipPath id={`u${id}`}><path d={g.area} /></clipPath>}
              <filter id={`f${id}`} x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation={H * 0.06} /></filter>
            </defs>
            <g className="rs-hc-t">
              <g className="rs-hc-grid">
                {g.guides.map((y) => <line key={y} x1={g.gx0} x2={g.gx1} y1={y} y2={y} strokeDasharray="3 3" />)}
                <line x1={g.gx0} x2={g.gx1} y1={g.base} y2={g.base} strokeDasharray="3 3" />
              </g>
              <line className="rs-hc-axis" x1={g.gx0} x2={g.gx1} y1={g.base} y2={g.base} />
              {g.yLabels.map((l) => <text key={l.y} x={g.gx0 - 8} y={l.y} textAnchor="end" dominantBaseline="central">{s.pct && !s.fmt && l.v ? `${fmt(l.v)}%` : fmt(l.v)}</text>)}
              {g.rLabels.map((l) => <text key={l.y} x={g.gx1 + 8} y={l.y} dominantBaseline="central">{fmt(l.v)}</text>)}
              {g.xIdx.map((i) => <text key={i} x={g.X(i)} y={g.base + 20} textAnchor="middle">{day(i)}</text>)}
            </g>
            {on && <line className="rs-hc-guide" x1={g.X(hover)} x2={g.X(hover)} y1={8} y2={g.base} />}
            {/* the violet curve and its blur stay behind the orange bars; the blur never depends on the hover, and a soft
                band hugs the curve so it stays visible wherever the curve sits, low or high */}
            {g.area && <path key={`a${series}`} className="rs-hc-area" d={g.area} fill={`url(#g${id})`} fillOpacity="0.48" />}
            {g.area && <g className="rs-hc-area" clipPath={`url(#u${id})`}><path key={`w${series}`} d={glow} fill="none" stroke={V} strokeWidth={H * 0.12} strokeOpacity="0.14" filter={`url(#f${id})`} /></g>}
            {g.ghost && <path className="rs-hc-ghost" d={g.ghost} />}
            {g.line && on && <path className="rs-hc-rest" d={g.line} />}
            {g.line && <path key={`l${series}`} className="rs-hc-line" d={g.line} pathLength="1" stroke={V} clipPath={`url(#c${id})`} />}
            {g.carry && <path className="rs-hc-carry" d={g.carry} stroke={greyEnd ? "#70757f" : V} strokeOpacity={greyEnd ? 0.36 : 1} strokeDasharray="4 8" />}
            {g.bars.map((b) => {
              const after = (on && b.i > hover) || undefined;
              return b.pending ? (
                <g key={b.i} className="rs-hc-pend" data-after={after}><path className="rs-hc-cut" d={barPath(b.x, b.y, g.bw, g.base, g.r)} /><g opacity=".75"><path d={barPath(b.x, b.y, g.bw, g.base, g.r)} fill={O} fillOpacity=".25" /><path d={outlinePath(b.x, b.y, g.bw, g.base, g.r)} fill="none" stroke={O} strokeWidth="1.5" strokeDasharray="3,2" opacity=".6" /></g></g>
              ) : <path key={`${series}${b.i}`} className="rs-hc-bar" data-after={after} style={{ "--k": b.i }} d={barPath(b.x, b.y, g.bw, g.base, g.r)} fill={O} />;
            })}
            {g.end && <><circle cx={g.end[0]} cy={g.end[1]} r="2" fill={greyEnd ? "#70757f" : V} /><circle className="rs-hc-end" cx={g.end[0]} cy={g.end[1]} r="4" fill={greyEnd ? "#70757f" : V} opacity={greyEnd ? 0.36 : undefined} /></>}
            {on && <circle className="rs-hc-dot" cx={g.X(hover)} cy={hy} r="4.5" fill={V} />}
            <rect x={g.gx0} y="0" width={g.gx1 - g.gx0} height={g.base} fill="transparent" className="rs-hc-hit" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} />
            <ChartMarks marks={g.marks} hover={hover} onMove={move} />
            <ChartTiles tiles={g.tiles} hover={hover} id={id} onMove={move} />
          </svg>
        )}
        {on && <AgoPill x={g.X(hover)} w={W} top={g.base + 9} label={ago(iso(hover))} />}
      </div>
      <HeroTip anchor={box} open={!!on} s={s} i={hover} day={on ? day(hover) : ""} x={on ? g.X(hover) : 0} y={hy} events={events} />
    </div>
  );
}