import { describe, expect, test } from 'bun:test';
import { looksTruncated } from '../../supabase/functions/_shared/article-assembly.js';

describe('cut-off writer replies', () => {
  test('a reply ending mid-sentence is truncated', () => {
    expect(looksTruncated('# T\n\nNo. A citation says nothing about how many people followed it. Track')).toBe(true);
  });
  test('a reply missing the SEO line is truncated', () => {
    expect(looksTruncated('# T\n\nA complete sentence.')).toBe(true);
  });
  test('a complete reply with its SEO line is not truncated', () => {
    expect(looksTruncated('# T\n\nA complete sentence.\n<<<SEO>>>\n{"title":"T"}')).toBe(false);
  });
  test('a reply ending on a table row is complete', () => {
    expect(looksTruncated('# T\n\n| a | b |\n|---|---|\n| 1 | 2 |\n<<<SEO>>>\n{}')).toBe(false);
  });
});
