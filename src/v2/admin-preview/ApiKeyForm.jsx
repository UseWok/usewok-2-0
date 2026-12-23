import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { saveConnection } from "@/lib/ai-connections";
import { PROVIDER, PROVIDERS } from "@/lib/ai-providers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Adds a key, or replaces the key of an existing connection (row). The key is checked with the provider before it is
// saved, and never shown again.
export default function ApiKeyForm({ row, onDone, onCancel }) {
  const [provider, setProvider] = useState(row?.provider || "openai"), [key, setKey] = useState(""), [label, setLabel] = useState(row?.label || ""), [url, setUrl] = useState(row?.base_url || "");
  const save = useServerFn(saveConnection), p = PROVIDER[provider];
  const action = useMutation({ mutationFn: () => save({ data: { id: row?.id, provider, label, base_url: url, key } }), onSuccess: (r) => { if (r.saved) onDone(); }, gcTime: 0 });
  return (
    <form className="session-record-block grid gap-4 rounded-xl border p-4" onSubmit={(e) => { e.preventDefault(); action.mutate(); }}>
      {!row && (
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Provider">
          {PROVIDERS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={provider === x.id} onClick={() => { setProvider(x.id); action.reset(); }}
              className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-sm ${provider === x.id ? "border-foreground font-medium" : "text-muted-foreground"}`}>
              <img src={x.logo} alt="" className="h-5 w-5 rounded object-contain" />{x.name}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">API key<Input type="password" autoComplete="off" required minLength={8} value={key} onChange={(e) => setKey(e.target.value)} placeholder="Paste your key" /></label>
        <label className="grid gap-1.5 text-sm font-medium">Name<Input maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} placeholder={p.name} /></label>
        {provider === "custom" && <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">API address<Input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://api.example.com/v1" /></label>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={action.isPending}>{action.isPending ? "Checking the key…" : row ? "Replace key" : "Connect"}</Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        {p.keys && <a className="text-sm underline" href={p.keys} target="_blank" rel="noopener noreferrer">Get a key</a>}
      </div>
      {(action.error || action.data?.error) && <p role="alert" className="text-sm text-destructive">{action.data?.error || action.error.message}</p>}
    </form>
  );
}