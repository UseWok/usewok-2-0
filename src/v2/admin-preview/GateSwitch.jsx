import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminDrafts } from "./preview-store";

// Admin switch: "Oui" sends every signed-in non-admin account to the "Coming soon" page.
export default function GateSwitch() {
  const [on, setOn] = useState(null);
  useEffect(() => {
    adminDrafts("GET").then((d) => setOn(!!d.coming_soon)).catch(() => setOn(false));
  }, []);
  const set = async (v) => {
    const prev = on;
    setOn(v);
    try {
      const d = await adminDrafts("POST", { coming_soon: v });
      if (d.coming_soon !== v) throw new Error();
      toast.success(v ? "Accès bloqué : page « Bientôt disponible » active" : "Accès ouvert à tous");
    } catch {
      setOn(prev);
      toast.error("Modification impossible");
    }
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