import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FormatPicker from "@/v2/components/admin/FormatPicker";
import { MediaPicker } from "@/v2/lib/admin-media";

const TARGETS = [["changelog", "Page Nouveautés"], ["home", "Accueil"], ["explorer", "Explorer"], ["strategist", "AI Strategist"], ["defense", "Défense"], ["folders", "Dossiers"], ["url", "Adresse web"]];
const TAGS = [["new", "Nouveau"], ["improved", "Amélioré"], ["none", "Aucune"]];

function Field({ label, error, children, wide }) {
  return (
    <div className={wide ? "grid gap-1.5 sm:col-span-2" : "grid gap-1.5"}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function AnnouncementFields({ f, set, errors }) {
  const target = TARGETS.some(([k]) => k === f.cta_target) ? f.cta_target : "url";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Format" wide>
        <FormatPicker value={f.format} onChange={(v) => set("format", v)} />
      </Field>
      <Field label="Titre" error={errors.title} wide>
        <Input value={f.title} maxLength={80} placeholder="Découvrez Défense" onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field label="Résumé" wide>
        <Textarea value={f.description} maxLength={400} rows={2} placeholder="Une ou deux phrases, montrées sur la carte" onChange={(e) => set("description", e.target.value)} />
      </Field>
      <Field label="Texte complet de la page (facultatif)" wide>
        <Textarea value={f.body} maxLength={5000} rows={5} placeholder={"Un paragraphe.\n\n- Un point\n- Un autre point"} onChange={(e) => set("body", e.target.value)} />
        <p className="text-xs text-muted-foreground">Ligne vide pour un nouveau paragraphe, « - » en début de ligne pour une puce.</p>
      </Field>
      <Field label="Étiquette">
        <Select value={f.tag} onValueChange={(v) => set("tag", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {TAGS.map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Média">
        <Select value={f.media_type} onValueChange={(v) => set("media_type", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="video">Vidéo</SelectItem>
            <SelectItem value="image">Image</SelectItem>
            <SelectItem value="none">Aucun</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      {f.media_type !== "none" && (
        <Field label={f.media_type === "video" ? "Vidéo" : "Image"} error={errors.media_url} wide>
          <MediaPicker key={f.media_type} kind={f.media_type} value={f.media_url} onChange={(v) => set("media_url", v)} />
        </Field>
      )}
      {f.media_type === "video" && (
        <Field label="Image avant lecture (facultatif)" error={errors.poster_url} wide>
          <MediaPicker kind="image" value={f.poster_url} onChange={(v) => set("poster_url", v)} />
        </Field>
      )}
      <Field label="Texte du bouton">
        <Input value={f.cta_label} maxLength={40} placeholder="Ouvrir Défense" onChange={(e) => set("cta_label", e.target.value)} />
      </Field>
      <Field label="Le bouton ouvre">
        <Select value={target} onValueChange={(v) => set("cta_target", v === "url" ? "https://" : v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {TARGETS.map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
      {target === "url" && (
        <Field label="Adresse web" wide>
          <Input value={f.cta_target} placeholder="https://…" onChange={(e) => set("cta_target", e.target.value)} />
        </Field>
      )}
    </div>
  );
}