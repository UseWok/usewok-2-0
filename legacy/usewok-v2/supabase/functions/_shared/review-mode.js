/** Cloud-owned mode; an unanswered choice never authorizes automatic publication. */
export function reviewModePolicy(order = {}) {
  const chosen = Boolean(order.review_mode_chosen_at);
  const automatic = chosen && order.auto_approve_content === true;
  return {
    mode: !chosen ? "choice_pending" : automatic ? "automatic" : "review",
    review_timeout_days: null,
    can_enable_review: !order.brief_locked_at || !automatic,
    ...(automatic && order.brief_locked_at && !order.automation_test ? {
      automatic_scheduling: { authorized: true, wait_for_client: false, schedule_completed_content: true, approval_route: "submit-review", require_current_version_approval: true },
    } : {}),
  };
}