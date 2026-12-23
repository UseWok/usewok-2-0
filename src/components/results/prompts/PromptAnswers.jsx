import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import AnswerBody from "@/components/results/prompts/AnswerBody";
import { usePromptAnswers } from "@/components/results/prompts/usePrompts";

// Right pane: the chosen question, one tab per assistant (green dot when it names the brand), its exact answer below.
export default function PromptAnswers({ row, sample, onBack }) {
  const q = usePromptAnswers(row?.k, sample);
  const [pick, setPick] = useState(null);
  const list = q.data || [];
  const a = list.find((x) => x.k === pick) || list[0];
  if (!row) return <div className="pd-detail"><p className="pd-none pd-center">Choose a question to read every assistant's answer.</p></div>;
  return (
    <div className="pd-detail">
      <header className="pd-dh">
        <button type="button" className="pd-back" onClick={onBack}><ChevronLeft aria-hidden="true" />All questions</button>
        <span className="pd-topic">{row.topic}</span>
        <h3>{row.k}</h3>
        {list.length > 0 && (
          <div className="pd-tabs" role="tablist" aria-label="Assistants">
            {list.map((x) => (
              <button key={x.k} type="button" role="tab" aria-selected={a?.k === x.k} onClick={() => setPick(x.k)}>
                <img src={x.logo} alt="" /><span>{x.name}</span><i data-on={x.named || undefined} aria-label={x.named ? "names you" : "does not name you"} />
              </button>
            ))}
          </div>
        )}
      </header>
      <div className="pd-scroll">
        {q.isLoading && <div className="pd-ans pd-ans-sk" aria-busy="true" aria-label="Loading">{Array.from({ length: 6 }, (_, k) => <i key={k} />)}</div>}
        {q.error && <p className="pd-none" role="alert">{q.error.message}</p>}
        {q.data && !list.length && <p className="pd-none">No answer stored for this question on this period.</p>}
        {a && <AnswerBody a={a} />}
      </div>
    </div>
  );
}