import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Admin inbox for the bottom-right messenger: every account's conversations, who wrote, and replies.
async function call(method, body) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Session expirée, reconnectez-vous.");
  const res = await fetch("/api/admin/support", {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(res.status === 403 ? "Accès réservé aux admins." : "Chargement impossible.");
  return (await res.json()).threads;
}

const fmt = (iso) => new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export default function SupportInbox() {
  const [threads, setThreads] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  const load = useCallback(() => call("GET").then((t) => { setThreads(t); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); const id = setInterval(load, 15000); return () => clearInterval(id); }, [load]);

  const current = threads?.find((t) => t.id === openId) ?? null;
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [current?.messages.length, openId]);

  const open = (t) => {
    setOpenId(t.id);
    setReply("");
    if (t.admin_unread) call("POST", { action: "read", thread: t.id }).then(setThreads).catch(() => {});
  };
  const send = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !current) return;
    setBusy(true);
    try { setThreads(await call("POST", { action: "reply", thread: current.id, body: reply.trim() })); setReply(""); }
    catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  if (error && !threads) return <div role="alert" className="rounded-lg border border-destructive p-3 text-sm">{error}</div>;
  if (!threads) return <p role="status" className="text-sm text-muted-foreground">Chargement des discussions…</p>;

  const unread = threads.filter((t) => t.admin_unread).length;
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold">Discussions</h1>
        <p className="text-sm text-muted-foreground">{threads.length} discussion{threads.length > 1 ? "s" : ""}{unread ? ` · ${unread} non lue${unread > 1 ? "s" : ""}` : ""}. Les messages envoyés depuis la bulle en bas à droite arrivent ici.</p>
      </header>
      {!threads.length ? <p className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">Aucune discussion pour le moment.</p> : (
        <div className="grid gap-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <ul className="flex max-h-[70dvh] flex-col gap-1 overflow-y-auto">
            {threads.map((t) => {
              const last = t.messages[t.messages.length - 1];
              return (
                <li key={t.id}>
                  <button type="button" onClick={() => open(t)}
                    className={"flex w-full flex-col gap-0.5 rounded-lg border px-3 py-2 text-left text-sm " + (t.id === openId ? "border-primary bg-muted" : "border-border")}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate font-medium">{t.name || t.email}</span>
                      {t.admin_unread && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Non lue" />}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{t.email}</span>
                    {last && <span className="truncate text-xs text-muted-foreground">{last.sender === "admin" ? "Vous : " : ""}{last.body || "Pièce jointe"}</span>}
                    <span className="text-[11px] text-muted-foreground">{fmt(t.updated_at)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {current ? (
            <div className="flex min-w-0 flex-col rounded-lg border border-border">
              <div className="border-b border-border px-4 py-2 text-sm"><span className="font-medium">{current.name || current.email}</span> <a className="text-xs text-primary underline" href={`mailto:${current.email}`}>{current.email}</a></div>
              <div className="flex max-h-[55dvh] flex-col gap-2 overflow-y-auto p-4">
                {current.messages.map((m) => (
                  <div key={m.id} className={"max-w-[85%] rounded-lg px-3 py-2 text-sm " + (m.sender === "admin" ? "self-end bg-primary text-primary-foreground" : "self-start bg-muted")}>
                    {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
                    {(m.files ?? []).map((f, i) => f.img ? <img key={i} src={f.img} alt={f.n} className="mt-1 max-h-48 rounded" /> : <p key={i} className="text-xs">📎 {f.n}</p>)}
                    <p className="mt-1 text-[11px] opacity-70">{m.sender === "admin" ? (m.author || "UseWok") : (m.author || current.email)} · {fmt(m.created_at)}</p>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
                <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={2} placeholder="Votre réponse…"
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }}
                  className="min-w-0 flex-1 resize-none rounded-md border border-border bg-background px-3 py-2 text-sm" />
                <button type="submit" disabled={busy || !reply.trim()} className="shrink-0 self-end rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{busy ? "Envoi…" : "Répondre"}</button>
              </form>
            </div>
          ) : <p className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">Choisissez une discussion pour lire et répondre.</p>}
        </div>
      )}
    </section>
  );
}
