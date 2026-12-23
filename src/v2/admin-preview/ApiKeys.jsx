import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { listConnections } from "@/lib/ai-connections";
import { Button } from "@/components/ui/button";
import ApiKeyForm from "@/v2/admin-preview/ApiKeyForm";
import ApiKeyRow from "@/v2/admin-preview/ApiKeyRow";

// Every API key of the platform: the AI providers the agents run on, and Bright Data for web search.
export default function ApiKeys() {
  const [add, setAdd] = useState(false), load = useServerFn(listConnections), qc = useQueryClient();
  const q = useQuery({ queryKey: ["ai-connections"], queryFn: () => load(), retry: false });
  const refresh = () => ["ai-connections", "operation-settings"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  return (
    <div className="grid min-w-0 gap-5 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">API keys</h1>
        {!add && <Button onClick={() => setAdd(true)}><Plus aria-hidden="true" />Connect an API</Button>}
      </header>
      {add && <ApiKeyForm onCancel={() => setAdd(false)} onDone={() => { setAdd(false); refresh(); }} />}
      {q.isPending ? <p>Loading…</p> : q.isError ? <p role="alert">{q.error.message} <button className="underline" onClick={() => q.refetch()}>Retry</button></p>
        : q.data.length ? q.data.map((r) => <ApiKeyRow key={r.id} row={r} onChange={refresh} />)
        : !add && <p className="rounded-xl border p-6 text-center text-muted-foreground">No key connected. The agents use the app's built-in provider until you connect one.</p>}
    </div>
  );
}