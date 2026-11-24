export function directoryIdentity(value) {
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || (u.port && !['80','443'].includes(u.port))) return null;
    const host = u.hostname.toLowerCase().replace(/\.$/,'').replace(/^www\./, '');
    if (!host.includes('.') || host.length>253 || host.endsWith('.invalid') || host.endsWith('.local') || host.endsWith('.localhost') || /^[\d.]+$/.test(host) || host.includes(':')) return null;
    u.hash = ''; u.search = ''; u.hostname = host; u.protocol = 'https:';
    const path = u.pathname.replace(/\/+$/, '') || '';
    const sourceKey = `${host}${path}`;
    if(sourceKey.length>240)return null;
    return { website_url: `${u.origin}${path || '/'}`, domain: host, source_key: sourceKey, slug: sourceKey.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
  } catch { return null; }
}
export function publicAddress(ip) {
  // Only globally routable unicast; deny transition, documentation and benchmark ranges.
  if (ip.includes(':')) return /^[23][0-9a-f]{3}:/i.test(ip) && !/^(2001:(?:0{1,4}:|db8:|2:|10:|20:)|2002:|3fff:)/i.test(ip);
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  return !(p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && [0,168].includes(p[1])) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || (p[0] === 198 && [18,19,51].includes(p[1])) || (p[0] === 203 && p[1] === 0));
}
export const directoryUrl = (slug) => `https://usewok.com/directory/${encodeURIComponent(slug)}`;
export const escapeDirectoryHtml = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));