/** Exact decimals, no binary floating point. Pricing/FX verification belongs to the provider adapter. */
const SCALE = 10n ** 18n;
function decimal(value: string): bigint {
  if (!/^\d+(?:\.\d{1,18})?$/.test(value)) throw new Error('Expected non-negative decimal with at most 18 places');
  const [whole = '0', fraction = ''] = value.split('.');
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(18, '0'));
}
function format(value: bigint): string {
  const fraction = (value % SCALE).toString().padStart(18, '0').replace(/0+$/, '');
  return `${value / SCALE}${fraction ? `.${fraction}` : ''}`;
}
const MIN_CHARGE = 4n * SCALE / 10n;
/** max(0.4, EUR cost × 10 × 4.6) once per completed request, conservative rounding at 18 places. */
export function creditsForEuroCost(actualEuroCost: string): string {
  const c = decimal(actualEuroCost) * 46n;
  return format(c > MIN_CHARGE ? c : MIN_CHARGE);
}
/** Final request can complete; full debit remains auditable even when balance reaches zero. */
export function completedCreditDebit(available: string, actualEuroCost: string) {
  const balance = decimal(available);
  if (balance === 0n) throw new Error('Credits exhausted');
  const credits = creditsForEuroCost(actualEuroCost), cost = decimal(credits);
  return { creditsDebited: credits, availableCredits: format(balance > cost ? balance - cost : 0n) };
}