import { useRef, useState } from "react";
import { Link2, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Admin media: a file from the computer or a link, always stored as our own same-origin /media/ copy.
async function token() {
  const { data } = await supabase.auth.getSession();
  const t = data.session?.access_token;
  if (!t) throw new Error("Session expirée, reconnectez-vous.");
  return t;
}
async function send(init) {
  const res = await fetch("/api/admin/media", { method: "POST", ...init, headers: { authorization: `Bearer ${await token()}`, ...(init.headers || {}) } });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.url) throw new Error(j.error || "Envoi impossible.");
  return j.url;
}
export function uploadMediaFile(file) { const f = new FormData(); f.append("file", file); return send({ body: f }); }
export function importMediaUrl(url) { return send({ headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) }); }
export const isOwnMedia = (u) => /^\/media\//.test(u || "");

const inp = "min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm font-normal text-foreground";
const btn = "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50";

/** Link or computer, the admin chooses. Shows a preview once set. */
export function MediaPicker({ value, onChange, kind = "image", placeholder = "https://…" }) {
  const [mode, setMode] = useState("link");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const run = async (p) => { setBusy(true); try { onChange(await p); setLink(""); toast.success(kind === "video" ? "Vidéo ajoutée" : "Image ajoutée"); } catch (e) { toast.error(e.message); } finally { setBusy(false); } };
  const accept = kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/png,image/jpeg,image/webp,image/gif,image/avif";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1 rounded-lg border border-border p-0.5 text-xs" role="tablist">
        {[["link", "Lien", Link2], ["file", "Depuis l’ordinateur", Upload]].map(([k, l, I]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={"flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 " + (mode === k ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}><I className="h-3.5 w-3.5" />{l}</button>
        ))}
      </div>
      {mode === "link" ? (
        <div className="flex gap-1.5">
          <input className={inp} value={link} placeholder={placeholder} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (link.trim()) run(importMediaUrl(link.trim())); } }} />
          <button type="button" className={btn} disabled={busy || !link.trim()} onClick={() => run(importMediaUrl(link.trim()))}>{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Ajouter"}</button>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) run(uploadMediaFile(f)); }}
          className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>Glissez un fichier ici ou</span>
          <button type="button" className="font-medium text-foreground underline underline-offset-2" disabled={busy} onClick={() => file.current?.click()}>parcourir</button>
          <input ref={file} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) run(uploadMediaFile(f)); }} />
        </div>
      )}
      {value && (
        <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
          {kind === "video" ? <video src={value} className="aspect-video w-full object-cover" muted controls preload="metadata" /> : <img src={value} alt="" className="max-h-48 w-full object-cover" />}
          <button type="button" aria-label="Retirer" onClick={() => onChange("")} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-background/90 shadow"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}
    </div>
  );
}
