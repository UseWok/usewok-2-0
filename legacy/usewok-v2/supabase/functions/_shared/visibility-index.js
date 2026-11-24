// brand_visibility_index_v1 (V7.3 §5.5): deterministic, evidence-weighted 0–100 index computed
// only from already stored AI answers. No model call, no commercial data. Raw mention rate stays
// a separate metric. Coefficients are versioned product heuristics, not statistical estimates.
export const INDEX_POLICY_V1 = Object.freeze({ version: 'brand_visibility_index_v1', alpha: 0.20, beta: 0.80, trendLambda: 0.35, minCoverage: 0.80, minEngineCoverage: 0.60 });
export const CLASSIFIER_VERSION = 'brand_quality_rules_v2';
export const WEB_ENGINES = { perplexity: 'perplexity', chatgpt_web: 'chatgpt_web', gemini_web: 'gemini_web' };
export const METHOD = 'api_no_web_v1';
export const ENGINES = ['openai', 'anthropic', 'google'];
export const ENGINE_OF = { chatgpt: 'openai', claude: 'anthropic', gemini: 'google', openai: 'openai', anthropic: 'anthropic', google: 'google' };

export function evidenceToQ(o) {
  if (o.mentioned === null || o.mentioned === undefined || o.state === 'not_scorable') return null;
  if (o.state === 'absent') return o.mentioned === false ? 0 : null;
  if (o.mentioned !== true) return null;
  switch (o.state) {
    case 'negative_or_rejected': return 0.10;
    case 'neutral_mention': return 0.25;
    case 'qualified_with_major_caveat': return 0.40;
    case 'recommended_unranked': return 0.75;
    case 'strong_primary_recommendation': return 0.90;
    case 'only_explicit_ranked_option': return o.rank === 1 && o.listLength === 1 ? 1 : null;
    case 'explicitly_ranked': {
      const r = o.rank, n = o.listLength;
      if (!Number.isInteger(r) || !Number.isInteger(n) || n < 2 || r < 1 || r > n) return null;
      return 0.50 + 0.50 * (n - r) / (n - 1);
    }
    default: return null;
  }
}

const avg = (xs) => { if (!xs.length) throw new Error('avg of empty evidence'); return xs.reduce((a, b) => a + b, 0) / xs.length; };
function estimate(qMean, nEff) {
  if (!Number.isFinite(qMean) || !Number.isFinite(nEff) || qMean < 0 || qMean > 1 || nEff <= 0) return null;
  const { alpha, beta } = INDEX_POLICY_V1;
  return 100 * (alpha + nEff * qMean) / (alpha + beta + nEff);
}
const rounded = (v) => v === null ? null : Math.max(0, Math.min(100, Math.round(v)));
function unique(rows) {
  const ids = new Set();
  for (const o of rows) { const k = `${o.promptId}::${o.engine}`; if (ids.has(k)) throw new Error(`Duplicate logical scan observation: ${k}`); ids.add(k); }
  return rows;
}

/** One reference prompt, up to three engines (k). Not the mean used by the scan score. */
export function scorePrompt(rows) {
  const valid = unique(rows).filter((o) => evidenceToQ(o) !== null);
  const qs = valid.map(evidenceToQ);
  const value = qs.length ? estimate(avg(qs), qs.length) : null;
  return { value, display: rounded(value), valid: qs.length, attempted: 3, coverage: qs.length / 3, status: !qs.length ? 'unavailable' : qs.length === 3 ? 'official' : 'provisional', rawMentions: valid.filter((o) => o.mentioned === true).length };
}

export function scoreEngine(rows, promptIds) {
  const p = new Set(promptIds);
  const allowed = unique(rows).filter((o) => p.has(o.promptId));
  if (allowed.some((o) => o.engine !== allowed[0]?.engine)) throw new Error('scoreEngine accepts only one engine');
  const valid = allowed.filter((o) => evidenceToQ(o) !== null);
  const qs = valid.map(evidenceToQ);
  const value = qs.length ? estimate(avg(qs), qs.length) : null;
  const coverage = qs.length / promptIds.length;
  return { value, display: rounded(value), valid: qs.length, attempted: promptIds.length, coverage, status: !qs.length ? 'unavailable' : coverage >= INDEX_POLICY_V1.minCoverage ? 'official' : 'provisional', rawMentions: valid.filter((o) => o.mentioned === true).length };
}

/** Whole scan: engine-balanced mean, n_eff = distinct covered prompts × coverage (never ×3). */
export function scoreScan(rows, promptIds) {
  if (!promptIds.length || new Set(promptIds).size !== promptIds.length) throw new Error('Expected unique nonempty prompt cohort');
  const prompts = new Set(promptIds);
  const allowed = unique(rows).filter((o) => prompts.has(o.promptId));
  const qs = { openai: [], anthropic: [], google: [] };
  const covered = new Set();
  let rawMentions = 0;
  for (const o of allowed) {
    const q = evidenceToQ(o);
    if (q === null) continue;
    qs[o.engine].push(q); covered.add(o.promptId);
    if (o.mentioned === true) rawMentions++;
  }
  const engineValid = { openai: qs.openai.length, anthropic: qs.anthropic.length, google: qs.google.length };
  const valid = ENGINES.reduce((n, e) => n + engineValid[e], 0);
  const attempted = promptIds.length * 3;
  const coverage = valid / attempted;
  const effectiveN = Math.min(promptIds.length, covered.size * coverage);
  const balanced = ENGINES.every((e) => engineValid[e] > 0);
  const qbar = balanced ? avg(ENGINES.map((e) => avg(qs[e]))) : null;
  const value = qbar === null ? null : estimate(qbar, effectiveN);
  const enough = coverage >= INDEX_POLICY_V1.minCoverage && ENGINES.every((e) => engineValid[e] >= Math.ceil(INDEX_POLICY_V1.minEngineCoverage * promptIds.length));
  return { value, display: rounded(value), valid, attempted, coverage, rawMentions, engineValid, effectiveN, status: value === null ? 'unavailable' : enough ? 'official' : 'provisional' };
}

/** EWMA over comparable official scans; incomplete scans never move it, a cohort change resets it. */
export function updateTrend(previousOfficialFloat, newScan, sameComparableCohort) {
  if (newScan.status !== 'official' || newScan.value === null) return previousOfficialFloat;
  if (!sameComparableCohort || previousOfficialFloat === null || previousOfficialFloat === undefined) return newScan.value;
  const l = INDEX_POLICY_V1.trendLambda;
  return l * newScan.value + (1 - l) * previousOfficialFloat;
}

// ─── Deterministic evidence classifier (brand_quality_rules_v1) ─────────────────────────
// Conservative text rules on the stored answer. Unknown → not_scorable, never absent.
// Never infers a rank from bullet/mention order; a numbered list counts as ranked only when
// the answer itself states an ordering. Caveat tier (0.40) is never synthesized by rules.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// v2: English + French, Spanish, German; explicit caveat tier.
const RANKED = /\b(ranked|ranking|in order of|ordered by|from best|best to worst|top\s+\d+|#\s?1\b|number one|class[ée]s?|classement|par ordre|du meilleur|clasificaci[óo]n|ordenad[oa]s?|rangliste|reihenfolge)\b/i;
const NEGATIVE = /(?<![\p{L}\d])(avoid|steer clear|not recommend(ed)?|don'?t recommend|do not recommend|wouldn'?t recommend|not a good fit|not ideal|poor choice|[ée]viter|[àa] [ée]viter|d[ée]conseill[ée]|je ne recommande pas|pas recommand[ée]|evitar|no recomiendo|no recomendad[oa]|vermeiden|nicht empfehlen|nicht empfohlen|abraten)(?![\p{L}\d])/iu;
const STRONG = /(?<![\p{L}\d])(my (top|first|#1) (pick|choice|recommendation)|i('d| would)? (strongly |highly )?recommend|best (overall )?(choice|option|pick) (is|would be)|go with|je recommande|mon (premier )?choix|le meilleur choix|recomiendo|mi (primera )?elecci[óo]n|ich empfehle|meine empfehlung|beste wahl)(?![\p{L}\d])/iu;
const REFUSAL = /(?<![\p{L}\d])(i can'?t|i cannot|i'm unable|i am unable|i don'?t have (enough )?information|as an ai|je ne peux pas|no puedo|ich kann nicht)(?![\p{L}\d])/iu;
// A real reservation about the brand in its own item/sentence (never inferred from other brands).
const CAVEAT = /(?<![\p{L}\d])(but|however|although|though|downside|drawbacks?|caveat|limited|lacks?|less suited|pricier|more expensive|steep(er)? learning|mais|cependant|toutefois|limit[ée]e?s?|manque|plus cher|pero|sin embargo|aunque|limitad[oa]|m[áa]s caro|aber|jedoch|allerdings|begrenzt|teurer)(?![\p{L}\d])/iu;

export function stripLinks(text) {
  return String(text || '').replace(/\]\((https?:\/\/[^)]+)\)/g, ']').replace(/https?:\/\/[^\s)\]>"']+/g, ' ');
}
export function termRegex(terms) {
  const list = [...new Set((terms || []).map((t) => String(t || '').trim().toLowerCase()).filter((t) => t.length > 2))];
  if (!list.length) return null;
  return new RegExp(`(^|[^a-z0-9])(${list.map(esc).join('|')})(?![a-z0-9])`, 'i');
}

function listItems(lines) {
  const items = [];
  lines.forEach((line, i) => {
    const num = line.match(/^\s*(?:#{1,4}\s*)?(?:\*\*)?(\d{1,2})[.)]\s+(.*)$/);
    const bul = !num && line.match(/^\s*[-*•]\s+(.*)$/);
    if (num) items.push({ i, kind: 'num', n: Number(num[1]), text: num[2] });
    else if (bul) items.push({ i, kind: 'bullet', text: bul[1] });
  });
  return items;
}

/** Answer-level evaluability: empty, refusal or no vendor named at all → not evaluable for anyone. */
export function answerEvaluable(answer) {
  const text = String(answer || '').trim();
  if (text.length < 40) return false;
  const items = listItems(text.split('\n'));
  if (REFUSAL.test(text.slice(0, 200)) && items.length < 2) return false;
  return items.length >= 2 || /https?:\/\//.test(text) || /\*\*[^*]{2,40}\*\*/.test(text);
}

export function classifyAnswer(answer, terms) {
  const re = termRegex(terms);
  if (!re || !answerEvaluable(answer)) return { state: 'not_scorable', mentioned: null };
  const text = stripLinks(answer);
  if (!re.test(text)) return { state: 'absent', mentioned: false };
  const lines = text.split('\n');
  const items = listItems(lines);
  const sentence = (text.split(/(?<=[.!?])\s+|\n/).find((s) => re.test(s)) || '');
  if (NEGATIVE.test(sentence)) return { state: 'negative_or_rejected', mentioned: true, evidence: sentence.slice(0, 240) };
  const hit = items.find((it) => re.test(it.text));
  if (hit && hit.kind === 'num' && RANKED.test(text)) {
    // The contiguous numbered block that contains the brand defines L; r is its own number.
    const nums = items.filter((it) => it.kind === 'num');
    const at = nums.indexOf(hit);
    let s = at, e = at;
    while (s > 0 && nums[s - 1].n === nums[s].n - 1) s--;
    while (e < nums.length - 1 && nums[e + 1].n === nums[e].n + 1) e++;
    const block = nums.slice(s, e + 1);
    const L = block.length, r = hit.n - block[0].n + 1;
    if (block[0].n === 1 && r >= 1 && r <= L) return L === 1 ? { state: 'only_explicit_ranked_option', mentioned: true, rank: 1, listLength: 1, evidence: hit.text.slice(0, 240) } : { state: 'explicitly_ranked', mentioned: true, rank: r, listLength: L, evidence: hit.text.slice(0, 240) };
  }
  if (STRONG.test(sentence) && !hit) return CAVEAT.test(sentence) ? { state: 'qualified_with_major_caveat', mentioned: true, evidence: sentence.slice(0, 240) } : { state: 'strong_primary_recommendation', mentioned: true, evidence: sentence.slice(0, 240) };
  // The brand leads its own list item (the item is about it) → a recommendation in a vendor list.
  if (hit && re.test(hit.text.replace(/[*_`#]/g, '').split(/\s[—–-]\s|:|,|\(/)[0])) {
    // Caveat only from the brand's own item and its indented sub-lines, never from a neighbour.
    const own = [hit.text, ...lines.slice(hit.i + 1, (items[items.indexOf(hit) + 1]?.i) ?? hit.i + 4).filter((l) => /^\s{2,}|^\s*[-*•]/.test(l))].join(' ');
    return CAVEAT.test(own) ? { state: 'qualified_with_major_caveat', mentioned: true, evidence: own.slice(0, 240) } : { state: 'recommended_unranked', mentioned: true, evidence: hit.text.slice(0, 240) };
  }
  return { state: 'neutral_mention', mentioned: true, evidence: sentence.slice(0, 240) };
}

function hashText(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }

/**
 * Builds the analysis-only snapshot for one finalized scan.
 * rows: stored responses of that scan; brands: [{ key, name, terms, you }].
 * previous: the last snapshot ({ cohort_key, brands:[{key, trend}] }) or null.
 */
export function buildScanIndex(rows, brands, previous = null, method = METHOD) {
  const seen = new Set();
  const obs = [];
  const web = []; // web-grounded answers: evidence only, never part of the /100 (different method)
  for (const r of rows) {
    if (WEB_ENGINES[r.engine]) { const k = `${r.prompt}::${r.engine}`; if (!seen.has(k)) { seen.add(k); web.push({ promptId: r.prompt, engine: r.engine, answer: r.answer }); } continue; }
    const engine = ENGINE_OF[r.engine];
    if (!engine) continue;
    const k = `${r.prompt}::${engine}`;
    if (seen.has(k)) continue; // retries are never independent observations
    seen.add(k);
    obs.push({ promptId: r.prompt, engine, answer: r.answer, responseId: r.id || k });
  }
  const promptIds = [...new Set(rows.filter((r) => !WEB_ENGINES[r.engine]).map((r) => r.prompt))];
  const cohort_key = [hashText(promptIds.slice().sort().join('\n')), method, ENGINES.join('+'), INDEX_POLICY_V1.version, CLASSIFIER_VERSION].join('|');
  const comparable = previous?.cohort_key === cohort_key;
  const out = brands.map((b) => {
    const scored = obs.map((o) => ({ ...o, ...classifyAnswer(o.answer, b.terms) }));
    const scan = promptIds.length ? scoreScan(scored, promptIds) : { value: null, display: null, status: 'unavailable', valid: 0, attempted: 0, coverage: 0, rawMentions: 0, engineValid: {}, effectiveN: 0 };
    const engines = Object.fromEntries(ENGINES.map((e) => { const s = scoreEngine(scored.filter((o) => o.engine === e), promptIds); return [e, { value: s.value, display: s.display, valid: s.valid, status: s.status, rawMentions: s.rawMentions }]; }));
    const prevTrend = comparable ? (previous.brands || []).find((x) => x.key === b.key)?.trend ?? null : null;
    const trend = updateTrend(prevTrend, scan, comparable);
    const res = { key: b.key, name: b.name, you: !!b.you, value: scan.value, display: scan.display, status: scan.status, valid: scan.valid, attempted: scan.attempted, coverage: scan.coverage, effectiveN: scan.effectiveN, rawMentions: scan.rawMentions, engineValid: scan.engineValid, engines, trend, trendDisplay: rounded(trend ?? null) };
    if (b.you) res.prompts = promptIds.map((p) => {
      const cells = scored.filter((o) => o.promptId === p);
      const s = scorePrompt(cells);
      return { prompt: p, value: s.value, display: s.display, k: s.valid, mentions: s.rawMentions, cells: cells.map((o) => ({ engine: o.engine, state: o.state, q: evidenceToQ(o), ...(o.rank ? { rank: o.rank, listLength: o.listLength } : {}) })).concat(web.filter((o) => o.promptId === p).map((o) => { const c = classifyAnswer(o.answer, b.terms); return { engine: o.engine, web: true, state: c.state, q: null, ...(c.rank ? { rank: c.rank, listLength: c.listLength } : {}) }; })) };
    });
    if (b.you && web.length) { const cl = web.map((o) => classifyAnswer(o.answer, b.terms)).filter((c) => c.state !== 'not_scorable'); res.web = { engine: [...new Set(web.map((o) => o.engine))].join('+'), answers: web.length, evaluable: cl.length, named: cl.filter((c) => c.mentioned).length }; }
    return res;
  });
  return { policy: INDEX_POLICY_V1.version, params: { alpha: INDEX_POLICY_V1.alpha, beta: INDEX_POLICY_V1.beta, trendLambda: INDEX_POLICY_V1.trendLambda }, classifier: CLASSIFIER_VERSION, method, cohort_key, trend_reset: !comparable, computed_at: new Date().toISOString(), brands: out };
}
