import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Ws2Bridge from "@/components/ws2/Ws2Bridge";
import { ws2Api } from "@/lib/ws2-api";

const Ctx = createContext(null);
// same rule as the original workspace: dark unless light was chosen, or the system's when "system" is set
const savedDark = () => {
  try {
    const appearance = JSON.parse(localStorage.getItem("tt-appearance") || "null")?.theme;
    const saved = JSON.parse(localStorage.getItem("tt-state") || "null")?.theme;
    return appearance === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : saved !== "light";
  } catch { return true; }
};
const savedCur = () => {
  try { return JSON.parse(localStorage.getItem("tt-ws") || "null")?.cur || null; } catch { return null; }
};

// Sites of the account, the theme, and the original workspace's windows (opened through the bridge).
// The selected site is the original workspace's own saved value (tt-ws), so both always show the same site.
export function Ws2Provider({ children }) {
  const bridge = useRef(null);
  const [curId, setCurId] = useState(null);
  // this layout renders in the browser only (ssr: false), so the saved theme is known on the very first paint
  const [dark, setDark] = useState(savedDark);
  const sitesQ = useQuery({ queryKey: ["ws2-sites"], queryFn: () => ws2Api("/api/workspaces").then((d) => d.workspaces || []) });
  const accountQ = useQuery({ queryKey: ["ws2-account"], queryFn: () => ws2Api("/api/account") });

  useEffect(() => {
    setCurId(savedCur());
    // a site created or chosen in the original windows, or a theme changed there
    const onStorage = (e) => {
      if (e.key === "tt-ws") { setCurId(savedCur()); sitesQ.refetch(); }
      if (e.key === "tt-state" || e.key === "tt-appearance") setDark(savedDark());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // the account's theme is the same on every device: it wins over this browser's copy as soon as it is known
  const accountTheme = accountQ.data?.theme;
  useEffect(() => {
    if (!accountTheme) return;
    const d = accountTheme === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : accountTheme === "dark";
    try {
      const a = JSON.parse(localStorage.getItem("tt-appearance") || "null") || {};
      const s = JSON.parse(localStorage.getItem("tt-state") || "null") || {};
      localStorage.setItem("tt-appearance", JSON.stringify({ ...a, theme: accountTheme }));
      localStorage.setItem("tt-state", JSON.stringify({ ...s, theme: d ? "dark" : "light" }));
    } catch { /* storage full */ }
    setDark(d);
  }, [accountTheme]);

  const sites = sitesQ.data || [];
  const current = sites.find((s) => s.id === curId) || sites[0] || null;

  const selectSite = (site) => {
    if (site.id === current?.id) return;
    setCurId(site.id);
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem("tt-ws") || "null") || {}; } catch { /* start fresh */ }
    const old = Array.isArray(saved.list) ? saved.list : [];
    saved.list = sites.map((s) => ({ ...(old.find((o) => o.id === s.id) || {}), id: s.id, name: s.name, slug: s.slug }));
    saved.cur = site.id;
    localStorage.setItem("tt-ws", JSON.stringify(saved));
    bridge.current?.reload();
  };

  const openOld = (modal, opts) => bridge.current?.open(modal, opts);
  const warmOld = useCallback(() => bridge.current?.warm(), []);
  // once the page has settled, the windows get ready in the background (an idle moment, never during the first render)
  useEffect(() => {
    let idle;
    const t = setTimeout(() => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(warmOld, { timeout: 4000 }) : setTimeout(warmOld, 0);
    }, 6000);
    return () => { clearTimeout(t); if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle); };
  }, [warmOld]);
  const onTheme = useCallback((d) => setDark(d), []);
  const onSites = useCallback(() => { setCurId(savedCur()); sitesQ.refetch(); }, []);

  const value = { sites, current, loading: sitesQ.isLoading, account: accountQ.data, dark, selectSite, openOld, warmOld };
  return (
    <Ctx.Provider value={value}>
      {children}
      <Ws2Bridge ref={bridge} onTheme={onTheme} onSites={onSites} />
    </Ctx.Provider>
  );
}

export const useWs2 = () => useContext(Ctx);