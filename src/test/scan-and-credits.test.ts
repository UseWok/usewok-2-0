import { describe, expect, it } from 'vitest';
import { creditsForEuroCost } from '@/lib/workspace-credit-math';
import { euroCost } from '@/lib/server/credits.server';
import { PACK_ALLOWANCE, PACK_COMPETITORS, packFromOrders, packFromProductCode } from '@/lib/entitlements';
import { SCAN_PROMPT_COUNT, discoveryPrompts, safeUrl } from '@/lib/server/scan.server';

describe('AI credit accounting', () => {
  it('converts the provider USD cost to euros at the configured rate before charging', () => {
    // USD_TO_EUR is unset in tests, so the documented default (0.92) applies.
    expect(euroCost(0.01)).toBe('0.0092000000');
    expect(euroCost(0)).toBe('0.0000000000');
  });

  it('charges max(0.4, euro cost x 10 x 4.6)', () => {
    expect(creditsForEuroCost('0.001')).toBe('0.4');
    expect(creditsForEuroCost('0.005')).toBe('0.4');
    expect(creditsForEuroCost('0.01')).toBe('0.46');
    expect(creditsForEuroCost('0.02')).toBe('0.92');
    expect(creditsForEuroCost('0.10')).toBe('4.6');
  });
});

describe('pack entitlements', () => {
  it('reads the pack from historical product codes', () => {
    expect(packFromProductCode('pass_growth_monthly')).toBe('pro');
    expect(packFromProductCode('pass_business_yearly')).toBe('business');
    expect(packFromProductCode('pass_starter_monthly')).toBe('starter');
    expect(packFromProductCode(null)).toBe('free');
  });

  it('only counts paid, fulfilled and unexpired orders', () => {
    const ends = new Date(Date.now() + 86400000).toISOString();
    const ended = new Date(Date.now() - 86400000).toISOString();
    expect(packFromOrders([{ status: 'paid', fulfillment_status: 'completed', ends_at: ends, code: 'pass_growth_monthly' }])).toBe('pro');
    expect(packFromOrders([{ status: 'paid', fulfillment_status: 'completed', ends_at: ended, code: 'pass_business_yearly' }])).toBe('free');
    expect(packFromOrders([{ status: 'refunded', fulfillment_status: 'completed', ends_at: ends, code: 'pass_business_yearly' }])).toBe('free');
    expect(packFromOrders([{ status: 'paid', fulfillment_status: 'completed', ends_at: ends, code: 'pass_starter_monthly' },
      { status: 'paid', fulfillment_status: 'completed', ends_at: ends, code: 'pass_business_yearly' }])).toBe('business');
  });

  it('keeps the published allowances and competitor limits', () => {
    expect(PACK_ALLOWANCE).toEqual({ free: 200, starter: 200, pro: 450, business: 1000 });
    expect(PACK_COMPETITORS).toEqual({ free: 1, starter: 1, pro: 5, business: 10 });
  });
});

describe('initial scan', () => {
  it('asks exactly five discovery prompts, each naming the customer site', () => {
    const prompts = discoveryPrompts('Acme', 'acme.com', 'AI visibility for small teams');
    expect(prompts).toHaveLength(SCAN_PROMPT_COUNT);
    expect(new Set(prompts).size).toBe(SCAN_PROMPT_COUNT);
    prompts.forEach((p) => expect(p).toContain('acme.com'));
  });

  it('refuses private, loopback and cloud-metadata addresses', () => {
    expect(safeUrl('http://127.0.0.1/x')).toBeNull();
    expect(safeUrl('http://169.254.169.254/latest/meta-data')).toBeNull();
    expect(safeUrl('http://10.0.0.8/')).toBeNull();
    expect(safeUrl('http://[::1]/')).toBeNull();
    expect(safeUrl('file:///etc/passwd')).toBeNull();
    expect(safeUrl('https://user:pw@acme.com/')).toBeNull();
  });

  it('accepts ordinary public websites', () => {
    expect(safeUrl('acme.com')?.hostname).toBe('acme.com');
    expect(safeUrl('https://www.acme.com/blog?x=1')?.hostname).toBe('www.acme.com');
  });
});
