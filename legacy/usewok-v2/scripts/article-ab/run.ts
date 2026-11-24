// V6 §12 A/B regression harness (owner spec "EDITORIAL PRECISION & ANTI-REGRESSION V6").
// Same locked briefs and brand snapshots (fixtures.json), the same retrieved Evidence Packet per case, the same writer
// model and reasoning settings, and the same blind evaluator (V5 rubric unchanged) for both arms. Arms differ only by the
// assembled request: 'baseline' = the production request before V6, 'v6' = the candidate. Evaluation is masked: outputs
// are shuffled and scored without any version information, twice each.
// Usage (needs CHEAPER_INFERENCE_API_KEY): deno run -A scripts/article-ab/run.ts <phase> [outDir]
//   phases: research | generate | evaluate | report     (each phase resumes from what is already saved)
import { articleSystemPrompt, campaignContext, sectioned, splitGeneration, MIN_ARTICLE_WORDS } from '../../supabase/functions/_shared/article-assembly.js';
import { buildEvidencePacket, packetForPrompt, evidenceHosts } from '../../supabase/functions/_shared/article-evidence.ts';
import { reviewMessagesV6, gradeReview, RUBRIC } from '../../supabase/functions/_shared/article-review-rules.js';
import { editorialLint } from '../../supabase/functions/_shared/article-quality.js';
import { aeoReport } from '../../supabase/functions/_shared/aeo-score.js';
import { completeInferenceMetered } from '../../supabase/functions/_shared/cheaper-inference.ts';
import { CREATE_FORMATS, LENGTH_WORDS, stripGeneric } from '../../supabase/functions/_shared/brand-studio-rules.js';
import { articleSettingsPrompt } from '../../supabase/functions/_shared/article-settings.js';

const phase = Deno.args[0] || 'report';
const out = Deno.args[1] || '/tmp/ab';
await Deno.mkdir(out, { recursive: true });
const fx = JSON.parse(await Deno.readTextFile(new URL('./fixtures.json', import.meta.url)));
const load = async (f: string, d: any) => { try { return JSON.parse(await Deno.readTextFile(`${out}/${f}`)); } catch { return d; } };
const save = (f: string, v: unknown) => Deno.writeTextFile(`${out}/${f}`, JSON.stringify(v, null, 1));
const WRITER = { model: 'gemini-4-carbon', reasoning_effort: 'medium' };   // production article settings, unchanged
const EVALUATOR = { model: 'gemini-3.8-flash', reasoning_effort: 'medium' }; // production reviewer settings, unchanged
const TODAY = 'November 2026';
const words = (t: string) => (String(t).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()!); })); }

function caseInput(c: any) {
  const b = fx.brands[c.brand];
  const st = { topic: c.topic, claim: c.topic, audience: b.campaign.audience, length: 'Standard', format: c.format, ...(c.gap_prompt ? { gap_prompt: c.gap_prompt } : {}) };
  const format = CREATE_FORMATS.article.find((f: any) => f.id === c.format)!;
  const campaignBlock = campaignContext(b.campaign);
  const snapshot = { version: `fixture-${c.brand}`, effective_at: '2026-11-12T21:00:00.000Z' };
  const rules = articleSettingsPrompt({}, { website: b.brand.website, otherLinks: 0 });
  const answers = { audience: st.audience, claim: st.claim, angle: null, beat: '', proof: null, length: st.length };
  return { b, st, format, campaignBlock, snapshot, rules, answers, words: LENGTH_WORDS.Standard };
}

if (phase === 'research') {
  const packets = await load('evidence.json', {});
  await pool(fx.cases.filter((c: any) => !packets[c.id]?.facts?.length), 4, async (c: any) => {
    const { b } = caseInput(c);
    const p = await buildEvidencePacket({ question: c.gap_prompt ? `${c.topic} (the reader's underlying question: ${c.gap_prompt})` : c.topic, keyword: b.campaign.keywords[0], brand: b.brand.name, website: b.brand.website, competitors: (b.campaign.competitors || []).map((x: any) => x.name), language: b.campaign.language });
    packets[c.id] = p; await save('evidence.json', packets);
    console.log(c.id, 'facts', p.facts.length, 'dropped', p.dropped, p.error || '');
  });
}

if (phase === 'generate') {
  const packets = await load('evidence.json', {});
  const runs = await load('runs.json', {});
  const jobs = fx.cases.flatMap((c: any) => ['baseline', 'v6'].flatMap(arm => Array.from({ length: c.reps || 1 }, (_, r) => ({ c, arm, rep: r + 1, key: `${c.id}:${arm}:${r + 1}` })))).filter((j: any) => !runs[j.key]?.body);
  await pool(jobs, 5, async ({ c, arm, rep, key }: any) => {
    const x = caseInput(c), packet = packets[c.id] || null;
    const system = articleSystemPrompt({ version: arm, st: x.st, format: x.format, words: x.words, today: TODAY, brandName: x.b.brand.name, keyword: x.b.campaign.keywords[0], snapshot: x.snapshot, rules: x.rules, evidenceVersion: packet?.version });
    // Same research input for both arms (V6 §12 "same time-stamped research evidence packet").
    const user = sectioned(x.b.brand, x.b.brief, x.campaignBlock, x.format.id, x.answers, { tracked_prompts: [], other_articles: [], evidence_packet: packetForPrompt(packet) });
    const t0 = Date.now();
    try {
      const { text, billing } = await completeInferenceMetered({ ...WRITER, max_tokens: 24000, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }, 560000, { stream: false });
      const { draft, seoRaw, ledger } = splitGeneration(text);
      const lines = draft.trim().split('\n');
      const title = (lines[0] || '').replace(/^#\s*/, '').trim();
      const body = stripGeneric(lines.slice(1).join('\n').trim());
      let seo: any = {}; try { seo = JSON.parse(seoRaw.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { seo = {}; }
      runs[key] = { case: c.id, arm, rep, title, body, seo, ledger, words: words(body), ms: Date.now() - t0, cost: (billing as any)?.cost ?? null, system_chars: system.length };
    } catch (e) { runs[key] = { case: c.id, arm, rep, error: e instanceof Error ? e.message : String(e), ms: Date.now() - t0 }; }
    await save('runs.json', runs);
    console.log(key, runs[key].error ? `ERROR ${runs[key].error}` : `${runs[key].words} words ${Math.round(runs[key].ms / 1000)}s`);
  });
}

if (phase === 'evaluate') {
  const packets = await load('evidence.json', {});
  const runs = await load('runs.json', {});
  const evals = await load('evals.json', {});
  // Masked, shuffled order; the evaluator never sees the arm.
  const keys = Object.keys(runs).filter(k => runs[k].body).sort(() => Math.random() - 0.5);
  const jobs = keys.flatMap(k => [1, 2].map(n => ({ k, n }))).filter(({ k, n }) => !evals[k]?.[n]);
  await pool(jobs, 6, async ({ k, n }) => {
    const r = runs[k], c = fx.cases.find((x: any) => x.id === r.case), x = caseInput(c), packet = packets[r.case];
    const context = sectioned(x.b.brand, x.b.brief, x.campaignBlock, x.format.id, x.answers, {});
    try {
      const { text } = await completeInferenceMetered({ ...EVALUATOR, max_tokens: 9000, response_format: { type: 'json_object' }, messages: reviewMessagesV6({ title: r.title, body: r.body, keyword: x.b.campaign.keywords[0], context, evidence: packetForPrompt(packet) }) }, 240000, { stream: false });
      const allowedHosts = [...new Set([new URL(x.b.brand.website).hostname.replace(/^www\./, ''), ...evidenceHosts(packet)])];
      const lint = editorialLint(r.body, { allowedHosts, minWords: MIN_ARTICLE_WORDS });
      const g = gradeReview(JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')), lint);
      evals[k] = { ...(evals[k] || {}), [n]: { total: g.total, categories: Object.fromEntries(Object.entries(g.categories).map(([id, cc]: any) => [id, cc.score])), parts: Object.fromEntries(Object.entries(g.scores).map(([p, s]: any) => [p, s.score])), hard: g.hard_rejections, corrections: g.corrections.slice(0, 6), passed: g.passed } };
    } catch (e) { evals[k] = { ...(evals[k] || {}), [n]: { error: e instanceof Error ? e.message : String(e) } }; }
    await save('evals.json', evals);
    console.log('eval', n, evals[k][n].error ? 'ERROR' : evals[k][n].total);
  });
}

// Pairwise blind comparison (V6 §12): the stronger production writer model reads both articles for the same brief and
// packet, labelled X/Y in random order, twice with the order swapped, and names critical errors per article.
const JUDGE = { model: 'gemini-4-carbon', reasoning_effort: 'medium' };
if (phase === 'pairwise') {
  const packets = await load('evidence.json', {});
  const runs = await load('runs.json', {});
  const pairs = await load('pairs.json', {});
  const jobs: any[] = [];
  for (const c of fx.cases) for (let rep = 1; rep <= (c.reps || 1); rep++) for (const swap of [false, true]) {
    const id = `${c.id}:${rep}:${swap ? 'vb' : 'bv'}`;
    if (!pairs[id] && runs[`${c.id}:baseline:${rep}`]?.body && runs[`${c.id}:v6:${rep}`]?.body) jobs.push({ id, c, rep, swap });
  }
  await pool(jobs, 5, async ({ id, c, rep, swap }) => {
    const b = runs[`${c.id}:baseline:${rep}`], v = runs[`${c.id}:v6:${rep}`];
    const [X, Y] = swap ? [v, b] : [b, v];
    const sys = `You are a senior editor comparing two drafts written for the same brief and the same verified evidence. Judge as a demanding reader and fact-checker would. Check every factual claim against the VERIFIED EVIDENCE; a claim about a third party that is not supported there is unverified. Penalise: unsupported universal claims, plausible causes stated as confirmed, small samples used as proof, invented figures not labelled illustrative, arithmetic or internal contradictions, unfair or stereotyped competitor descriptions, FAQ or CTA padding, generic or symmetrical AI-style prose, missing sources where a claim needs one. Reward: a direct useful answer, original reasoning or worked examples that are internally consistent, fair comparisons, accurate citations, natural human prose. Ignore length differences above 1500 words. Return JSON only: {"critical_errors":{"X":[{"passage":"exact quote","problem":"..."}],"Y":[...]},"categories":{"accuracy":"X|Y|tie","usefulness":"X|Y|tie","originality":"X|Y|tie","fairness":"X|Y|tie","prose":"X|Y|tie","sourcing":"X|Y|tie"},"winner":"X|Y|tie","confidence":"low|medium|high","reason":"two sentences"}`;
    const user = `BRIEF: ${c.topic}${c.gap_prompt ? ` (reader's question: ${c.gap_prompt})` : ''}\nBRAND FACTS: ${JSON.stringify(fx.brands[c.brand].brand)}\n\nVERIFIED EVIDENCE:\n${packetForPrompt(packets[c.id])}\n\n=== DRAFT X ===\n${X.body}\n\n=== DRAFT Y ===\n${Y.body}`;
    try {
      const { text } = await completeInferenceMetered({ ...JUDGE, max_tokens: 8000, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }, 300000, { stream: false });
      const j = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
      const arm = (l: string) => l === 'tie' ? 'tie' : (l === 'X') !== swap ? 'baseline' : 'v6';
      pairs[id] = { case: c.id, rep, winner: arm(j.winner), confidence: j.confidence, reason: j.reason,
        categories: Object.fromEntries(Object.entries(j.categories || {}).map(([k, l]: any) => [k, arm(l)])),
        critical: { baseline: j.critical_errors?.[swap ? 'Y' : 'X'] || [], v6: j.critical_errors?.[swap ? 'X' : 'Y'] || [] } };
    } catch (e) { pairs[id] = { error: e instanceof Error ? e.message : String(e) }; }
    await save('pairs.json', pairs);
    console.log('pair', id, pairs[id].winner || 'ERROR', pairs[id].critical ? `crit b${pairs[id].critical.baseline.length}/v${pairs[id].critical.v6.length}` : '');
  });
}

if (phase === 'report') {
  const packets = await load('evidence.json', {}), runs = await load('runs.json', {}), evals = await load('evals.json', {});
  const rows: any[] = [];
  for (const [k, r] of Object.entries(runs) as any) {
    if (!r.body) { rows.push({ k, ...r }); continue; }
    const c = fx.cases.find((x: any) => x.id === r.case), x = caseInput(c), packet = packets[r.case];
    const allowedHosts = [...new Set([new URL(x.b.brand.website).hostname.replace(/^www\./, ''), ...evidenceHosts(packet)])];
    const lint = editorialLint(r.body, { allowedHosts, minWords: MIN_ARTICLE_WORDS }).map((l: any) => l.id);
    const aeo = aeoReport(r.body, { kind: 'article', format: c.format, keyword: x.b.campaign.keywords[0], title: r.title, seoTitle: String(r.seo?.title || '').slice(0, 60), description: String(r.seo?.description || '').slice(0, 160), slug: r.seo?.slug || 'x', brand: x.b.brand.name, competitor: x.b.campaign.competitor?.name || '', siteUrl: x.b.brand.website, blogUrl: '', internalLinks: 0, cta: false, otherTitles: [] });
    const links = [...r.body.matchAll(/(?<!!)\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)].map((m: any) => m[1]);
    const packetUrls = new Set((packet?.facts || []).map((f: any) => f.url));
    const ev = Object.values(evals[k] || {}).filter((e: any) => !e.error) as any[];
    const avg = (f: (e: any) => number) => ev.length ? Math.round(ev.reduce((a, e) => a + f(e), 0) / ev.length * 10) / 10 : null;
    rows.push({ k, case: r.case, arm: r.arm, rep: r.rep, words: r.words, title: r.title, total: avg(e => e.total), cats: Object.fromEntries(Object.keys(RUBRIC).map(id => [id, avg(e => e.categories[id])])), hard: ev.flatMap(e => e.hard.map((h: any) => h.id)), hard_n: avg(e => e.hard.length), lint, aeo: `${aeo.passed}/${aeo.total}`, links: links.length, packet_links: links.filter(u => packetUrls.has(u)).length, faq: (r.body.match(/^##\s+(faq|frequently asked)/im) ? (r.body.split(/^##\s+(?:faq|frequently asked questions)/im)[1] || '').match(/^###\s.+\?\s*$/gm)?.length || 0 : 0), ledger_claims: r.ledger?.load_bearing_claims?.length ?? 0, cost: r.cost, sec: Math.round((r.ms || 0) / 1000) });
  }
  await save('report.json', rows);
  const arms = ['baseline', 'v6'];
  const agg = Object.fromEntries(arms.map(a => { const rs = rows.filter(r => r.arm === a && r.total != null); const m = (f: (r: any) => number) => rs.length ? Math.round(rs.reduce((s, r) => s + f(r), 0) / rs.length * 10) / 10 : null; return [a, { n: rs.length, total: m(r => r.total), ...Object.fromEntries(Object.keys(RUBRIC).map(id => [id, m(r => r.cats[id])])), hard_per_article: m(r => r.hard_n), lint_per_article: m(r => r.lint.length), fixture_hits: rs.reduce((s, r) => s + r.lint.filter((l: string) => l.startsWith('fixture_')).length, 0), under_1500: rs.filter(r => r.words < 1500).length, avg_words: m(r => r.words), packet_links: m(r => r.packet_links), off_packet_links: m(r => r.links - r.packet_links), cost: m(r => r.cost || 0) }]; }));
  console.log(JSON.stringify(agg, null, 1));
  for (const r of rows.sort((a, b) => String(a.k).localeCompare(String(b.k)))) console.log([r.k, r.total, JSON.stringify(r.cats), 'hard:' + (r.hard || []).join('|'), 'lint:' + (r.lint || []).join('|'), r.words, 'links', r.packet_links + '/' + r.links, 'faq', r.faq, r.error || ''].join('  '));
}
