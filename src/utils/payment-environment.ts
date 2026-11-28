export function isPaymentsEnvironment(value: unknown): value is 'sandbox' | 'live' {
  return value === 'sandbox' || value === 'live';
}
