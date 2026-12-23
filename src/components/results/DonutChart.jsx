import { useState } from "react";
import { num } from "@/components/results/format";

const R = 74, C = 2 * Math.PI * R, GAP = 7;

// The Channel tab: one ring of rounded segments joined by small gaps that sweep in together, the hovered segment
// lifting while the others fade, its share in the centre; the legend rows beside it work the same way.
export default function DonutChart({ rows, metric }) {
  const [on, setOn] = useState(null);
  const total = rows.reduce((s, r) => s + (r[metric] || 0), 0) || 1;
  let acc = 0;
  const segs = rows.map((r) => {
    const len = ((r[metric] || 0) / total) * C, seg = { ...r, len: Math.max(0.5, len - GAP), off: acc + GAP / 2 };
    acc += len;
    return seg;
  });
  const cur = segs.find((s) => s.key === on);
  return (
    <div className="df-donut">
      <div className="df-donut-ring">
        <svg viewBox="0 0 200 200" role="img" aria-label="Share of each channel">
          <circle className="df-donut-track" cx="100" cy="100" r={R} />
          <g transform="rotate(-90 100 100)">
            {segs.map((s, k) => (
              <circle key={s.key} className="df-donut-seg" cx="100" cy="100" r={R} stroke={s.color} data-dim={(on && on !== s.key) || undefined} data-on={on === s.key || undefined}
                style={{ "--len": s.len, "--C": C, "--k": k, strokeDasharray: `${s.len} ${C}`, strokeDashoffset: -s.off }}
                onPointerEnter={() => setOn(s.key)} onPointerLeave={() => setOn(null)} />
            ))}
          </g>
        </svg>
        <div className="df-donut-c" aria-live="polite">
          <b>{cur ? `${Math.round(((cur[metric] || 0) / total) * 100)}%` : num(total)}</b>
          <span>{cur ? cur.label : metric === "clicks" ? "Clicks" : "Impressions"}</span>
        </div>
      </div>
      <ul className="df-donut-lg">
        {segs.map((s) => (
          <li key={s.key} data-dim={(on && on !== s.key) || undefined} onPointerEnter={() => setOn(s.key)} onPointerLeave={() => setOn(null)}>
            <i style={{ background: s.color }} /><span>{s.label}</span>
            <span className="df-v"><small>{Math.round(((s[metric] || 0) / total) * 100)}%</small><b>{num(s[metric])}</b></span>
          </li>
        ))}
      </ul>
    </div>
  );
}