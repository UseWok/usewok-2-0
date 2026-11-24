import { describe, it, expect } from 'vitest';
import { formatMemory } from '../../supabase/functions/growth-ai/memory.ts';

describe('Growth AI client memory', () => {
  const base = { brand: { name: 'Firenum', website: 'https://firenum.com' } };
  it('carries the exact name, URL and latest score with its change', () => {
    const m = formatMemory({ ...base, scans: [{ measured_at: '2026-11-01T10:00:00Z', score: 21, prompts: 60, mentions: 13 }, { measured_at: '2026-11-08T10:00:00Z', score: 33, prompts: 60, mentions: 20 }] });
    expect(m).toContain('- Startup: Firenum');
    expect(m).toContain('- Website: https://firenum.com');
    expect(m).toContain('AI visibility score: 33% on 2026-11-08 (+12 pts vs 2026-11-01); 20 mentions over 60 prompts');
  });
  it('never invents a score when none is recorded', () => {
    const m = formatMemory(base);
    expect(m).toContain('AI visibility score: no measurement recorded yet');
    expect(m).not.toMatch(/\d+%/);
  });
  it('mention rates and missed prompts come only from the latest measurement', () => {
    const r = (d, engine, prompt, named, position = null) => ({ measured_at: d, engine, prompt, brand_named: named, position });
    const m = formatMemory({ ...base, responses: [
      r('2026-11-08T10:00:00Z', 'chatgpt', 'best invoicing tool', true, 2),
      r('2026-11-08T10:00:00Z', 'gemini', 'best invoicing tool', false),
      r('2026-11-08T10:00:00Z', 'chatgpt', 'cheap crm', false),
      r('2026-11-08T10:00:00Z', 'gemini', 'cheap crm', false),
      r('2026-10-01T10:00:00Z', 'gemini', 'old prompt', false),
    ] });
    expect(m).toContain('ChatGPT 50% (1/2), Gemini 0% (0/2)');
    expect(m).toContain('Average position when named: #2.0 over 1 ranked answers');
    expect(m).toContain('no engine names the brand: cheap crm');
    expect(m).toContain('some engines do not name the brand: best invoicing tool (not named by Gemini)');
    expect(m).not.toContain('old prompt');
  });
  it('is byte-identical for identical data (prompt cache stays valid)', () => {
    const input = { ...base, order: { purchased_at: '2026-10-01T00:00:00Z' }, items: [{ status: 'scheduled', resource_snapshot: { type: 'directory' } }, { status: 'submitted', resource_snapshot: { type: 'directory' } }] };
    expect(formatMemory(input)).toBe(formatMemory(JSON.parse(JSON.stringify(input))));
  });
});
