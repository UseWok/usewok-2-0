import { describe, it, expect } from 'vitest';
import { chargeForCost, canAfford, formatCharge, formatCredits, creditMeter, finalCharge } from './ai-credits.js';

describe('AI credit charge: max(0.05, round(cost / 0.01, 2))', () => {
  it('a cheap message is charged the 0.05 minimum', () => {
    expect(chargeForCost('0.000187')).toBe(0.05);
    expect(chargeForCost('0.000353')).toBe(0.05);
  });
  it('above the minimum, the cost is rounded to 2 decimals', () => {
    expect(chargeForCost('0.004220')).toBe(0.42);
    expect(chargeForCost('0.012')).toBe(1.2);
    expect(chargeForCost('0.010000')).toBe(1);
    expect(chargeForCost('0.000555')).toBe(0.06);
  });
  it('250 credits cover $2.50 of cost', () => {
    expect(chargeForCost('2.500000')).toBe(250);
  });
  it('a failed call is never charged', () => {
    expect(chargeForCost('0', false)).toBe(0);
    expect(chargeForCost(null, false)).toBe(0);
  });
  it('a successful call reported at zero cost still costs the minimum', () => {
    expect(chargeForCost('0.000000')).toBe(0.05);
  });
});

describe('hard cap before the call', () => {
  it('blocks below 0.05', () => {
    expect(canAfford(0.04)).toBe(false);
    expect(canAfford(0)).toBe(false);
    expect(canAfford(0.05)).toBe(true);
  });
  it('blocks when the balance is below the expected charge', () => {
    expect(canAfford(0.3, 0.42)).toBe(false);
    expect(canAfford(0.42, 0.42)).toBe(true);
  });
});

describe('display', () => {
  it('per-message Credits always show exactly 2 decimals', () => {
    expect(formatCharge(0.05)).toBe('0.05');
    expect(formatCharge(1.2)).toBe('1.20');
    expect(formatCharge(0.4213)).toBe('0.42');
    expect(formatCharge(0)).toBe('0.00');
  });
  it('balances never show a third decimal and never exceed the real balance', () => {
    expect(formatCredits(19.587)).toBe('19.58');
    expect(formatCredits(450)).toBe('450');
    expect(formatCredits(0.05)).toBe('0.05');
    expect(formatCredits(-0.2)).toBe('0');
  });
  it('meter: used = total − balance for the 200 / 450 / 900 plans', () => {
    expect(creditMeter({ unlimited: false, granted: 200, balance: 197.8 })).toMatchObject({ total: 200, used: 2.2 });
    expect(creditMeter({ unlimited: false, granted: 450, balance: 450 })).toMatchObject({ total: 450, used: 0 });
    expect(creditMeter({ unlimited: false, granted: 900, balance: 0 })).toMatchObject({ total: 900, used: 900, ratio: 1 });
    expect(creditMeter({ unlimited: true })).toEqual({ unlimited: true });
  });
});

describe('final charge: images +20%, text 0.15 + 3 × real cost', () => {
  it('an image costs its exact base plus 20%', () => {
    expect(finalCharge(0.71, 'image')).toBe(0.85);
    expect(finalCharge(0.4, 'image')).toBe(0.48);
  });
  it('a text request costs 0.15 plus three times its real cost in credits', () => {
    expect(finalCharge(0.11, 'chat')).toBe(0.48);
    expect(finalCharge(0.05, 'polish', 0.02)).toBe(0.21);
    expect(finalCharge(0.05, 'chat', 0)).toBe(0.15);
  });
  it('a failed call stays free', () => {
    expect(finalCharge(0, 'chat')).toBe(0);
  });
});
