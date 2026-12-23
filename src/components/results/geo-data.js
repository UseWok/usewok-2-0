import { gscMissing } from "@/components/results/format";

// Sample split for a workspace still on sample data, so the cards show what they will hold.
const SAMPLE_SHARE = [["usa", 31], ["fra", 14], ["gbr", 9.5], ["deu", 7.2], ["can", 5.1], ["esp", 3.9], ["ita", 3.4], ["nld", 3], ["bra", 2.8], ["ind", 2.7],
  ["aus", 2.4], ["che", 2], ["bel", 1.9], ["jpn", 1.4], ["mex", 1.2], ["swe", 1.1], ["pol", 1], ["prt", 0.9], ["irl", 0.8], ["arg", 0.7],
  ["zaf", 0.6], ["kor", 0.5], ["tur", 0.5], ["nor", 0.4], ["dnk", 0.4], ["aut", 0.4], ["mar", 0.3], ["sgp", 0.3], ["col", 0.3], ["nzl", 0.2]];
const TOTAL = 4820;
const SAMPLE_COUNTRIES = SAMPLE_SHARE.map(([k, s], i) => ({ k, clicks: Math.round((TOTAL * s) / 100), impressions: Math.round((TOTAL * s * (24 + (i % 5) * 4)) / 100) }));
const SAMPLE_DEVICES = [{ k: "DESKTOP", clicks: 2989, impressions: 71800 }, { k: "MOBILE", clicks: 1687, impressions: 58200 }, { k: "TABLET", clicks: 144, impressions: 4300 }];

/** Countries and devices from Search Console, the sample split on sample data, otherwise why they are missing. */
export function geoData(d, g, loading) {
  if (g?.connected && g.countries) return { countries: g.countries, devices: g.devices || [], sample: false };
  if (d.sample) return { countries: SAMPLE_COUNTRIES, devices: SAMPLE_DEVICES, sample: true };
  return { countries: [], devices: [], sample: false, note: gscMissing(g, loading) };
}