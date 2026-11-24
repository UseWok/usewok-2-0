export const MAX_WEBSITES = 3;
export function websiteDomain(url) {
  try { return new URL(/^https?:\/\//i.test(url || "") ? url : `https://${url}`).hostname.toLowerCase().replace(/^www\./, ""); } catch { return ""; }
}
export function ownedWebsiteList(orders = [], onboarding, sites = []) {
  const list = orders.map(o => ({ id: o.id, name: o.organizations?.name || o.organizations?.domain || "Workspace", domain: websiteDomain(o.organizations?.domain || o.organizations?.website_url), plan: o.products?.name || "Pack", active: o.status === "paid" }));
  const add = (id, name, url) => {
    const domain = websiteDomain(url);
    if ((!domain && !name) || (domain && list.some(w => w.domain === domain))) return;
    list.push({ id, name: name || domain, domain, plan: "Free", active: false, free: true });
  };
  add("free", onboarding?.brand_name || onboarding?.answers?.brandName, onboarding?.brand_url || onboarding?.answers?.url);
  for (const site of sites) {
    if (site.id !== onboarding?.answers?.free_site_id) add(`free:${site.id}`, site.brand_name, site.brand_url);
  }
  return list;
}