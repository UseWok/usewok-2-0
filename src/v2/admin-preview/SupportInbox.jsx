import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SUPPORT_IDENTITIES } from "@/lib/support-identities";

async function token() {
  const { data } = await supabase.auth.getSession();
  const value = data.session?.access_token;
  if (!value) throw new Error("Session expirée, reconnectez-vous.");
  return value;
}

// Admin inbox for the bottom-right messenger: every account's conversations, who wrote, and replies.
async function call(method, body) {
  const res = await fetch("/api/admin/support", {
    method,
    headers: { authorization: `Bearer ${await token()}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(res.status === 403 ? "Accès réservé aux admins." : "Chargement impossible.");
  return (await res.json()).threads;
}

async function searchGifs(query) {
  const res = await fetch(`/api/gifs?q=${encodeURIComponent(query)}`, { headers: { authorization: `Bearer ${await token()}` } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "GIFs indisponibles.");
  return data.gifs || [];
}

const fmt = (iso) => new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const EMOJIS = ["😀", "😂", "😍", "🥳", "👍", "👏", "🙏", "🔥", "🎉", "✨", "❤️", "🚀"];
const emojiOnly = (text) => /^(\p{Extended_Pictographic}|\p{Emoji_Component}|\u200d|\ufe0f){1,8}$/u.test(text) && !/^[\d#*]+$/.test(text);

export default function SupportInbox() {
  const [threads, setThreads] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [reply, setReply] = useState("");
  const [identity, setIdentity] = useState("team");
  const [busy, setBusy] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [gifOpen, setGifOpen] = useState(false);
  const [gifQuery, setGifQuery] = useState("");
  const [gifs, setGifs] = useState([]);
  const [gifLoading, setGifLoading] = useState(false);
  const endRef = useRef(null);

  const load = useCallback(() => call("GET").then((t) => { setThreads(t); setError(""); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); const id = setInterval(load, 15000); return () => clearInterval(id); }, [load]);

  const current = threads?.find((t) => t.id === openId) ?? null;
  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [current?.messages.length, openId]);

  useEffect(() => {
    if (!gifOpen) return;
    let active = true;
    setGifLoading(true);
    const timer = setTimeout(() => {
      searchGifs(gifQuery).then((items) => { if (active) setGifs(items); }).catch((e) => { if (active) toast.error(e.message); }).finally(() => { if (active) setGifLoading(false); });
    }, 280);
    return () => { active = false; clearTimeout(timer); };
  }, [gifOpen, gifQuery]);

  const open = (t) => {
    setOpenId(t.id);
    setReply("");
    setEmojiOpen(false);
    setGifOpen(false);
    if (t.admin_unread) call("POST", { action: "read", thread: t.id }).then(setThreads).catch(() => {});
  };

  const postReply = async (body, files = []) => {
    if ((!body.trim() && !files.length) || !current) return;
    setBusy(true);
    try {
      setThreads(await call("POST", { action: "reply", thread: current.id, body: body.trim(), files, identity }));
      setReply("");
      setGifOpen(false);
      setEmojiOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  const send = (e) => { e.preventDefault(); void postReply(reply); };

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
              const real = t.messages.filter((m) => m.kind !== "joined"), last = real[real.length - 1];
              return (
                <li key={t.id}>
                  <button type="button" onClick={() => open(t)}
                    className={"flex w-full flex-col gap-0.5 rounded-lg border px-3 py-2 text-left text-sm " + (t.id === openId ? "border-primary bg-muted" : "border-border")}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate font-medium">{t.name || t.email}</span>
                      {t.admin_unread && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Non lue" />}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{t.email}</span>
                    {last && <span className="truncate text-xs text-muted-foreground">{last.sender === "admin" ? "Vous : " : ""}{last.body || (last.files?.length ? "GIF / image" : "Pièce jointe")}</span>}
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
                {current.messages.map((m) => m.kind === "joined" ? (
                  <div key={m.id} className="flex items-center justify-center gap-2 self-center py-1 text-xs text-muted-foreground">
                    <img src={m.avatar_url || SUPPORT_IDENTITIES.team.avatar} alt="" className="h-5 w-5 rounded-full object-cover" />
                    <span><b className="font-medium text-foreground">{m.author}</b> Joined the conversation</span>
                  </div>
                ) : (
                  <div key={m.id} className={"flex max-w-[85%] items-end gap-2 " + (m.sender === "admin" ? "self-end" : "self-start")}>
                    {m.sender === "admin" && <img src={m.avatar_url || SUPPORT_IDENTITIES.team.avatar} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" />}
                    <div className={"min-w-0 rounded-lg px-3 py-2 text-sm " + (m.sender === "admin" ? "bg-primary text-primary-foreground" : "bg-muted")}>
                      {m.body && (emojiOnly(m.body) && !(m.files ?? []).length ? <p role="img" className="text-6xl leading-none">{m.body}</p> : <p className="whitespace-pre-wrap break-words">{m.body}</p>)}
                      {(m.files ?? []).map((f, i) => f.img ? <a key={i} href={f.img} target="_blank" rel="noreferrer"><img src={f.img} alt={f.n} className="mt-1 max-h-48 rounded" /></a> : <p key={i} className="text-xs">📎 {f.n}</p>)}
                      <p className="mt-1 text-[11px] opacity-70">{m.sender === "admin" ? (m.author || "UseWok Team") : (m.author || current.email)} · {fmt(m.created_at)}</p>
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <form onSubmit={send} className="flex flex-col gap-2 border-t border-border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select aria-label="Identité de réponse" value={identity} onChange={(e) => setIdentity(e.target.value)} className="rounded-md border border-border bg-background px-2 py-1.5 text-xs">
                    {Object.entries(SUPPORT_IDENTITIES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
                  </select>
                  <button type="button" aria-label="Choisir un emoji" aria-expanded={emojiOpen} onClick={() => { setEmojiOpen(!emojiOpen); setGifOpen(false); }} className="rounded-md border border-border px-2 py-1 text-lg">😀</button>
                  <button type="button" aria-label="Rechercher un GIF" aria-expanded={gifOpen} onClick={() => { setGifOpen(!gifOpen); setEmojiOpen(false); }} className="rounded-md border border-border px-2 py-1.5 text-xs font-semibold">GIF</button>
                </div>
                {emojiOpen && <div className="flex flex-wrap gap-1 rounded-md border border-border p-2">{EMOJIS.map((emoji) => <button key={emoji} type="button" aria-label={`Emoji ${emoji}`} onClick={() => setReply((value) => value + emoji)} className="rounded-md px-2 py-1 text-2xl hover:bg-muted">{emoji}</button>)}</div>}
                {gifOpen && <div className="flex flex-col gap-2 rounded-md border border-border p-2">
                  <input aria-label="Rechercher des GIFs" value={gifQuery} onChange={(e) => setGifQuery(e.target.value)} placeholder="Rechercher des GIFs…" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
                  <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto" aria-live="polite">
                    {gifLoading && <p className="col-span-3 p-4 text-center text-xs text-muted-foreground">Chargement des GIFs…</p>}
                    {!gifLoading && !gifs.length && <p className="col-span-3 p-4 text-center text-xs text-muted-foreground">Aucun GIF trouvé.</p>}
                    {!gifLoading && gifs.map((gif) => <button key={gif.url} type="button" disabled={busy} onClick={() => void postReply("", [{ n: gif.title || "GIF", img: gif.url }])} className="overflow-hidden rounded-md border border-border disabled:opacity-50"><img src={gif.prev} alt={gif.title} className="h-24 w-full object-cover" /></button>)}
                  </div>
                  <p className="text-right text-[11px] text-muted-foreground">Powered by KLIPY</p>
                </div>}
                <div className="flex gap-2">
                  <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={2} placeholder="Votre réponse…"
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }}
                    className="min-w-0 flex-1 resize-none rounded-md border border-border bg-background px-3 py-2 text-sm" />
                  <button type="submit" disabled={busy || !reply.trim()} className="shrink-0 self-end rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">{busy ? "Envoi…" : "Répondre"}</button>
                </div>
              </form>
            </div>
          ) : <p className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">Choisissez une discussion pour lire et répondre.</p>}
        </div>
      )}
    </section>
  );
}
