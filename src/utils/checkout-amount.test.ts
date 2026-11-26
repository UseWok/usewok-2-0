import { describe, it, expect } from 'vitest';
import { checkoutAmountMatches } from './checkout-amount';
describe('Stripe promotion fulfillment', () => {
  it('accepts a native 10% promotion on the EUR 169 Pro monthly pack', () => { expect(checkoutAmountMatches({ expected: 16900, subtotal: 16900, discount: 1690, promotionsAllowed: true })).toBe(true); });
  it('preserves the existing EUR 349 three-month pack discount', () => { expect(checkoutAmountMatches({ expected: 34900, subtotal: 50700, discount: 15800, promotionsAllowed: false })).toBe(true); });
  it('rejects a manipulated subtotal even when promotions are enabled', () => { expect(checkoutAmountMatches({ expected: 16900, subtotal: 16800, discount: 1690, promotionsAllowed: true })).toBe(false); });
  it('rejects an extra discount where promotions were not enabled', () => { expect(checkoutAmountMatches({ expected: 16900, subtotal: 16900, discount: 1690, promotionsAllowed: false })).toBe(false); });
  it('rejects a missing expected amount', () => { expect(checkoutAmountMatches({ expected: null, subtotal: 16900, discount: 1690, promotionsAllowed: true })).toBe(false); });
});