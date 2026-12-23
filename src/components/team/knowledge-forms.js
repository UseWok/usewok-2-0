// What each memory asks, as choices rather than free text: the team gets clean, comparable facts. A field is
// one (pick one), many (pick up to `max`), tags (short items, `pattern` checked) or number. Saved as readable lines
// "Label: a, b" that the agents read and this window reads back.
const one = (id, label, options) => ({ id, label, type: "one", options });
const many = (id, label, options, max = 3) => ({ id, label, type: "many", options, max });
const tags = (id, label, placeholder, opts = {}) => ({ id, label, type: "tags", placeholder, max: 6, len: 40, ...opts });
const num = (id, label, placeholder, min, max) => ({ id, label, type: "number", placeholder, min, max });
const DOMAIN = { re: /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i, hint: "Enter a domain, e.g. competitor.com" };

export const FORMS = {
  company: [
    one("stage", "Stage", ["Startup", "Scale-up", "SMB", "Enterprise", "Agency"]),
    one("model", "Business model", ["B2B SaaS", "E-commerce", "Marketplace", "Services", "Media"]),
    many("goal", "Main goals", ["Generate leads", "Increase sales", "Build awareness", "Enter a new market", "Retain customers"], 2),
    num("founded", "Founded in", "2019", 1900, 2026),
  ],
  products: [
    tags("items", "Products", "Product name"),
    many("love", "What customers love", ["Ease of use", "Price", "Integrations", "Support", "Speed", "Features", "Design"]),
  ],
  audience: [
    many("who", "Ideal customers", ["Founders", "Marketing teams", "Sales teams", "Developers", "Agencies", "SMB owners", "Enterprises"]),
    one("size", "Company size", ["1-10", "11-50", "51-200", "201-1000", "1000+"]),
    many("where", "Regions", ["France", "Europe", "UK", "North America", "Worldwide"], 3),
  ],
  positioning: [
    many("edge", "Why customers pick you", ["Cheapest", "Easiest", "Most complete", "Fastest", "Best support", "Most secure", "Most specialised"], 3),
    one("vs", "Price compared to competitors", ["Lower", "Similar", "Higher"]),
  ],
  competitors: [
    tags("domains", "Main competitors", "competitor.com", { pattern: DOMAIN, len: 60 }),
    many("win", "Where they beat you", ["Price", "Brand", "Features", "Integrations", "Support", "Content"]),
  ],
  voice: [
    many("tone", "Tone", ["Friendly", "Expert", "Bold", "Playful", "Formal", "Inspiring"], 3),
    one("address", "Address readers", ["Informally", "Formally"]),
    one("emoji", "Emoji", ["Never", "Sometimes", "Often"]),
  ],
  content: [
    many("formats", "Formats that work", ["Guides", "Comparisons", "Case studies", "Tutorials", "News", "Opinion"]),
    tags("topics", "Topics to cover more", "Topic"),
  ],
  performance: [
    many("channels", "Where customers find you", ["Google search", "AI assistants", "Social", "Referrals", "Ads", "Email"], 3),
    one("traffic", "Monthly visits", ["Under 1k", "1k-10k", "10k-100k", "100k+"]),
  ],
  guidelines: [
    many("rules", "Rules to follow", ["No competitor names", "No pricing claims", "No guarantees", "No medical claims", "Always cite sources", "No superlatives"], 6),
    tags("never", "Words to never use", "Word"),
  ],
  pricing: [
    one("model", "Pricing model", ["Free", "Freemium", "Subscription", "One-time", "Usage-based", "On quote"]),
    num("from", "Starting price per month", "49", 0, 100000),
    one("currency", "Currency", ["€", "$", "£"]),
    one("trial", "Free trial", ["Yes", "No"]),
  ],
  integrations: [
    many("main", "Integrations", ["HubSpot", "Salesforce", "Slack", "Zapier", "Shopify", "WordPress", "Notion", "Google Sheets"], 8),
    tags("more", "Other integrations", "Tool name"),
  ],
};

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);

/** The saved text of a form, one line per answered field. */
export function toText(key, values) {
  return (FORMS[key] || []).map((f) => {
    const v = list(values[f.id]).map((x) => String(x).trim()).filter(Boolean);
    return v.length ? `${f.label}: ${v.join(", ")}` : "";
  }).filter(Boolean).join("\n");
}

/** The answers found in a saved text; null when the text was not written by this form (automatic memory). */
export function fromText(key, text) {
  const out = {}, lines = String(text || "").split("\n");
  let hit = 0;
  for (const f of FORMS[key] || []) {
    const line = lines.find((l) => l.startsWith(`${f.label}: `));
    if (!line) continue;
    hit++;
    const v = line.slice(f.label.length + 2).split(",").map((x) => x.trim()).filter(Boolean);
    out[f.id] = f.type === "one" || f.type === "number" ? v[0] : v;
  }
  return hit ? out : null;
}

/** Share of the form answered, 0 to 1. */
export const filled = (key, values) => {
  const F = FORMS[key] || [];
  return F.length ? F.filter((f) => list(values[f.id]).length).length / F.length : 0;
};