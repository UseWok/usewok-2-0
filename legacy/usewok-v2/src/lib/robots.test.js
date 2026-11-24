import { expect, test } from 'bun:test';
import { robotsTxt, slugify } from '../../supabase/functions/_shared/robots.js';

test('robots allows every listed bot, including GPTBot, with no Disallow', () => {
  const txt = robotsTxt('https://usewok.com/sitemap.xml');
  expect(txt).toContain('User-agent: GPTBot\nAllow: /');
  expect(txt).toContain('User-agent: cohere-ai\nAllow: /');
  expect(txt).not.toContain('Disallow');
  expect(txt).not.toContain('Content-Signal');
  expect(txt.trim().endsWith('Sitemap: https://usewok.com/sitemap.xml')).toBe(true);
});

test('slug and tag normaliser keeps only a-z, 0-9 and hyphens', () => {
  expect(slugify('  My New Slug! ')).toBe('my-new-slug');
  expect(slugify('Company Visibility')).toBe('company-visibility');
  expect(slugify('***')).toBe('');
});
