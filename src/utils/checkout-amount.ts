export function checkoutAmountMatches(input: { expected: number | null; subtotal: number | null; discount: number; promotionsAllowed: boolean }): boolean {
  if (input.expected === null || input.subtotal === null || !Number.isSafeInteger(input.discount) || input.discount < 0) return false;
  const net = input.subtotal - input.discount;
  return input.promotionsAllowed ? input.subtotal === input.expected && net >= 0 && net <= input.expected : net === input.expected;
}