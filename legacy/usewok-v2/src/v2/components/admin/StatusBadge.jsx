import { cn } from "@/lib/utils";
import { statusOf } from "@/v2/lib/promo-kinds";

const S = {
  live: ["En cours", "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400", "bg-emerald-500"],
  scheduled: ["Programmée", "bg-blue-500/10 text-blue-700 dark:text-blue-400", "bg-blue-500"],
  ended: ["Terminée", "bg-muted text-muted-foreground", "bg-muted-foreground/50"],
  off: ["Désactivée", "bg-muted text-muted-foreground", "bg-muted-foreground/50"],
};

export default function StatusBadge({ promo }) {
  const [label, cls, dot] = S[statusOf(promo)];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", cls)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}