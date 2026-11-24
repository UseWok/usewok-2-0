// Brand identity guards (owner rule Nov 16): a founder may type his own name instead of the startup's.
// Generation must always use the startup brand, and every client article must link the brand name once.
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

/** "https://www.renderly.video/x" -> "Renderly". */
export function brandFromWebsite(url) {
  try {
    const host = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, '');
    const label = host.split('.')[0] || '';
    return label ? label.charAt(0).toUpperCase() + label.slice(1) : '';
  } catch { return ''; }
}

/** True when the brand name is the account holder's personal name (full name or email local part). */
export function looksLikePersonalName(name, people = []) {
  const n = norm(name);
  if (n.length < 3) return false;
  return people.filter(Boolean).some(p => {
    const raw = String(p);
    const local = norm(raw.includes('@') ? raw.split('@')[0] : raw);
    return local && (local === n || (n.length >= 6 && local.includes(n)));
  });
}

/** Startup brand to use everywhere: entered name unless it is a person's name, then the website's name. */
export function resolveBrandName(name, website, people = []) {
  const clean = String(name || '').trim();
  const fromSite = brandFromWebsite(website || '');
  if (!clean) return fromSite;
  if (fromSite && norm(clean) !== norm(fromSite) && looksLikePersonalName(clean, people)) return fromSite;
  return clean;
}

/** Ensure at least one "[Brand](site)" link in prose; links the first plain mention, never headings, tables, images or existing links. */
export function ensureBrandLink(body, brand, site) {
  const b = String(brand || '').trim();
  if (!body || !b || !/^https?:\/\//i.test(site || '')) return body;
  const esc = b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`\\[${esc}\\]\\(https?://`, 'i').test(body)) return body;
  const lines = body.split('\n');
  const re = new RegExp(`(?<![\\[\\w/.])${esc}(?![\\]\\w])`);
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t || /^(#|\||!\[|>|<<<|\* \[|- \[)/.test(t)) continue;
    const m = re.exec(lines[i]);
    if (!m) continue;
    // Skip mentions already inside a markdown link label.
    const before = lines[i].slice(0, m.index);
    if ((before.match(/\[/g) || []).length > (before.match(/\]/g) || []).length) continue;
    lines[i] = lines[i].slice(0, m.index) + `[${b}](${site})` + lines[i].slice(m.index + b.length);
    return lines.join('\n');
  }
  return body;
}
