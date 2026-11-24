/** Only an authenticated administrator may approve the exact current URL plan. */
export function cleanupApproved(trigger, body, plan) {
  const approved = body?.approved_cleanup;
  if (trigger !== "admin" || body?.dry_run === true || !approved) return false;
  const normalize = value => Array.isArray(value) && value.every(item => typeof item === "string") ? [...new Set(value)].sort() : null;
  const removed = normalize(approved.removed_urls);
  const renamed = normalize(approved.renamed_urls);
  return removed !== null && renamed !== null
    && JSON.stringify(removed) === JSON.stringify([...new Set(plan.removed_urls)].sort())
    && JSON.stringify(renamed) === JSON.stringify([...new Set(plan.renamed_urls)].sort());
}