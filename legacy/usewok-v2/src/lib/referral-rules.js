/** Display helpers only. Eligibility and unique link allocation stay server-owned. */
export const REFERRAL_PAYOUT_MINIMUM_CENTS = 5000;

export function referralCodeBase(name = "") {
  const normalized = String(name).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/g, "");
  return normalized.length >= 2 ? normalized : "member";
}

export function referralPayoutEligible(readyCents, minimumCents = REFERRAL_PAYOUT_MINIMUM_CENTS) {
  return Number.isInteger(readyCents) && readyCents >= minimumCents;
}