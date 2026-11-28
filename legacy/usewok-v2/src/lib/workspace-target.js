const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const WORKSPACE_TARGET_KEY = "usewok.workspace.active";
export function storedWorkspace() {
  try { return window.sessionStorage.getItem(WORKSPACE_TARGET_KEY); } catch { return null; }
}
export function validWorkspaceId(value) { return typeof value === "string" && UUID.test(value) ? value : null; }
export function requestedWorkspace(search, stored) {
  return validWorkspaceId(new URLSearchParams(search).get("workspace")) || validWorkspaceId(stored);
}
export function preferredWorkspace(search, remembered, stored) {
  return validWorkspaceId(new URLSearchParams(search).get("workspace")) || validWorkspaceId(remembered) || validWorkspaceId(stored);
}
export function freeWorkspaceRequested(search, stored) {
  const q = new URLSearchParams(search).get("workspace");
  return q === "free" || (!q && stored === "free");
}
