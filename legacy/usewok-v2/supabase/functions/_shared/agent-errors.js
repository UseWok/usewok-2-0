// Explicit, machine-readable agent-api errors so Operator / Publishing Control retry only what can succeed.
/** Precise reason an order is not usable for automation right now. */
export function workspaceInactiveReason(order, now = Date.now()) {
  if (!order) return "workspace_not_found";
  if (order.archived_at) return "workspace_archived";
  if (order.status !== "paid") return "workspace_not_paid";
  if (!order.brief_locked_at || !order.automation_prepared_at) return "work_not_started";
  if (order.automation_paused) return "automation_paused";
  if (Date.parse(order.automation_paused_until) > now) return "automation_paused_until";
  return "workspace_not_eligible";
}

const HINTS = {
  unauthorized: "Check the Bearer agent key; it may be revoked or expired.",
  forbidden_scope: "This key lacks the scope for this type or workspace. Use the key assigned to this workspace.",
  workspace_not_found: "The workspace id is unknown or not assigned to this key.",
  workspace_archived: "The workspace was archived. Stop sending work for it.",
  workspace_not_paid: "The workspace is not a paid campaign. Do not produce for it.",
  work_not_started: "The client has not started work yet. Retry after the work-start event.",
  automation_paused: "Automation is paused by staff. Retry after the resume event.",
  automation_paused_until: "Automation is temporarily paused. Retry after retry_after.",
  workspace_not_eligible: "The workspace is not eligible for automation right now.",
  not_found: "The item does not exist or is not visible to this key. Re-list before retrying.",
  validation_failed: "Fix the request fields listed in details, then resend with the same idempotency key.",
  conflict: "The item changed. Reload it, re-apply your change and resend.",
  rate_limited: "Too many requests. Wait retry_after seconds.",
  server_error: "Temporary failure. Retry with exponential backoff and the same idempotency key.",
  unavailable: "Service temporarily unavailable. Retry with exponential backoff.",
};
const RETRYABLE = new Set(["work_not_started", "automation_paused", "automation_paused_until", "conflict", "rate_limited", "server_error", "unavailable"]);

function codeFor(status, message, reason) {
  const m = String(message || "").toLowerCase();
  if (status === 401) return "unauthorized";
  if (status === 429) return "rate_limited";
  if (status === 409) return "conflict";
  if (status === 400 || status === 422) return "validation_failed";
  if (status === 503) return "unavailable";
  if (status >= 500) return "server_error";
  if (reason && (status === 403 || status === 404) && /workspace|unlaunched|placement|inactive/.test(m)) return reason;
  if (status === 403) return /unlaunched|not started/.test(m) ? "work_not_started" : /workspace/.test(m) && !/allowed|permission|scope/.test(m) ? "workspace_not_eligible" : "forbidden_scope";
  if (status === 404) return /workspace/.test(m) ? "workspace_not_found" : "not_found";
  return "error";
}

/** Adds code, retryable, hint, retry_after and request_id to any error body without removing existing fields. */
export function enrichAgentError(status, body, { reason, retryAfter, requestId } = {}) {
  if (status < 400 || !body || typeof body !== "object" || Array.isArray(body)) return body;
  const message = typeof body.error === "string" ? body.error : body.message;
  const code = body.code || codeFor(status, message, reason);
  const retryable = RETRYABLE.has(code);
  const out = { success: false, ...body, code, retryable, hint: body.hint || HINTS[code] || null, request_id: requestId || null };
  if (body.error && typeof body.error === "object") { out.details = body.error; out.error = "Invalid request fields."; }
  if (retryable) out.retry_after = retryAfter ?? (code === "conflict" ? 0 : code === "rate_limited" ? 30 : code === "automation_paused_until" ? null : 60);
  return out;
}
