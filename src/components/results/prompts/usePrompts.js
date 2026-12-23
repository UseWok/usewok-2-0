import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPromptAnswers, listPrompts } from "@/lib/prompt-fns";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import { useDays } from "@/components/results/useResults";

// Read on demand only (when the window opens / a question is chosen), cached per website, period and question.
export function usePromptList(enabled, sample) {
  const ws = useWs2().current?.id, days = useDays(), fn = useServerFn(listPrompts);
  return useQuery({
    queryKey: ["prompts", ws, days, sample], enabled: enabled && !!ws, staleTime: 5 * 60e3,
    queryFn: () => fn({ data: { ws, days, sample } }),
  });
}

function useAnswersQuery(sample) {
  const ws = useWs2().current?.id, days = useDays(), fn = useServerFn(getPromptAnswers);
  return (prompt) => ({
    queryKey: ["prompt-answers", ws, days, sample, prompt], staleTime: 5 * 60e3,
    queryFn: () => fn({ data: { ws, days, sample, prompt } }),
  });
}

export function usePromptAnswers(prompt, sample) {
  const opts = useAnswersQuery(sample);
  return useQuery({ ...opts(prompt || ""), enabled: !!prompt });
}

/** Starts reading a question's answers on hover, so they are there on click. */
export function usePrefetchAnswers(sample) {
  const qc = useQueryClient(), opts = useAnswersQuery(sample);
  return (prompt) => qc.prefetchQuery(opts(prompt));
}