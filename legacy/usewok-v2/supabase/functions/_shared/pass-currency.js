// Local prices of the one-time passes, shared by the pricing grids and create-checkout (the server
// uses this table, never an amount sent by the browser).
// Owner rule: USD everywhere by default; euro area pays in EUR at 100 $ = 95 €, rounded to a
// slightly lower psychological price; the United Kingdom pays in GBP.
export const EUR_PER_USD = 0.95;
export const GBP_PER_USD = 0.79;

export const PASS_LOCAL_PRICES = {
  usd: { pass_starter_30d: 89, pass_growth_30d: 169, pass_scale_30d: 299, pass_starter_90d: 199, pass_growth_90d: 369, pass_scale_90d: 599 },
  eur: { pass_starter_30d: 84, pass_growth_30d: 159, pass_scale_30d: 279, pass_starter_90d: 189, pass_growth_90d: 349, pass_scale_90d: 569 },
  gbp: { pass_starter_30d: 69, pass_growth_30d: 129, pass_scale_30d: 229, pass_starter_90d: 149, pass_growth_90d: 289, pass_scale_90d: 469 },
};
export const PASS_CURRENCIES = ["usd", "eur", "gbp"];

// Countries and territories whose currency is the euro (ISO 3166-1 alpha-2).
const EURO = new Set(["AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES",
  "AD", "MC", "SM", "VA", "ME", "XK", "GP", "MQ", "GF", "RE", "YT", "PM", "BL", "MF", "AX"]);
const POUND = new Set(["GB", "UK", "IM", "JE", "GG"]);

export function currencyForCountry(country) {
  const c = String(country || "").trim().toUpperCase();
  if (EURO.has(c)) return "eur";
  if (POUND.has(c)) return "gbp";
  return "usd";
}

export const normalizeCurrency = (c) => (PASS_CURRENCIES.includes(c) ? c : "usd");

/** Whole amount of a pass in a currency (USD when the currency is not offered). */
export function passLocalAmount(priceId, currency = "usd") {
  return PASS_LOCAL_PRICES[normalizeCurrency(currency)][priceId] ?? null;
}

/** "$89", "84 €" and "£69": each currency written the way its buyers read it. */
export function formatMoney(amount, currency = "usd") {
  const n = Math.round(amount).toLocaleString("en-US");
  const c = normalizeCurrency(currency);
  return c === "eur" ? `€${n}` : c === "gbp" ? `£${n}` : `$${n}`;
}
