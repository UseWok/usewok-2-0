import { expect, test } from 'bun:test';
import { normalizeArticleSettings } from '../../supabase/functions/_shared/article-settings.js';

test('no featured image theme chosen → the black background theme (Studio dark)', () => {
  expect(normalizeArticleSettings({}).cover_design).toBe('studio_dark');
  expect(normalizeArticleSettings({ cover_design: 'unknown' }).cover_design).toBe('studio_dark');
  expect(normalizeArticleSettings({ cover_design: 'modular_cream' }).cover_design).toBe('modular_cream');
});
