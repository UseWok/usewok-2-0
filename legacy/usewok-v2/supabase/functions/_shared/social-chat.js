// Social Posts chat assistant (Brand Studio → Social Posts → Add). Economical by design: Gemini 2.5 Flash, no reasoning,
// short answers, at most one clarifying question. It never writes the post: Launch hands the brief to the writer (generate_social).
export const SOCIAL_CHAT_MODEL = 'gemini-2.5-flash';
export const SOCIAL_CHAT_MAX_TOKENS = 450;
const NAMES = { linkedin: 'LinkedIn', x: 'X', mastodon: 'Mastodon' };
const SOURCES = ['idea', 'update', 'article', 'teach'];

export const SOCIAL_CHAT_PROMPT = `You are the Social Posts assistant inside UseWok Brand Studio. You help the user decide what ONE social post should say. A separate writer writes the real posts after the user clicks "Launch post"; you never write the post yourself.

Rules:
- Reply in the user's language. Maximum 80 words. Plain, warm, decisive. No filler, no flattery, no emojis.
- Never invent facts, numbers, customers, results, dates or features. Use only what the user and the context give you.
- If one essential fact is missing (for a product update: what changed and who it helps; for an article: which article), ask exactly ONE short question and set "ready": false.
- Never ask a second question in a row: if you already asked one, go ready with what you have.
- When ready, set "ready": true: "reply" is one sentence starting with "We'll create" (or its translation) naming the post and the networks, and "points" holds 2 to 4 short items (angle, key points, call to action).
- The post speaks as the creator of the product ("we"/"I"), from the customer's own account.

Return JSON only: {"reply": string, "points": string[], "ready": boolean, "brief": {"source": "idea"|"update"|"article"|"teach", "topic": string (what the post must say, max 600 chars, facts only), "availability": "live"|"beta"|"planned"|null}}`;

const clean = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

/** Compact context: brand, campaign, chosen networks and starting point (never the whole article). */
export function socialChatContext({ brand, campaign, platforms = [], source, article }) {
  const nets = platforms.map(p => NAMES[p]).filter(Boolean);
  return [
    `Brand: ${clean(brand, 120) || 'unknown'}`,
    campaign ? `Campaign: ${clean(campaign.name, 120)} — ${clean(campaign.description, 500)}` : '',
    `Networks chosen: ${nets.length ? nets.join(', ') : 'none yet (ask the user to pick them with the network menu in the composer)'}`,
    SOURCES.includes(source) ? `Starting point: ${source}` : '',
    article ? `Article: "${clean(article.title, 200)}"${article.description ? ` — ${clean(article.description, 300)}` : ''}${article.url ? ` (${article.url})` : ' (not published yet: no link)'}` : '',
  ].filter(Boolean).join('\n');
}

/** Last turns only, trimmed, so a long conversation never grows the bill. */
export function socialChatMessages(context, chat = []) {
  const turns = chat.filter(m => m && (m.role === 'user' || m.role === 'assistant') && String(m.content || '').trim()).slice(-8)
    .map(m => ({ role: m.role, content: String(m.content).slice(0, 1500) }));
  return [{ role: 'system', content: `${SOCIAL_CHAT_PROMPT}\n\nContext:\n${context}\n\nAnswer in the same language as the user's last message.` }, ...turns];
}

/** Defensive parse: a missing or broken JSON answer becomes a plain reply that is not ready. */
export function parseSocialChat(text, fallbackSource = 'idea') {
  let raw = null;
  try { raw = JSON.parse(String(text || '').replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { raw = null; }
  const points = Array.isArray(raw?.points) ? raw.points.map(x => clean(x, 240)).filter(Boolean).slice(0, 4) : [];
  const lead = clean(raw?.reply, 1200) ? String(raw.reply).trim().slice(0, 1200) : (raw ? '' : clean(text, 1200));
  const reply = points.length ? `${lead}\n\n${points.map(x => `- ${x}`).join('\n')}` : lead;
  const b = raw?.brief && typeof raw.brief === 'object' ? raw.brief : {};
  const topic = clean(b.topic, 600);
  const source = SOURCES.includes(b.source) ? b.source : (SOURCES.includes(fallbackSource) ? fallbackSource : 'idea');
  const availability = ['live', 'beta', 'planned'].includes(b.availability) ? b.availability : null;
  return { reply: reply || 'Tell me what you would like to share.', ready: Boolean(raw?.ready) && topic.length >= 8, brief: { source, topic, availability } };
}
