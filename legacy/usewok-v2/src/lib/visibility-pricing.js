/** Public offer presentation only; checkout still calculates prices server-side. */
export const GROWTH_PRICE = 89;
export const PRICING_SELECTION_KEY = "usewok.onboarding.pricing-selection";
export const VISIBILITY_EXTRAS = [
  { id: "authority", name: "3 Authority Backlinks (DR86–91)", price: 29, copy: "Build stronger third-party trust with high-authority placements." },
  { id: "youtube", name: "1 Expert YouTube Video", price: 49, copy: "A specialist demos your product and turns it into polished, discoverable video content." },
];

export function visibilityQuote(selection = []) {
  const chosen = VISIBILITY_EXTRAS.filter((extra) => Array.isArray(selection) && selection.includes(extra.id));
  const originalTotal = GROWTH_PRICE + chosen.reduce((sum, extra) => sum + extra.price, 0);
  const discount = chosen.length === 2 ? 20 : 0;
  return { chosen, originalTotal, discount, total: originalTotal - discount };
}

export function readPricingSelection(storage) {
  try {
    const value = JSON.parse(storage.getItem(PRICING_SELECTION_KEY) || "[]");
    return visibilityQuote(value).chosen.map((extra) => extra.id);
  } catch { return []; }
}

export function savePricingSelection(storage, selection) {
  try {
    storage.setItem(PRICING_SELECTION_KEY, JSON.stringify(visibilityQuote(selection).chosen.map((extra) => extra.id)));
  } catch { /* Selection remains usable when storage is unavailable. */ }
}