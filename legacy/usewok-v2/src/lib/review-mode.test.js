import { expect, test } from "bun:test";
import { reviewModePolicy } from "../../supabase/functions/_shared/review-mode.js";

const chosen = { review_mode_chosen_at: "2026-11-05T07:00:00Z", auto_approve_content: true };
test("an unanswered choice does not authorize automatic scheduling", () => {
  const policy = reviewModePolicy({ auto_approve_content: true, brief_locked_at: "2026-11-05T07:00:00Z" });
  expect(policy.mode).toBe("choice_pending");
  expect(policy.automatic_scheduling).toBeUndefined();
  expect(policy.can_enable_review).toBe(true);
});
test("before work starts either choice remains available", () => {
  expect(reviewModePolicy(chosen).can_enable_review).toBe(true);
  expect(reviewModePolicy(chosen).automatic_scheduling).toBeUndefined();
});
test("after launch automatic cannot switch back to review", () => {
  expect(reviewModePolicy({ ...chosen, brief_locked_at: "2026-11-05T07:00:00Z" }).can_enable_review).toBe(false);
});
test("after launch review may switch to automatic", () => {
  expect(reviewModePolicy({ ...chosen, auto_approve_content: false, brief_locked_at: "2026-11-05T07:00:00Z" }).can_enable_review).toBe(true);
});
test("Review never times out and sends no automatic authorization", () => {
  const policy = reviewModePolicy({ ...chosen, auto_approve_content: false, brief_locked_at: "2026-11-05T07:00:00Z" });
  expect(policy.review_timeout_days).toBeNull();
  expect(policy.mode).toBe("review");
  expect(policy.automatic_scheduling).toBeUndefined();
});
test("automatic launch tells Operator to schedule completed current-version content without waiting", () => {
  expect(reviewModePolicy({ ...chosen, brief_locked_at: "2026-11-05T07:00:00Z" }).automatic_scheduling).toEqual({ authorized: true, wait_for_client: false, schedule_completed_content: true, approval_route: "submit-review", require_current_version_approval: true });
});
test("test campaigns never authorize external scheduling", () => {
  expect(reviewModePolicy({ ...chosen, brief_locked_at: "2026-11-05T07:00:00Z", automation_test: true }).automatic_scheduling).toBeUndefined();
});