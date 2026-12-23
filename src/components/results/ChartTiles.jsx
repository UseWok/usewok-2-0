import { useState } from "react";

// logos that are a bare glyph (no background of their own): drawn small, centred on the white tile
const BARE = /bluesky/;

// The landing chart's top row (tt-home-impact.js): each content as its platform's logo in a 20px square with 4px
// corners and a hairline ring, one grey stem per day down to the curve. A day's contents pile up, each one cut out of
// the previous by a ring of the card's colour, the rest counted. Every logo is a button: a press sinks it, then it
// springs back with a soft halo. After the hovered day they fade out.
export default function ChartTiles({ tiles, hover, id, onMove, onPick }) {
  const [hit, setHit] = useState(null);
  if (!tiles?.length) return null;
  const pick = (m) => { setHit(null); requestAnimationFrame(() => setHit(m.id)); onPick?.(m); };
  return (
    <g className="rs-hc-tiles">
      {tiles.map((t) => (
        <g key={t.i} className="rs-hc-tl" data-off={(hover != null && t.i > hover) || undefined} style={{ "--k": t.i }}>
          <line className="rs-hc-stem" x1={t.cx} x2={t.cx} y1="28" y2={t.end} />
          {t.items.map((m, j) => {
            const cl = `${id}t${t.i}_${j}`;
            return (
              <g key={m.id} className="rs-hc-sqg" role="button" tabIndex={0} aria-label={m.title} data-hit={hit === m.id || undefined}
                onPointerMove={onMove} onClick={() => pick(m)} onAnimationEnd={(e) => { if (e.animationName === "rs-hc-tap") setHit(null); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(m); } }}>
                <title>{m.title}</title>
                <clipPath id={cl}><rect x={m.lx} y="8" width="20" height="20" rx="4" /></clipPath>
                {m.cut && <rect className="rs-hc-cutr" x={m.lx - 1.75} y="6.25" width="23.5" height="23.5" rx="5.5" />}
                <rect className="rs-hc-sq" x={m.lx} y="8" width="20" height="20" rx="4" />
                {BARE.test(m.icon)
                  ? <image href={m.icon} x={m.lx + 3.5} y="11.5" width="13" height="13" preserveAspectRatio="xMidYMid meet" />
                  : <image href={m.icon} x={m.lx} y="8" width="20" height="20" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${cl})`} />}
                <rect className="rs-hc-sqr" x={m.lx + 0.25} y="8.25" width="19.5" height="19.5" rx="3.75" />
              </g>
            );
          })}
          {t.more > 0 && (
            <g className="rs-hc-more" onPointerMove={onMove}>
              <rect x={t.mx} y="11" width="20" height="14" rx="7" />
              <text x={t.mx + 10} y="18" textAnchor="middle" dominantBaseline="central">+{t.more}</text>
            </g>
          )}
        </g>
      ))}
    </g>
  );
}