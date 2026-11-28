import { describe, it, expect } from 'vitest';
import { allowAuthConnection } from '@/lib/auth-connect-policy';
describe('Saved-page auth connection policy', () => {
  it('permits only the configured HTTPS auth origin without loosening other directives', () => {
    expect(allowAuthConnection("default-src 'none'; connect-src 'self'; img-src 'self' data:;", 'https://auth.example.test/path')).toBe("default-src 'none'; connect-src 'self' https://auth.example.test; img-src 'self' data:;");
  });
  it('does not permit an invalid or insecure auth destination', () => {
    expect(allowAuthConnection("connect-src 'self';", 'javascript:alert(1)')).toBe("connect-src 'self';");
  });
});