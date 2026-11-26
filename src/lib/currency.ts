export type Currency = 'eur' | 'usd';

const EU_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU',
  'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
]);

/** Cloudflare supplies the country code; no location prompt or IP storage is needed. */
export function currencyForCountry(country: string | null | undefined): Currency {
  return EU_COUNTRIES.has(String(country || '').trim().toUpperCase()) ? 'eur' : 'usd';
}

export function currencyFromRequest(request: Request): Currency {
  return currencyForCountry(request.headers.get('cf-ipcountry'));
}

export function currencySymbol(currency: Currency): '€' | '$' {
  return currency === 'eur' ? '€' : '$';
}

export function formatMajorAmount(amount: number, currency: Currency, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
