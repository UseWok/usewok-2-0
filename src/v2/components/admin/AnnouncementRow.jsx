import { Image, Megaphone, Pencil, Trash2, Video } from "lucide-react";
import { Button } from "@/v2/components/ui/button";
import { Switch } from "@/components/ui/switch";

const ICON = { video: Video, image: Image, none: Megaphone };

export default function AnnouncementRow({ item, onEdit, onToggle, onDelete }) {
  const Icon = ICON[item.media_type] || Megaphone;
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-medium">{item.title}</span>
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">{item.format === "modal" ? "Grande fenêtre" : "Petite carte"}</span>
        </span>
        <span className="block truncate text-sm text-muted-foreground">{item.description || "Sans description"}</span>
      </div>
      <Switch checked={!!item.active} onCheckedChange={onToggle} aria-label="Activer l’annonce" className="mr-2" />
      <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Modifier"><Pencil className="h-4 w-4" /></Button>
      <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Supprimer" className="hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
    </li>
  );
}