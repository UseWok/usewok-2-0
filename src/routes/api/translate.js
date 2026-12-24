import { createFileRoute } from "@tanstack/react-router";
import { currentUser } from "@/lib/account.server";
import { logOperation } from "@/lib/operation-events.server";

const LANGUAGES = { fr: "French", es: "Spanish", pt: "Portuguese", de: "German", nl: "Dutch", it: "Italian", zh: "Simplified Chinese" };
const OUTPUT_SCHEMA = {
  type: "object",
  properties: { translations: { type: "array", items: { type: "string" } } },
  required: ["translations"],
};
// Proper nouns that must come back exactly as written. A translation that drops one is rejected.
const NAMES = [
  "UseWok", "ChatGPT", "OpenAI", "Gemini", "Claude", "Anthropic", "Perplexity", "Grok", "DeepSeek", "Copilot", "Mistral",
  "Llama", "Meta", "Google", "TikTok", "Facebook", "Instagram", "Reddit", "YouTube", "LinkedIn", "Medium", "Substack",
  "Hashnode", "Quora", "Shopify", "Stripe", "Microsoft", "Bing", "Wikipedia", "Trustpilot", "Slack", "Notion", "WhatsApp",
];
const NAME_RE = new RegExp(`\\b(${NAMES.join("|")})\\b`, "g");

function keepsNames(source, text) {
  const names = source.match(NAME_RE) || [];
  return names.every((n) => text.includes(n));
}

// Interface translation, shared by every visitor: each string is translated once per language and kept.
export const Route = createFileRoute("/api/translate")({
  server: {
    handlers: {
      // Every stored translation of one language, so a page opens directly in it.
      GET: async ({ request, context }) => {
        const lang = new URL(request.url).searchParams.get("lang");
        if (!LANGUAGES[lang]) return Response.json({ error: "Unknown language." }, { status: 400 });
        const db = context.getBase44().asServiceRole.entities.Translation;
        const dict = {};
        let cursor;
        for (let i = 0; i < 20; i++) {
          const page = await db.filter({ lang }, { sort: "created_date", limit: 500, ...(cursor ? { cursor } : {}) });
          for (const row of page.items || []) if (!(row.source in dict)) dict[row.source] = row.text;
          if (!page.has_more || !page.next_cursor) break;
          cursor = page.next_cursor;
        }
        return Response.json({ dict }, { headers: { "cache-control": "public, max-age=60, s-maxage=300" } });
      },
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => null);
        if (!body || !LANGUAGES[body.to] || !Array.isArray(body.texts) || !body.texts.length || body.texts.length > 120) {
          return Response.json({ error: "Invalid translation request." }, { status: 400 });
        }
        if (!body.texts.every((t) => typeof t === "string" && t.length > 0 && t.length <= 2000) ||
            body.texts.reduce((sum, t) => sum + t.length, 0) > 12000) {
          return Response.json({ error: "Translation batch is too large." }, { status: 400 });
        }
        const lang = body.to;
        const texts = [...new Set(body.texts)];
        const sr = context.getBase44().asServiceRole;
        const known = new Map();
        const stored = await sr.entities.Translation.filter({ lang, source: { $in: texts } }, "-created_date", 500);
        for (const row of stored) if (!known.has(row.source)) known.set(row.source, row.text);

        const missing = texts.filter((t) => !known.has(t));
        // New translations spend the owner's AI key: only a signed-in account starts one; a visitor gets the stored ones.
        const user = missing.length ? await currentUser(context) : null;
        if (missing.length && !user) return Response.json({ out: body.texts.map((t) => known.get(t) ?? t) });
        if (missing.length) {
          // Counted like every other AI call: the account's hourly limit applies and each batch is recorded.
          const result = await logOperation(sr.entities, user, "", { slot: "translate", enabled: true, model: "assistant", effort: "default" }, () => sr.integrations.Core.InvokeLLM({
            prompt:
              `Translate each user-interface string of a SaaS website into ${LANGUAGES[lang]}. ` +
              "Return exactly one translation per input, in the same order. " +
              "Never translate proper nouns: keep brand, company, product and AI model names (for example UseWok, ChatGPT, Gemini, Claude, Perplexity, Grok, DeepSeek, Google, Meta, TikTok), people's names, place names, domains, URLs, code, numbers, prices, currency symbols and placeholders exactly as written. " +
              "Every ordinary English word must be translated, including short interface labels such as buttons and menu items (for example \"Login\", \"Start now\", \"Pricing\"); only the proper nouns above stay in English. " +
              "Keep the tone short and natural, keep leading/trailing punctuation, and add no explanations.\n" +
              `Strings as JSON: ${JSON.stringify(missing)}`,
            response_json_schema: OUTPUT_SCHEMA,
          })).catch(() => null);
          const out = Array.isArray(result?.translations) && result.translations.length === missing.length ? result.translations : null;
          if (!out) return Response.json({ error: "Translation unavailable." }, { status: 502 });
          const rows = [];
          missing.forEach((source, i) => {
            const text = typeof out[i] === "string" && out[i].trim() && keepsNames(source, out[i]) ? out[i] : source;
            known.set(source, text);
            rows.push({ lang, source, text });
          });
          await sr.entities.Translation.bulkCreate(rows);
        }
        return Response.json({ out: body.texts.map((t) => known.get(t) ?? t) });
      },
    },
  },
});