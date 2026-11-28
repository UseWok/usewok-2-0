export function requiresApproval(item) {
  return item?.customer_visible !== false && ["editorial", "aeo_seo", "social"].includes(item?.category);
}
export function approvedForPublication(item) {
  return !requiresApproval(item) || (["approved", "scheduled"].includes(item?.status) && Number.isInteger(item?.version) && item.approved_version === item.version);
}
export function editorialChanged(current, patch) {
  return ["title", "description", "content", "image_url"].some(key => Object.hasOwn(patch, key) && patch[key] !== (current[key] ?? null));
}
export function placementEvidence(status, proofUrl, proofNote) {
  if (["delivered", "verified"].includes(status)) {
    try { const u = new URL(proofUrl); return ["https:", "http:"].includes(u.protocol) && !u.username && !u.password; } catch { return status === "verified" && typeof proofNote === "string" && proofNote.trim().length >= 20; }
  }
  return true;
}