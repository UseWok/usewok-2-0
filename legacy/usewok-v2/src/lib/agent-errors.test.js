import { describe, expect, test } from "bun:test";
import { enrichAgentError, workspaceInactiveReason } from "../../supabase/functions/_shared/agent-errors.js";

describe("agent-api errors", () => {
  test("unstarted workspace is retryable with an explicit code", () => {
    const reason = workspaceInactiveReason({ status: "paid", brief_locked_at: null });
    const out = enrichAgentError(403, { error: "Unknown or unlaunched workspace." }, { reason });
    expect(out.code).toBe("work_not_started");
    expect(out.retryable).toBe(true);
  });
  test("archived workspace is never retried", () => {
    const out = enrichAgentError(403, { error: "Unknown or unauthorized active workspace." }, { reason: workspaceInactiveReason({ status: "paid", archived_at: "2026-10-01" }) });
    expect(out.code).toBe("workspace_archived");
    expect(out.retryable).toBe(false);
  });
  test("missing scope is a non-retryable permission error", () => {
    const out = enrichAgentError(403, { error: "This key is not allowed to write this type." });
    expect(out.code).toBe("forbidden_scope");
    expect(out.retryable).toBe(false);
  });
  test("missing deliverable is not_found and validation keeps details", () => {
    expect(enrichAgentError(404, { error: "Deliverable not found" }).code).toBe("not_found");
    const v = enrichAgentError(400, { error: { fieldErrors: { title: ["Required"] } } });
    expect(v.code).toBe("validation_failed");
    expect(v.details.fieldErrors.title[0]).toBe("Required");
  });
  test("server failures are retryable and successes untouched", () => {
    expect(enrichAgentError(500, { error: "x" }).retryable).toBe(true);
    expect(enrichAgentError(200, { ok: 1 })).toEqual({ ok: 1 });
  });
});
