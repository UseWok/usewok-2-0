import { useLayoutEffect } from "react";

// The pill of the original Defense rail (tt-df-tv.js place()): it slides under the pressed row, or under the folded
// group's header when that row is hidden inside it. It follows the rows while they move (fold, open, close).
export function useRailPill(group, deps) {
  useLayoutEffect(() => {
    const g = group.current;
    if (!g) return;
    const place = () => {
      const ind = g.firstElementChild;
      let b = g.querySelector('[aria-pressed="true"]');
      if (b && b.closest(".tt-dfn-sub:not([data-open])")) b = g.querySelector("[data-df-fold]");
      if (!b) { ind.style.opacity = "0"; return; }
      const r = g.getBoundingClientRect(), br = b.getBoundingClientRect();
      if (!br.width) return;
      ind.style.opacity = "";
      ind.style.width = `${br.width}px`; ind.style.height = `${br.height}px`;
      ind.style.transform = `translate(${br.left - r.left + g.scrollLeft}px,${br.top - r.top + g.scrollTop}px)`;
      if (!ind.hasAttribute("data-on")) requestAnimationFrame(() => ind.setAttribute("data-on", ""));
    };
    const t0 = performance.now();
    let raf = 0;
    const follow = () => { place(); if (performance.now() - t0 < 360) raf = requestAnimationFrame(follow); };
    follow();
    const ro = new ResizeObserver(place);
    ro.observe(g);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}