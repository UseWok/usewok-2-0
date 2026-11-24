/** Presentation choices and account-scoped variations; never production deliverables. */
export const CAMPAIGN_TABS = ["Ambiance", "Voice", "Stories", "Goals"];
export const AMBIANCES = [
  { id: "minimal", title: "Minimal", hint: "Simple imagery. One clear idea." },
  { id: "bold", title: "Bold", hint: "Confident voice. Strong visuals." },
  { id: "warm", title: "Warm", hint: "Friendly stories. Human context." },
  { id: "technical", title: "Technical", hint: "Precise explanations. Product detail." },
  { id: "premium", title: "Editorial", hint: "Thoughtful storytelling. Refined visuals." },
  { id: "playful", title: "Playful", hint: "Light energy. Imaginative visuals." },
];
export const IMAGERY = [
  { id: "screenshots", title: "Product screenshots", hint: "Show what your product does." },
  { id: "illustration", title: "Illustrations", hint: "Give an idea a visual story." },
  { id: "abstract", title: "Sculptural", hint: "Shapes, depth and composition." },
  { id: "photo", title: "Photography", hint: "People and real-world context." },
  { id: "diagrams", title: "Diagrams", hint: "Break down a complex workflow." },
  { id: "typographic", title: "Text-led visuals", hint: "A short message inside the image." },
];
export const ARTICLE_GROUPS = [
  { key: "tone", tab: 1, title: "Your voice", options: ["Expert", "Friendly", "Bold", "Calm"], hints: ["Precise, informed and direct.", "Human, clear and approachable.", "Confident, concise and opinionated.", "Measured, composed and thoughtful."] },
  { key: "length", tab: 1, title: "Technical depth", options: ["Short", "Standard", "In-depth"], hints: ["Accessible, essential takeaways.", "Context with practical detail.", "Thorough technical explanations."] },
  { key: "angles", tab: 2, title: "The stories you want to tell", multi: true, options: ["Product-led stories", "Comparisons", "How-to guides", "Industry insights"], hints: ["Start with a product use case.", "Help buyers weigh their options.", "Explain a problem step by step.", "Bring your perspective to the category."] },
  { key: "cta", tab: 2, title: "The next step for your reader", options: ["Soft mention", "Clear demo invite", "Free trial push"], hints: ["Keep the brand mention subtle.", "Invite a closer look at the product.", "Offer a hands-on starting point."] },
  { key: "article_type", tab: 2, title: "Type of article", options: ["Walkthrough", "Review", "Comparison", "Educational guide", "Founder story"], hints: ["A step-by-step path through a real use case.", "An honest assessment buyers can trust.", "Help readers weigh you against alternatives.", "Teach the problem space with authority.", "Your journey, lessons and convictions."] },
  { key: "goal", tab: 3, title: "Your main goal", options: ["More signups", "More demos", "Brand awareness", "Search traffic"], hints: ["Turn readers into users.", "Bring qualified buyers to a call.", "Make your name familiar.", "Rank for what buyers search."] },
  { key: "audience", tab: 3, title: "Who you write for", options: ["Founders", "Developers", "Marketers", "Small businesses"], hints: ["Decision makers who move fast.", "Technical readers who want detail.", "Growth teams looking for results.", "Owners who need it simple."] },
];
/** Publishing cadence preferences (per day). Defaults are 3 and 3; these are preferences, not promises. */
export const CADENCE_OPTIONS = [1, 2, 3, 4];
export const DEFAULT_CADENCE = { articles: 3, posts: 3 };
export function cadenceOf(choice = {}) {
  const pick = (value) => CADENCE_OPTIONS.includes(Number(value)) ? Number(value) : null;
  return { articles: pick(choice.cadence_articles) ?? DEFAULT_CADENCE.articles, posts: pick(choice.cadence_posts) ?? DEFAULT_CADENCE.posts };
}
export const CAMPAIGN_PALETTES = [
  { id: "brand", title: "Your brand", value: "Use existing brand colors" },
  { id: "mono", title: "Monochrome", value: "Black and white" },
  { id: "studio", title: "Studio", value: "Graphite, sage and coral" },
  { id: "fresh", title: "Fresh", value: "Graphite and ice blue" },
];
export const VOICE_SAMPLES = {
  Expert: "A clearer workflow starts with understanding the problem. Here is what matters, and why.",
  Friendly: "You have enough on your plate. Let's make your next step a little simpler.",
  Bold: "Less friction. More focus. Give your team a better way to work.",
  Calm: "Take a step back. A thoughtful approach can make everyday work feel more manageable.",
};
export function campaignFormats(code) {
  return ["article", "social", ...(["allin", "bundle"].includes(code) ? ["video"] : []), ...(code === "bundle" ? ["homepage"] : [])];
}
export function makePrimaryImagery(imagery, id) {
  return Array.isArray(imagery) && imagery.includes(id) ? [id, ...imagery.filter(value => value !== id)] : imagery || [];
}
/** Four production questions, with three visual choices each; other detail belongs in specifications. */
export const ESSENTIAL_QUESTIONS = [
  { key: "ambiance", title: "How should it look?", options: AMBIANCES.slice(0, 3).map((a) => ({ value: a.id, title: a.title, hint: a.hint })) },
  { key: "tone", title: "How should it sound?", options: ["Expert", "Friendly", "Bold"].map((v, i) => ({ value: v, title: v, hint: ARTICLE_GROUPS[0].hints[i] })) },
  { key: "angles", title: "Which stories?", multi: true, options: ["Product-led stories", "Comparisons", "Category roundups & reviews"].map((v, i) => ({ value: v, title: v, hint: [ARTICLE_GROUPS[2].hints[0], ARTICLE_GROUPS[2].hints[1], "Help buyers discover your product in its category."][i] })) },
  { key: "goal", title: "What should it achieve?", options: ARTICLE_GROUPS[5].options.slice(0, 3).map((v, i) => ({ value: v, title: v, hint: ARTICLE_GROUPS[5].hints[i] })) },
];
const KEYS = ESSENTIAL_QUESTIONS.map((q) => q.key);
export function personalizationProgress(choice = {}) {
  const count = KEYS.filter((key) => Array.isArray(choice[key]) ? choice[key].length > 0 : typeof choice[key] === "string" && choice[key].trim()).length;
  return { count, total: KEYS.length, percent: Math.round(count / KEYS.length * 100) };
}
export function previewSpec(choice = {}) {
  const depth = choice.length?.startsWith("Short") ? 1 : choice.length?.startsWith("In-depth") ? 3 : 2;
  return { ambiance: choice.ambiance || "minimal", imagery: Array.isArray(choice.imagery) && choice.imagery.length ? choice.imagery : ["screenshots"], voice: (choice.tone || "Expert").toLowerCase(), depth, angles: Array.isArray(choice.angles) ? choice.angles : [], cta: choice.cta || "Soft mention", priority: choice.priority || "" };
}
export function variationKey(userId, orderId) {
  return userId && orderId ? `usewok.campaign.variation.${userId}.${orderId}` : null;
}
export function readVariation(storage, userId, orderId) {
  const key = variationKey(userId, orderId);
  if (!key) return null;
  try { const value = JSON.parse(storage.getItem(key) || "null"); return value?.data && typeof value.data === "object" && !Array.isArray(value.data) ? value.data : null; } catch { return null; }
}
/** Locked campaigns can only save a separate device variation. */
export async function persistPersonalization({ locked, storage, userId, orderId, data, patch, saveLive }) {
  if (!orderId || !userId) return false;
  if (!locked) return saveLive(patch);
  const key = variationKey(userId, orderId);
  if (!key) return false;
  try { storage.setItem(key, JSON.stringify({ data })); return true; } catch { return false; }
}