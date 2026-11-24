export const CAMPAIGN_ASSET_LIMIT = 10 * 1024 * 1024;
export const CAMPAIGN_ASSET_TYPES = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", pdf: "application/pdf" };
export function campaignAssetType(file) {
  const inferred = CAMPAIGN_ASSET_TYPES[file.name.split(".").pop()?.toLowerCase()];
  return inferred && (!file.type || file.type === inferred) ? inferred : null;
}
export function campaignAssetError(file) {
  if (file.size > CAMPAIGN_ASSET_LIMIT) return `${file.name} is larger than 10 MB.`;
  if (!campaignAssetType(file)) return `${file.name} isn't a PNG, JPG, WEBP, SVG or PDF.`;
  return null;
}