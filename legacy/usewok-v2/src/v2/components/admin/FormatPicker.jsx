import { cn } from "@/lib/utils";

// the two ways an announcement shows in the workspace, each drawn as a small screen
const FORMATS = [
  { key: "modal", label: "Grande fenêtre", hint: "Au centre, avec sa vidéo" },
  { key: "side", label: "Petite carte", hint: "Discrète, dans le coin" },
];

function Screen({ kind }) {
  return (
    <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-md border border-border bg-muted">
      <span className="absolute inset-y-0 left-0 w-1/5 border-r border-border bg-background/60" />
      {kind === "modal" ? (
        <span className="absolute left-1/2 top-1/2 flex h-3/5 w-3/5 -translate-x-1/2 -translate-y-1/2 gap-1 rounded-sm bg-background p-1 shadow-sm ring-1 ring-border">
          <span className="w-1/2 rounded-[2px] bg-primary/25" />
          <span className="flex flex-1 flex-col gap-1 pt-0.5"><span className="h-1 w-4/5 rounded bg-foreground/40" /><span className="h-1 w-3/5 rounded bg-foreground/20" /></span>
        </span>
      ) : (
        <span className="absolute bottom-1.5 right-1.5 flex w-1/3 flex-col gap-1 rounded-sm bg-background p-1 shadow-sm ring-1 ring-border">
          <span className="aspect-video w-full rounded-[2px] bg-primary/25" />
          <span className="h-1 w-4/5 rounded bg-foreground/40" />
        </span>
      )}
    </span>
  );
}

export default function FormatPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Format" className="grid grid-cols-2 gap-3">
      {FORMATS.map((f) => (
        <button
          key={f.key}
          type="button"
          role="radio"
          aria-checked={value === f.key}
          onClick={() => onChange(f.key)}
          className={cn(
            "flex flex-col gap-2 rounded-lg border p-2.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            value === f.key ? "border-primary ring-1 ring-primary" : "border-border"
          )}
        >
          <Screen kind={f.key} />
          <span>
            <span className="block text-sm font-medium">{f.label}</span>
            <span className="block text-xs text-muted-foreground">{f.hint}</span>
          </span>
        </button>
      ))}
    </div>
  );
}