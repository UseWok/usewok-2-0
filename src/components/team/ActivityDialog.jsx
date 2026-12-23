import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import WorkflowDialog from "@/components/team/flow/WorkflowDialog";
import { AGENT } from "@/components/team/team-model";
import { stepsOf } from "@/components/team/team-steps";
import { clock, dayOf } from "@/components/team/team-format";

const WHERE = { "/workspace/market": "Market", "/workspace/studio": "Studio", "/workspace/results": "Results", "/workspace/results/social": "Results" };

// One event of the activity, opened in the same workflow window as the agents' chat: the canvas in the centre,
// the steps and their explanation on the right.
export default function ActivityDialog({ item, sample, onClose }) {
  if (!item) return null;
  const a = AGENT[item.agent], from = item.handoff && AGENT[item.handoff];
  const steps = [
    ...(from ? [{ k: "event", kind: "Handover", t: `${from.name} handed the work to ${a.name}`, d: from.role }] : []),
    ...stepsOf(item.agent, sample).filter((s) => s.k !== "think"),
    { k: "proof", kind: "Result", t: item.text, d: item.detail },
  ];
  const lead = `Started ${dayOf(item.at)} · ${clock(item.at)}. ${item.why || ""}`.trim();
  const footer = item.to && (
    <Link to={item.to} className="wf-go" onClick={onClose}>See it in {WHERE[item.to] || "the workspace"}<ArrowUpRight aria-hidden="true" /></Link>
  );
  return <WorkflowDialog open onOpenChange={(o) => !o && onClose()} steps={steps} agent={a} status="Done" mission={item.text} lead={lead} footer={footer} />;
}