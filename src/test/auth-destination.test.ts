import { describe, expect, it } from 'vitest';
import { destinationAfterAuth } from '@/lib/auth-destination';

const now = Date.parse('2026-11-25T10:00:00Z');
describe('destination after Google sign-in', () => {
  it('a brand-new account goes to onboarding, even from the login page', () => {
    expect(destinationAfterAuth({ created_at: '2026-11-25T09:59:50Z', last_sign_in_at: '2026-11-25T09:59:51Z' }, now)).toBe('/onboarding');
  });
  it('a known account goes straight to the workspace', () => {
    expect(destinationAfterAuth({ created_at: '2026-10-01T09:00:00Z', last_sign_in_at: '2026-11-25T09:59:51Z' }, now)).toBe('/workspace');
  });
});
