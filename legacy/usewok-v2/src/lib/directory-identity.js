// Real directory identity for a placement: the chosen directory's name, site and logo.
// Order: explicit snapshot name/title, then the proof link's site, never an invented name.
import { directoryLogo, CLIENT_DIRECTORIES } from './directory-catalog.js';
const GENERIC = /^(directory (placement|listing|submission)|placement|backlink)$/i;
const KNOWN = {
  "alternativeto.net": "AlternativeTo", "saashub.com": "SaaSHub", "indiehackers.com": "Indie Hackers",
  "producthunt.com": "Product Hunt", "betalist.com": "BetaList", "g2.com": "G2", "capterra.com": "Capterra",
  "theresanaiforthat.com": "There's An AI For That", "futurepedia.io": "Futurepedia", "toolify.ai": "Toolify",
  "startupjuicer.com": "StartupJuicer", "saaslocator.com": "SaaSLocator", "productwatch.io": "ProductWatch",
  "uneed.best": "Uneed", "microlaunch.net": "Microlaunch", "peerlist.io": "Peerlist", "launchingnext.com": "Launching Next",
};

export function hostOf(url) {
  if (!url) return "";
  try { return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; }
}

function nameFromHost(host) {
  if (!host) return "";
  if (KNOWN[host]) return KNOWN[host];
  const base = host.split(".").slice(-2)[0] || host;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/** Directory site for a placement row (catalog snapshot first, then the proof link). */
export function directorySite(row = {}) {
  const s = row.resource_snapshot || {};
  const explicit = hostOf(s.website_url || s.destination_url || s.url || s.domain);
  if (explicit) return explicit;
  const name = directoryName(row);
  const catalog = CLIENT_DIRECTORIES.find(d => d.name === name);
  return hostOf(catalog?.url) || hostOf(row.proof_url);
}

/** Display name: never the generic "Directory placement" when a real directory is known. */
export function directoryName(row = {}) {
  const s = row.resource_snapshot || {};
  const named = [s.name, row.title].find((v) => typeof v === "string" && v.trim() && !GENERIC.test(v.trim()));
  if (named) {
    if (/^slashdot\b/i.test(named.trim())) return 'Slashdot';
    const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '');
    const canonical = CLIENT_DIRECTORIES.find(d => normalize(d.name) === normalize(named.trim()));
    return canonical?.name || named.trim();
  }
  const site = hostOf(s.website_url || s.destination_url || s.url || s.domain) || hostOf(row.proof_url);
  const catalog = CLIENT_DIRECTORIES.find(d => d.url && hostOf(d.url) === site);
  return catalog?.name || (site ? nameFromHost(site) : "");
}

/** Small square logo for a site (favicon service). Empty when the site is unknown. */
export const logoFor = (host) => host ? directoryLogo(host) : '';
