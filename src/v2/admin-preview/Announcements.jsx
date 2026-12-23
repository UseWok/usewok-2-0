import { useState } from "react";


import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/v2/components/ui/button";
import SettingsGroup from "@/v2/components/admin/SettingsGroup";
import AnnouncementRow from "@/v2/components/admin/AnnouncementRow";
import AnnouncementDialog from "@/v2/components/admin/AnnouncementDialog";
import { deleteAnnouncement, saveAnnouncement } from "./preview-store";
import MaintenanceSettings from "@/v2/components/admin/MaintenanceSettings";

import { useAdminPreviewData } from "./preview-store";
const pick = ({ id, title, description, body, tag, format, show_in_news, media_type, media_url, poster_url, cta_label, cta_target }) =>
  ({ id, title, description: description || "", body: body || "", tag: tag || "new", format: format === "modal" ? "modal" : "side", show_in_news: show_in_news !== false, media_type: media_type || "none", media_url: media_url || "", poster_url: poster_url || "", cta_label: cta_label || "", cta_target: cta_target || "" });



export default function Announcements() {
  const { announcements } = useAdminPreviewData();

  const save = saveAnnouncement;
  const remove = deleteAnnouncement;
  const [edit, setEdit] = useState(undefined);

  const run = async (p, msg) => {
    try { await p;
    toast.success(msg);
    } catch (e) { toast.error(e.message || "Modification impossible"); }
  };

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Annonces</h1>
        <p className="text-sm text-muted-foreground">La nouveauté affichée à l’arrivée dans le workspace, en grande fenêtre avec vidéo ou en petite carte sur le côté. Elles restent listées dans « What’s new ».</p>
      </header>
      <SettingsGroup title="Fenêtres" action={<Button size="sm" onClick={() => setEdit(null)}><Plus className="mr-1.5 h-4 w-4" />Nouvelle annonce</Button>}>
        {announcements.length ? (
          <ul className="flex flex-col divide-y divide-border/60">
            {announcements.map((a) => (
              <AnnouncementRow
                key={a.id}
                item={a}
                onEdit={() => setEdit(pick(a))}
                onToggle={(v) => run(save({ data: { ...pick(a), active: v } }), v ? "Annonce activée sur le site" : "Annonce désactivée sur le site")}
                onDelete={() => { if (window.confirm("Supprimer cette annonce ?")) run(remove({ data: { id: a.id } }), "Annonce supprimée du site"); }}
              />
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Aucune annonce pour l’instant.</p>
        )}
      </SettingsGroup>
      <MaintenanceSettings />
      <AnnouncementDialog
        open={edit !== undefined}
        item={edit ? { ...edit, active: announcements.find((a) => a.id === edit.id)?.active ?? true } : null}
        onClose={() => setEdit(undefined)}
        onSave={async (a) => { await save({ data: a }); toast.success("Annonce enregistrée et publiée"); }}
      />
    </>
  );
}