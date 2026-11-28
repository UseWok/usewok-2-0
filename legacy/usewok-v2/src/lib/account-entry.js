/** Entry follows verified account entitlements, never browser completion flags; a signed-in session never lands on the landing page. */
import { safePath } from "./auth-intent.js";

export function hasWorkspaceAccess(stage) {
  return ["active_workspace", "completed_workspace"].includes(stage?.stage) && Boolean(stage?.order_id);
}
export function accountEntry(stage) { return hasWorkspaceAccess(stage) ? stage.last_workspace_id ? `/app?workspace=${stage.last_workspace_id}` : stage.path || "/app" : isNewAccount(stage) ? "/onboarding" : "/app"; }
function isNewAccount(stage) { return Boolean(stage) && stage.stage !== "results_ready" && !(stage.answers && (stage.answers.url || stage.answers.brandName)); }

/** The questionnaire is opt-in; only an explicit destination resumes it. */
export function accountAuthDestination(stage, destination = "/") {
  const path = safePath(destination, "/");
  return path === "/" ? accountEntry(stage) : path;
}