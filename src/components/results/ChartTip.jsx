import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "@/styles/chart-tip.css";

// The old workspace's chart window. anchor: ref of the chart box; x, y: the hovered point inside it, in pixels.
// It sits beside the point (left first, right when there is no room, as tt-chart.js does), stays inside the screen,
// and glides from point to point while the pointer moves instead of closing and reopening.
export default function ChartTip({ anchor, x, y, open, children }) {
  const el = useRef(null), last = useRef(null), placed = useRef(false);
  const [host, setHost] = useState(null);
  useEffect(() => setHost(document.body), []);
  if (open) last.current = children;

  useLayoutEffect(() => {
    const t = el.current, a = anchor?.current;
    if (!t || !a) return;
    if (!open) { placed.current = false; return; }
    const r = a.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const tw = t.offsetWidth, th = t.offsetHeight, g = 16, ax = r.left + x, ay = r.top + y;
    let left = ax - g - tw;
    if (left < Math.max(8, r.left)) left = ax + g;
    if (left + tw > vw - 8) left = Math.max(8, ax - g - tw);
    const top = Math.max(8, Math.min(vh - th - 8, ay - th / 2));
    if (!placed.current) t.style.transition = "none";
    t.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
    if (!placed.current) { t.getBoundingClientRect(); t.style.transition = ""; placed.current = true; }
  });

  if (!host) return null;
  return createPortal(
    <div ref={el} className="ctip" role="status" aria-live="polite" data-on={open || undefined}>{last.current}</div>,
    host,
  );
}

/** One line of the window: colour square (or logo), name, value, optional change. */
export function TipRow({ color, dash, logo, name, value, change }) {
  return (
    <div className="ctip__r">
      <span className="ctip__d" data-dash={dash || undefined} style={color ? { background: color } : undefined}>{logo && <img src={logo} alt="" />}</span>
      <span className="ctip__n">{name}</span>
      <span className="ctip__v">{value}</span>
      {change != null && isFinite(change) && (
        <span className="ctip__c" data-neg={change < 0 || undefined}>{change > 0 ? "+" : change < 0 ? "−" : ""}{Math.abs(Math.round(change))}%</span>
      )}
    </div>
  );
}