import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/v2/components/ui/button";
import ToggleCard from "@/v2/components/admin/ToggleCard";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/v2/components/ui/dialog";
import AnnouncementFields from "@/v2/components/admin/AnnouncementFields";
import AnnouncementPreview from "@/v2/components/admin/AnnouncementPreview";

const EMPTY = { title: "", description: "", body: "", tag: "new", format: "side", show_in_news: true, media_type: "video", media_url: "", poster_url: "", cta_label: "", cta_target: "home", active: true };
const okUrl = (v) => !v || /^(https:\/\/|\/)/.test(v);

export default function AnnouncementDialog({ open, item, onClose, onSave }) {
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setF(item ? { ...EMPTY, ...item } : EMPTY); setErrors({}); } }, [open, item]);
  const set = (k, v) => setF((x) => ({ ...x, ...(k==='media_type'&&x.media_type!==v?{media_url:'',poster_url:''}:{}), [k]: v }));

  const submit = async (ev) => {
    ev.preventDefault();
    if(document.querySelector('[data-media-picker][aria-busy=true]'))return setErrors({form:'Wait for the media to finish loading.'});
    const e = {};
    if (!f.title.trim()) e.title = "Donnez un titre";
    if (!okUrl(f.media_url.trim())) e.media_url = "Adresse en https:// ou /fichier";
    if (!okUrl(f.poster_url.trim())) e.poster_url = "Adresse en https:// ou /fichier";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const { title, description, body, tag, format, show_in_news, media_type, media_url, poster_url, cta_label, cta_target, active } = f;
      await onSave({ ...(item ? { id: item.id } : {}), title, description, body, tag, format, show_in_news, media_type, media_url: media_url.trim(), poster_url: poster_url.trim(), cta_label, cta_target: cta_target === "https://" ? "" : cta_target, active });
      onClose();
    } catch (error) {
      setErrors({ form: error.message || 'Publication failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto">
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{item ? "Modifier l’annonce" : "Nouvelle annonce"}</DialogTitle>
            <DialogDescription>S’affiche une fois pour chaque personne à son arrivée dans le workspace.</DialogDescription>
          </DialogHeader>
          <AnnouncementFields f={f} set={set} errors={errors} />
          <div className="grid gap-2 sm:grid-cols-2">
            <ToggleCard label="Annonce active" hint="Une seule annonce s’affiche à la fois" checked={f.active} onChange={(v) => set("active", v)} />
            <ToggleCard label="Dans « What’s new »" hint="Reste listée dans les nouveautés" checked={f.show_in_news} onChange={(v) => set("show_in_news", v)} />
          </div>
          <div className="grid gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Aperçu</span>
            <AnnouncementPreview a={f} />
          </div>
          {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Annuler</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}