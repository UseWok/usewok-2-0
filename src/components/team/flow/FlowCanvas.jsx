import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Scan } from "lucide-react";
import StepIcon from "@/components/team/StepIcon";
import { KIND } from "@/components/team/team-steps";
import { NODE_W, layout } from "@/components/team/flow/flow-expl";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// The read-only canvas of one workflow: dragged freely, zoomed within sensible limits, fitted on open. A step opens
// its explanation beside the canvas.
export default function FlowCanvas({ steps, sel, onSel }) {
  const box = useRef(null), drag = useRef(null);
  const [v, setV] = useState(null);
  const { items, height } = layout(steps);
  const fit = useCallback(() => {
    const r = box.current?.getBoundingClientRect();
    if (!r?.width) return;
    const z = clamp(Math.min((r.height - 96) / height, (r.width - 64) / NODE_W, 1.1), 0.5, 1.1);
    setV({ z, x: (r.width - NODE_W * z) / 2, y: Math.max(40, (r.height - height * z) / 2) });
  }, [height]);
  useEffect(() => { fit(); const ro = new ResizeObserver(fit); ro.observe(box.current); return () => ro.disconnect(); }, [fit]);

  const zoom = (k) => setV((o) => {
    const r = box.current.getBoundingClientRect(), z = clamp(o.z * k, 0.5, 1.6), cx = r.width / 2, cy = r.height / 2;
    return { z, x: cx - ((cx - o.x) * z) / o.z, y: cy - ((cy - o.y) * z) / o.z };
  });
  const down = (e) => { if (e.button !== 0 || e.target.closest("button")) return; drag.current = { px: e.clientX, py: e.clientY, ...v }; box.current.setPointerCapture(e.pointerId); };
  const move = (e) => { const d = drag.current; if (d) setV({ z: d.z, x: d.x + e.clientX - d.px, y: d.y + e.clientY - d.py }); };
  const up = () => { drag.current = null; };
  const wheel = (e) => { if (e.ctrlKey || e.metaKey) zoom(e.deltaY < 0 ? 1.08 : 1 / 1.08); else setV((o) => ({ ...o, x: o.x - e.deltaX, y: o.y - e.deltaY })); };

  return (
    <div className="wf-canvas" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}>
      {v && (
        <div className="wf-stage" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.z})` }}>
          <svg className="wf-links" width={NODE_W} height={height} aria-hidden="true">
            {items.slice(1).map((it, k) => { const p = items[k]; return <path key={k} d={`M${NODE_W / 2},${p.y + p.h}V${it.y}`} style={{ "--k": k }} pathLength="1" />; })}
          </svg>
          {items.map((it) => it.kind === "step" ? (
            <button key={it.i} type="button" className="wf-node" data-k={it.s.k} aria-pressed={sel === it.i} style={{ top: it.y, "--k": it.i + 1 }} onClick={() => onSel(sel === it.i ? null : it.i)}>
              <span className="wf-node-ic"><StepIcon k={it.s.k} /></span>
              <span className="wf-node-tx"><small>{it.s.kind || KIND[it.s.k] || "Step"}</small><b>{it.s.t}</b>{it.s.d && <em>{it.s.d}</em>}</span>
              <span className="wf-node-n">{it.i + 1}</span>
            </button>
          ) : (
            <span key={it.kind} className="wf-pill" style={{ top: it.y, "--k": it.kind === "start" ? 0 : steps.length + 1 }}>
              <StepIcon k={it.kind} />{it.kind === "start" ? "Trigger · every run" : "Done"}
            </span>
          ))}
        </div>
      )}
      <div className="wf-zoom">
        <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.2)}><Minus /></button>
        <button type="button" aria-label="Fit to screen" onClick={fit}><Scan /></button>
        <button type="button" aria-label="Zoom in" onClick={() => zoom(1.2)}><Plus /></button>
      </div>
    </div>
  );
}