import { useState } from "react";
import {MediaPicker} from '@/v2/lib/admin-media';
import { Bell, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/v2/components/ui/button";
import { Switch } from "@/components/ui/switch";
import SettingsGroup from "@/v2/components/admin/SettingsGroup";
import { useAdminPreviewData, saveNotification, deleteNotification } from "./preview-store";

// Notifications sent to every workspace (bell panel). Clicking one opens its target.
const CATS = [["product", "Mises à jour produit"], ["ai", "Visibilité IA"], ["account", "Compte"]];
const TARGETS = [["", "Aucun lien"], ["changelog", "Page Nouveautés"], ["home", "Accueil"], ["explorer", "Explorer"], ["strategist", "AI Strategist"], ["defense", "Défense"], ["folders", "Dossiers"], ["ai", "Agent IA"], ["url", "Adresse web"]];
const BLANK = { title: "", body: "", category: "product", target: "", active: true };
const inp = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";
const ago = (s) => { const t = Date.parse(s); if (!t) return ""; return new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); };

export default function Notifications() {
  const { notifications = [] } = useAdminPreviewData();
  const [edit, setEdit] = useState(null);
  const sorted = notifications.slice().sort((a, b) => (Date.parse(b.created_date) || 0) - (Date.parse(a.created_date) || 0));
  const run = async (p, msg) => { try { await p; toast.success(msg); return true; } catch (e) { toast.error(e.message || "Modification impossible"); return false; } };
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">Envoyées dans la cloche du workspace de chaque client. Un clic sur la notification ouvre le lien choisi.</p>
      </header>
      <SettingsGroup title="Envoyées" action={<Button size="sm" onClick={() => setEdit({ ...BLANK })}><Plus className="mr-1.5 h-4 w-4" />Nouvelle notification</Button>}>
        {sorted.length ? (
          <ul className="flex flex-col divide-y divide-border/60">
            {sorted.map((n) => (
              <li key={n.id} className="flex items-center gap-3 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><Bell className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1">
                  <span className="flex items-center gap-2"><span className="truncate font-medium">{n.title}</span><span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">{(CATS.find((c) => c[0] === n.category) || CATS[0])[1]}</span></span>
                  <span className="block truncate text-sm text-muted-foreground">{ago(n.created_date)}{n.target ? " · " + ((TARGETS.find((t) => t[0] === n.target) || [0, n.target])[1]) : ""}</span>
                </div>
                <Switch checked={!!n.active} onCheckedChange={(v) => run(saveNotification({ data: { ...n, active: v } }), v ? "Notification visible" : "Notification masquée")} aria-label="Visible" className="mr-2" />
                <Button variant="ghost" size="icon" onClick={() => setEdit({ ...BLANK, ...n })} aria-label="Modifier"><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="hover:text-destructive" aria-label="Supprimer" onClick={() => { if (window.confirm("Supprimer cette notification pour tous les clients ?")) run(deleteNotification({ data: { id: n.id } }), "Notification supprimée"); }}><Trash2 className="h-4 w-4" /></Button>
              </li>
            ))}
          </ul>
        ) : <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Aucune notification envoyée.</p>}
      </SettingsGroup>
      {edit && <Editor item={edit} onClose={() => setEdit(null)} onSave={async (n) => { if (await run(saveNotification({ data: n }), n.id ? "Notification mise à jour" : "Notification envoyée")) setEdit(null); }} />}
    </>
  );
}

function Editor({ item, onClose, onSave }) {
  const [f, setF] = useState(item);
  const [busy, setBusy] = useState(false);
  const known = TARGETS.some(([k]) => k === f.target && k !== "url");
  const [mode, setMode] = useState(known ? f.target : "url");
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const submit = async (ev) => {
    ev.preventDefault();
    if(ev.currentTarget.querySelector('[data-media-picker][aria-busy=true]'))return toast.error('Wait for the image to finish loading.');
    const target = mode === "url" ? (f.target||'').trim() : mode;
    if (!f.title.trim()) return toast.error("Ajoutez un titre.");
    if (mode === "url" && target && !/^https:\/\/\S+$|^\/(?!\/)\S*$/.test(target)) return toast.error("Adresse invalide (https://… ou /chemin).");
    setBusy(true);
    const { id, title, body, category, active } = f;
    await onSave({ ...(id ? { id } : {}), title: title.trim(), body: (body || "").trim(), category, target, active, image_url:f.image_url||'' });
    setBusy(false);
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Notification" className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="flex max-h-[92dvh] overflow-auto w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-background p-5 shadow-xl">
        <h2 className="text-base font-semibold">{f.id ? "Modifier la notification" : "Nouvelle notification"}</h2>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Titre<input autoFocus maxLength={120} className={inp} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="4 nouveaux outils gratuits sont disponibles" /></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Détail (optionnel)<textarea rows={2} maxLength={300} className={inp} value={f.body} onChange={(e) => set({ body: e.target.value })} /></label>
        <MediaPicker value={f.image_url||''} onChange={image_url=>set({image_url})}/>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Catégorie<select className={inp} value={f.category} onChange={(e) => set({ category: e.target.value })}>{CATS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Au clic, ouvrir<select className={inp} value={mode} onChange={(e) => { setMode(e.target.value); if (e.target.value !== "url") set({ target: e.target.value }); else set({ target: "" }); }}>{TARGETS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        {mode === "url" && <input className={inp} value={f.target} onChange={(e) => set({ target: e.target.value })} placeholder="https://usewok.com/blog/… ou /pricing" />}
        <label className="flex items-center gap-2 text-sm"><Switch checked={!!f.active} onCheckedChange={(v) => set({ active: v })} />Visible dans les workspaces</label>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
          <Button type="submit" disabled={busy}><Send className="mr-1.5 h-4 w-4" />{f.id ? "Enregistrer" : "Envoyer"}</Button>
        </div>
      </form>
    </div>
  );
}