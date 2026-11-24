// Visibility scan engines and the pre-title scan (owner rule, Nov 13): before the first article ideas of any workspace
// (free or paid) are written, 5 neutral buyer questions are asked to ChatGPT, Claude and Gemini (15 answers, no
// Perplexity, no web variants), and ideas are written only for questions where no engine named the brand.
// Same question builder and hard rules as the weekly scan (_shared/visibility-prompts.js), without its judge pass.
import { candidateMessages, parseCandidates, selectPromptSet, forbiddenTerms, classifyMessages, parseBusinessModel, PROVIDER_RULE, junkFact, TARGET } from './visibility-prompts.js';
import { firstMention, brandTermsFor } from './brand-match.js';
import { completeInference } from './cheaper-inference.ts';

export const SCAN_ENGINES = [
  { engine: 'chatgpt', model: 'openai/gpt-5.4-mini' },
  { engine: 'gemini', model: 'google/gemini-3.1-flash-lite' },
  { engine: 'claude', model: 'anthropic/claude-haiku-4-5' },
];
/** One plain answer to the exact buyer question (method api_no_web_v2). */
export const askEngine = (engine: string, model: string, prompt: string) =>
  completeInference({ model, messages: [{ role: 'user', content: prompt }], ...(engine === 'claude' ? { max_tokens: 1200 } : {}) });

const QUICK_ASK = { macro: 3, deliverables: 6, constraints: 5 };
const clean = (s: unknown) => String(s ?? '').trim();
const host = (u: string) => clean(u).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];

/** camp = writing_campaigns row. Returns answer rows shaped like ai_visibility_responses (prompt, topic, engine, brand_named, competitors). */
export async function quickScan(camp: any, name: string) {
  const domain = host(camp?.website_url || '');
  const rivals = (Array.isArray(camp?.competitors) ? camp.competitors : []).map((c: any) => clean(typeof c === 'string' ? c : c?.name || c?.url)).filter(Boolean);
  const forbidden = forbiddenTerms({ name, domain }, rivals);
  const list = (v: unknown) => (Array.isArray(v) ? v : []).map((x: any) => clean(typeof x === 'string' ? x : x?.name || x?.label)).filter(Boolean).join(', ');
  const facts: [string, unknown][] = [['What it offers', camp?.description], ['Positioning', camp?.positioning], ['Tagline', camp?.tagline], ['Search description', camp?.seo_description], ['Topics / keywords', list(camp?.keywords)], ['Audience', [camp?.audience, list(camp?.audience_segments)].map(clean).filter(Boolean).join('; ')], ['Countries', list(camp?.countries)], ['Goals', list(camp?.goals)], ['Other', camp?.other_info]];
  const scrub = (t: string) => [...forbidden].sort((x, y) => y.length - x.length).reduce((acc, f) => acc.replace(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'the company'), t);
  const base = scrub(facts.map(([k, v]) => [k, clean(v).slice(0, 600)]).filter(([, v]) => v && !junkFact(v)).map(([k, v]) => `${k}: ${v}`).join('\n'));
  if (base.length < 30) return { rows: [], reason: 'not_enough_business_facts' };
  const model = parseBusinessModel(await completeInference({ model: 'openai/gpt-5.4-mini', messages: classifyMessages(base), max_tokens: 600 }, 45000).catch(() => ''), base);
  const context = `${base}\nBusiness model: ${model.model}${model.buyer ? ` (buyer: ${model.buyer})` : ''} — ${(PROVIDER_RULE as any)[model.model]}`;
  const text = await completeInference({ model: 'google/gemini-3.1-flash-lite', messages: candidateMessages(context, forbidden, { ask: QUICK_ASK, model }), max_tokens: 5000 }, 90000);
  const pick = selectPromptSet(parseCandidates(text).map((c: any, i: number) => ({ ...c, id: `q${i}` })), forbidden, null, 0.6, model, base);
  const prompts = pick.prompts.slice(0, TARGET);
  const settled = await Promise.allSettled(prompts.flatMap((p: any) => SCAN_ENGINES.map(async (e) => {
    const answer = String(await askEngine(e.engine, e.model, p.prompt) || '').toLowerCase();
    return { prompt: p.prompt, topic: p.topic, engine: e.engine, brand_named: firstMention(answer, brandTermsFor(name, domain, p.prompt)) >= 0, competitors: rivals.filter((c: string) => firstMention(answer, [c, host(c).split('.')[0]]) >= 0) };
  })));
  return { rows: settled.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])), reason: null };
}
