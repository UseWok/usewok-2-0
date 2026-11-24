import React from "react";
import { studioRequest } from "@/lib/brand-studio";

const isUuid = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || ""));
const asked = new Set();
export const BOOTSTRAP_EVENT = "usewok:workspace-bootstrapped";

/** Once per tab and website: the server reads the website, fills the first campaign, then starts keywords + idea titles (free, idempotent). */
export function bootstrapWorkspace(workspaceId) {
  const key = isUuid(workspaceId) ? workspaceId : "free";
  if (asked.has(key)) return null;
  asked.add(key);
  return studioRequest({ action: "bootstrap", order_id: isUuid(workspaceId) ? workspaceId : null })
    .then((d) => { window.dispatchEvent(new CustomEvent(BOOTSTRAP_EVENT, { detail: d })); window.dispatchEvent(new Event("usewok:campaigns-updated")); return d; })
    .catch(() => { asked.delete(key); return null; });
}

export function useWorkspaceBootstrap(workspaceId, enabled) {
  React.useEffect(() => { if (enabled && workspaceId) bootstrapWorkspace(workspaceId); }, [workspaceId, enabled]);
}
