import { useRef, useState } from "react";
import { Link2, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import {base44} from '@/api/base44Client';
import {compressGuide} from '@/lib/guide-media';
export async function uploadMediaFile(file,kind='image'){
 if(!file.type.startsWith(kind+'/')||!/^image\/(png|jpeg|webp|gif|avif)$|^video\/(mp4|webm)$/.test(file.type))throw Error('Choose a matching image or MP4/WebM video.');
 const prepared=/^image\/(png|jpeg|webp)$/.test(file.type)?await compressGuide(file):file;
 const {file_url}=await base44.integrations.Core.UploadPublicFile({file:prepared});
 if(!file_url)throw Error('Upload failed. Use a public HTTPS link instead.');
 return file_url;
}
export async function importMediaUrl(url,kind){
 if(!/^https:\/\//i.test(url))throw Error('Paste a direct HTTPS link.');const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||u.href.length>2000)throw Error('Enter a public HTTPS media link.');
 await new Promise((resolve,reject)=>{const el=document.createElement(kind==='video'?'video':'img');const timer=setTimeout(()=>reject(Error('Media loading timed out.')),12000);el.onload=el.onloadedmetadata=()=>{clearTimeout(timer);resolve()};el.onerror=()=>{clearTimeout(timer);reject(Error('Use a direct link to a playable file.'))};el.preload='metadata';el.src=u.href});return u.href;
}
export const isOwnMedia = u=>/^\/media\//.test(u||'');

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
    <div className="flex flex-col gap-2" aria-busy={busy} data-media-picker>
      {busy&&<span role="status">Preparing media…</span>}
      <div className="flex gap-1 rounded-lg border border-border p-0.5 text-xs" role="tablist">
        {[["link", "Lien", Link2], ["file", "Depuis l’ordinateur", Upload]].map(([k, l, I]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={"flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 " + (mode === k ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}><I className="h-3.5 w-3.5" />{l}</button>
        ))}
      </div>
      {mode === "link" ? (
        <div className="flex gap-1.5">
          <input className={inp} value={link} placeholder={placeholder} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (link.trim()) run(importMediaUrl(link.trim(),kind)); } }} />
          <button type="button" className={btn} disabled={busy || !link.trim()} onClick={() => run(importMediaUrl(link.trim(),kind))}>{busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Ajouter"}</button>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) run(uploadMediaFile(f,kind)); }}
          className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          <span>Glissez un fichier ici ou</span>
          <button type="button" className="font-medium text-foreground underline underline-offset-2" disabled={busy} onClick={() => file.current?.click()}>parcourir</button>
          <input ref={file} type="file" accept={accept} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) run(uploadMediaFile(f,kind)); }} />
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