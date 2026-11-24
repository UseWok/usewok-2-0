import { describe, expect, it, test } from 'bun:test';
import { scorePrompt, scoreScan, evidenceToQ, updateTrend, classifyAnswer, buildScanIndex } from '../../supabase/functions/_shared/visibility-index.js';
const engines = ['openai', 'anthropic', 'google'];
const five = ['p1', 'p2', 'p3', 'p4', 'p5'];
const twenty = Array.from({ length: 20 }, (_, i) => `p${i + 1}`);
const make = (prompts, state) => prompts.flatMap((p) => engines.map((e) => { const s = state(p, e); return { promptId: p, engine: e, responseId: `${p}-${e}`, state: s, mentioned: s !== 'absent' && s !== 'not_scorable', ...(s === 'explicitly_ranked' ? { rank: 1, listLength: 5 } : {}) }; }));
const allAbsent = (p, ex) => make(p, (id) => id === 'p1' && ex ? ex : 'absent');
const only1 = (rows) => rows.map((o) => ({ ...o, rank: 1, listLength: 1 }));

describe('brand_visibility_index_v1 (spec §5.5.9 exact examples)', () => {
  it('no mention → 3/100 with 0 real mentions', () => { const a = scoreScan(allAbsent(five), five); expect(a.display).toBe(3); expect(a.rawMentions).toBe(0); expect(a.valid).toBe(15); expect(a.status).toBe('official'); });
  it('same 20% mention rate, different quality', () => {
    expect(scoreScan(allAbsent(five, 'neutral_mention'), five).display).toBe(8);
    expect(scoreScan(allAbsent(five, 'explicitly_ranked'), five).display).toBe(20);
    expect(scoreScan(allAbsent(five, 'strong_primary_recommendation'), five).display).toBe(18);
  });
  it('top everywhere is 87 on 5 prompts, 96 on 20; all absent on 20 is 1', () => {
    expect(scoreScan(only1(make(five, () => 'only_explicit_ranked_option')), five).display).toBe(87);
    expect(scoreScan(make(twenty, () => 'absent'), twenty).display).toBe(1);
    expect(scoreScan(only1(make(twenty, () => 'only_explicit_ranked_option')), twenty).display).toBe(96);
  });
  it('last explicit rank 12, unranked .75, invalid rank null', () => {
    const x = allAbsent(five, 'explicitly_ranked').map((o) => o.promptId === 'p1' ? { ...o, rank: 5, listLength: 5 } : o);
    expect(scoreScan(x, five).display).toBe(12);
    expect(evidenceToQ({ ...x[0], state: 'recommended_unranked', rank: undefined, listLength: undefined })).toBe(.75);
    expect(evidenceToQ({ ...x[0], rank: 6 })).toBeNull();
  });
  it('per prompt: 0/3 → 5, 3 unranked → 61, 3 ranked first → 80', () => {
    expect(scorePrompt(make(['p1'], () => 'absent')).display).toBe(5);
    expect(scorePrompt(make(['p1'], () => 'recommended_unranked')).display).toBe(61);
    expect(scorePrompt(only1(make(['p1'], () => 'only_explicit_ranked_option'))).display).toBe(80);
  });
  it('missing engine → unavailable, trend unchanged', () => { const m = scoreScan(make(twenty, () => 'absent').filter((o) => o.engine !== 'google'), twenty); expect(m.status).toBe('unavailable'); expect(m.value).toBeNull(); expect(updateTrend(51, m, true)).toBe(51); });
  it('79% coverage is provisional, 80% official', () => {
    const rows = make(twenty, () => 'absent');
    const drop = (n) => rows.map((o, i) => i < n ? { ...o, state: 'not_scorable', mentioned: null } : o);
    expect(scoreScan(drop(13), twenty).status).toBe('provisional'); // 47/60 = 78%
    expect(scoreScan(drop(12), twenty).status).toBe('official'); // 48/60 = 80%
  });
  it('failures are not absences', () => { expect(evidenceToQ({ state: 'not_scorable', mentioned: null })).toBeNull(); expect(evidenceToQ({ state: 'absent', mentioned: null })).toBeNull(); });
  it('EWMA next scan, cohort change resets', () => { const n = scoreScan(make(twenty, () => 'absent'), twenty); expect(updateTrend(50, n, true)).toBeCloseTo(.35 * n.value + .65 * 50); expect(updateTrend(50, n, false)).toBeCloseTo(n.value); });
  it('negative lower than neutral; 5/5 lower than 1/5', () => {
    expect(evidenceToQ({ state: 'negative_or_rejected', mentioned: true })).toBeLessThan(evidenceToQ({ state: 'neutral_mention', mentioned: true }));
    expect(evidenceToQ({ state: 'explicitly_ranked', mentioned: true, rank: 5, listLength: 5 })).toBeLessThan(evidenceToQ({ state: 'explicitly_ranked', mentioned: true, rank: 1, listLength: 5 }));
  });
  it('duplicate logical observation is refused', () => { const r = make(['p1'], () => 'absent'); expect(() => scorePrompt([...r, r[0]])).toThrow(); });
});

describe('brand_quality_rules_v1 classifier', () => {
  const list = 'Here are some options:\n- **Acme** — great for teams.\n- **Globex** — cheaper.\n- Initech is also used.';
  it('domain only in a link is not a mention', () => expect(classifyAnswer('Options:\n- Globex https://acme.com/x\n- Initech', ['Acme']).state).toBe('absent'));
  it('unranked bullet lead → recommended, never ranked', () => { const c = classifyAnswer(list, ['Acme']); expect(c.state).toBe('recommended_unranked'); expect(c.rank).toBeUndefined(); });
  it('passing mention → neutral', () => expect(classifyAnswer('Options:\n- Globex, similar to Acme in spirit.\n- Initech', ['Acme']).state).toBe('neutral_mention'));
  it('numbered list without stated order is not ranked', () => expect(classifyAnswer('Here are the options to compare:\n1. Globex\n2. Acme\n3. Initech', ['Acme']).state).toBe('recommended_unranked'));
  it('explicitly ranked list gives r/L', () => { const c = classifyAnswer('Top 3, ranked:\n1. Globex\n2. Acme\n3. Initech', ['Acme']); expect(c).toMatchObject({ state: 'explicitly_ranked', rank: 2, listLength: 3 }); });
  it('negative advice', () => expect(classifyAnswer('Options:\n- Globex\n- Initech\nI would avoid Acme for this use case.', ['Acme']).state).toBe('negative_or_rejected'));
  it('refusal / empty is not scorable', () => { expect(classifyAnswer('', ['Acme']).state).toBe('not_scorable'); expect(classifyAnswer("I can't help with that request, sorry about that friend.", ['Acme']).state).toBe('not_scorable'); });
  it('word boundaries prevent homonyms', () => expect(classifyAnswer('Here are the options to compare:\n- Acmegrid\n- Globex', ['Acme']).state).toBe('absent'));
  it('adding competitors never changes the client score', () => {
    const rows = twenty.flatMap((p) => ['chatgpt', 'claude', 'gemini'].map((engine) => ({ prompt: p, engine, answer: list })));
    const a = buildScanIndex(rows, [{ key: 'you', name: 'Acme', terms: ['Acme'], you: true }]);
    const b = buildScanIndex(rows, [{ key: 'you', name: 'Acme', terms: ['Acme'], you: true }, { key: 'c1', name: 'Globex', terms: ['Globex'] }, { key: 'c2', name: 'Initech', terms: ['Initech'] }]);
    expect(b.brands[0].value).toBe(a.brands[0].value);
    expect(a.brands[0].prompts).toHaveLength(20);
    expect(a.brands[0].trend).toBe(a.brands[0].value);
  });
});

describe('brand_quality_rules_v2', () => {
  const list = (item) => `Here are options:\n- **Other** — fine\n- ${item}\n- **Third** — ok`;
  test('caveat in the brand own item gives the caveat tier', () => {
    expect(classifyAnswer(list('**UseWok** — solid, but limited integrations'), ['usewok']).state).toBe('qualified_with_major_caveat');
  });
  test('caveat on a neighbour never lowers the brand', () => {
    expect(classifyAnswer('Options:\n- **UseWok** — solid\n- **Other** — good, however pricey', ['usewok']).state).toBe('recommended_unranked');
  });
  test('French negative is detected', () => {
    expect(classifyAnswer('Options :\n- **A** — bien\n- **B** — ok\nUseWok est à éviter pour ce besoin.', ['usewok']).state).toBe('negative_or_rejected');
  });
  test('web answers never change the /100', () => {
    const rows = [['chatgpt'], ['claude'], ['gemini']].map(([e]) => ({ prompt: 'p1', engine: e, answer: list('**Other2** — x') }));
    const a = buildScanIndex(rows, [{ key: 'you', name: 'UseWok', terms: ['usewok'], you: true }]);
    const b = buildScanIndex([...rows, { prompt: 'p1', engine: 'perplexity', answer: list('**UseWok** — great') }], [{ key: 'you', name: 'UseWok', terms: ['usewok'], you: true }]);
    expect(b.brands[0].value).toBe(a.brands[0].value);
    expect(b.brands[0].web.named).toBe(1);
  });
});
