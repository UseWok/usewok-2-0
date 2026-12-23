import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { assignConnection, removeConnection, testConnection, toggleConnection } from "@/lib/ai-connections";
import { PROVIDER } from "@/lib/ai-providers";
import { slots } from "@/lib/operation-slots";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import ApiKeyForm from "@/v2/admin-preview/ApiKeyForm";
import GuideConfirm from "@/v2/admin-preview/GuideConfirm";

// One connected key: its state, who runs on it, and everything that can be done with it.
export default function ApiKeyRow({ row, onChange }) {
  const [edit, setEdit] = useState(false), [ask, setAsk] = useState(null), [model, setModel] = useState("");
  const test = useServerFn(testConnection), toggle = useServerFn(toggleConnection), remove = useServerFn(removeConnection), assign = useServerFn(assignConnection);
  const act = useMutation({ mutationFn: (fn) => fn(), onSettled: onChange });
  const go = (fn) => act.mutate(fn), p = PROVIDER[row.provider], ai = p?.kind === "ai", known = row.models.includes(model);
  const all = () => setAsk({ title: `Run every agent on ${row.label}?`, description: `All agents, the assistant, articles and posts will use ${model}. Their current model is replaced.`, label: "Use for every agent", action: () => go(() => assign({ data: { id: row.id, model } })) });
  return (
    <article className="grid gap-4 rounded-xl border p-4">
      <div className="flex flex-wrap items-center gap-3">
        <img src={p?.logo} alt="" className="h-8 w-8 rounded-lg object-contain" />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{row.label} <span className="font-normal text-muted-foreground">ending in {row.hint}</span></p>
          <p className={`text-sm ${row.status === "failed" ? "text-destructive" : "text-muted-foreground"}`}>{row.message}</p>
        </div>
        <Switch checked={row.enabled} disabled={act.isPending} aria-label={`${row.label} enabled`} onCheckedChange={(enabled) => go(() => toggle({ data: { id: row.id, enabled } }))} />
      </div>
      {ai && (
        <div className="flex flex-wrap items-center gap-2">
          <Input className="max-w-xs" list={`models-${row.id}`} value={model} onChange={(e) => setModel(e.target.value.trim())} placeholder="Choose a model" aria-label="Model" />
          <datalist id={`models-${row.id}`}>{row.models.map((m) => <option key={m} value={m} />)}</datalist>
          <Button disabled={!known || !row.enabled || act.isPending} onClick={all}>Use for every agent</Button>
        </div>
      )}
      {row.used.length > 0 && <p className="text-sm text-muted-foreground">Used by {row.used.map((s) => slots[s] || s).join(", ")}</p>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => go(() => test({ data: { id: row.id } }))}>{act.isPending ? "Working…" : "Test"}</Button>
        <Button size="sm" variant="outline" onClick={() => setEdit(!edit)}>Replace key</Button>
        <Button size="sm" variant="outline" disabled={act.isPending} onClick={() => setAsk({ title: `Remove ${row.label}?`, description: row.used.length ? "The agents running on it stop until you choose another key." : "The key is deleted.", label: "Remove", action: () => go(() => remove({ data: { id: row.id } })) })}>Remove</Button>
      </div>
      {act.isError && <p role="alert" className="text-sm text-destructive">{act.error.message}</p>}
      {edit && <ApiKeyForm row={row} onCancel={() => setEdit(false)} onDone={() => { setEdit(false); onChange(); }} />}
      <GuideConfirm request={ask} clear={() => setAsk(null)} />
    </article>
  );
}