// The landing chart ("Execute your AI strategy on autopilot", tt-erosion.js / tt-home-impact.js), drawn in real pixels
// at the width it gets: 44px left gutter, 60px right gutter, base 30px above the bottom, top label row at 22px, dashed
// guides, 3px #a594ff curve over its soft area, #e78468 bars 19/24.83 of a day wide with 5px corners, dashed carry to
// today and its pulsing point. Bars and curve live in two zones that never touch.
export const V = "#a594ff", O = "#e78468", TOP = 22;
const STEPS = [1, 1.2, 1.5, 1.8, 2, 2.4, 2.5, 3, 3.6, 4, 5, 6, 7.5, 8, 10];
const EVEN = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10];
const f = (v) => (+v).toFixed(2);

function niceStep(v) { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 2.5, 5, 10].find((k) => k * p >= v - 1e-9) * p; }
export function ceilNice(v) { if (v <= 4) return 4; const p = 10 ** Math.floor(Math.log10(v)); return Math.ceil(STEPS.find((s) => s * p >= v) * p); }
// bar scale: the reference steps up to 10, then round tops whose half is round too
function barTop(peak) {
  if (peak <= 4) return 4; if (peak <= 6) return 6; if (peak <= 10) return 10; if (peak <= 100) return Math.ceil(peak / 10) * 10;
  const p = 10 ** Math.floor(Math.log10(peak)); return EVEN.find((s) => s * p >= peak) * p;
}

// smooth curve through the points that never overshoots them, with the exact height of the curve at any x
export function curve(P) {
  const n = P.length;
  if (!n) return { d: "", at: () => null };
  if (n === 1) return { d: `M${f(P[0][0])},${f(P[0][1])}`, at: () => P[0][1] };
  const dk = [], m = [];
  for (let i = 0; i < n - 1; i++) dk.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  m[0] = dk[0]; m[n - 1] = dk[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = dk[i - 1] * dk[i] <= 0 ? 0 : (dk[i - 1] + dk[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (!dk[i]) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / dk[i], b = m[i + 1] / dk[i], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * dk[i]; m[i + 1] = t * b * dk[i]; }
  }
  let d = `M${f(P[0][0])},${f(P[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = (P[i + 1][0] - P[i][0]) / 3;
    d += `C${f(P[i][0] + dx)},${f(P[i][1] + m[i] * dx)},${f(P[i + 1][0] - dx)},${f(P[i + 1][1] - m[i + 1] * dx)},${f(P[i + 1][0])},${f(P[i + 1][1])}`;
  }
  const at = (x) => {
    if (x <= P[0][0]) return P[0][1];
    if (x >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (P[i + 1][0] < x) i++;
    const dx = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / dx, u = 1 - t, y0 = P[i][1], y1 = y0 + (m[i] * dx) / 3, y3 = P[i + 1][1], y2 = y3 - (m[i + 1] * dx) / 3;
    return u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
  };
  return { d, at };
}

export function barPath(x, y, w, base, r) {
  if (base - y < 0.5) return "";
  r = Math.max(0, Math.min(r, w / 2, base - y));
  return `M${f(x)},${f(base)}V${f(y + r)}Q${f(x)},${f(y)} ${f(x + r)},${f(y)}H${f(x + w - r)}Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + r)}V${f(base)}Z`;
}
export function outlinePath(x, y, w, b, r) {
  r = Math.max(0, r - 1);
  return `M${f(x + 1)},${f(b)}V${f(y + 1 + r)}Q${f(x + 1)},${f(y + 1)} ${f(x + 1 + r)},${f(y + 1)}H${f(x + w - 1 - r)}Q${f(x + w - 1)},${f(y + 1)} ${f(x + w - 1)},${f(y + 1 + r)}V${f(b)}`;
}

/** Everything the chart draws, in pixels. s: { vals, bars, ghost, pct, live } from heroSeries. */
export function landing(W, H, s, markers = []) {
  const n = s.vals.length, gx0 = 44, gx1 = W - 60, base = H - 30, P0 = base - TOP, step = (gx1 - gx0) / n;
  const X = (i) => gx0 + step / 2 + i * step;
  // two stacked zones that never meet: the bars own the lower 36% of the plot, the curve owns everything above a clear
  // band of air, its scale zoomed on the period's own range (a nice floor under the lowest value, a nice top over the
  // highest) so the movement reads at full height instead of floating over an empty 0-60% band
  const FULL = P0 * 0.36, GAP = 26, floor = base - FULL - GAP;
  const all = [...s.vals, ...(s.ghost || [])].filter((v) => v != null);
  const lo = all.length ? Math.min(...all) : 0, hi = all.length ? Math.max(...all) : 1;
  const tick = niceStep(Math.max(hi - lo, hi * 0.08, 1e-6) / 3);
  const vmin = Math.max(0, Math.floor(lo / tick) * tick);
  let vmax = Math.max(vmin + tick, Math.ceil(hi / tick) * tick);
  if (s.pct && hi <= 100) vmax = Math.min(vmax, 100);
  const Y = (v) => floor - ((floor - TOP) * (v - vmin)) / (vmax - vmin);
  const levels = []; for (let v = vmin; v <= vmax + tick / 2 && levels.length < 6; v += tick) levels.push(+v.toFixed(6));
  const guides = levels.map(Y);
  const yLabels = levels.map((v) => ({ y: Y(v), v }));
  const every = Math.max(n <= 10 ? 1 : 4, Math.ceil(64 / step));
  const xIdx = []; for (let i = 0; i < n; i += every) xIdx.push(i);

  // the curve; today's point (still being measured) is reached by the dashed stretch, a missing today by a flat carry
  const pts = []; s.vals.forEach((v, i) => { if (v != null) pts.push([X(i), Y(v), i]); });
  const today = s.live && pts.length > 2 && pts.at(-1)[2] === n - 1;
  const body = today ? pts.slice(0, -1) : pts, C = curve(body.map((p) => [p[0], p[1]]));
  let area = "", carry = "", end = null;
  if (body.length) {
    const lp = body.at(-1);
    end = today ? pts.at(-1) : [X(n - 1), lp[1]];
    const moved = end[0] - lp[0] > 0.5;
    carry = moved ? `M${f(lp[0])},${f(lp[1])}L${f(end[0])},${f(end[1])}` : "";
    area = `${C.d}${moved ? `L${f(end[0])},${f(end[1])}` : ""}L${f(end[0])},${base}L${f(body[0][0])},${base}Z`;
  }
  const ghost = s.ghost ? curve(s.ghost.map((v, i) => [X(i), Y(v || 0)])).d : "";
  const lineAt = (i) => (body.length ? C.at(X(i)) : null);

  const bw = (step * 19) / 24.83, r = Math.min(5, bw / 2);
  // the bars stay in their own zone, a clear band of air under the lowest point of the curve over the bar's width
  const room = (i) => {
    if (!body.length) return FULL;
    const top = Math.min(C.at(X(i) - bw / 2), C.at(X(i)), C.at(X(i) + bw / 2));
    return Math.max(P0 * 0.1, Math.min(FULL, base - top - GAP));
  };
  const need = Math.max(0, ...s.bars.map((v, i) => (v > 0 ? (v * FULL) / room(i) : 0)));
  const amax = barTop(Math.max(need, ...s.bars, 0)), A = (v) => (FULL * v) / amax;
  const rLabels = [0, amax / 2, amax].map((v) => ({ y: base - A(v), v }));
  const bars = s.bars.map((v, i) => ({ i, x: X(i) - bw / 2, y: base - A(v), v, pending: s.live && i === n - 1 })).filter((b) => b.v > 0);

  // logos on the curve itself; logos closer than a square join one pile (3 shown, 9px apart, the rest counted)
  const on = markers.filter((m) => !m.tile).map((m) => ({ ...m, cx: X(m.i), cy: lineAt(m.i) ?? base - 12 })).sort((a, b) => a.cx - b.cx || a.i - b.i);
  // top row (tt-home-impact.js): every content of the day as its platform's logo, 20px with 4px corners, 12px apart,
  // on one grey stem per day down to the curve
  const days = new Map();
  markers.filter((m) => m.tile).forEach((m) => days.set(m.i, [...(days.get(m.i) || []), m]));
  // a day with several contents stacks them 12px apart, each one cut out of the previous by a ring of the card's own
  // colour (DataFast's pile); 3 at most, the rest counted in a pill
  const tiles = [...days].sort((a, b) => a[0] - b[0]).map(([i, L]) => {
    const shown = L.slice(0, 3), k = shown.length, w = 20 + (k - 1) * 12, x0 = X(i) - w / 2;
    return { i, cx: X(i), end: Math.max(28, lineAt(i) ?? base - 12), more: L.length - k, mx: x0 + w + 3,
      items: shown.map((t, j) => ({ ...t, lx: x0 + j * 12, cut: j > 0 })) };
  });
  const marks = [];
  for (const p of on) { const g = marks.at(-1); if (g && p.cx - g.x0 < 26) g.items.push(p); else marks.push({ x0: p.cx, items: [p] }); }
  marks.forEach((g, k) => {
    const shown = g.items.slice(0, 3), n = shown.length, L = g.items.length;
    const cx = g.items.reduce((a, t) => a + t.cx, 0) / L, cy = Math.max(TOP, Math.min(base - 10, g.items.reduce((a, t) => a + t.cy, 0) / L));
    // Home: each disc sits just above its point (4px); a pile spreads its discs 12px apart
    const w = 20 + (n - 1) * 12, y = cy - 4;
    Object.assign(g, { k, i: Math.min(...g.items.map((t) => t.i)), more: L - n, mx: cx + w / 2 + 3, my: y,
      logos: shown.map((t, j) => ({ ...t, cx: cx - w / 2 + 10 + j * 12, cy: y })) });
  });

  return { n, gx0, gx1, base, step, X, Y, guides, yLabels, rLabels, xIdx, line: C.d, area, carry, end, ghost, lineAt, bars, bw, r, marks, tiles };
}