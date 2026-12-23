import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getTasks, planToday, removeTask, runAgentTask, setDaily } from "@/lib/agent-fns";
import { useWs2 } from "@/components/ws2/Ws2Provider";

/** The agents' tasks on the current website, and what can be done with them. */
export function useTasks() {
  const { current } = useWs2(), ws = current?.id, qc = useQueryClient();
  const list = useServerFn(getTasks), plan = useServerFn(planToday), run = useServerFn(runAgentTask), del = useServerFn(removeTask), daily = useServerFn(setDaily);
  const q = useQuery({ queryKey: ["agent-tasks", ws], enabled: !!ws, queryFn: () => list({ data: { ws } }), refetchInterval: (s) => (s.state.data?.tasks.some((t) => t.status === "running") ? 5000 : false) });
  // what a task produced shows everywhere at once
  const after = () => ["agent-tasks", "team", "results", "team-tech"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const told = (r) => { if (r?.error) toast.error(r.error); after(); };
  const opts = { onSuccess: told, onError: (e) => { toast.error(e.message); after(); } };
  return {
    q,
    plan: useMutation({ mutationFn: () => plan({ data: { ws } }), ...opts }),
    run: useMutation({ mutationFn: (id) => run({ data: { ws, id } }), onMutate: () => { setTimeout(() => qc.invalidateQueries({ queryKey: ["agent-tasks"] }), 1500); }, ...opts }),
    remove: useMutation({ mutationFn: (id) => del({ data: { ws, id } }), ...opts }),
    daily: useMutation({ mutationFn: (on) => daily({ data: { ws, on } }), ...opts }),
  };
}