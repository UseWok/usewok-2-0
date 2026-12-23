import { useId, useMemo, useRef } from "react";
import { useSize } from "@/hooks/use-size";
import { curve, barPath, V, O } from "@/components/results/landing-chart";
import AgentMark from "@/components/team/AgentMark";

function geom(W, v, H) {
  const n = v.labels.length, x0 = 34, x1 = W - 10, base = H - 26, top = 44, step = (x1 - x0) / n;
  const X = (i) => x0 + step / 2 + i * step;
  const all = [...v.line, ...(v.forecast || []), v.target || 0].filter((x) => x != null);
  const max = Math.min(100, Math.ceil((Math.max(...all) * 1.12) / 10) * 10), Y = (x) => base - ((base - top) * x) / max;
  const pts = v.line.map((x, i) => (x == null ? null : [X(i), Y(x)])).filter(Boolean), C = curve(pts);
  const fc = (v.forecast || []).map((x, i) => (x == null ? null : [X(i), Y(x)])).filter(Boolean);
  const bmax = Math.max(1, ...(v.bars || [])), bw = step * 0.5;
  return {
    X, base, step, top, x0, x1, line: C.d, end: pts.at(-1),
    area: pts.length ? `${C.d}L${pts.at(-1)[0]},${base}L${pts[0][0]},${base}Z` : "",
    fc: fc.length > 1 ? curve(fc).d : "", ty: v.target ? Y(v.target) : null,
    guides: [0.25, 0.5, 0.75, 1].map((k) => ({ y: Y(max * k), v: Math.round(max * k) })),
    bars: (v.bars || []).map((b, i) => (b ? { i, d: barPath(X(i) - bw / 2, base - ((base - top) * 0.45 * b) / bmax, bw, base, Math.min(4, bw / 2)) } : null)).filter(Boolean),
    marks: (v.marks || []).map((m) => ({ ...m, cx: X(m.i), cy: C.at(X(m.i)) ?? base })),
  };
}

// The landing chart's language at strategy size: dashed guides, orange bars, the violet curve over its soft blur, a
// dashed forecast, the target line, and the contents as square tiles on a stem down to the curve.
export default function TrendViz({ v, h }) {
  const id = useId().replace(/:/g, ""), box = useRef(null), H = h || v.h || 260;
  const W = Math.round(useSize(box)?.width || 0);
  const g = useMemo(() => (W ? geom(W, v, H) : null), [W, v, H]);
  return (
    <div className="tm-tv" ref={box} style={{ height: H }}>
      {g && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={v.title}>
          <defs><linearGradient id={`t${id}`} x1="0" y1="0" x2="0" y2="1">{[[0, 0.5], [0.2, 0.25], [0.4, 0.1], [0.5, 0.05], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor={V} stopOpacity={a} />)}</linearGradient></defs>
          <g className="tm-tv-g">
            {g.guides.map((l) => <g key={l.y}><line x1={g.x0} x2={g.x1} y1={l.y} y2={l.y} /><text x={g.x0 - 8} y={l.y} textAnchor="end" dominantBaseline="central">{l.v}%</text></g>)}
            <line x1={g.x0} x2={g.x1} y1={g.base} y2={g.base} />
            {v.labels.map((t, i) => (i % 3 === 0 ? <text key={i} x={g.X(i)} y={g.base + 18} textAnchor="middle">{t}</text> : null))}
          </g>
          {g.bars.map((b) => <path key={b.i} className="tm-tv-bar" style={{ "--k": b.i }} d={b.d} fill={O} />)}
          {g.area && <path className="tm-tv-area" d={g.area} fill={`url(#t${id})`} fillOpacity="0.55" />}
          {g.line && <path className="tm-tv-line" d={g.line} pathLength="1" stroke={V} />}
          {g.fc && <path className="tm-tv-fc" d={g.fc} stroke={V} />}
          {g.ty != null && <g className="tm-tv-tg"><line x1={g.x0} x2={g.x1} y1={g.ty} y2={g.ty} /><rect x={g.x1 - 74} y={g.ty - 11} width="74" height="22" rx="11" /><text x={g.x1 - 37} y={g.ty} textAnchor="middle" dominantBaseline="central">Target {v.target}%</text></g>}
          {g.end && <><circle cx={g.end[0]} cy={g.end[1]} r="2" fill={V} /><circle className="tm-tv-end" cx={g.end[0]} cy={g.end[1]} r="4" fill={V} /></>}
          {g.marks.map((m, k) => (
            <g key={k} className="tm-tv-mk" style={{ "--k": k }}>
              <title>{m.label}</title>
              <line className="tm-tv-stem" x1={m.cx} x2={m.cx} y1="30" y2={m.cy} />
              <rect className="tm-tv-sq" x={m.cx - 11} y="8" width="22" height="22" rx="5" />
              <AgentMark k={m.agent} size={13} x={m.cx - 6.5} y={12.5} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}