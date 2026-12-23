import { citedSources, type StoredObservation } from '@/lib/server/scan-analytics';

// What is rising in the workspace's own AI answers: the last 7 days of stored answers against the 7 days before.
// Topics are two-word phrases the answers use more often (the question's own words and brand names left out);
// sources are the domains assistants cite more often. Only counted from stored answers: nothing is estimated.
const DAY = 864e5;
const STOP = new Set(('the and for with that this from your you are was were have has had not but can will would could should may might into onto than then them they their there these those what when where which while who whom why how all any each more most other some such only own same very just also about over under after before between through during without within again further once here both few many much our ours out off its it\'s is be been being do does did doing a an of to in on at by or as if so no nor too up down per via etc '
  + 'les des une est pour par sur avec dans que qui pas plus sont aux ses ces mais ou donc car leur leurs nous vous ils elles cette tout tous très bien comme '
  + 'best top good great help helps use used using make makes made get gets like well also one two three first new way ways need needs offer offers option options tool tools platform platforms solution solutions provide provides including include includes based features feature').split(/\s+/));
const WORD = /[\p{L}][\p{L}\p{N}'-]*/gu;
function words(s: string) { return (s.toLowerCase().replace(/https?:\/\/\S+/g, ' ').replace(/[*_#>`|[\]()]/g, ' ').match(WORD) ?? []); }
function phrases(text: string, ban: Set<string>) {
  const w = words(text), out = new Set<string>();
  for (let i = 0; i < w.length - 1; i++) {
    const a = w[i]!, b = w[i + 1]!;
    if (a.length < 3 || b.length < 3 || STOP.has(a) || STOP.has(b) || ban.has(a) || ban.has(b)) continue;
    out.add(`${a} ${b}`);
  }
  return out;
}
export type AiTrends = {
  from: string | null; to: string | null; answers: number; before: number;
  topics: { t: string; now: number; before: number }[];
  sources: { domain: string; now: number; before: number; own: boolean }[];
};
export function aiTrends(rows: StoredObservation[], domain: string, names: string[]): AiTrends {
  const ok = rows.filter((r) => r.status === 'ok' && r.response_text);
  const end = ok.reduce((m, r) => Math.max(m, Date.parse(r.created_at) || 0), 0);
  if (!end) return { from: null, to: null, answers: 0, before: 0, topics: [], sources: [] };
  const at = (r: StoredObservation) => Date.parse(r.created_at) || 0;
  const cur = ok.filter((r) => at(r) > end - 7 * DAY), prev = ok.filter((r) => at(r) <= end - 7 * DAY && at(r) > end - 14 * DAY);
  const ban = new Set(names.flatMap((n) => words(n)).concat(words(domain.split('.')[0] ?? '')));
  const scale = prev.length ? cur.length / prev.length : 1;
  const count = (list: StoredObservation[], f: (r: StoredObservation) => Iterable<string>) => {
    const m = new Map<string, number>();
    for (const r of list) for (const k of f(r)) m.set(k, (m.get(k) ?? 0) + 1);
    return m;
  };
  const topicOf = (r: StoredObservation) => { const q = phrases(r.prompt, new Set()); return [...phrases(r.response_text ?? '', ban)].filter((p) => !q.has(p)); };
  const srcOf = (r: StoredObservation) => new Set(citedSources(r).map((c) => c.domain));
  const rising = <T extends { now: number; before: number }>(list: T[], min: number) => list
    .filter((x) => x.now >= min && x.now > x.before * scale * 1.25)
    .sort((a, b) => (b.now - b.before * scale) - (a.now - a.before * scale) || b.now - a.now);
  const tc = count(cur, topicOf), tp = count(prev, topicOf), sc = count(cur, srcOf), sp = count(prev, srcOf);
  const topics = rising([...tc].map(([t, now]) => ({ t, now, before: tp.get(t) ?? 0 })), 3)
    // a phrase inside a longer kept one adds nothing
    .filter((x, i, all) => !all.slice(0, i).some((y) => y.t.includes(x.t.split(' ')[0]!) && y.t.includes(x.t.split(' ')[1]!))).slice(0, 10);
  const sources = rising([...sc].map(([d, now]) => ({ domain: d, now, before: sp.get(d) ?? 0, own: d === domain || d.endsWith('.' + domain) })), 2).slice(0, 8);
  return { from: new Date(end - 7 * DAY).toISOString(), to: new Date(end).toISOString(), answers: cur.length, before: prev.length, topics, sources };
}