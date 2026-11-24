import { test, expect } from 'bun:test';
import { competitorLimit, competitorExcess, QUESTIONNAIRE_COMPETITORS } from '../../supabase/functions/_shared/competitor-limits.js';

test('free workspaces follow 1 competitor', () => { expect(competitorLimit(null)).toBe(1); });
test('Starter (Foundation) follows 3', () => { expect(competitorLimit('starter')).toBe(3); expect(competitorLimit('foundation')).toBe(3); });
test('Growth follows 5', () => { expect(competitorLimit('growth')).toBe(5); });
test('Scale (Bundle) follows 10', () => { expect(competitorLimit('scale')).toBe(10); expect(competitorLimit('bundle')).toBe(10); });
test('questionnaire offers 3', () => { expect(QUESTIONNAIRE_COMPETITORS).toBe(3); });
test('going from Growth (5 saved) to free asks to remove 4, never fewer', () => { expect(competitorExcess([1, 2, 3, 4, 5], null)).toBe(4); expect(competitorExcess([1, 2, 3], 'growth')).toBe(0); });
