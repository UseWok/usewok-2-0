// What search engines and AI assistants read about UseWok (structured data on the home and pricing pages).
// Prices follow the plans in uw-site-config.js (per month, by billing period).

const SITE = "https://usewok.com";

export const POSITIONING =
  "UseWok gives SaaS brands the same AI visibility intelligence the biggest brands use to stay the answer, and an AI employee squad to put it into action. " +
  "Working 24/7, your agents track market and competitor shifts, spot opportunities, shape your AI strategy, and research, write, and publish editorial content " +
  "while building backlinks and directory presence. They work to grow your search visibility, brand mentions, and AI citations while you sleep. " +
  "From $89 per month, cancel anytime.";

export const PLANS = [
  { name: "Starter", monthly: 89, quarterly: 75, yearly: 62, models: ["Gemini", "ChatGPT", "Copilot"], prompts: 25, articles: 18, mentions: 18, backlinks: 5,
    agents: "Defense agent 24/7 and the AI squad (Researcher, Strategist, Writer, Promoter)" },
  { name: "Pro", monthly: 169, quarterly: 143, yearly: 118, models: ["Gemini", "ChatGPT", "Copilot", "Perplexity", "Google AI Mode", "Grok"], prompts: 50, articles: 36, mentions: 36, backlinks: 10,
    agents: "Everything in Starter, plus the Chief SEO Officer and the AI Visibility Strategist" },
  { name: "Business", monthly: 299, quarterly: 254, yearly: 209, models: ["Gemini", "ChatGPT", "Copilot", "Perplexity", "Google AI Mode", "Grok", "Claude"], prompts: 100, articles: 60, mentions: 60, backlinks: 15,
    agents: "Everything in Pro, plus the Social Engagement Director and the Marketing Lead" },
];

function planText(p, sym) {
  const money = (n) => (sym === "$" ? `$${n}` : `${n}€`);
  return `${p.name}: ${money(p.monthly)}/month billed monthly, ${money(p.quarterly)}/month billed quarterly, ${money(p.yearly)}/month billed yearly. ` +
    `AI models covered: ${p.models.join(", ")}. AI team: ${p.agents}. Each month: ${p.prompts} prompts tracked daily, ${p.articles} AEO/GEO articles, ` +
    `${p.mentions} brand mentions, ${p.backlinks} quality backlinks. Full reporting and prompt-level analytics included.`;
}

function offers(currency) {
  const sym = currency === "usd" ? "$" : "€";
  return PLANS.map((p) => ({
    "@type": "Offer",
    name: p.name,
    price: String(p.monthly),
    priceCurrency: currency === "usd" ? "USD" : "EUR",
    url: `${SITE}/pricing`,
    availability: "https://schema.org/InStock",
    description: planText(p, sym),
  }));
}

const FEATURES = [
  "AI agents that research, write and publish for your brand every day",
  "Defense agent watching how AI assistants describe your brand 24/7",
  "Prompt-level analytics: position, sentiment, competitors and cited sources for every tracked prompt",
  "Advanced reporting across Gemini, ChatGPT, Copilot, Perplexity, Google AI Mode, Grok and Claude",
  "Share of voice and competitor benchmarks in AI answers",
  "AEO/GEO articles, brand mentions and quality backlinks",
];

export function landingJsonLd(currency) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "UseWok",
    url: `${SITE}/`,
    description: POSITIONING,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    featureList: FEATURES,
    offers: offers(currency),
    publisher: { "@type": "Organization", name: "UseWok", url: SITE, logo: `${SITE}/logo.png` },
  };
}

export function pricingJsonLd(currency) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "UseWok pricing",
    url: `${SITE}/pricing`,
    description: "UseWok plans: Starter, Pro and Business subscriptions, billed monthly, quarterly (-15%) or yearly (-30%). Cancel anytime.",
    about: {
      "@type": "Product",
      name: "UseWok",
      description: POSITIONING,
      category: "AI visibility and analytics software",
      offers: offers(currency),
    },
  };
}

// Replaces the page's first structured-data block (or adds one) with the given object.
export function withJsonLd(html, data) {
  const tag = `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  const re = /<script type="?application\/ld\+json"?>[\s\S]*?<\/script>/i;
  return re.test(html) ? html.replace(re, () => tag) : html.replace(/<\/head>/i, () => `${tag}</head>`);
}