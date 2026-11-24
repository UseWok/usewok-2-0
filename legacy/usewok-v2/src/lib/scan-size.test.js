import { test, expect } from 'bun:test';
import { TARGET, scanPrompts } from '../../supabase/functions/_shared/visibility-prompts.js';
import { looksTruncated } from '../../supabase/functions/_shared/article-assembly.js';
import { readFileSync } from 'node:fs';

test('a scan asks 5 questions', () => { expect(TARGET).toBe(5); });
test('a locked 20-question set is cut to 5 (1 macro, 2 deliverables, 2 constraints)', () => {
  const set = [...Array(4)].map((_, i) => ({ prompt: `m${i}`, intent: 'macro' })).concat([...Array(10)].map((_, i) => ({ prompt: `d${i}`, intent: 'deliverables' })), [...Array(6)].map((_, i) => ({ prompt: `c${i}`, intent: 'constraints' })));
  expect(scanPrompts(set).map((p) => p.prompt)).toEqual(['m0', 'd0', 'd1', 'c0', 'c1']);
});
test('scan engines are ChatGPT, Gemini and Claude only (no Perplexity)', () => {
  const src = readFileSync('supabase/functions/_shared/title-scan.ts', 'utf8');
  expect([...src.matchAll(/engine: '(\w+)'/g)].map((m) => m[1])).toEqual(['chatgpt', 'gemini', 'claude']);
  expect(readFileSync('supabase/functions/ai-visibility/index.ts', 'utf8')).toContain('const ENGINES = SCAN_ENGINES;');
  expect(readFileSync('supabase/functions/_shared/article-evidence.ts', 'utf8')).not.toContain("'sonar'");
});
test('a cut-off article is detected, a finished one is not', () => {
  expect(looksTruncated('# T\n\nSome text that stops mid')).toBe(true);
  expect(looksTruncated('# T\n\nLast sentence. Track')).toBe(true);
  expect(looksTruncated('# T\n\nA full sentence.\n<<<SEO>>>{}')).toBe(false);
});
