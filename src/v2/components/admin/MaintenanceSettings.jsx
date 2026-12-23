import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/v2/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SettingsGroup from "@/v2/components/admin/SettingsGroup";
import ToggleCard from "@/v2/components/admin/ToggleCard";
import { saveMaintenance, useAdminPreviewData } from "@/v2/admin-preview/preview-store";

const ZONES = [["UTC", "UTC"], ["CET", "CET (Paris)"], ["GMT", "GMT (Londres)"], ["ET", "ET (New York)"], ["PT", "PT (Los Angeles)"]];
const EMPTY = { active: false, date: "", start_time: "08:00", end_time: "08:30", timezone: "UTC" };

// Scheduled maintenance: the warning strip shown at the top of every workspace.
export default function MaintenanceSettings() {
  const { maintenance, status } = useAdminPreviewData();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setForm({ ...EMPTY, ...(maintenance || {}) }); }, [maintenance]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const dirty = JSON.stringify({ ...EMPTY, ...(maintenance || {}) }) !== JSON.stringify(form);

  const submit = async (e) => {
    e.preventDefault();
    if (form.active && !form.date) return toast.error("Choisissez la date de la maintenance.");
    if (form.active && form.end_time <= form.start_time) return toast.error("L’heure de fin doit suivre l’heure de début.");
    setBusy(true);
    try {
      await saveMaintenance({ data: form });
      toast.success(form.active ? "Bannière de maintenance publiée" : "Bannière de maintenance désactivée");
    } catch (err) { toast.error(err.message || "Enregistrement impossible"); }
    setBusy(false);
  };

  return (
    <SettingsGroup title="Maintenance programmée" description="Bandeau d’avertissement affiché en haut du workspace pendant la fenêtre choisie.">
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-lg border p-3">
        <ToggleCard label="Afficher la bannière" hint="Visible par tous les comptes jusqu’à sa fermeture." checked={form.active} onChange={(v) => setForm((f) => ({ ...f, active: v }))} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="flex flex-col gap-1.5"><Label htmlFor="mt-date">Date</Label><Input id="mt-date" type="date" value={form.date} onChange={set("date")} /></div>
          <div className="flex flex-col gap-1.5"><Label htmlFor="mt-start">Début</Label><Input id="mt-start" type="time" value={form.start_time} onChange={set("start_time")} /></div>
          <div className="flex flex-col gap-1.5"><Label htmlFor="mt-end">Fin</Label><Input id="mt-end" type="time" value={form.end_time} onChange={set("end_time")} /></div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mt-tz">Fuseau</Label>
            <select id="mt-tz" value={form.timezone} onChange={set("timezone")} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              {ZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={busy || !dirty || status !== "ready"}>{busy ? "Enregistrement…" : "Enregistrer"}</Button>
        </div>
      </form>
    </SettingsGroup>
  );
}