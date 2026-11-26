import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Admin switch: "Oui" sends every signed-in non-admin account to the "Coming soon" page.
export default function GateSwitch() {
  const [on, setOn] = useState(null);
  useEffect(() => {
    supabase.from("site_gate").select("coming_soon").eq("id", 1).maybeSingle().then(({ data }) => setOn(!!data?.coming_soon));
  }, []);
  const set = async (v) => {
    const prev = on;
    setOn(v);
    const { data, error } = await supabase.from("site_gate").update({ coming_soon: v, updated_at: new Date().toISOString() }).eq("id", 1).select("coming_soon").maybeSingle();
    if (error || !data || data.coming_soon !== v) { setOn(prev); toast.error("Modification impossible"); return; }
    toast.success(v ? "Accès bloqué : page « Bientôt disponible » active" : "Accès ouvert à tous");
  };
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-semibold">Bloquer l’accès (bientôt disponible)</p>
        <p className="text-xs text-muted-foreground">Oui : après inscription ou connexion, les comptes voient une page « Coming soon ». Les admins passent toujours.</p>
      </div>
      <div className="flex shrink-0 gap-1 rounded-lg border border-border p-1" role="radiogroup">
        {[["Oui", true], ["Non", false]].map(([label, v]) => (
          <button key={label} type="button" role="radio" aria-checked={on === v} disabled={on === null}
            onClick={() => on !== v && set(v)}
            className={"rounded-md px-4 py-1.5 text-sm font-medium " + (on === v ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
