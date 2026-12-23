import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getTeam } from "@/lib/team-fns";
import { useWs2 } from "@/components/ws2/Ws2Provider";

/** The Team page's data for the current website, cached like the other workspace pages. */
export function useTeam() {
  const { current } = useWs2();
  const ws = current?.id, fn = useServerFn(getTeam);
  const q = useQuery({ queryKey: ["team", ws], enabled: !!ws, staleTime: 60e3, placeholderData: keepPreviousData, queryFn: () => fn({ data: { ws } }) });
  return { ws, q };
}

/** A write of the Team page; the page refreshes once it is saved. */
export function useTeamWrite(serverFn) {
  const { current } = useWs2();
  const qc = useQueryClient(), fn = useServerFn(serverFn);
  return useMutation({
    mutationFn: (data) => fn({ data: { ws: current?.id, ...data } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["team"] }),
  });
}