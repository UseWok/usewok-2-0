import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast as notify } from "sonner";
import { useTeam, useTeamWrite } from "@/components/team/useTeam";
import KnowledgeDialog from "@/components/team/KnowledgeDialog";
import MemoryToast from "@/components/team/MemoryToast";
import MemoryHero from "@/components/team/memory/MemoryHero";
import MemoryRow from "@/components/team/memory/MemoryRow";
import { KNOWLEDGE } from "@/components/team/team-model";
import { memScore, memState } from "@/components/team/memory-score";
import { confirmKnowledge } from "@/lib/team-fns";

export const Route = createFileRoute("/workspace/team/memory")({
  head: () => ({ meta: [{ title: "Memory · Team · UseWok" }] }),
  component: MemoryPage,
});

const RANK = { missing: 0, auto: 1, confirmed: 2 };

function MemoryPage() {
  const { q } = useTeam();
  const [key, setKey] = useState(null);
  const [toast, setToast] = useState(null);
  const confirm = useTeamWrite(confirmKnowledge);
  const score = memScore(q.data.knowledge);
  const before = useRef(null);
  // once the saved memory is back from the server, the notification shows the score moving to its new value
  useEffect(() => {
    const b = before.current;
    if (!b || q.dataUpdatedAt <= b.at) return;
    setToast({ from: b.pct, to: score.pct, id: Date.now() });
    before.current = null;
  }, [q.dataUpdatedAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const mark = () => { before.current = { pct: score.pct, at: q.dataUpdatedAt }; };
  const save = (items) => { mark(); confirm.mutate({ items: items.map((x) => ({ ...x, text: x.text.slice(0, 800) })) }, { onError: (e) => { before.current = null; notify.error(e.message); } }); };
  const auto = KNOWLEDGE.map((k) => score.by[k.key]).filter((v) => memState(v) === "auto");
  const list = [...KNOWLEDGE].sort((a, b) => RANK[memState(score.by[a.key])] - RANK[memState(score.by[b.key])]);
  return (
    <div className="tm-pane mm">
      <MemoryHero score={score} onOpen={setKey} pending={confirm.isPending} onConfirmAll={() => save(auto.map((v) => ({ key: v.key, text: v.text })))} />
      <ul className="mm-grid">{list.map((k, i) => <MemoryRow key={k.key} k={k} v={score.by[k.key]} i={i} onOpen={setKey} onConfirm={save} pending={confirm.isPending} />)}</ul>
      <KnowledgeDialog item={q.data.knowledge.find((k) => k.key === key)} onClose={() => setKey(null)} onSaved={mark} />
      {toast && <MemoryToast key={toast.id} from={toast.from} to={toast.to} onEnd={() => setToast(null)} />}
    </div>
  );
}