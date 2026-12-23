import { Suspense, lazy, useState } from "react";
import RankCard from "@/components/results/RankCard";
import { questionTabs } from "@/components/results/rank-tabs";

// Loaded on the first click only, so the Overview stays light.
const PromptsDialog = lazy(() => import("@/components/results/prompts/PromptsDialog"));

// The buyers' prompts; a click on any row opens the questions window on it.
export default function QuestionsCard({ d }) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(null);
  const onRow = (tab, row) => { setStart({ prompt: row.key }); setOpen(true); };
  return (
    <>
      <RankCard label="Questions" tabs={questionTabs(d)} onRow={onRow} />
      {start && <Suspense fallback={null}><PromptsDialog open={open} onOpenChange={setOpen} start={start} sample={!!d.sample} /></Suspense>}
    </>
  );
}