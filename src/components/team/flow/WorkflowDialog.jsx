import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import AgentAvatar from "@/components/team/AgentAvatar";
import StatusChip from "@/components/team/StatusChip";
import FlowCanvas from "@/components/team/flow/FlowCanvas";
import FlowPanel from "@/components/team/flow/FlowPanel";
import { useWs2 } from "@/components/ws2/Ws2Provider";

// The workflow of one mission, as in Defense: a slim header (the mission, its agent, its status) over a read-only
// canvas, and the explanation of a step on the right.
export default function WorkflowDialog({ open, onOpenChange, steps, agent, status, mission, lead, footer }) {
  const { dark } = useWs2();
  const [sel, setSel] = useState(null);
  return (
    <Dialog.Root open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setSel(null); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="wf-scrim" />
        <Dialog.Content className={`tm-portal wf${dark ? " dark" : ""}`} aria-describedby={undefined}>
          <header className="wf-hd">
            <AgentAvatar agent={agent} size={30} />
            <div className="wf-hd-t">
              <Dialog.Title>{mission}</Dialog.Title>
              <p>{agent.name} · {agent.role}</p>
            </div>
            {footer}
            {status && <StatusChip status={status} />}
            <Dialog.Close className="wf-x" aria-label="Close"><X /></Dialog.Close>
          </header>
          <div className="wf-body">
            <FlowCanvas steps={steps} sel={sel} onSel={setSel} />
            <FlowPanel steps={steps} sel={sel} onSel={setSel} agent={agent} lead={lead} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}