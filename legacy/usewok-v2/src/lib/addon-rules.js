// Client addon entitlements per pack — mirrors supabase/functions/_shared/client-addons.ts.
// DataFast is a Bundle extra: one Starter month, delivered as the subscription
// itself. There is no cash claim or refund path.

export const ADDONS_BY_PACK = {
  growth: [],
  allin: ["youtube_video"],
  bundle: ["youtube_video", "premium_launch", "datafast"],
};

// DataFast: Bundle includes one Starter month. The plan is named, never priced.
export const DATAFAST_BY_PACK = {
  bundle: { plan: "Starter", valueCents: 900 },
};

export function packIncludesAddon(packCode, addon) {
  return (ADDONS_BY_PACK[packCode] || []).includes(addon);
}
