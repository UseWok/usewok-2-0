import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAccessToken } from "@base44/sdk";
import { ws2Api } from "@/lib/ws2-api";
import { legacyScripts } from "@/components/legacy/legacy-assets";
import { legacyModalLayer } from "@/components/legacy/legacy-modal";
import { AGENTS } from "@/components/team/team-model";

// The workspace records the original Defense page reads (/api/strategist), with its scripts ready. The demo
// workspace asks for the sample records, like the original workspace's preview.
async function strategy(ws, preview) {
  const token = getAccessToken();
  const get = (pv) => fetch(`/api/strategist?ws=${encodeURIComponent(ws)}`, {
    cache: "no-store",
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(pv ? { "x-usewok-preview": "1" } : {}) },
  });
  let r = await get(preview);
  if (!r.ok && preview) r = await get(false);
  if (!r.ok) throw new Error("The missions could not be loaded.");
  return r.json();
}

export function useDfRaw(ws, sample) {
  const [raw, setRaw] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!ws) return;
    let alive = true;
    Promise.all([legacyScripts(), strategy(ws, sample)])
      .then(([, v]) => { if (alive) { setErr(""); setRaw(v); } })
      .catch((e) => alive && setErr(e.message));
    return () => { alive = false; };
  }, [ws, sample]);
  return { raw, err };
}

/** What people search on Google today and what rises this week in the stored AI answers, for the agent who reads them. */
export function useTrends(ws, on) {
  return useQuery({ queryKey: ["ws-trends", ws], enabled: !!ws && on, staleTime: 6e5, queryFn: () => ws2Api(`/api/trends?ws=${encodeURIComponent(ws)}`) }).data;
}

/** A Defense agent under the Team agent's name: Atlas for the researcher, Nova for the writer… */
export function dfAgent(model, agent) {
  const base = model.agents.find((x) => x.k === agent.glyph);
  return base ? { ...base, n: agent.name, role: agent.role } : null;
}

export const teamOf = (k) => AGENTS.find((a) => a.glyph === k);

/** Opens the original workflow window on a mission. */
export function openDfFlow(a, m, model, dark) {
  return legacyModalLayer(dark).then(() => window.ttDfFlow.open(null, a, m, { model }));
}