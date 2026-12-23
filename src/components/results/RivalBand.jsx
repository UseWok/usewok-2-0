import { useState } from "react";
import { createPortal } from "react-dom";

// Only the strongest rival's surplus over you, drawn in coral right after your violet band on the same line.
// Hovering it opens a small black window with the rival and its exact result.
export default function RivalBand({ rival }) {
  const [at, setAt] = useState(null);
  const show = (e) => { const b = e.currentTarget.getBoundingClientRect(); setAt({ x: b.left + b.width / 2, y: b.top }); };
  return (
    <>
      <i className="rs-rival" aria-label={`${rival.domain}: ${rival.extra} more answers than you`} onPointerEnter={show} onPointerLeave={() => setAt(null)} />
      {at && createPortal(
        <div className="rs-rtip" role="tooltip" style={{ left: at.x, top: at.y }}>
          <img src={`/api/logo?domain=${encodeURIComponent(rival.domain)}`} alt="" width="14" height="14" />
          <span><b>{rival.domain}</b><small>Named in {rival.h} answers, {rival.extra} more than you</small></span>
          <em>+{rival.extra}</em>
        </div>, document.body)}
    </>
  );
}