import { normalizeCurrency, passLocalAmount, formatMoney } from "../../supabase/functions/_shared/pass-currency.js";
// Public pack catalog: one source for the landing, onboarding and workspace pricing.
// Amounts mirror supabase/functions/_shared/pack-rules.js, which alone prices checkout.
// Link for the AI Visibility Optimization Checklist; the arrow stays hidden until it is set.
export const CHECKLIST_URL = "";

const growthFeatures = [
  "15 SEO/AEO articles with dofollow editorial backlinks and custom visuals",
  "6 to 10 brand mentions on LinkedIn, X, Reddit, Quora and more",
  "30 quality backlinks targeting DR/DA 50+",
  "1 article on the UseWok Blog (DR50 permanent reference)",
  { text: "Starter Listing in the UseWok Directory, dofollow" },
  { text: "AI Visibility Optimization Checklist ($39 value)", link: "checklist" },
];

export const PACK_CATALOG = [
  {
    code: "growth",
    priceId: "growth_once",
    name: "Growth",
    price: 89,
    compareAt: 129,
    days: 10,
    subtitle: "Best for SaaS founders starting a managed SEO/AEO visibility campaign.",
    featuresTitle: "Included in Growth",
    features: growthFeatures,
  },
  {
    code: "allin",
    priceId: "allin_once",
    name: "All-in",
    price: 199,
    compareAt: 299,
    days: 21,
    popular: true,
    subtitle: "Your campaign completed with a real product video and a featured directory launch.",
    featuresTitle: "Everything in Growth, plus",
    features: [
      "12 to 20 brand mentions on LinkedIn, X, Reddit, Quora and more",
      "Real-human product video review in 4K / 60 fps",
      "Real face, voice and live product demo",
      "Subtitles, B-roll and custom thumbnail",
      "Multi-platform video distribution",
      "Raw 4K master with full ownership",
      { text: "Featured Launch in the UseWok Directory ($39 value)" },
    ],
  },
  {
    code: "bundle",
    priceId: "bundle_once",
    name: "Bundle",
    price: 349,
    compareAt: 499,
    days: 30,
    subtitle: "Complete visibility, authority and site discovery campaign.",
    featuresTitle: "Everything in All-in, plus",
    features: [
      "Expert business, market and competitor review",
      "5 verified growth opportunities, prioritized",
      "Personalized growth upgrade plan with ready-to-use copy",
      "Private founder strategy session",
      "Hands-on implementation support",
      "24 to 30 brand mentions on LinkedIn, X, Reddit, Quora and more",
      "Submission to London Daily News",
      "3 lifetime sponsored launches on software platforms",
      { text: "Category Takeover in the UseWok Directory ($99 value)" },
    ],
  },
];

export const packFeature = (feature) => (typeof feature === "string" ? { text: feature } : feature);
export const packByPriceId = (priceId) => PACK_CATALOG.find((pack) => pack.priceId === priceId) || null;
export const packByCode = (code) => PACK_CATALOG.find((pack) => pack.code === code) || null;

// Owner choice: single-pack grid for specific accounts. Amounts mirror ACCOUNT_PACKS in _shared/pack-rules.js.
const ACCOUNT_CATALOGS = {
  "85ad63b1-14c0-4fad-990c-3b72567ef56d": [{
    ...PACK_CATALOG[0],
    price: 89,
    features: [
      "18 SEO/AEO articles with dofollow editorial backlinks and custom visuals",
      "18 brand mentions on LinkedIn, X, Reddit, Quora and more",
      "30-34 quality backlinks targeting DR/DA 50+",
      "1 article on the UseWok Blog (DR50 permanent reference)",
      { text: "Starter Listing in the UseWok Directory, dofollow" },
      { text: "AI Visibility Optimization Checklist ($39 value)", link: "checklist" },
    ],
  }],
};
export const packsForAccount = (userId) => (userId && ACCOUNT_CATALOGS[userId]) || PACK_CATALOG;

// Monthly plans (Nov 13 2026). Amounts mirror the Stripe prices usewok_monthly_49/89/169, which alone price checkout.
// `engines: true` shows the ChatGPT, Claude and Gemini marks next to the row.
export const PLAN_CATALOG = [
  {
    code: "plan_starter", priceId: "usewok_monthly_49", name: "Starter", price: 49, tagline: "To get started.",
    features: ["15 articles per month", "5 social posts per month", { text: "10 AI prompt sessions", engines: true }, "200 Growth AI credits", "1 competitor tracked"],
  },
  {
    code: "plan_growth", priceId: "usewok_monthly_89", name: "Growth", price: 89, tagline: "To grow your presence.", popular: true,
    features: ["30 articles per month", "15 social posts per month", { text: "20 AI prompt sessions", engines: true }, "450 Growth AI credits", "3 competitors tracked", "1 dedicated article on the UseWok blog per month"],
  },
  {
    code: "plan_scale", priceId: "usewok_monthly_169", name: "Scale", price: 169, tagline: "To accelerate.",
    features: ["60 articles per month", "30 social posts per month", { text: "50 AI prompt sessions", engines: true }, "900 Growth AI credits", "10 competitors tracked", "3 dedicated articles on the UseWok blog per month", "Priority support"],
  },
];
export const PLAN_NOTE = "Quotas renew every month. UseWok blog articles are separate from the articles you create in your workspace.";
export const planByCode = (code) => PLAN_CATALOG.find((plan) => plan.code === code) || null;
export const planByPriceId = (priceId) => PLAN_CATALOG.find((plan) => plan.priceId === priceId) || null;

// One-time passes (owner, Nov 18 2026): no subscription. 30 days at the base price, or 90 days at a saving shown
// against the crossed-out 3 × 30-day price. Directories are a one-time set and are never tripled. Stripe prices
// pass_<tier>_30d / pass_<tier>_90d alone price checkout; these amounts only display them.
export { formatMoney };
/** Largest 90-day saving of the grid in a currency (shown on the 30/90 selector). */
export const passMaxSaving = (currency = "usd") => Math.max(...PASS_CATALOG.map((p) => passPrice(p, 90, currency).saving));
export const PASS_CATALOG = [
  {
    tier: "starter", name: "Starter", tagline: "To get started.",
    month: { articles: 18, posts: 18, sessions: 10, credits: 200 }, directories: 30, competitors: 1, extras: [],
    prices: { 30: { code: "pass_starter_30", priceId: "pass_starter_30d", price: 89 }, 90: { code: "pass_starter_90", priceId: "pass_starter_90d", price: 199 } },
  },
  {
    tier: "growth", name: "Growth", tagline: "To grow your presence.", popular: true,
    month: { articles: 36, posts: 36, sessions: 20, credits: 450 }, directories: 45, competitors: 3, extras: ["1 dedicated article on the UseWok blog every 30 days"],
    prices: { 30: { code: "pass_growth_30", priceId: "pass_growth_30d", price: 169 }, 90: { code: "pass_growth_90", priceId: "pass_growth_90d", price: 369 } },
  },
  {
    tier: "scale", name: "Scale", tagline: "To accelerate.",
    month: { articles: 60, posts: 60, sessions: 50, credits: 900 }, directories: 60, competitors: 10, extras: ["3 dedicated articles on the UseWok blog every 30 days", "Priority support"],
    prices: { 30: { code: "pass_scale_30", priceId: "pass_scale_30d", price: 299 }, 90: { code: "pass_scale_90", priceId: "pass_scale_90d", price: 599 } },
  },
];
export const PASS_DURATIONS = [30, 90];
export const PASS_NOTE = "One-time payment, no subscription. UseWok blog articles are separate from the articles you create in your workspace.";
const n = (v) => v.toLocaleString("en-US");
/** Everything one pass gives for a duration (30 or 90 days) in a currency, with its crossed-out price for 90 days (3 × 30 days). */
export function passPrice(pass, days = 30, currency = "usd") {
  const d = days === 90 ? 90 : 30, k = d / 30, p = pass.prices[d];
  const cur = normalizeCurrency(currency);
  const price = passLocalAmount(p.priceId, cur) ?? p.price, month = passLocalAmount(pass.prices[30].priceId, cur) ?? pass.prices[30].price;
  const articles = pass.month.articles * k, posts = pass.month.posts * k;
  return {
    ...p, price, currency: cur, days: d, name: pass.name, tier: pass.tier, articles, posts, directories: pass.directories,
    was: d === 90 ? month * 3 : null,
    saving: d === 90 ? Math.round((1 - price / (month * 3)) * 100) : 0,
    features: [
      `${n(articles)} articles`, `${n(posts)} social posts`, `${pass.directories} directory submissions`,
      { text: `${n(pass.month.sessions * k)} AI prompt sessions`, engines: true }, `${n(pass.month.credits * k)} Growth AI credits`,
      `${pass.competitors} competitor${pass.competitors > 1 ? "s" : ""} tracked`, ...pass.extras,
    ],
  };
}
export const passByPriceId = (priceId, currency = "usd") => {
  for (const pass of PASS_CATALOG) for (const d of PASS_DURATIONS) if (pass.prices[d].priceId === priceId) return passPrice(pass, d, currency);
  return null;
};
export const passByCode = (code, currency = "usd") => {
  for (const pass of PASS_CATALOG) for (const d of PASS_DURATIONS) if (pass.prices[d].code === code) return passPrice(pass, d, currency);
  return null;
};
