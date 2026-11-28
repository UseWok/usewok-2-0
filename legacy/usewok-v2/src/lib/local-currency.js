import React from "react";
import { currencyForCountry, normalizeCurrency } from "../../supabase/functions/_shared/pass-currency.js";

// Which currency a visitor sees and pays in: the visitor's country from the network edge
// (same-origin /cdn-cgi/trace, then Cloudflare's public trace), then the device time zone.
const KEY = "uw-visitor-country";
const EURO_ZONES = /^(Europe\/(Paris|Brussels|Amsterdam|Berlin|Busingen|Madrid|Lisbon|Rome|Vienna|Dublin|Luxembourg|Helsinki|Athens|Tallinn|Riga|Vilnius|Bratislava|Ljubljana|Zagreb|Malta|Monaco|Andorra|San_Marino|Vatican|Podgorica|Mariehamn)|Asia\/(Nicosia|Famagusta)|Atlantic\/(Madeira|Azores|Canary)|Africa\/Ceuta|America\/(Guadeloupe|Martinique|Cayenne|Miquelon|St_Barthelemy|Marigot)|Indian\/(Reunion|Mayotte))$/;
const POUND_ZONES = /^Europe\/(London|Isle_of_Man|Jersey|Guernsey|Belfast)$/;

export function currencyFromTimeZone(tz) {
  const zone = tz ?? (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } })();
  return EURO_ZONES.test(zone) ? "eur" : POUND_ZONES.test(zone) ? "gbp" : "usd";
}

function cachedCountry() {
  try { return window.sessionStorage.getItem(KEY) || null; } catch { return null; }
}

async function trace(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 2500);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: "no-store", credentials: "omit" });
    if (!res.ok) return null;
    const m = /(?:^|\n)loc=([A-Z]{2})(?:\n|$)/.exec(await res.text());
    return m && m[1] !== "XX" && m[1] !== "T1" ? m[1] : null;
  } catch { return null; } finally { clearTimeout(t); }
}

let pending = null;
/** Visitor country (ISO code) or null when no network signal answers. Cached for the tab. */
export function detectCountry() {
  const cached = typeof window !== "undefined" ? cachedCountry() : null;
  if (cached) return Promise.resolve(cached);
  if (!pending) {
    pending = (async () => {
      const country = (await trace("/cdn-cgi/trace")) || (await trace("https://www.cloudflare.com/cdn-cgi/trace"));
      if (country) { try { window.sessionStorage.setItem(KEY, country); } catch { /* private mode */ } }
      return country;
    })();
  }
  return pending;
}

/** Currency to show and to charge: network country first, device time zone as the fallback. */
export async function resolveCurrency() {
  const country = await detectCountry();
  return country ? currencyForCountry(country) : currencyFromTimeZone();
}

/** Current currency for pricing screens; starts from the best instant guess, then settles on the network answer. */
export function useLocalCurrency() {
  const [currency, setCurrency] = React.useState(() => {
    const c = typeof window !== "undefined" ? cachedCountry() : null;
    return c ? currencyForCountry(c) : currencyFromTimeZone();
  });
  React.useEffect(() => {
    let live = true;
    resolveCurrency().then((c) => { if (live) setCurrency(normalizeCurrency(c)); });
    return () => { live = false; };
  }, []);
  return currency;
}
