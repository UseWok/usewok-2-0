import { useEffect, useRef, useState } from "react";

const DESKTOP = "(min-width: 901px)";

// The original workspace's folders column (public/tt-folders.js): inline and open on desktop, folded to 68px by its
// toggle; below 901px it is a sheet over the page with a shade, closed until opened. The open width is dragged from
// 200px up to 440px (and never more than 48% of the area), and kept.
export function useRail() {
  const [desktop, setDesktop] = useState(true);
  const [inlineOpen, setInlineOpen] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [width, setWidth] = useState(280);
  const [resizing, setResizing] = useState(false);
  const drag = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const sync = () => { setDesktop(mq.matches); setSheet(false); };
    setDesktop(mq.matches);
    const saved = Number(window.localStorage.getItem("tm-rail-w"));
    if (saved) setWidth(Math.min(440, Math.max(200, saved)));
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const open = desktop ? inlineOpen : sheet;
  const toggle = () => (desktop ? setInlineOpen(!inlineOpen) : setSheet(!sheet));
  const dismiss = () => setSheet(false);
  const maxOf = (el) => Math.max(200, Math.min(440, Math.floor((el?.parentElement?.clientWidth || 1200) * 0.48)));
  const keep = (w) => window.localStorage.setItem("tm-rail-w", String(w));

  const onPointerDown = (e) => {
    if (!open || e.button !== 0) return;
    const side = e.currentTarget.parentElement;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: side.offsetWidth, max: maxOf(side) };
    setResizing(true);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (d) setWidth(Math.max(200, Math.min(d.max, d.w + e.clientX - d.x)));
  };
  const onLostPointerCapture = () => { drag.current = null; setResizing(false); setWidth((w) => { keep(w); return w; }); };
  const onKeyDown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const max = maxOf(e.currentTarget.parentElement);
    const w = e.key === "Home" ? 200 : e.key === "End" ? max : Math.max(200, Math.min(max, width + (e.key === "ArrowRight" ? 16 : -16)));
    setWidth(w); keep(w);
  };
  return { open, desktop, toggle, dismiss, width, resizing, handle: { onPointerDown, onPointerMove, onLostPointerCapture, onKeyDown } };
}