import { expect, test } from 'bun:test';
import { canPublishDirectly, hasBlogScope } from '../../supabase/functions/_shared/blog-access.js';

test('Publishing Control administrative publication scope permits explicit blog publication', () => {
  expect(hasBlogScope({ scopes: ['admin:blog:publish'] }, 'blog:publish')).toBe(true);
});
test('delivery and documentation rights never imply blog publication', () => {
  expect(hasBlogScope({ scopes: ['editorial:write', 'admin:docs:publish'] }, 'blog:publish')).toBe(false);
});
test('write-only and missing credentials cannot publish', () => {
  expect(hasBlogScope({ scopes: ['admin:blog:write'] }, 'blog:publish')).toBe(false);
  expect(hasBlogScope(null, 'blog:publish')).toBe(false);
});
test('ordinary scoped blog keys retain only their assigned capabilities', () => {
  expect(hasBlogScope({ scopes: ['blog:publish'] }, 'blog:publish')).toBe(true);
  expect(hasBlogScope({ scopes: ['blog:read'] }, 'blog:write')).toBe(false);
});
test('Publishing Control publishes directly without a human checklist unless publish:false', () => {
  expect(canPublishDirectly({ scopes: ['admin:blog:publish'] }, true)).toBe(true);
  expect(canPublishDirectly({ scopes: ['admin:blog:publish'] }, false)).toBe(false);
  expect(canPublishDirectly({ scopes: ['blog:write'] }, true)).toBe(false);
});
test('a key granted blog:publish publishes directly without editor review', () => {
  expect(canPublishDirectly({ scopes: ['blog:read', 'blog:write', 'blog:publish'] }, true)).toBe(true);
  expect(canPublishDirectly({ scopes: ['blog:publish'] }, false)).toBe(false);
});