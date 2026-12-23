import { useEffect, useMemo, useState } from "react";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import PromptList from "@/components/results/prompts/PromptList";
import PromptAnswers from "@/components/results/prompts/PromptAnswers";
import { usePrefetchAnswers, usePromptList } from "@/components/results/prompts/usePrompts";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import "@/styles/prompts-dialog.css";

// The questions window: every question of the period on the left, the chosen one's answers per assistant on the right.
// start: { prompt } (a question clicked in the card) or { topic } (a topic clicked), applied each time it opens.
export default function PromptsDialog({ open, onOpenChange, start, sample }) {
  const { dark } = useWs2();
  const q = usePromptList(open, sample);
  const warm = usePrefetchAnswers(sample);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState(null);
  const [sel, setSel] = useState(null);
  const [view, setView] = useState("list");

  const all = q.data;
  useEffect(() => {
    if (!open || !all) return;
    const hit = start?.prompt && all.find((r) => r.k === start.prompt || r.k.startsWith(start.prompt));
    setQuery("");
    setTopic(hit ? null : start?.topic || null);
    setSel(hit?.k || (start?.topic ? all.find((r) => r.topic === start.topic) : all[0])?.k || null);
    setView(hit ? "detail" : "list");
  }, [open, all, start]);

  const topics = useMemo(() => [...new Set((all || []).map((r) => r.topic))], [all]);
  const rows = useMemo(() => {
    const s = query.trim().toLowerCase();
    return (all || []).filter((r) => (!topic || r.topic === topic) && (!s || r.k.toLowerCase().includes(s)));
  }, [all, query, topic]);
  const row = (all || []).find((r) => r.k === sel);

  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="pd-overlay" data-dark={dark || undefined} />
        <D.Content className="pd" data-dark={dark || undefined} data-view={view} aria-describedby={undefined}>
          <header className="pd-hd">
            <D.Title>Questions <small>{all ? all.length : ""}</small></D.Title>
            <D.Close className="pd-x" aria-label="Close"><X aria-hidden="true" /></D.Close>
          </header>
          <div className="pd-body">
            <PromptList rows={rows} loading={q.isLoading} query={query} onQuery={setQuery} topics={topics} topic={topic} onTopic={setTopic}
              sel={sel} onSel={(k) => { setSel(k); setView("detail"); }} onWarm={warm} />
            <PromptAnswers row={row} sample={sample} onBack={() => setView("list")} />
          </div>
          {q.error && <p className="pd-none" role="alert">{q.error.message}</p>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}