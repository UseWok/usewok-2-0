// Single source for Directory tiers and categories (client imports this file for display; server prices from it).
export const DIRECTORY_TIERS = {
  free: { name: "Free Listing", cents: 0, backlinks: 1, delayDays: 21, badge: true, verified: false },
  fast: { name: "Fast Listing", cents: 900, backlinks: 1, delayDays: 0, badge: false, verified: false },
  featured: { name: "Featured Launch", cents: 2900, backlinks: 3, delayDays: 0, badge: false, verified: false },
  spotlight: { name: "Spotlight Takeover", cents: 5900, backlinks: 5, delayDays: 0, badge: false, verified: true },
};
export const DIRECTORY_CATEGORIES = [
  "AI tools", "Analytics", "Customer support", "Design", "Developer tools", "E-commerce", "Education",
  "Finance", "Marketing", "No-code", "Productivity", "Project management", "Sales & CRM", "Security",
  "SEO", "Social media", "Website builder", "Writing", "HR & Recruiting", "Other",
];
export const PRICING_MODELS = ["Free", "Freemium", "Free trial", "Paid", "Open source"];
/** Extra dofollow links a tier can add beyond the main website link. */
export const extraLinkCount = (tier) => Math.max(0, (DIRECTORY_TIERS[tier]?.backlinks ?? 1) - 1);
