import { describe, expect, test } from 'bun:test';
import { gradeReview, keepRevision, RUBRIC, MIN_TOTAL } from '../../supabase/functions/_shared/article-review-rules.js';

const all = (f) => ({ scores: Object.fromEntries(Object.values(RUBRIC).flatMap(c => Object.entries(c.parts)).map(([p, max]) => [p, { score: f(p, max) }])) });

describe('independent review gates (owner Phases 8–9)', () => {
  test('the rubric totals exactly 100 with the owner minimums', () => {
    expect(Object.values(RUBRIC).reduce((a, c) => a + Object.values(c.parts).reduce((x, y) => x + y, 0), 0)).toBe(100);
    expect(Object.fromEntries(Object.entries(RUBRIC).map(([k, c]) => [k, c.min]))).toEqual({ A: 20, B: 16, C: 16, D: 14, E: 8, F: 7 });
    expect(MIN_TOTAL).toBe(85);
  });
  test('humanization under 14/15 fails even at 85+ total', () => {
    const g = gradeReview(all((p, m) => (p === 'D1' ? m - 2 : m)));
    expect(g.total).toBe(98);
    expect(g.failing).toEqual(['D']);
  });
  test('full marks pass', () => expect(gradeReview(all((p, m) => m)).passed).toBe(true));
  test('scores above a maximum are clamped by code', () => expect(gradeReview(all(() => 99)).total).toBe(100));
  test('total 85+ still fails when one category is under its minimum', () => {
    const g = gradeReview(all((p, m) => (p === 'A1' ? 4 : m)));
    expect(g.total).toBeGreaterThanOrEqual(85);
    expect(g.failing).toEqual(['A']);
    expect(g.passed).toBe(false);
  });
  test('a hard rejection fails regardless of score', () => expect(gradeReview({ ...all((p, m) => m), hard_rejections: [{ id: 'fabricated_research', passage: 'x' }] }).passed).toBe(false));
  test('a truncated article is a hard rejection detected by code', () => expect(gradeReview(all((p, m) => m), [{ id: 'truncated', label: 'Article ends cleanly' }]).hard_rejections[0].id).toBe('truncated_output'));
  test('unknown rejection ids from the model are ignored', () => expect(gradeReview({ ...all((p, m) => m), hard_rejections: [{ id: 'vibes' }] }).passed).toBe(true));
  test('a revision is kept only when nothing got worse', () => {
    const a = gradeReview(all((p, m) => m - 1)), b = gradeReview(all((p, m) => m));
    expect(keepRevision(a, b)).toBe(true);
    expect(keepRevision(b, a)).toBe(false);
  });
});
