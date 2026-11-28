export const BLOG_SCOPES = ["blog:read", "blog:write", "blog:publish", "blog:media"];
export const AGENT_SCOPES = [...BLOG_SCOPES, "editorial:write", "placements:write", "social:write", "youtube:write", "clients:write"];
export const ADMIN_SCOPES = ["admin:invitations:read", "admin:invitations:write", "admin:activations:write", "admin:startups:read", "admin:startups:write", "admin:docs:read", "admin:docs:write", "admin:docs:publish", "admin:blog:read", "admin:blog:write", "admin:blog:media", "admin:blog:publish"];
export function agentCanReadDirectory(agent, workspaceId) {
  return agentCanAccessWorkspace(agent, workspaceId) && ["clients:write", "placements:write"].some((scope) => agent.scopes?.includes(scope));
}
export function agentCanAccessWorkspace(agent, workspaceId) {
  return agent.workspace_ids === null || (Array.isArray(agent.workspace_ids) && agent.workspace_ids.includes(workspaceId));
}
export function usableAgentOrder(order) {
  return Boolean(order?.customer_id && order.status === "paid" && !order.archived_at);
}
export function duplicateMatchesWorkspace(existing, workspaceId, type) {
  return existing?.workspace_id === workspaceId && existing?.type === type;
}
export function sameHash(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}