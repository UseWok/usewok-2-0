// Server-side pack catalog and prorated upgrade amounts. Browsers never price a pack.
export const PACKS = {
  growth: { code: "growth", priceId: "growth_once", name: "Growth", cents: 8900, rank: 1 },
  allin: { code: "allin", priceId: "allin_once", name: "All-in", cents: 19900, rank: 2 },
  bundle: { code: "bundle", priceId: "bundle_once", name: "Bundle", cents: 34900, rank: 3 },
};
// New purchases use the Base44 V2 one-time catalog. Historical pack orders keep LEGACY_CENTS.
export const V2_PLANS = {
  starter: { monthly: 8900, quarterly: 18900, yearly: 49900 },
  pro: { monthly: 16900, quarterly: 34900, yearly: 99900 },
  business: { monthly: 29900, quarterly: 62900, yearly: 179900 },
};
export const V2_RENEWS = false;
// Workspaces paid before the November 2026 grid keep their original prices forever.
export const LEGACY_CUTOVER = "2026-11-02T15:00:00Z";
export const LEGACY_CENTS = { growth: 8900, allin: 14900, bundle: 19900 };
export const PACK_CODES = Object.keys(PACKS);
export const packByPriceId = (priceId) => Object.values(PACKS).find((pack) => pack.priceId === priceId) || null;

export function isLegacyOrder(createdAt) {
  const t = Date.parse(createdAt ?? "");
  return Number.isFinite(t) && t < Date.parse(LEGACY_CUTOVER);
}

/** Target pack price for this order: legacy workspaces keep the grid they bought on. */
export function packCents(code, legacy = false) {
  if (!PACKS[code]) return null;
  return legacy ? LEGACY_CENTS[code] : PACKS[code].cents;
}

/** Upgrade price = target pack minus the pack already owned. Null when not an upgrade. */
export function upgradeCents(fromCode, toCode, legacy = false) {
  const from = PACKS[fromCode];
  const to = PACKS[toCode];
  if (!from || !to || to.rank <= from.rank) return null;
  return packCents(toCode, legacy) - packCents(fromCode, legacy);
}

// Owner choice: per-account pack offers. Listed accounts can buy only the packs named here, at these amounts.
export const ACCOUNT_PACKS = {
  "85ad63b1-14c0-4fad-990c-3b72567ef56d": { growth: 8900 },
};
/** undefined = no account offer (standard grid); null = pack not offered to this account; number = cents. */
export function accountPackCents(userId, code) {
  const offer = userId ? ACCOUNT_PACKS[userId] : undefined;
  if (!offer) return undefined;
  return Number.isInteger(offer[code]) ? offer[code] : null;
}
