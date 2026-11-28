import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { Button } from "@/v2/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/v2/components/ui/dialog";
import KindPicker from "@/v2/components/admin/KindPicker";
import PromoFields from "@/v2/components/admin/PromoFields";
import BannerPreview from "@/v2/components/admin/BannerPreview";
import EventPicker from "@/v2/components/admin/EventPicker";
import { EVENT_META, NO_PERIOD, PERCENT_KINDS } from "@/v2/lib/promo-kinds";

const local = (d) => format(new Date(d), "yyyy-MM-dd'T'HH:mm");
function initial(p) {
  if (p) return { ...p, event: p.event || "black_friday", value: String(p.value), code: p.code || "", starts_at: local(p.starts_at), ends_at: local(p.ends_at) };
  const now = Date.now();
  return { event: "black_friday", name: "Black Friday", kind: "percent_off", value: "20", applies_to: "yearly", code: "", active: true, show_banner: true, starts_at: local(now), ends_at: local(now + 7 * 864e5) };
}
function check(f) {
  const e = {};
  const v = Number(f.value);
  if (!f.name.trim()) e.name = "Donnez un nom à la campagne";
  if (!(v > 0)) e.value = "Entrez une valeur positive";
  else if (PERCENT_KINDS.includes(f.kind) && v > 100) e.value = "100 % maximum";
  if (!(Date.parse(f.ends_at) > Date.parse(f.starts_at))) e.ends_at = "La fin doit être après le début";
  if (!/^[A-Za-z0-9_-]*$/.test(f.code)) e.code = "Lettres, chiffres, - et _ uniquement";
  return e;
}

// create or edit a promotion; `promo` null means a new one
export default function PromoDialog({ open, promo, onClose, onSave }) {
  const [f, setF] = useState(initial(promo));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setF(initial(promo)); setErrors({}); } }, [open, promo]);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  // the name follows the event until it is written by hand
  const pickEvent = (ev) => setF((x) => ({ ...x, event: ev, name: !x.name.trim() || x.name === EVENT_META[x.event]?.label ? EVENT_META[ev].label : x.name }));
  const end = Date.parse(f.ends_at);
  const preview = { ...f, ends_at: Number.isNaN(end) ? null : new Date(end).toISOString() };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = check(f);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await onSave({
        ...(promo ? { id: promo.id } : {}),
        event: f.event, name: f.name.trim(), kind: f.kind, value: Number(f.value), applies_to: NO_PERIOD.includes(f.kind) ? "all" : f.applies_to,
        starts_at: new Date(f.starts_at).toISOString(), ends_at: new Date(f.ends_at).toISOString(),
        active: f.active, show_banner: f.show_banner, ...(f.code.trim() ? { code: f.code.trim().toUpperCase() } : { code: "" }),
      });
      onClose();
    } catch {
      setErrors({ form: "L’enregistrement a échoué. Vérifiez les champs et réessayez." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-2xl overflow-y-auto">
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{promo ? "Modifier la promotion" : "Nouvelle promotion"}</DialogTitle>
            <DialogDescription>Choisissez l’événement, le type de remise, la période et l’affichage sur le site et le workspace.</DialogDescription>
          </DialogHeader>
          <EventPicker value={f.event} onChange={pickEvent} />
          <KindPicker value={f.kind} onChange={(k) => set("kind", k)} />
          <PromoFields f={f} set={set} errors={errors} />
          <div className="grid gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">Aperçu de la bannière</span>
            <BannerPreview promo={preview} />
          </div>
          {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Annuler</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {promo ? "Enregistrer" : "Créer la promotion"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}