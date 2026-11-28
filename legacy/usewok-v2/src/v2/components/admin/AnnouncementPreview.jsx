import { X } from "lucide-react";

function Media({ a, className }) {
  if (a.media_type === "none") return null;
  return (
    <div className={`aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-foreground/[0.06] ${className || ""}`}>
      {a.media_url && a.media_type === "image" && <img src={a.media_url} alt="" className="h-full w-full object-cover" />}
      {a.media_url && a.media_type === "video" && <video src={a.media_url} poster={a.poster_url || undefined} muted autoPlay loop playsInline className="h-full w-full object-cover" />}
    </div>
  );
}

function Cta({ a }) {
  return (
    <div className="mt-auto flex gap-2 pt-1">
      {a.cta_label && <span className="inline-flex h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground">{a.cta_label}</span>}
      <span className="inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium text-muted-foreground">{a.cta_label ? "Later" : "Got it"}</span>
    </div>
  );
}

// the announcement as the workspace shows it: the large window, or the small card in the corner
export default function AnnouncementPreview({ a }) {
  if (a.format === "side") {
    // always dark, in the bottom corner next to the sidebar, like the workspace shows it
    return (
      <div className="flex justify-start rounded-xl bg-muted/60 p-4">
        <div className="w-[340px] max-w-full rounded-[20px] bg-foreground p-2.5 text-background shadow-xl ring-1 ring-foreground/10">
          {a.media_type !== "none" && (
            <div className="relative h-[148px] overflow-hidden rounded-xl bg-background/10">
              {a.media_url && a.media_type === "image" && <img src={a.media_url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              {a.media_url && a.media_type === "video" && <video src={a.media_url} poster={a.poster_url || undefined} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-cover" />}
            </div>
          )}
          <div className="px-2.5 pb-2 pt-4">
            {a.tag !== "none" && <span className="mb-2 inline-flex h-5 items-center rounded-full bg-primary-foreground/15 px-1.5 text-[11px] font-medium">{a.tag === "improved" ? "Improved" : "New"}</span>}
            <p className="text-xl font-semibold leading-tight tracking-tight">{a.title || "Titre de l’annonce"}</p>
            <p className="mt-1 text-[13px] text-background/70">{a.description || "Résumé"}</p>
            <div className="mt-4 flex items-center gap-1.5">
              {a.cta_label && <span className="inline-flex h-9 items-center rounded-lg bg-violet-500 px-3 text-xs font-medium text-white">{a.cta_label}</span>}
              <span className="inline-flex h-9 items-center rounded-lg px-3 text-xs font-medium">Later</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-muted p-1">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-popover p-1.5 sm:flex-row">
        <Media a={a} className="sm:w-1/2" />
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-lg font-semibold leading-tight">{a.title || "Titre de l’annonce"}</span>
            <X className="h-4 w-4 shrink-0 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">{a.description || "Description"}</p>
          <Cta a={a} />
        </div>
      </div>
    </div>
  );
}