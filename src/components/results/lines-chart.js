import { ceilNice, curve } from "@/components/results/landing-chart";

// DataFast's multi-line chart (the crawlers card): 1.5px brand-coloured lines, four even steps on the left axis
// (0, ¼, ½, ¾, top), dashed guides, about six dates below. Real pixels, so labels stay 11px at any size.
export function linesGeometry(W, H, series, pct) {
  const n = Math.max(0, ...series.map((s) => s.vals.length)), gx0 = 36, gx1 = W - 14, top = 10, base = H - 26;
  const hi = Math.max(0, ...series.flatMap((s) => s.vals.filter((v) => v != null)));
  let vmax = ceilNice(hi * 1.04);
  if (pct) vmax = Math.min(100, Math.max(4, Math.ceil(hi / 20) * 20 || 20));
  const X = (i) => (n <= 1 ? (gx0 + gx1) / 2 : gx0 + (i * (gx1 - gx0)) / (n - 1));
  const Y = (v) => base - ((base - top) * v) / vmax;
  const ticks = [0, 1, 2, 3, 4].map((k) => ({ v: (vmax * k) / 4, y: Y((vmax * k) / 4) }));
  const every = Math.max(1, Math.ceil(n / 6));
  const xIdx = []; for (let i = 0; i < n; i += every) xIdx.push(i);
  const lines = series.map((s) => {
    const pts = []; s.vals.forEach((v, i) => { if (v != null) pts.push([X(i), Y(v)]); });
    return { k: s.k, color: s.color, d: curve(pts).d };
  });
  return { n, gx0, gx1, top, base, X, Y, ticks, xIdx, lines };
}

export const short = (v) => (v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(Math.round(v * 10) / 10));