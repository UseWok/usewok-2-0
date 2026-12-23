import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getTechnical } from "@/lib/team-fns";
import { ws2Api } from "@/lib/ws2-api";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import { clock, dayOf } from "@/components/team/team-format";
import TechScore from "@/components/team/tech/TechScore";
import TechIssue from "@/components/team/tech/TechIssue";

export const Route = createFileRoute("/workspace/team/technical")({
  head: () => ({ meta: [{ title: "Website health · Team · UseWok" }] }),
  component: TechnicalPage,
});

const Group = ({ title, list }) => list.length > 0 && (
  <section className="tq-g"><h2>{title}<small>{list.length}</small></h2><ul>{list.map((it, k) => <TechIssue key={it.key} it={it} k={k} />)}</ul></section>
);

// The website's health at a glance: two scores, what is left to improve, what is already fixed.
function TechnicalPage() {
  const { current } = useWs2();
  const ws = current?.id, fn = useServerFn(getTechnical);
  const q = useQuery({ queryKey: ["team-tech", ws], enabled: !!ws, staleTime: 60e3, queryFn: () => fn({ data: { ws } }) });
  const check = useMutation({
    mutationFn: () => ws2Api("/api/site-audit", { method: "POST", body: { ws } }),
    onSuccess: (r) => { if (r.audit?.status === "unreachable") toast.error("Your website could not be reached."); q.refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const d = q.data, a = d?.audit;
  return (
    <div className="tm-pane tq">
      <header className="tq-hd">
        <div><h1>Website health</h1>{a?.at && <p>Checked {dayOf(a.at).toLowerCase()} at {clock(a.at)}</p>}</div>
        <button type="button" className="tm-act" disabled={!ws || check.isPending} aria-busy={check.isPending || undefined} onClick={() => check.mutate()}>{check.isPending ? "Checking…" : "Check now"}</button>
      </header>
      {q.error ? <p className="tq-empty">{q.error.message}</p> : !d ? <div className="tq-skel" aria-busy="true"><i /><i /></div> : !a ? (
        <p className="tq-empty">Your website has not been checked yet. The first check takes about a minute.</p>
      ) : (
        <>
          <div className="tq-scores">
            <TechScore label="Google" logos={["/models/google.png"]} v={a.health} />
            <TechScore label="AI assistants" logos={["/models/chatgpt.png", "/models/gemini.png", "/models/perplexity.png", "/models/claude.png"]} v={a.ai} />
          </div>
          <Group title="To improve" list={d.issues.filter((i) => i.state === "open")} />
          <Group title="Fixed" list={d.issues.filter((i) => i.state === "resolved")} />
          {!d.issues.length && <p className="tq-empty">Everything looks good on your website.</p>}
        </>
      )}
    </div>
  );
}