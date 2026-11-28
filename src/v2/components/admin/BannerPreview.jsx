import { X } from "lucide-react";
import { EVENT_META, offerParts } from "@/v2/lib/promo-kinds";
import { EVENT_ICON } from "@/v2/components/admin/EventPicker";
import useCountdown from "@/v2/components/admin/useCountdown";

// The workspace's top banner, as visitors see it (always dark, like in the app)
export default function BannerPreview({ promo }) {
  const left = useCountdown(promo.ends_at);
  const ev = promo.event || "black_friday";
  const Icon = EVENT_ICON[ev];
  const color = EVENT_META[ev].color;
  const dot = <span className="text-white/35">·</span>;
  return (
    <div className="flex h-10 items-center rounded-xl border border-white/[0.06] bg-[#0b1010] text-sm text-white">
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap px-4">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Icon className="h-4 w-4" style={{ color }} />
          {promo.name || EVENT_META[ev].label}
        </span>
        {dot}
        <span className="text-white/80">
          {offerParts(promo).map(([t, hi], i) => (
            <span key={i} style={hi ? { color } : undefined}>{t}</span>
          ))}
        </span>
        <span className="hidden items-center gap-2.5 tabular-nums text-white/45 md:inline-flex">
          {dot}
          Fin dans {left}
        </span>
        {dot}
        <span className="font-semibold">J’en profite →</span>
      </div>
      <span className="mr-1.5 grid h-7 w-7 place-items-center rounded-md text-white/55">
        <X className="h-4 w-4" />
      </span>
    </div>
  );
}