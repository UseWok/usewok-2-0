import { describe, it, expect } from 'vitest';
import { resolveBrandName, ensureBrandLink, looksLikePersonalName } from '../../supabase/functions/_shared/brand-identity.js';

describe('brand identity', () => {
  it('replaces a founder name typed as the brand with the website brand', () => {
    expect(resolveBrandName('Phil Duong', 'https://renderly.video', ['Phil Duong', 'dsphilduong@gmail.com'])).toBe('Renderly');
  });
  it('detects the founder name from the email alone', () => {
    expect(looksLikePersonalName('Phil Duong', ['dsphilduong@gmail.com'])).toBe(true);
  });
  it('keeps a real startup name', () => {
    expect(resolveBrandName('Renderly', 'https://renderly.video', ['Phil Duong', 'dsphilduong@gmail.com'])).toBe('Renderly');
    expect(resolveBrandName('Acme Studio', 'https://acme.io', ['Jane Doe'])).toBe('Acme Studio');
  });
  it('links the brand name once in prose, not in headings', () => {
    const out = ensureBrandLink('## Renderly at scale\n\nRenderly renders fast. Renderly again.', 'Renderly', 'https://renderly.video');
    expect(out).toBe('## Renderly at scale\n\n[Renderly](https://renderly.video) renders fast. Renderly again.');
  });
  it('leaves an article that already links the brand untouched', () => {
    const b = 'Try [Renderly](https://renderly.video) today. Renderly.';
    expect(ensureBrandLink(b, 'Renderly', 'https://renderly.video')).toBe(b);
  });
});
