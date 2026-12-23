import { useCallback, useEffect, useRef, useState } from "react";

// Keeps a conversation on its latest message: at the bottom when it opens and while its content loads or grows, until
// the reader scrolls up. away: the reader is higher in the page. Only the page's own scroll area moves.
export function useStickBottom(end) {
  const area = useRef(null), stuck = useRef(true);
  const [away, setAway] = useState(false);
  const follow = useCallback(() => { const p = area.current; if (p && stuck.current) p.scrollTop = p.scrollHeight; }, []);
  const jump = useCallback((smooth) => {
    const p = area.current;
    if (!p) return;
    stuck.current = true; setAway(false);
    p.scrollTo({ top: p.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    let p = end.current.parentElement;
    while (p && !/(auto|scroll)/.test(window.getComputedStyle(p).overflowY)) p = p.parentElement;
    if (!p) return;
    area.current = p;
    let last = p.scrollTop;
    const onScroll = () => {
      const top = p.scrollTop;
      if (p.scrollHeight - top - p.clientHeight < 40) stuck.current = true;
      else if (top < last - 1) stuck.current = false;
      last = top;
      setAway(!stuck.current);
    };
    // opening the steps of an answer or a mission must not move it away from under the pointer
    const onDown = (e) => { if (e.composedPath().some((n) => n.hasAttribute?.("aria-expanded"))) stuck.current = false; };
    const page = end.current.closest(".tm-ai");
    p.addEventListener("scroll", onScroll, { passive: true });
    page.addEventListener("pointerdown", onDown);
    const ro = new ResizeObserver(follow);
    ro.observe(page);
    follow();
    return () => { p.removeEventListener("scroll", onScroll); page.removeEventListener("pointerdown", onDown); ro.disconnect(); };
  }, [end, follow]);

  return { away, follow, jump };
}