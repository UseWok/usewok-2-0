import { useEffect, useState } from "react";


import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/v2/components/ui/button";
import { Input } from "@/components/ui/input";
import SettingsGroup from "@/v2/components/admin/SettingsGroup";
import { savePlans } from "./preview-store";
import { DEFAULT_PLANS, PERIODS, PLAN_KEYS, PLAN_LABEL } from "@/v2/lib/promo-kinds";

import { useAdminPreviewData } from "./preview-store";



export default function Pricing() {
  const { plans } = useAdminPreviewData();

  const save = savePlans;
  const [f, setF] = useState(plans?.value || DEFAULT_PLANS);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setF(plans?.value || DEFAULT_PLANS); }, [plans]);
  const set = (k, p, v) => setF((x) => ({ ...x, [k]: { ...x[k], [p]: v === "" ? "" : Math.max(0, Math.round(Number(v))) } }));
  const bad = PLAN_KEYS.some((k) => PERIODS.some(([p]) => !(f[k]?.[p] >= 1)));

  const submit = async () => {
    setBusy(true);
    try {
      await save({ data: f });
      toast.success("Brouillon de tarifs enregistré");
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Tarifs des plans</h1>
        <p className="text-sm text-muted-foreground">Brouillon de prix V2 en euros par période. Aucun effet sur les abonnements ou le paiement actuel.</p>
      </header>
      <SettingsGroup title="Prix par période">
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                <th className="px-3 py-2 font-medium">Plan</th>
                {PERIODS.map(([p, l]) => <th key={p} className="px-3 py-2 font-medium">{l}</th>)}
              </tr>
            </thead>
            <tbody>
              {PLAN_KEYS.map((k) => (
                <tr key={k} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">{PLAN_LABEL[k]}</td>
                  {PERIODS.map(([p]) => (
                    <td key={p} className="px-3 py-2">
                      <div className="relative w-28">
                        <Input type="number" min="1" step="1" value={f[k]?.[p] ?? ""} onChange={(e) => set(k, p, e.target.value)} className="pr-7 tabular-nums" />
                        <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted-foreground">€</span>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setF(DEFAULT_PLANS)} disabled={busy}>Prix d’origine</Button>
          <Button onClick={submit} disabled={busy || bad}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Enregistrer
          </Button>
        </div>
      </SettingsGroup>
    </>
  );
}