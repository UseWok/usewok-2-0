import { describe, it, expect } from 'vitest';
import { reusableRun } from '@/lib/server/scan.server';
const now = Date.parse('2026-11-27T12:00:00Z');
const run = (h: number, extra = {}) => ({ status: 'completed', url: 'https://a.com/', started_at: new Date(now - h * 3600e3).toISOString(), ...extra });
describe('scan 120 h cache', () => {
  it('reuses a completed scan under 120 h', () => expect(reusableRun(run(119), 'https://a.com/', now)).toBe(true));
  it('rescans after 120 h', () => expect(reusableRun(run(120), 'https://a.com/', now)).toBe(false));
  it('rescans another address', () => expect(reusableRun(run(1), 'https://b.com/', now)).toBe(false));
  it('does not reuse a failed scan', () => expect(reusableRun(run(1, { status: 'failed' }), 'https://a.com/', now)).toBe(false));
});
