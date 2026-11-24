// V7.3 §6.1–6.2 (deterministic part): turns stored, indexed answers into evidence-backed gaps per
// topic cluster. Zero model calls, no invented evidence, no ranking promises. One dominant state per
// answer (no stacked penalties); unranked list order is never treated as a ranking.
export const OPP_POLICY = 'opportunities_v1';
const ENGINE_KEY = { openai: 'chatgpt', anthropic: 'claude', google: 'gemini', perplexity: 'perplexity', chatgpt_web: 'chatgpt_web', gemini_web: 'gemini_web' };
const WINDOW_DAYS = 14, WINDOW_SCANS = 5;
const WEIGHT = { discovery_gap: 1, accuracy_gap: 0.9, recommendation_gap: 0.7, placement_gap: 0.4 };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function brandRegex(terms) {
  const list = [...new Set((terms || []).map((t) => String(t || '').trim().toLowerCase()).filter((t) => t.length > 2))];
  return list.length ? new RegExp(`(^|[^a-z0-9])(${list.map(esc).join('|')})(?![a-z0-9])`, 'i') : null;
}

/** One dominant gap per evaluable answer (spec §6.2 a–e). null = no gap or not comparable. */
export function gapOf(cell) {
  switch (cell?.state) {
    case 'absent': return 'discovery_gap'; // competitor presence is evidence on the same gap, not a second gap
    case 'neutral_mention': return 'recommendation_gap';
    case 'qualified_with_major_caveat': return 'recommendation_gap';
    case 'negative_or_rejected': return 'accuracy_gap';
    case 'explicitly_ranked': return cell.rank > 1 ? 'placement_gap' : null;
    default: return null; // recommended / top / only option / not_scorable
  }
}

export function confidenceOf(scanCount, engineCount) {
  if (scanCount >= 3) return 'recurring';
  if (scanCount >= 2 || engineCount >= 2) return 'corroborated'; // web + no-web engines are independent observers
  return 'single_observation';
}

/** Recommended next step; a single weak signal never forces an article (§6.2 decision table). */
export function actionOf(gap, confidence) {
  if (gap === 'accuracy_gap') return 'verify_facts';
  if (confidence === 'single_observation') return 'monitor_first';
  if (gap === 'placement_gap') return confidence === 'recurring' ? 'review_placement' : 'monitor_first';
  if (gap === 'recommendation_gap') return 'explain_better';
  return 'create_content';
}

/**
 * scans: [{ measured_at, cohort, visibility_index }] (indexed); responses: stored rows; brandTerms: names/domains.
 * Returns { state, window, items } with state ∈ no_data | branded_prompts | none | ok.
 */
export function buildOpportunities(scans, responses, brandTerms) {
  const indexed = (scans || []).filter((s) => s?.visibility_index?.brands).sort((a, b) => new Date(a.measured_at) - new Date(b.measured_at));
  const latest = indexed[indexed.length - 1];
  const youOf = (s) => s.visibility_index.brands.find((b) => b.you);
  if (!latest || !youOf(latest)?.prompts?.length || youOf(latest).status === 'unavailable') return { state: 'no_data', items: [] };
  const re = brandRegex(brandTerms);
  if (re && youOf(latest).prompts.some((p) => re.test(p.prompt))) return { state: 'branded_prompts', items: [] };
  const cohort = latest.visibility_index.cohort_key;
  const until = new Date(latest.measured_at).getTime();
  const win = indexed.filter((s) => s.visibility_index.cohort_key === cohort && until - new Date(s.measured_at).getTime() <= WINDOW_DAYS * 864e5).slice(-WINDOW_SCANS);
  const resp = new Map((responses || []).map((r) => [`${r.measured_at}|${r.prompt}|${r.engine}`, r]));
  const sameTime = (a, b) => Math.abs(new Date(a).getTime() - new Date(b).getTime()) < 1000;
  const findResp = (s, prompt, engine) => resp.get(`${s.measured_at}|${prompt}|${engine}`) || (responses || []).find((r) => r.prompt === prompt && r.engine === engine && sameTime(r.measured_at, s.measured_at));
  const clusters = new Map();
  let answers = 0;
  for (const s of win) for (const p of youOf(s).prompts || []) for (const c of p.cells || []) {
    if (c.state === 'not_scorable') continue;
    const engine = ENGINE_KEY[c.engine] || c.engine;
    const r = findResp(s, p.prompt, engine);
    const topic = String(r?.topic || p.prompt).trim();
    const key = topic.toLowerCase();
    if (!clusters.has(key)) clusters.set(key, { topic, eligible: 0, gaps: {} });
    const cl = clusters.get(key);
    cl.eligible++; answers++;
    const comps = Array.isArray(r?.competitors) ? r.competitors.filter(Boolean) : [];
    const gap = gapOf(c);
    if (!gap) continue;
    const g = cl.gaps[gap] || (cl.gaps[gap] = { cells: 0, engines: new Set(), scans: new Set(), prompts: new Set(), competitors: new Set(), compCells: 0 });
    g.cells++; if (comps.length) g.compCells++; g.engines.add(engine); g.scans.add(s.measured_at); g.prompts.add(p.prompt); comps.forEach((x) => g.competitors.add(x));
  }
  const items = [];
  for (const cl of clusters.values()) {
    const entries = Object.entries(cl.gaps);
    if (!entries.length) continue;
    const [base, g] = entries.sort((a, b) => WEIGHT[b[0]] * b[1].cells - WEIGHT[a[0]] * a[1].cells)[0];
    // Absent while a tracked competitor is named in at least half of those same answers → competitive gap.
    const gap = base === 'discovery_gap' && g.compCells > 0 && 2 * g.compCells >= g.cells ? 'competitive_gap' : base;
    const confidence = confidenceOf(g.scans.size, g.engines.size);
    const severity = (WEIGHT[gap] * g.cells) / cl.eligible;
    const priority = Math.round(100 * (0.5 * severity + 0.2 * (g.engines.size / 3) + 0.15 * (Math.min(g.scans.size, 3) / 3) + 0.15 * ((cl.gaps.discovery_gap?.compCells || 0) / cl.eligible)));
    items.push({ topic: cl.topic, gap, action: actionOf(gap, confidence), confidence, cells: g.cells, eligible: cl.eligible, engines: [...g.engines], scans: g.scans.size, prompts: [...g.prompts], competitors: [...g.competitors], priority });
  }
  items.sort((a, b) => b.priority - a.priority || b.cells - a.cells);
  const actionable = items.filter((i) => i.action !== 'monitor_first');
  return { state: actionable.length ? 'ok' : 'none', policy: OPP_POLICY, window: { scans: win.length, answers, from: win[0].measured_at, to: latest.measured_at }, items };
}

/**
 * §6.3: three article titles per actionable opportunity, each tied to the recorded evidence.
 * Deterministic (no model call); monitor_first and verify_facts never get titles.
 */
export function titlesFor(it, year = new Date().getFullYear()) {
  if (!it || !['create_content', 'explain_better', 'review_placement'].includes(it.action)) return [];
  const t = String(it.topic || '').trim().replace(/[?.!]+$/, '');
  if (!t) return [];
  const T = t.charAt(0).toUpperCase() + t.slice(1);
  const rival = it.competitors?.[0];
  const ev = `${it.cells} of ${it.eligible} answers`;
  const why = {
    discovery_gap: `Not named in ${ev}: a page that answers this exact need gives AI a source to cite.`,
    competitive_gap: `Not named in ${ev} while ${rival || 'a competitor'} is: a fair comparison gives AI a reason to include you.`,
    recommendation_gap: `Named but not recommended in ${ev}: concrete proof and fit explain when to choose you.`,
    placement_gap: `Listed lower in ${ev}: specific strengths move you up a real ranking.`,
  }[it.gap] || `Seen in ${ev}.`;
  const base = it.gap === 'competitive_gap' && rival
    ? [`${T}: ${rival} alternatives compared honestly (${year})`, `${rival} vs other options for ${t}: which one fits which team`, `How to choose a provider for ${t} beyond ${rival}`]
    : it.gap === 'recommendation_gap' || it.gap === 'placement_gap'
      ? [`When we are the right choice for ${t} (and when we are not)`, `${T}: real results, pricing and limits explained`, `${T}: a buyer's checklist with concrete examples`]
      : [`${T}: the complete buyer's guide (${year})`, `Best options for ${t}, compared on real criteria`, `${T}: questions to ask before you choose a provider`];
  return base.map((title) => ({ title, why, topic: it.topic, prompts: it.prompts.slice(0, 3) }));
}
