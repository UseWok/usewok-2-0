import { describe, expect, test } from 'bun:test';
import { canConfirmCancel } from './cancel-reasons.js';
describe('cancel subscription dialog', () => {
  test('needs a reason', () => { expect(canConfirmCancel(null, 'It costs more than I expected')).toBe(false); });
  test('needs at least 10 characters after trimming', () => {
    expect(canConfirmCancel('Too expensive', '  123456789  ')).toBe(false);
    expect(canConfirmCancel('Too expensive', '1234567890')).toBe(true);
  });
});
