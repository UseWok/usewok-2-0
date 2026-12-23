import { ChevronLeft, ChevronRight } from "lucide-react";
import StepIcon from "@/components/team/StepIcon";
import { KIND } from "@/components/team/team-steps";
import { EXPL } from "@/components/team/flow/flow-expl";

// Beside the canvas: the list of steps, or the explanation of the one selected with a way to walk through them.
export default function FlowPanel({ steps, sel, onSel, agent, lead }) {
  const s = sel == null ? null : steps[sel];
  if (!s) {
    return (
      <aside className="wf-panel">
        <p className="wf-panel-k">{steps.length} steps</p>
        <p className="wf-panel-lead">{lead || `${agent.name} runs these steps on every mission, in this order. Select one to see what it does.`}</p>
        <ol className="wf-rows">
          {steps.map((x, i) => (
            <li key={i}><button type="button" onClick={() => onSel(i)}>
              <span className="wf-row-ic"><StepIcon k={x.k} /></span><span className="wf-row-t">{x.t}</span><ChevronRight aria-hidden="true" />
            </button></li>
          ))}
        </ol>
      </aside>
    );
  }
  return (
    <aside className="wf-panel" key={sel}>
      <p className="wf-panel-k">Step {sel + 1} of {steps.length}</p>
      <div className="wf-panel-hd"><span className="wf-row-ic is-lg"><StepIcon k={s.k} /></span><span><small>{s.kind || KIND[s.k] || "Step"}</small><b>{s.t}</b></span></div>
      {s.d && <p className="wf-panel-d">{s.d}</p>}
      <p className="wf-panel-lead">{EXPL[s.k] || "One step of the agent's procedure."}</p>
      <div className="wf-panel-nav">
        <button type="button" onClick={() => onSel(null)}>All steps</button>
        <span>
          <button type="button" aria-label="Previous step" disabled={!sel} onClick={() => onSel(sel - 1)}><ChevronLeft /></button>
          <button type="button" aria-label="Next step" disabled={sel === steps.length - 1} onClick={() => onSel(sel + 1)}><ChevronRight /></button>
        </span>
      </div>
    </aside>
  );
}