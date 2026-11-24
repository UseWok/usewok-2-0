/** Country names for the campaign market picker (English names from the browser, ISO 3166 codes). */
const CODES = "AR AU AT BE BR BG CA CL CN CO HR CY CZ DK EE FI FR DE GR HK HU IS IN ID IE IL IT JP KE LV LT LU MY MT MX MA NL NZ NG NO PK PE PH PL PT RO RU SA RS SG SK SI ZA KR ES SE CH TW TH TN TR UA AE GB US VN".split(" ");

let cache = null;
export function countryNames() {
  if (cache) return cache;
  let names;
  try { const dn = new Intl.DisplayNames(["en"], { type: "region" }); names = CODES.map((c) => dn.of(c) || c); } catch { names = CODES; }
  cache = ["Worldwide", ...names.sort((a, b) => a.localeCompare(b))];
  return cache;
}

/** Up to `limit` names matching the query (prefix matches first), excluding those already chosen. */
export function searchCountries(query = "", chosen = [], limit = 12) {
  const q = String(query).trim().toLowerCase();
  const taken = new Set(chosen.map((c) => c.toLowerCase()));
  const all = countryNames().filter((n) => !taken.has(n.toLowerCase()));
  if (!q) return all.slice(0, limit);
  const starts = all.filter((n) => n.toLowerCase().startsWith(q));
  const has = all.filter((n) => !n.toLowerCase().startsWith(q) && n.toLowerCase().includes(q));
  return [...starts, ...has].slice(0, limit);
}
