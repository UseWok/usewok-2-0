import { describe, expect, test } from 'bun:test';
import { buildOpportunities, gapOf, actionOf, confidenceOf, titlesFor } from './visibility-opportunities.js';

const T1 = '2026-11-12T10:00:00.000Z', T2 = '2026-11-19T10:00:00.000Z';
const scan = (at, prompts, cohort = 'k1') => ({ measured_at: at, visibility_index: { cohort_key: cohort, brands: [{ you: true, status: 'official', prompts }] } });
const P = (prompt, states) => ({ prompt, cells: states.map(([engine, state, extra]) => ({ engine, state, ...(extra || {}) })) });
const R = (at, prompt, engine, topic, competitors = []) => ({ measured_at: at, prompt, engine, topic, competitors });
const Q1 = 'Which agencies help a small SaaS appear in AI answers?', Q2 = 'Which directory listing services suit a new SaaS?';
const resp = (at) => [R(at, Q1, 'chatgpt', 'AI answers'), R(at, Q1, 'claude', 'AI answers', ['Rival']), R(at, Q1, 'gemini', 'AI answers'), R(at, Q2, 'chatgpt', 'Directories'), R(at, Q2, 'claude', 'Directories'), R(at, Q2, 'gemini', 'Directories')];

describe('gap rules (§6.2)', () => {
  test('one dominant state per answer', () => {
    expect(gapOf({ state: 'absent' })).toBe('discovery_gap');
    expect(gapOf({ state: 'neutral_mention' }, true)).toBe('recommendation_gap');
    expect(gapOf({ state: 'explicitly_ranked', rank: 1 }, false)).toBeNull();
    expect(gapOf({ state: 'explicitly_ranked', rank: 4 }, false)).toBe('placement_gap');
    expect(gapOf({ state: 'recommended_unranked' }, true)).toBeNull(); // unranked order is never a rank
    expect(gapOf({ state: 'not_scorable' }, false)).toBeNull();
  });
  test('a single observation never forces an article', () => {
    expect(confidenceOf(1, 1)).toBe('single_observation');
    expect(actionOf('discovery_gap', 'single_observation')).toBe('monitor_first');
    expect(actionOf('placement_gap', 'corroborated')).toBe('monitor_first');
    expect(actionOf('placement_gap', 'recurring')).toBe('review_placement');
    expect(actionOf('discovery_gap', 'corroborated')).toBe('create_content');
    expect(actionOf('accuracy_gap', 'single_observation')).toBe('verify_facts');
  });
});

describe('buildOpportunities', () => {
  test('answers from questions containing the brand produce no opportunity', () => {
    const s = scan(T1, [P('What are the best tools like UseWok?', [['openai', 'neutral_mention']])]);
    expect(buildOpportunities([s], [], ['UseWok', 'usewok.com']).state).toBe('branded_prompts');
  });
  test('absent on 2 engines → corroborated competitive gap, clustered by topic, counts exact', () => {
    const s = scan(T1, [P(Q1, [['openai', 'absent'], ['anthropic', 'absent'], ['google', 'recommended_unranked']]), P(Q2, [['openai', 'recommended_unranked'], ['anthropic', 'strong_primary_recommendation'], ['google', 'not_scorable']])]);
    const o = buildOpportunities([s], resp(T1), ['UseWok']);
    expect(o.state).toBe('ok');
    expect(o.items.length).toBe(1);
    const [it] = o.items;
    expect(it.topic).toBe('AI answers');
    expect(it.cells).toBe(2);
    expect(it.eligible).toBe(3);
    expect(it.confidence).toBe('corroborated');
    expect(it.competitors).toEqual(['Rival']);
    expect(it.gap).toBe('competitive_gap'); // 1 of 2 absent answers names a competitor
    expect(it.action).toBe('create_content');
    expect(o.window.answers).toBe(5); // not_scorable excluded
  });
  test('only one weak signal → none (no forced article)', () => {
    const s = scan(T1, [P(Q1, [['openai', 'explicitly_ranked', { rank: 3, listLength: 5 }], ['anthropic', 'recommended_unranked'], ['google', 'recommended_unranked']])]);
    const o = buildOpportunities([s], resp(T1), ['UseWok']);
    expect(o.state).toBe('none');
    expect(o.items[0].action).toBe('monitor_first');
  });
  test('a new question set is a comparison break: older cohort is ignored', () => {
    const old = scan(T1, [P(Q1, [['openai', 'absent']])], 'old');
    const now = scan(T2, [P(Q1, [['openai', 'recommended_unranked'], ['anthropic', 'recommended_unranked'], ['google', 'recommended_unranked']])], 'new');
    const o = buildOpportunities([old, now], [...resp(T1), ...resp(T2)], ['UseWok']);
    expect(o.window.scans).toBe(1);
    expect(o.items.length).toBe(0);
    expect(o.state).toBe('none');
  });
  test('the same gap on 2 comparable scans is corroborated even on one engine', () => {
    const a = scan(T1, [P(Q2, [['openai', 'neutral_mention']])]), b = scan(T2, [P(Q2, [['openai', 'neutral_mention']])]);
    const o = buildOpportunities([a, b], [...resp(T1), ...resp(T2)], ['UseWok']);
    expect(o.items[0]).toMatchObject({ gap: 'recommendation_gap', scans: 2, confidence: 'corroborated', action: 'explain_better' });
  });
  test('no indexed scan → no_data', () => {
    expect(buildOpportunities([{ measured_at: T1 }], [], ['UseWok']).state).toBe('no_data');
  });
});

describe('titlesFor', () => {
  test('a watch-first signal never gets titles', () => {
    expect(titlesFor({ topic: 'seo', action: 'monitor_first', gap: 'discovery_gap', cells: 1, eligible: 3, competitors: [], prompts: [] })).toEqual([]);
  });
  test('competitive gap gives three titles naming the rival with the evidence', () => {
    const t = titlesFor({ topic: 'saas seo', action: 'create_content', gap: 'competitive_gap', cells: 4, eligible: 6, competitors: ['Semrush'], prompts: ['q'] }, 2026);
    expect(t).toHaveLength(3);
    expect(t[0].title).toContain('Semrush');
    expect(t[0].why).toContain('4 of 6 answers');
  });
  test('caveat counts as a recommendation gap', () => {
    expect(gapOf({ state: 'qualified_with_major_caveat' })).toBe('recommendation_gap');
  });
});
