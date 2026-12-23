import { Check, Plus } from "lucide-react";
import AgentAvatar from "@/components/team/AgentAvatar";
import { AGENT } from "@/components/team/team-model";
import { KNOWLEDGE_ICON } from "@/components/team/knowledge-icons";
import { memState } from "@/components/team/memory-score";

// One memory as a tile: what it holds, who relies on it, and one click to confirm it. The tile itself opens it.
export default function MemoryRow({ k, v, i, onOpen, onConfirm, pending }) {
  const Icon = KNOWLEDGE_ICON[k.icon], s = memState(v);
  return (
    <li className="mm-tile" data-s={s} style={{ "--k": i }}>
      <button type="button" className="mm-tile-b" onClick={() => onOpen(k.key)}>
        <span className="mm-tile-h"><Icon aria-hidden="true" /><b>{k.label}</b></span>
        <span className="mm-tile-t">{v?.text || k.hint}</span>
      </button>
      <div className="mm-tile-f">
        <span className="tm-faces" role="img" aria-label={`Used by ${k.uses.map((a) => AGENT[a].name).join(", ")}`}>{k.uses.map((a) => <AgentAvatar key={a} agent={AGENT[a]} size={22} />)}</span>
        {s === "confirmed" ? <span className="mm-ok"><Check aria-hidden="true" />Confirmed</span>
          : s === "auto" ? <button type="button" className="mm-do" disabled={pending} onClick={() => onConfirm([{ key: k.key, text: v.text }])}><Check aria-hidden="true" />Confirm</button>
          : <button type="button" className="mm-do" onClick={() => onOpen(k.key)}><Plus aria-hidden="true" />Add</button>}
      </div>
    </li>
  );
}