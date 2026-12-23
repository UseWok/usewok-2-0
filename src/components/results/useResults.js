import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getResults, getSearch } from "@/lib/results-fns";
import { useWs2 } from "@/components/ws2/Ws2Provider";

export const useDays = () => useSearch({ from: "/workspace/results", select: (s) => s.days || 30 });

// One cached read per website and period, shared by every Results view (switching tabs never refetches).
export function useResults(fixedDays) {
  const { current } = useWs2();
  const ws = current?.id, period = useDays(), days = fixedDays || period;
  const fn = useServerFn(getResults);
  return useQuery({
    queryKey: ["results", ws, days], enabled: !!ws, staleTime: 5 * 60e3, placeholderData: keepPreviousData,
    queryFn: () => fn({ data: { ws, days } }),
  });
}

// Search Console is read live and separately, so the rest of the page never waits for Google.
export function useSearchData(fixedDays) {
  const { current } = useWs2();
  const ws = current?.id, period = useDays(), days = fixedDays || period;
  const fn = useServerFn(getSearch);
  return useQuery({
    queryKey: ["results-gsc", ws, days], enabled: !!ws, staleTime: 10 * 60e3, placeholderData: keepPreviousData,
    queryFn: () => fn({ data: { ws, days } }),
  });
}