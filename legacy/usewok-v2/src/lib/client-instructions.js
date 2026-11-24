import { z } from "zod";

export const INSTRUCTION_FIELDS = [
  { key: "company_name", label: "Company name", max: 120, required: true },
  { key: "website_url", label: "Official website", max: 500, required: true },
  { key: "markets", label: "Priority geographic markets" },
  { key: "audience", label: "Target audience" },
  { key: "features", label: "Key features to highlight" },
  { key: "advantages", label: "Competitive advantages" },
  { key: "competitors", label: "Relevant competitors" },
  { key: "keywords", label: "Priority keywords" },
  { key: "topics", label: "Desired topics" },
  { key: "avoid", label: "Topics or claims to avoid" },
  { key: "additional", label: "Additional instructions" },
  { key: "youtube_brief", label: "Your YouTube video" },
];

export const instructionsSchema = z.object(Object.fromEntries(INSTRUCTION_FIELDS.map((f) => [f.key, z.string().max(f.max || 2500).default("")]))).strict();

export function officialWebsite(value) {
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!["http:", "https:"].includes(u.protocol) || u.username || u.password || !/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(u.hostname)) return null;
    return u.href;
  } catch { return null; }
}

export function validateInstructions(data, submit = false) {
  const result = instructionsSchema.safeParse(data);
  if (!result.success) return { error: "One of the fields is too long or invalid." };
  const clean = Object.fromEntries(Object.entries(result.data).map(([k, v]) => [k, v.trim()]));
  if (submit) {
    if (!clean.company_name) return { error: "Add your company name.", field: "company_name" };
    const url = officialWebsite(clean.website_url);
    if (!url) return { error: "Add a valid official website.", field: "website_url" };
    clean.website_url = url;
  }
  return { data: clean };
}

// One-click suggestions so clients never face a blank, hard-to-answer field.
export const INSTRUCTION_SUGGESTIONS = {
  avoid: ["Competitor names", "Unverified claims or guarantees", "Pricing details", "Medical, legal or financial advice", "Negative comparisons"],
  keywords: ["AI visibility", "SEO for SaaS", "best tool for", "alternatives to"],
  topics: ["Product use cases", "Customer success stories", "Industry trends", "How-to guides"],
  youtube_brief: ["Product demo", "Answer a buyer question", "Founder story", "Comparison with alternatives"],
  features: ["Ease of use", "Time saved", "Measurable results", "Human support"],
};

export function instructionDefaults(organization, answers = {}) {
  const market = organization?.target_market || answers.targetMarket || answers.market || "";
  return instructionsSchema.parse({
    company_name: String(organization?.name || answers.brandName || "").slice(0, 120),
    website_url: String(organization?.website_url || answers.url || "").slice(0, 500),
    markets: String(market).slice(0, 2500),
    audience: String(answers.audience || organization?.questionnaire_answers?.audience || "").slice(0, 2500),
    features: String(answers.features || answers.objective || organization?.questionnaire_answers?.features || organization?.questionnaire_answers?.objective || "").slice(0, 2500),
    topics: String(answers.topics || answers.positioning || organization?.questionnaire_answers?.topics || organization?.questionnaire_answers?.positioning || "").slice(0, 2500),
  });
}

export function formatClientInstructions(data = {}, { orderId, submittedAt } = {}) {
  const lines = ["CLIENT INSTRUCTIONS", orderId ? `Campaign: ${orderId}` : "", submittedAt ? `Submitted: ${new Date(submittedAt).toISOString()}` : ""].filter(Boolean);
  for (const f of INSTRUCTION_FIELDS) {
    const value = typeof data[f.key] === "string" ? data[f.key].trim() : "";
    if (value) lines.push(`\n${f.label}\n${value}`);
  }
  return lines.join("\n");
}

export function instructionDraftKey(userId, orderId) {
  return userId && orderId ? `usewok.workspace.instructions.${userId}.${orderId}` : null;
}

export function readInstructionDraft(storage, userId, orderId) {
  const key = instructionDraftKey(userId, orderId);
  if (!key) return null;
  try {
    const draft = JSON.parse(storage.getItem(key) || "null");
    return draft && instructionsSchema.safeParse(draft.data).success ? draft : null;
  } catch { return null; }
}