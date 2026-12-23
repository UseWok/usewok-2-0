import { useState } from "react";
import AgentGlyph from "@/components/results/agent-glyph";

// Home's markers on the curve: a 20px white disc with a hairline ring, holding the assistant's logo (12px) or the
// agent's own mark. Discs closer than one disc merge into a pile of up to 3 (the rest counted), each cut out of the
// previous one. Every disc is a button with the same press as the top row; on hover, piles in the greyed part fade.
export default function ChartMarks({ marks, hover, onMove }) {
  const [hit, setHit] = useState(null);
  const pick = (l) => { setHit(null); requestAnimationFrame(() => setHit(l.id)); };
  return marks.map((m) => (
    <g key={m.k} className="rs-hc-mk" data-off={(hover != null && m.i > hover) || undefined} style={{ "--k": m.k }}>
      {m.logos.map((l, j) => (
        <g key={l.id} transform={`translate(${l.cx} ${l.cy})`}>
          <g className="rs-hc-logo" data-agent={l.agent || undefined} role="button" tabIndex={0} aria-label={l.title} data-hit={hit === l.id || undefined}
            onPointerMove={onMove} onClick={() => pick(l)} onAnimationEnd={(e) => { if (e.animationName === "rs-hc-tap") setHit(null); }}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(l); } }}>
            <title>{l.title}</title>
            {j > 0 && <circle className="rs-hc-gap" r="11.75" />}
            <circle className="rs-hc-disc" r="10" />
            {l.agent ? <AgentGlyph k={l.agent} /> : <image href={l.disc} x="-6" y="-6" width="12" height="12" preserveAspectRatio="xMidYMid meet" />}
            <circle className="rs-hc-ring" r="9.75" />
          </g>
        </g>
      ))}
      {m.more > 0 && (
        <g className="rs-hc-more" onPointerMove={onMove}>
          <rect x={m.mx} y={m.my - 7} width="18" height="14" rx="7" />
          <text x={m.mx + 9} y={m.my} textAnchor="middle" dominantBaseline="central">+{m.more}</text>
        </g>
      )}
    </g>
  ));
}