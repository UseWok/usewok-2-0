// Shared rules for client addon deliveries (YouTube video, Premium Launch,
// DataFast month). Used by admin-client-delivery so entitlements stay in sync
// with src/lib/addon-rules.js. DataFast is delivered as the subscription
// itself — there is no cash claim or refund path.

export type PackCode = 'growth' | 'allin' | 'bundle';
export type AddonId = 'youtube_video' | 'premium_launch' | 'datafast';

export const PACK_ADDONS: Record<PackCode, AddonId[]> = {
  growth: [],
  allin: ['youtube_video'],
  bundle: ['youtube_video', 'premium_launch', 'datafast'],
};

// DataFast: Bundle includes one Starter month. The plan is named, never priced.
export const DATAFAST_BY_PACK: Record<string, { plan: string; valueCents: number }> = {
  bundle: { plan: 'Starter', valueCents: 900 },
};

export function packIncludesAddon(packCode: string | null | undefined, addon: AddonId): boolean {
  const addons = PACK_ADDONS[(packCode || '') as PackCode];
  return Array.isArray(addons) && addons.includes(addon);
}
