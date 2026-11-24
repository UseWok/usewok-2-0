import { Flame, Flower2, Sparkles, Sun, Zap } from "lucide-react";
import { EVENTS, EVENT_META } from "@/v2/lib/promo-kinds";
import { cn } from "@/lib/utils";

export const EVENT_ICON = { black_friday: Flame, cyber_monday: Zap, summer_sale: Sun, new_year: Sparkles, spring_sale: Flower2 };

// the event sets the theme: icon and color of the banners, the countdowns and the pricing ribbons
export default function EventPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Événement" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {EVENTS.map((k) => {
        const Icon = EVENT_ICON[k];
        const on = value === k;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(k)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-lg border p-3 text-center transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              on ? "border-foreground bg-muted/60" : "border-border",
            )}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-foreground/[0.06]" style={{ color: EVENT_META[k].color }}>
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium leading-tight">{EVENT_META[k].label}</span>
          </button>
        );
      })}
    </div>
  );
}