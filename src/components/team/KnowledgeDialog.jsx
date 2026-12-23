import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import TeamDialog from "@/components/team/TeamDialog";
import AgentAvatar from "@/components/team/AgentAvatar";
import KnowledgeField from "@/components/team/KnowledgeField";
import { AGENT, KNOWLEDGE } from "@/components/team/team-model";
import { KNOWLEDGE_ICON } from "@/components/team/knowledge-icons";
import { FORMS, filled, fromText, toText } from "@/components/team/knowledge-forms";
import { useTeamWrite } from "@/components/team/useTeam";
import { saveKnowledge } from "@/lib/team-fns";
import { dayOf } from "@/components/team/team-format";

// One memory, set up like an integration: who uses it, what the team found on its own, then the questions as
// choices. The agents use the saved answers on their next missions.
export default function KnowledgeDialog({ item, onClose, onSaved }) {
  const meta = KNOWLEDGE.find((k) => k.key === item?.key);
  const [vals, setVals] = useState({});
  const save = useTeamWrite(saveKnowledge);
  const parsed = item ? fromText(item.key, item.text) : null;
  useEffect(() => { setVals(parsed || {}); save.reset(); }, [item?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!item || !meta) return <TeamDialog open={false} onClose={onClose} title="" />;
  const Icon = KNOWLEDGE_ICON[meta.icon];
  const text = toText(item.key, vals), share = filled(item.key, vals);
  const auto = item.text && !parsed ? item.text : "";
  const submit = (value) => save.mutate({ key: item.key, text: value }, { onSuccess: () => { onSaved?.(item.key); onClose(); } });
  const confirmAuto = auto && !text;
  const status = item.edited ? `Edited ${dayOf(item.edited)}` : item.text ? "Filled in automatically" : "Not filled in yet";
  return (
    <TeamDialog open onClose={onClose} icon={<Icon aria-hidden="true" />} title={meta.label} sub={meta.hint} pending={save.isPending}
      footer={(
        <>
          {item.edited
            ? <button type="button" className="tm-d3__btn" data-variant="secondary" disabled={save.isPending} onClick={() => submit("")}>Restore automatic</button>
            : <button type="button" className="tm-d3__btn" data-variant="secondary" onClick={onClose}>Cancel</button>}
          <button type="button" className="tm-d3__btn" data-variant="ink" aria-busy={save.isPending || undefined}
            disabled={save.isPending || (!text && !confirmAuto) || (text && text === item.text)} onClick={() => submit(confirmAuto ? auto : text)}>
            {confirmAuto ? "Confirm" : "Save"}
          </button>
        </>
      )}>
      <p className="tm-d3-uses">
        <span className="tm-d3-faces">{meta.uses.map((a) => <AgentAvatar key={a} agent={AGENT[a]} size={22} />)}</span>
        <span><b>{meta.uses.map((a) => AGENT[a].name).join(", ")}</b> · {meta.why}</span>
      </p>
      {auto && (
        <div className="tm-d3-found">
          <span><Sparkles aria-hidden="true" />What your team found</span>
          <p>{auto}</p>
        </div>
      )}
      <div data-slot="field-group">
        {FORMS[item.key].map((f) => <KnowledgeField key={f.id} f={f} value={vals[f.id]} onChange={(v) => setVals((s) => ({ ...s, [f.id]: v }))} />)}
      </div>
      <div className="tm-d3-meta">
        <span className="tm-d3-meter" aria-label={`${Math.round(share * 100)}% answered`}><i style={{ width: `${share * 100}%` }} /></span>
        <p data-slot="text">{status}</p>
      </div>
      {save.error && <p data-slot="text" role="alert">{save.error.message}</p>}
    </TeamDialog>
  );
}