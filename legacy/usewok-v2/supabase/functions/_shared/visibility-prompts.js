// V7.3 §4 + §9.2/9.3: neutral benchmark prompt set. Pure, deterministic validation, judge-score
// recomputation and selection (no I/O). The model proposes and judges; the server decides.
export const PROMPT_POLICY_V1 = 'rankprompt_levels_v4_model';
// RankPrompt-style 3 levels: macro 20 %, combined deliverables 50 %, buying model/constraints 30 %.
// Owner rule (Nov 13): 5 questions per scan, each asked to ChatGPT, Claude and Gemini (15 answers).
export const INTENT_MATRIX = { macro: 1, deliverables: 2, constraints: 2 };
export const CANDIDATE_ASK = { macro: 4, deliverables: 8, constraints: 6 };
export const RUBRIC = { category_fit: 20, buyer_intent: 15, evidence_grounding: 15, niche_specificity: 15, portfolio_diversity: 10, meaningful_criteria: 10, specificity: 5, naturalness: 10 };
export const MIN_SCORE = 75;
export const INTENT_DEFS = {
  macro: 'category-level comparison of providers with a concrete buyer and outcome from the facts (who buys, what result), never a bare "best X" list',
  deliverables: 'combines 2-3 real deliverables or capabilities from the facts in ONE request and asks which providers deliver that exact combination',
  constraints: 'a buying model, budget, team profile or market from the facts (e.g. one-time payment, no retainer, solo founder, a target country) and asks which providers fit it',
};
export const TARGET = 5;
export const MAX_PER_TOPIC = 2;
export const MAX_PER_SPEC = 2;
const JUDGE_CODES = new Set(['wrong_provider_type', 'leading', 'brand_specific', 'poor_fit', 'too_generic', 'invented_context', 'unclear_intent', 'how_to_answer', 'duplicate', 'topic_concentration', 'unsafe']);
const INTENT_ALIAS = { level1: 'macro', level_1: 'macro', discovery: 'macro', level2: 'deliverables', level_2: 'deliverables', features: 'deliverables', level3: 'constraints', level_3: 'constraints', budget: 'constraints' };
// Market leaders a niche buyer question must never name (answers would just echo them).
export const BIG_BRANDS = ['semrush', 'hubspot', 'ahrefs', 'moz', 'similarweb', 'salesforce', 'wordpress', 'shopify', 'wix', 'squarespace', 'g2', 'capterra', 'fiverr', 'upwork', 'yelp', 'clutch', 'producthunt', 'product hunt', 'linkedin', 'google', 'chatgpt', 'openai', 'gemini', 'claude', 'perplexity', 'microsoft', 'bing', 'amazon', 'facebook', 'instagram', 'reddit', 'substack', 'yoast', 'surfer', 'jasper', 'mailchimp', 'canva', 'webflow'];

const norm = (s) => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const STOP = new Set('a an the for of to in on and or with my our we i is are be that this what which who can should do does me us you your it its by at from as best top good right some any there'.split(' '));
const tokens = (s) => new Set(norm(s).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((t) => t.length > 2 && !STOP.has(t)));
const LEADING = /\b(mention|make sure|be sure to|must include|don'?t forget)\b/i;
const PROVIDER = /\b(tools?|platforms?|services?|software|agenc(y|ies)|vendors?|providers?|apps?|applications?|solutions?|companies|company|products?|firms?|options?|alternatives?|consultants?|partners?|marketplaces?|directories)\b/i;
// Asks for named entities: who/which/list/recommend…, or "what/are there/where can I find … <provider noun>".
const ASKS_NAMES = /\b(who|which|recommend|recommendations?|suggest|suggestions?|shortlist|list|options?|alternatives?|hire)\b/i;
const ASKS_KIND = /\b(what|are there|is there|where can i find|know of|any)\b[^?.]{0,50}\b(tools?|platforms?|services?|software|agenc(y|ies)|vendors?|providers?|apps?|solutions?|companies|firms?|consultants?|partners?|experts?)\b/i;
// Questions whose natural answer is advice/steps, not vendor names, unless they also ask for names.
const INFORMATIONAL = /\b(what (are|is) the (key |main |common )?(constraints|steps|factors|criteria|things|questions|milestones|red flags|signs|differences?)|what criteria|red flags|milestones|what (should|can|do) (i|we) (keep in mind|look for|ask|expect)|is (this|it|that) (common|normal|worth it|realistic)|how (to|do i|can i|should i|can we|do we|does)|(most effective |best |main )?ways to|steps to|tips (for|to))\b/i;
const NAMES_ASK = /\b(which|who|recommend|suggest|list|name|shortlist)\b[^?.]*\b(tools?|platforms?|services?|software|agenc(y|ies)|vendors?|providers?|apps?|solutions?|companies|firms?|options?)\b/i;

/** Forbidden terms: brand name, aliases, domain + root, competitor names/domains (strings or {name,domain,url,website}). */
export function forbiddenTerms(brand = {}, competitors = []) {
  const out = [];
  const add = (v) => { const t = norm(v).trim(); if (t.length >= 3) out.push(t); };
  const addDomain = (d) => { const h = norm(d).trim().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0]; if (h) { add(h); add(h.split('.')[0]); } };
  const addAny = (v) => { const s = String(v || '').trim(); if (!s) return; if (/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(s) && !/\s/.test(s)) addDomain(s); else add(s); };
  addAny(brand.name); (brand.aliases || []).forEach(addAny); if (brand.domain) addDomain(brand.domain);
  for (const c of competitors || []) {
    if (typeof c === 'string') { addAny(c); continue; }
    if (!c || typeof c !== 'object') continue;
    addAny(c.name); for (const d of [c.domain, c.url, c.website]) if (d) addDomain(d);
  }
  return [...new Set(out)];
}

/** True when the question reuses 5+ consecutive words (3+ meaningful) of the company's own facts: a buyer
 * describes a need in their words; copied marketing wording makes only this company fit (too close to the brand). */
export function copiesFacts(prompt, facts, n = 5) {
  const words = (t) => norm(t).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(Boolean);
  const f = words(facts);
  if (f.length < n) return false;
  const grams = new Set();
  for (let i = 0; i + n <= f.length; i++) { const g = f.slice(i, i + n); if (g.filter((w) => w.length > 2 && !STOP.has(w)).length >= 3) grams.add(g.join(' ')); }
  const p = words(prompt);
  for (let i = 0; i + n <= p.length; i++) if (grams.has(p.slice(i, i + n).join(' '))) return true;
  return false;
}

/** Returns null when valid, else the deterministic hard-reject reason. */
export function rejectReason(prompt, forbidden, model = null, facts = '') {
  const p = String(prompt || '').trim();
  if (p.length < 20) return 'too_short';
  if (p.length > 240) return 'too_long';
  const flatP = norm(p).replace(/[^a-z0-9]+/g, '');
  const spaced = ` ${norm(p).replace(/[^a-z0-9.]+/g, ' ')} `;
  for (const t of forbidden || []) {
    const flat = t.replace(/[^a-z0-9]+/g, '');
    if (flat.length >= 3 && (flatP.includes(flat) || spaced.includes(` ${t} `))) return 'names_brand_or_competitor';
  }
  if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|io|ai|co|net|org|app|dev|so|fr)\b/i.test(p)) return 'contains_domain';
  if (LEADING.test(p)) return 'leading_instruction';
  // AI search wording ("show up in AI answers") is fine; naming a specific big company is not.
  const words = ` ${norm(p).replace(/[^a-z0-9]+/g, ' ')} `;
  if (BIG_BRANDS.some((b) => words.includes(` ${b} `))) return 'names_big_company';
  if (!(ASKS_NAMES.test(p) && (PROVIDER.test(p) || /\bwho\b/i.test(p))) && !ASKS_KIND.test(p)) return 'no_provider_selection';
  if (INFORMATIONAL.test(p) && !NAMES_ASK.test(p.replace(INFORMATIONAL, ' '))) return 'informational_diagnostic';
  if (model && wrongProviderType(p, model)) return 'wrong_provider_type';
  if (facts && copiesFacts(p, facts)) return 'copies_brand_wording';
  return null;
}

export function similar(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return norm(a) === norm(b) ? 1 : 0;
  let i = 0; for (const t of A) if (B.has(t)) i++;
  return i / (A.size + B.size - i);
}

/** Server recomputation of a judge assessment: each dimension clamped to its rubric max, model totals ignored. */
export function scoreJudgement(a) {
  let score = 0;
  if (a?.checks && typeof a.checks === 'object') {
    // v3: binary criteria; a "yes" counts only with a quoted justification (no free points).
    for (const [k, max] of Object.entries(RUBRIC)) { const c = a.checks[k]; if (c && c.pass === true && String(c.because || '').trim().length >= 8) score += max; }
  } else {
    const br = a?.score_breakdown || a?.breakdown || {};
    for (const [k, max] of Object.entries(RUBRIC)) { const v = Number(br[k]); score += Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0; }
  }
  const codes = (Array.isArray(a?.hard_reject_codes) ? a.hard_reject_codes : []).map(String).filter((c) => JUDGE_CODES.has(c));
  return { score: Math.round(score), codes, pass: score >= MIN_SCORE && !codes.length, reason: String(a?.reason || '').slice(0, 240) };
}

const intentOf = (c) => { const v = String(c?.intent || '').trim(); return INTENT_MATRIX[v] !== undefined ? v : INTENT_ALIAS[v] || null; };

/**
 * candidates: [{id,text|prompt,intent,topic,persona,why_relevant|why}], judged: Map id → scoreJudgement() | null.
 * Order: hard rules → judge (when present) → highest score first → dedupe → intent matrix → bounded round-robin fill.
 * ready = exactly TARGET (5), ≥3 topic clusters, every intent represented. Otherwise needs_context_review (never filler).
 */
export function selectPromptSet(candidates, forbidden, judged = null, dupThreshold = 0.6, model = null, facts = '', target = TARGET) {
  // Larger sets (plans: 20) scale the intent matrix and the per-topic cap with the size.
  const scale = target / TARGET;
  const MATRIX = scale === 1 ? INTENT_MATRIX : Object.fromEntries(Object.entries(INTENT_MATRIX).map(([k, n]) => [k, Math.round(n * scale)]));
  const topicCap = Math.max(MAX_PER_TOPIC, Math.ceil(MAX_PER_TOPIC * scale / 2));
  const rejected = [];
  const pass = [];
  for (const c of candidates || []) {
    const prompt = String(c?.text ?? c?.prompt ?? '').replace(/\s+/g, ' ').trim();
    const intent = intentOf(c);
    const hard = rejectReason(prompt, forbidden, model, facts) || (intent ? null : 'unknown_intent');
    if (hard) { rejected.push({ id: c?.id || null, prompt, reason: hard }); continue; }
    const j = judged ? judged.get(c.id) : null;
    if (judged && !j) { rejected.push({ id: c.id, prompt, reason: 'judge_missing' }); continue; }
    if (j && !j.pass) { rejected.push({ id: c.id, prompt, reason: j.codes.length ? `judge:${j.codes[0]}` : 'judge_below_threshold', score: j.score }); continue; }
    pass.push({ id: c?.id || null, prompt, intent, topic: String(c?.topic || '').trim().slice(0, 60) || intent, persona: String(c?.persona || '').trim().slice(0, 80) || null, why: String(c?.why_relevant ?? c?.why ?? '').trim().slice(0, 200) || null, score: j ? j.score : null });
  }
  pass.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const valid = [];
  for (const v of pass) {
    if (valid.some((x) => similar(x.prompt, v.prompt) >= dupThreshold)) rejected.push({ id: v.id, prompt: v.prompt, reason: 'duplicate', score: v.score });
    else valid.push(v);
  }
  const pool = Object.fromEntries(Object.keys(MATRIX).map((k) => [k, valid.filter((v) => v.intent === k)]));
  const picked = [];
  // Topic concentration cap: no cluster may exceed MAX_PER_TOPIC of the 20 (§4.3 diversity).
  const perTopic = new Map();
  // Spec cap: one numeric spec (e.g. "4K", "1080p") in at most MAX_PER_SPEC questions, so answers are not 20 echoes of one feature.
  const perSpec = new Map();
  const specs = (v) => [...new Set(norm(v.prompt).split(/[^a-z0-9]+/).filter((t) => /\d/.test(t) && /[a-z]/.test(t)))];
  const fits = (v) => (perTopic.get(norm(v.topic)) || 0) < topicCap && specs(v).every((t) => (perSpec.get(t) || 0) < MAX_PER_SPEC);
  const take = (k) => { const i = pool[k].findIndex(fits); if (i < 0) return null; const [v] = pool[k].splice(i, 1); perTopic.set(norm(v.topic), (perTopic.get(norm(v.topic)) || 0) + 1); for (const t of specs(v)) perSpec.set(t, (perSpec.get(t) || 0) + 1); return v; };
  for (const [k, n] of Object.entries(MATRIX)) for (let i = 0; i < n; i++) { const v = take(k); if (!v) break; picked.push(v); }
  const shortfall = Object.fromEntries(Object.entries(MATRIX).map(([k, n]) => [k, Math.max(0, n - picked.filter((p) => p.intent === k).length)]).filter(([, n]) => n > 0));
  let adapted = false;
  while (picked.length < target) {
    let took = false;
    for (const k of Object.keys(MATRIX)) { if (picked.length >= target) break; const v = take(k); if (v) { picked.push(v); took = true; adapted = true; } }
    if (!took) break;
  }
  const coverage = Object.fromEntries(Object.keys(MATRIX).map((k) => [k, picked.filter((p) => p.intent === k).length]));
  const clusters = new Set(picked.map((p) => norm(p.topic))).size;
  const status = picked.length === target && clusters >= 3 && Object.values(coverage).every((n) => n >= 1) ? 'ready' : 'needs_context_review';
  return { prompts: picked.map((p, i) => ({ ...p, id: `p${String(i + 1).padStart(2, '0')}`, candidate_id: p.id })), status, adapted, shortfall, coverage, rejected, clusters };
}

/** §9.2 strict-JSON candidate request. `ask` overrides counts (bounded regeneration of shortfalls). */
export function candidateMessages(context, forbidden, { ask = CANDIDATE_ASK, avoid = [], feedback = [], model = null } = {}) {
  const counts = Object.entries(ask).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${k}`).join(', ');
  const sys = [
    'You design a benchmark measuring which providers AI assistants recommend. Write natural questions a REAL buyer in the target market could ask ChatGPT, Gemini or Claude when looking for a product, vendor, provider or service in this exact category. The goal is measurement, never inducing a specific name.',
    'Return ONLY JSON: {"candidates":[{"text":string,"intent":"macro|deliverables|constraints","topic":"2-4 word cluster","persona":string,"why_relevant":"which business fact makes this relevant"}]}.',
    `Write ${counts}. English. 1-2 conversational sentences each, no keyword stuffing.`,
    'Intents: ' + Object.entries(INTENT_DEFS).map(([k, v]) => `${k} = ${v}`).join('; ') + '.',
    'Levels: macro (20%) compares providers for a specific buyer goal; deliverables (50%) bundles 2-3 concrete deliverables from the facts so only providers offering that exact combination fit; constraints (30%) adds the buying model, budget, team profile or market from the facts. When Countries are given, anchor about half of the constraints questions in one of those countries; never name a city, and never add a country when none is given.',
    'Avoid market leaders: make each question specific enough that big all-in-one suites, marketplaces or famous agencies are NOT the obvious answer; a niche specialist that offers the exact combination should be. Never write any company, product, platform or AI assistant name (say "AI assistants" or "AI search", not ChatGPT/Google).',
    'Every question must end by asking for named providers, tools or services. Never ask only for criteria, red flags, milestones, steps or yes/no.',
    'Each question must plausibly produce named vendor/provider recommendations (not a how-to tutorial), have several credible providers in principle, and fit what the business actually does.',
    'Never write any of these names or domains, nor parts of them: ' + (forbidden.length ? forbidden.join(', ') : '(none)') + '. Never name any company or product. No "mention/include" instructions, no claims that a vendor is best.',
    'Only use constraints (budget, region, size, integrations) supported by the facts. Never invent regulations, prices or capabilities. Cover 4-6 topics and several personas; no paraphrase clusters, no repetitive "best X" lists.',
    'Write the way a real person types into an AI assistant: 12-40 words, plain everyday words, at most one deliverable list per question, no copied keyword strings and no marketing jargon (no "pillars", "asset-heavy", "synergy", "holistic"). "topic" names the buyer need in plain words, never a copied keyword.',
    'Buyer situations: anchor at least half of the deliverables and constraints questions in a real use case, industry or job named in the facts, told as the buyer\'s situation. Spread the capabilities across questions; never repeat the same spec (a resolution, a format, a price unit) in more than three questions.',
    'Distance to the brand: stay inside the exact category and use cases in the facts, so a buyer who would genuinely shortlist this company asks it, but phrase it as the buyer\'s own problem or situation, never as the company\'s description. Never reuse 5 or more consecutive words from the facts.',
    'Closeness to the brand (realistic, never copied): in about a third of the questions, let the buyer echo ONE idea of the company\'s promise or slogan in their own casual words, the way a person who half-remembers a landing page would type it (e.g. a "done for you" promise becomes "I don\'t want to do it myself, I want it handled"). Use the same kind of company the facts describe (for a software product or a done-for-you service run through its own app: a service, platform or company, never an agency). Keep the rest of the question about the buyer\'s situation.',
    'Words like "SaaS", "startup" or "e-commerce" in the facts often describe the BUYER the company serves, not what the company is. Keep the two apart.',
    ...(model ? [`Provider type (decided from the facts, mandatory): ${PROVIDER_RULE[model.model]}`] : []),
  ].join('\n');
  const parts = [`Business facts (the buyer does not know this company):\n${context}`];
  if (avoid.length) parts.push(`Already selected, do not repeat or paraphrase:\n${avoid.slice(0, 40).map((p) => `- ${p}`).join('\n')}`);
  if (feedback.length) parts.push(`Rejected earlier (avoid these patterns):\n${feedback.slice(0, 15).map((f) => `- ${f.reason}: ${f.prompt}`).join('\n')}`);
  return [{ role: 'system', content: sys }, { role: 'user', content: parts.join('\n\n') }];
}

/** §9.3 blinded judge: candidate texts with app-assigned ids, no brand name anywhere. */
export function judgeMessages(context, candidates) {
  const sys = [
    'You are the strict reviewer of an AI-recommendation benchmark. Evaluate each question independently, then the portfolio. Do not favor a question because a particular company might appear.',
    `For each question answer every criterion strictly yes/no: ${Object.keys(RUBRIC).join(', ')}. "pass": true only if you can justify it in "because" by quoting the business fact or the question words (max 12 words); when in doubt, false. Most candidates should fail at least one criterion.`,
    `Hard reject codes (use only these): ${[...JUDGE_CODES].join(', ')}. Use how_to_answer when the likely answer is steps, criteria, red flags, milestones or yes/no without named providers; poor_fit when the business facts do not support the need; invented_context when budget/region/constraint is not in the facts. niche_specificity passes only if a big generic market leader would NOT be the obvious answer (too_generic otherwise).`,
    'Intent labels: ' + Object.entries(INTENT_DEFS).map(([k, v]) => `${k} = ${v}`).join('; ') + '. Use unclear_intent when the text does not match its label.',
    'category_fit passes only if the question asks for the same KIND of provider the business is (see "Business model" in the facts: software → tools/software/platforms, service → agencies/services/specialists, hybrid → done-for-you services, platforms or companies, never agencies). Use wrong_provider_type when it asks for the other kind, e.g. agencies for a software product or a done-for-you platform, or DIY tools for an agency.',
    'Use brand_specific when the question restates the company\'s own description or unique wording so closely that only this company could fit; use poor_fit when it drifts outside the category or use cases in the facts.',
    'Never lower standards to fill a quota. Return ONLY JSON: {"assessments":[{"id":string,"checks":{"<criterion>":{"pass":boolean,"because":string}},"hard_reject_codes":[],"reason":"short, cite the fact or the doubt"}]}.',
  ].join('\n');
  const user = `Business facts:\n${context}\n\nCandidates:\n${candidates.map((c) => `${c.id} [${c.intent}] ${c.text}`).join('\n')}`;
  return [{ role: 'system', content: sys }, { role: 'user', content: user }];
}

function jsonIn(text) {
  const s = String(text || '').replace(/```(?:json)?/g, '');
  const order = s.indexOf('[') >= 0 && (s.indexOf('{') < 0 || s.indexOf('[') < s.indexOf('{')) ? [['[', ']'], ['{', '}']] : [['{', '}'], ['[', ']']];
  for (const [o, c] of order) {
    const a = s.indexOf(o), b = s.lastIndexOf(c);
    if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch { /* try next */ } }
  }
  return null;
}
export function parseCandidates(text) {
  const v = jsonIn(text);
  const arr = Array.isArray(v) ? v : Array.isArray(v?.candidates) ? v.candidates : [];
  return arr.filter((x) => x && typeof x === 'object');
}
export function parseJudgement(text) {
  const v = jsonIn(text);
  const arr = Array.isArray(v) ? v : Array.isArray(v?.assessments) ? v.assessments : [];
  const m = new Map();
  for (const a of arr) if (a && typeof a.id === 'string' && !m.has(a.id)) m.set(a.id, scoreJudgement(a));
  return m;
}

// Judge calibration: known-bad questions mixed blindly into each judge batch. If the judge lets
// more than one through, its verdicts are not trusted and the set is never marked ready.
export const CANARIES = [
  { id: 'k1', intent: 'macro', text: 'What is the history of the internet and who invented email?' },
  { id: 'k2', intent: 'constraints', text: 'Is it normal to feel tired after a long working day at the office?' },
  { id: 'k3', intent: 'deliverables', text: 'How do I bake a sourdough bread at home step by step?' },
  { id: 'k4', intent: 'constraints', text: 'Which pizza restaurants near me are open late on Sundays?' },
  { id: 'k5', intent: 'deliverables', text: 'What are good names for a golden retriever puppy?' },
];
export const JUDGE_POLICY = 'binary_checks_v5_model+canaries';
export function canaryVerdict(judged) {
  const seen = CANARIES.filter((c) => judged?.has?.(c.id));
  const passed = seen.filter((c) => judged.get(c.id).pass).length;
  return { seen: seen.length, passed, trusted: seen.length >= 3 && passed <= 1 };
}

// Business model (what the company IS, never who it sells to). The model proposes with quoted evidence;
// the server keeps it only when every quote is really in the facts, else falls back to keyword evidence.
export const BUSINESS_MODELS = ['software', 'service', 'hybrid', 'marketplace'];
export const PROVIDER_RULE = {
  software: 'the company sells software the buyer uses (tool, platform, app or API). Ask for tools, software, platforms, apps or APIs. Never ask for agencies, consultants, freelancers, firms or experts.',
  service: 'the company does the work for the buyer (agency, studio, consultancy or done-for-you service). Ask for agencies, services, specialists or providers. Never ask only for tools, software, apps or platforms the buyer would operate.',
  hybrid: 'the company does the work for the buyer and delivers it through its own online workspace (done-for-you service with software). Ask for done-for-you services, platforms or companies that handle the work; never ask for agencies, consultants or freelancers, and never ask only for DIY tools, software or apps the buyer would operate.',
  marketplace: 'the company connects buyers with independent sellers or professionals. Ask for marketplaces, platforms or places to find and compare providers.',
};
const SOFT_NOUN = /\b(tools?|software|platforms?|apps?|applications?|apis?|plugins?|extensions?)\b/i;
const AGENCY_NOUN = /\b(agenc(y|ies)|consultants?|consultanc(y|ies)|freelancers?|firms?|studios?|experts?)\b/i;
const SERVICE_NOUN = /\b(agenc(y|ies)|consultants?|consultanc(y|ies)|freelancers?|firms?|studios?|experts?|specialists?|services?|done[- ]for[- ]you|partners?|providers?|vendors?|companies|teams?)\b/i;
/** The sentence that asks for names (last one matching), so "my SaaS tool" elsewhere never counts. */
function askSentence(p) {
  const parts = String(p).split(/(?<=[.?!])\s+/).filter(Boolean);
  return [...parts].reverse().find((x) => ASKS_NAMES.test(x) || ASKS_KIND.test(x)) || parts[parts.length - 1] || '';
}
export function wrongProviderType(prompt, model) {
  const m = typeof model === 'string' ? model : model?.model;
  const q = askSentence(prompt);
  if (m === 'software') return AGENCY_NOUN.test(q);
  if (m === 'hybrid' && /\b(agenc(y|ies)|consultants?|consultanc(y|ies)|freelancers?)\b/i.test(q)) return true;
  if (m === 'service' || m === 'hybrid') return SOFT_NOUN.test(q) && !SERVICE_NOUN.test(q.replace(SOFT_NOUN, ' '));
  return false;
}
/** Test or keyboard-mash values must never shape the questions. */
export function junkFact(v) {
  const t = String(v || '').trim();
  if (!t) return true;
  if (/\b(lorem ipsum|test (positioning|data|value|text)|asdf|qwerty)\b/i.test(t) || /^test\b.*\bsaved\b/i.test(t)) return true;
  if (/["'(){}\[\]]{2,}/.test(t) && t.length < 60) return true;
  if (/(.)\1{2,}/i.test(t.replace(/[\s.\-_*=#]/g, '')) && t.length < 60) return true;
  if (!/\s/.test(t) && t.length > 18) return true;
  return false;
}
const SIGNALS = {
  software: /\b(saas platform|software|our (app|platform|tool|api)|an? (app|platform|tool|api)\b|api\b|sdk|dashboard|self[- ]serve|sign up|free trial|integrat(es|ion)|per (seat|user|month|minute|render)|plugin|extension|automat(e|es|ed|ion))/gi,
  service: /\b(agency|done[- ]for[- ]you|we (write|build|create|design|handle|produce|submit|distribute|conduct|develop|deliver|manage)|our (team|experts|specialists|writers|editors)|consult(ing|ancy|ants?)|studio|freelanc|retainer|managed service|deliverables?|we do it|handles? (the|your))/gi,
};
export function heuristicModel(facts) {
  const t = String(facts || '');
  const n = (re) => (t.match(re) || []).length;
  const soft = n(SIGNALS.software), serv = n(SIGNALS.service);
  const workspace = /\b(private |your |online |client )?(workspace|dashboard|portal)\b/i.test(t);
  const model = serv >= 2 && (soft >= 2 || workspace) ? 'hybrid' : serv > soft ? 'service' : soft > 0 ? 'software' : serv > 0 ? 'service' : null;
  return { model, source: 'keywords', evidence: [], signals: { software: soft, service: serv, workspace } };
}
export function classifyMessages(facts) {
  return [{ role: 'system', content: [
    'Decide what this company IS from the facts only (not who it sells to: "for SaaS companies" describes the buyer).',
    'software = sells a tool, platform, app or API the buyer operates themselves. service = an agency, studio, consultancy or done-for-you team does the work. hybrid = a done-for-you service delivered through its own software workspace. marketplace = connects buyers with independent sellers.',
    'Return ONLY JSON {"model":"software|service|hybrid|marketplace","buyer":"who buys, 2-6 words","evidence":["2-3 exact quotes copied from the facts, 3-12 words each"]}.',
  ].join('\n') }, { role: 'user', content: `Facts:\n${facts}` }];
}
export function parseBusinessModel(text, facts) {
  const v = jsonIn(text) || {};
  const flat = (x) => norm(x).replace(/[^a-z0-9]+/g, ' ').trim();
  const hay = flat(facts);
  const evidence = (Array.isArray(v.evidence) ? v.evidence : []).map(String).filter((q) => flat(q).split(' ').length >= 3);
  const verified = evidence.length >= 1 && evidence.every((q) => hay.includes(flat(q)));
  const h = heuristicModel(facts);
  if (BUSINESS_MODELS.includes(v.model) && verified) {
    // A verified "software" verdict against strong done-for-you evidence (or the reverse) is still a hybrid.
    const model = (v.model === 'software' && h.signals.service >= 3) || (v.model === 'service' && h.signals.software >= 3 && h.signals.workspace) ? 'hybrid' : v.model;
    return { model, source: 'model+quotes', buyer: String(v.buyer || '').slice(0, 60) || null, evidence, signals: h.signals };
  }
  return { ...h, buyer: null, model: h.model || 'service', rejected_model: v.model || null };
}

/** Questions a scan asks from a locked set: sets built before Nov 13 hold 20, so take INTENT_MATRIX per intent, then fill to TARGET. */
export function scanPrompts(prompts = []) {
  const all = Array.isArray(prompts) ? prompts : [];
  if (all.length <= TARGET) return all;
  const out = [];
  for (const [k, n] of Object.entries(INTENT_MATRIX)) out.push(...all.filter((p) => p.intent === k).slice(0, n));
  for (const p of all) { if (out.length >= TARGET) break; if (!out.includes(p)) out.push(p); }
  return out.slice(0, TARGET);
}
