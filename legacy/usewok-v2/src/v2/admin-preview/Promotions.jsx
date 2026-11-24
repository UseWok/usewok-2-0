import { useState } from "react";


import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/v2/components/ui/button";
import SettingsGroup from "@/v2/components/admin/SettingsGroup";
import PromoRow from "@/v2/components/admin/PromoRow";
import PromoDialog from "@/v2/components/admin/PromoDialog";
import { deletePromotion, savePromotion } from "./preview-store";

import { useAdminPreviewData } from "./preview-store";



export default function Promotions() {
  const { promotions } = useAdminPreviewData();

  const save = savePromotion;
  const remove = deletePromotion;
  const [edit, setEdit] = useState(undefined); // undefined closed, null new, object editing

  const onSave = async (p) => {
    await save({ data: p });
    toast.success("Brouillon de promotion enregistré");
  };
  const toggle = async (p, active) => {
    const { id, event, name, kind, value, applies_to, starts_at, ends_at, show_banner, code } = p;
    try {
    await save({ data: { id, event: event || "black_friday", name, kind, value, applies_to, starts_at, ends_at, show_banner: show_banner !== false, active, code: code || "" } });
    toast.success(active ? "Promotion activée dans le brouillon" : "Promotion désactivée dans le brouillon");
    } catch (e) { toast.error(e.message || "Modification impossible"); }
  };
  const del = async (p) => {
    if (!window.confirm("Supprimer ce brouillon de promotion ?")) return;
    try { await remove({ data: { id: p.id } });
    toast.success("Brouillon de promotion supprimé");
    } catch (e) { toast.error(e.message || "Suppression impossible"); }
  };

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Promotions</h1>
        <p className="text-sm text-muted-foreground">Aperçu des promotions du workspace, du site, de la page tarifs et du paiement. Brouillons V2 : aucune remise appliquée au paiement.</p>
      </header>
      <SettingsGroup
        title="Campagnes"
        description="La campagne en cours la plus proche de sa fin est celle qui s’affiche."
        action={<Button size="sm" onClick={() => setEdit(null)}><Plus className="mr-1.5 h-4 w-4" />Nouvelle promotion</Button>}
      >
        {promotions.length ? (
          <ul className="flex flex-col divide-y divide-border/60">
            {promotions.map((p) => (
              <PromoRow key={p.id} promo={p} onEdit={() => setEdit(p)} onToggle={(v) => toggle(p, v)} onDelete={() => del(p)} />
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Aucune promotion pour l’instant.</p>
        )}
      </SettingsGroup>
      <PromoDialog open={edit !== undefined} promo={edit || null} onClose={() => setEdit(undefined)} onSave={onSave} />
    </>
  );
}