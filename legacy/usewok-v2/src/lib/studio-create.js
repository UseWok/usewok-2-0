/** Pure helpers for the Brand Studio create window (articles and social posts). */
const ENGINE_NAMES = { chatgpt: 'ChatGPT', claude: 'Claude', gemini: 'Gemini' };
const ORDER = ['chatgpt', 'claude', 'gemini'];

/** Latest check only: one row per question with the assistants that named the brand. Not-named questions first. */
export function groupQuestions(rows) {
  const at = rows.find(r => ENGINE_NAMES[r.engine])?.measured_at;
  const map = new Map();
  for (const r of rows) {
    if (r.measured_at !== at || !ENGINE_NAMES[r.engine] || !String(r.prompt || '').trim()) continue;
    const q = map.get(r.prompt) || { prompt: r.prompt, named: [], asked: [] };
    if (!q.asked.includes(r.engine)) q.asked.push(r.engine);
    if (r.brand_named && !q.named.includes(r.engine)) q.named.push(r.engine);
    map.set(r.prompt, q);
  }
  const list = [...map.values()].map(q => ({ ...q, named: ORDER.filter(e => q.named.includes(e)), asked: ORDER.filter(e => q.asked.includes(e)) }))
    .sort((a, b) => a.named.length - b.named.length || a.prompt.localeCompare(b.prompt));
  return { list, gaps: list.filter(q => !q.named.length).length };
}

const join = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] || '';
export function namedLine(named) {
  return named.length ? `Named by ${join(named.map(e => ENGINE_NAMES[e]))}` : 'Not named by ChatGPT, Claude or Gemini';
}

/** Exact plan use for one creation: articles use 1, social posts 1 per network. Unknown quota never blocks (the server decides). */
export function studioQuota(quota, kind, units) {
  const q = quota?.[kind], noun = kind === 'post' ? 'social post' : 'article';
  const plural = n => `${n} ${noun}${n === 1 ? '' : 's'}`;
  if (!q || q.left == null) return { enough: true, line: `Uses ${plural(units)} from your plan` };
  const left = Math.max(0, Number(q.left) || 0);
  if (units > left) return { enough: false, line: left ? `${plural(left)} left · choose fewer networks or get more` : `No ${noun}s left in your plan` };
  return { enough: true, line: `Uses ${plural(units)} · ${left - units} of ${q.total ?? left} left after` };
}

/** Growth AI opened with a ready-to-send message (it uses AI credits only when sent). */
export const growthPrefillUrl = (text, mode = 'create') => `/app/growth-ai?mode=${mode}&q=${encodeURIComponent(String(text || '').slice(0, 1200))}`;

/** Article format chosen from the question itself, so the client never has to pick one. */
const FORMAT_RULES = [
  ['Comparison', /\b(vs\.?|versus|compare[ds]?|comparison|alternatives?|better than|instead of|or)\b.*\?|\b(vs\.?|versus|alternatives? to|compared? (to|with))\b|\b(best|top)\b(\s+\S+){0,3}\s+(tools?|apps?|software|platforms?|services?|agencies|solutions?)\b/i, 'The question weighs options, so the verdict and a comparison table come first.'],
  ['Playbook', /^\s*(how (do|can|to|should)|what (are the )?steps|steps to|ways to)|\b(step[- ]by[- ]step|checklist|guide to|process for)\b/i, 'The question asks how, so the answer is a numbered list of steps an assistant can quote.'],
  ['Correction', /\b(myth|really|actually|true that|is it (worth|safe|legit)|does .{2,40} (really )?work|overrated|scam)\b/i, 'The question doubts a claim, so it corrects it with the accurate fact and a source.'],
];
export function articleFormat(question) {
  const q = String(question || '');
  for (const [id, re, why] of FORMAT_RULES) if (re.test(q)) return { id, why };
  return { id: 'Direct answer', why: 'The question becomes the title and a short answer box opens the article.' };
}
