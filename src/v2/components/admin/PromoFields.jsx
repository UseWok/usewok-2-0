import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APPLIES, APPLY_LABEL, KIND_META, NO_PERIOD } from "@/v2/lib/promo-kinds";

function Field({ label, children, error }) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

// the campaign's details; `f` holds the form, `set(key, value)` changes one field
export default function PromoFields({ f, set, errors }) {
  const unit = KIND_META[f.kind].unit;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nom de la campagne" error={errors.name}>
        <Input value={f.name} maxLength={40} placeholder="Black Friday" onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="Valeur" error={errors.value}>
        <div className="relative">
          <Input type="number" min="1" inputMode="decimal" value={f.value} onChange={(e) => set("value", e.target.value)} className="pr-14" />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">{unit}</span>
        </div>
      </Field>
      {!NO_PERIOD.includes(f.kind) && (
        <Field label="S’applique à">
          <Select value={f.applies_to} onValueChange={(v) => set("applies_to", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {APPLIES.map((a) => <SelectItem key={a} value={a}>{APPLY_LABEL[a]}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      )}
      <Field label="Code promo (facultatif)" error={errors.code}>
        <Input value={f.code} maxLength={24} placeholder="BLACKFRIDAY" className="uppercase" onChange={(e) => set("code", e.target.value)} />
      </Field>
      <Field label="Début">
        <Input type="datetime-local" value={f.starts_at} onChange={(e) => set("starts_at", e.target.value)} />
      </Field>
      <Field label="Fin" error={errors.ends_at}>
        <Input type="datetime-local" value={f.ends_at} onChange={(e) => set("ends_at", e.target.value)} />
      </Field>
      {[["active", "Promotion active", "Désactivez-la pour la mettre en pause"], ["show_banner", "Bannière en haut du workspace", "Avec le compte à rebours jusqu’à la fin"]].map(([k, l, h]) => (
        <label key={k} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50">
          <span>
            <span className="block text-sm font-medium">{l}</span>
            <span className="block text-xs text-muted-foreground">{h}</span>
          </span>
          <Switch checked={f[k]} onCheckedChange={(v) => set(k, v)} />
        </label>
      ))}
    </div>
  );
}