import { useEffect, useState } from "react";
import { Megaphone, X } from "lucide-react";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import "@/styles/ws2-maint.css";

const day = (s) => {
  const [y, m, d] = String(s).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return isNaN(dt) ? s : dt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
};

// The admin's maintenance strip, same rules and text as the old workspace (tt-banner.js): hidden once closed or once
// the day is past. An unseen admin announcement starts the old workspace at once, so its card or window shows here.
export default function Ws2Maintenance() {
  const { warmOld } = useWs2();
  const [m, setM] = useState(null);
  useEffect(() => {
    fetch("/api/site-config", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
      const c = j?.config || j;
      const a = c?.announcement;
      try { if (a?.title && !localStorage.getItem(`tt-ann-seen:${a.id}`)) warmOld(); } catch { /* storage blocked */ }
      const x = c?.maintenance;
      if (!x?.active || !x.date || x.date < new Date(Date.now() - 864e5).toISOString().slice(0, 10)) return;
      const key = `uw-maint-closed:${x.date}:${x.start_time || "08:00"}:${x.end_time || "08:30"}`;
      try { if (localStorage.getItem(key)) return; } catch { /* storage blocked */ }
      setM({ ...x, key });
    }).catch(() => {});
  }, [warmOld]);
  if (!m) return null;
  const close = () => { try { localStorage.setItem(m.key, "1"); } catch { /* storage full */ } setM(null); };
  return (
    <div className="ws2-maint" role="status" data-testid="application banner">
      <p><Megaphone aria-hidden="true" /><span>Scheduled maintenance on {day(m.date)}, from {m.start_time || "08:00"} to {m.end_time || "08:30"} {m.timezone || "UTC"}. UseWok will be temporarily unavailable during this window.</span></p>
      <button type="button" aria-label="Close" onClick={close}><X aria-hidden="true" /></button>
    </div>
  );
}