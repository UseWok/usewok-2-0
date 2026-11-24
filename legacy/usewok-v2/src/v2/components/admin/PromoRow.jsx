import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Megaphone, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/v2/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import StatusBadge from "@/v2/components/admin/StatusBadge";
import { EVENT_ICON } from "@/v2/components/admin/EventPicker";
import { EVENT_META, KIND_META, offerParts } from "@/v2/lib/promo-kinds";

const day = (d) => format(new Date(d), "d MMM yyyy, HH:mm", { locale: fr });

export default function PromoRow({ promo, onEdit, onToggle, onDelete }) {
  const ev = promo.event || "black_friday";
  const Icon = EVENT_ICON[ev];
  return (
    <li className="flex flex-col gap-3 py-3 transition-colors sm:flex-row sm:items-center">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted" style={{ color: EVENT_META[ev].color }}><Icon className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{promo.name}</span>
          <StatusBadge promo={promo} />
          {promo.show_banner && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Megaphone className="h-3 w-3" />Bannière</span>}
          {promo.code && <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{promo.code}</code>}
        </div>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {KIND_META[promo.kind].label} · {offerParts(promo).map(([t]) => t).join("")}
        </p>
        <p className="text-xs text-muted-foreground">{day(promo.starts_at)} → {day(promo.ends_at)}</p>
      </div>
      <div className="flex items-center gap-1">
        <Switch checked={!!promo.active} onCheckedChange={onToggle} aria-label="Activer la promotion" className="mr-2" />
        <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Modifier"><Pencil className="h-4 w-4" /></Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Supprimer" className="hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer « {promo.name} » ?</AlertDialogTitle>
              <AlertDialogDescription>La promotion et sa bannière disparaissent tout de suite du workspace.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Supprimer</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  );
}