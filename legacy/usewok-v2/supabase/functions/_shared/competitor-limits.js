// Owner rule (Nov 13): competitors a workspace may follow, by pack. Free 1, Starter 3, Growth 5, Scale 10.
// Today's grid maps Foundation (legacy entry pack) to Starter, Bundle to Scale; All-in sits with Growth.
// Going under a limit never deletes anything: the app asks the customer which competitors to remove.
export const COMPETITOR_LIMITS = { free: 1, starter: 3, foundation: 3, growth: 5, allin: 5, bundle: 10, scale: 10 };
/** Questionnaire: three researched suggestions, up to three chosen. */
export const QUESTIONNAIRE_COMPETITORS = 3;
/** packCode = products.code of the workspace order; empty = free workspace. Unknown paid packs get Starter's limit. */
export function competitorLimit(packCode) {
  if (!packCode) return COMPETITOR_LIMITS.free;
  return COMPETITOR_LIMITS[packCode] ?? COMPETITOR_LIMITS.starter;
}
/** How many saved competitors must be removed to fit the pack (0 when within the limit). */
export const competitorExcess = (list, packCode) => Math.max(0, (Array.isArray(list) ? list.length : 0) - competitorLimit(packCode));
