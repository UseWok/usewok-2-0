import { BadgePercent, Clock, Euro, Gift, Percent } from "lucide-react";
import { KINDS, KIND_META } from "@/v2/lib/promo-kinds";
import { cn } from "@/lib/utils";

export const KIND_ICON = { percent_off: Percent, amount_off: Euro, first_payment: BadgePercent, free_months: Gift, extended_trial: Clock };

export default function KindPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Type de promotion" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {KINDS.map((k) => {
        const Icon = KIND_ICON[k];
        const on = value === k;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(k)}
            className={cn(
              "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              on ? "border-foreground bg-muted/60" : "border-border",
            )}
          >
            <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-md", on ? "bg-foreground text-background" : "bg-muted text-muted-foreground")}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium">{KIND_META[k].label}</span>
              <span className="block text-xs text-muted-foreground">{KIND_META[k].hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}