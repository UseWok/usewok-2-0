// Monotone cubic curve (same shape as the landing chart): one cubic segment per pair of points, never overshooting.
const sign = (x) => (x < 0 ? -1 : 1);
function slope3(p0, p1, p2) {
  const h0 = p1[0] - p0[0], h1 = p2[0] - p1[0];
  const s0 = (p1[1] - p0[1]) / h0, s1 = (p2[1] - p1[1]) / h1, p = (s0 * h1 + s1 * h0) / (h0 + h1);
  return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
}
const slope2 = (p0, p1, t) => { const h = p1[0] - p0[0]; return h ? (3 * (p1[1] - p0[1]) / h - t) / 2 : t; };
const f = (n) => n.toFixed(2);

/** Cubic segments ("C…") joining the points; the path starts with `M${points[0]}`. */
export function monotone(pts) {
  const n = pts.length;
  if (n < 2) return [];
  const t = new Array(n).fill(0);
  if (n === 2) t[0] = t[1] = (pts[1][1] - pts[0][1]) / (pts[1][0] - pts[0][0]);
  else {
    for (let i = 1; i < n - 1; i++) t[i] = slope3(pts[i - 1], pts[i], pts[i + 1]);
    t[0] = slope2(pts[0], pts[1], t[1]);
    t[n - 1] = slope2(pts[n - 2], pts[n - 1], t[n - 2]);
  }
  const segs = [];
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], dx = (x1 - x0) / 3;
    segs.push(`C${f(x0 + dx)},${f(y0 + dx * t[i])},${f(x1 - dx)},${f(y1 - dx * t[i + 1])},${f(x1)},${f(y1)}`);
  }
  return segs;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "25 Oct", like the landing chart. */
export const dayLabel = (iso) => { const d = new Date(iso); return `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]}`; };

/** Upper bound of the axis and its three steps, on round numbers. */
export function axis(max, share = true) {
  const raw = Math.max(3, max * 1.15) / 3, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  // a share never passes 100%; a count can
  if (share && step * 3 > 100) return max > 75 ? [0, 25, 50, 75, 100] : [0, 25, 50, 75];
  return [0, step, step * 2, step * 3];
}