import { MessageSquareText } from "lucide-react";
import { num } from "@/components/results/format";

// "16 of 19": how many answers named the brand, out of the answers observed
const row = (p) => ({ key: p.k, label: p.k, title: p.k, icon: <span className="df-goal-ic"><MessageSquareText aria-hidden="true" /></span>, bar: p.rate, value: `${num(p.h)} of ${num(p.n)}` });

/** What buyers ask: the exact prompts, each with the answers that name the brand. */
export const questionTabs = (d) => [
  {
    key: "pr", label: "Prompts", count: d.ai.promptRanks?.length || null, metric: "Answers naming you", empty: "No prompt asked on this period.",
    rows: (d.ai.promptRanks || []).map(row),
  },
];