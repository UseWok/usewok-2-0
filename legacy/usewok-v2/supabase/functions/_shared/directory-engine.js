// Directory engine rules (owner spec Nov 18): pure functions shared by the edge engine, the admin page and tests.
// Nothing here calls a network or a model, so every gate can be checked without spending browser minutes.

/** Luna 6 with its own reasoning mode: research and writing think hard, browser steps think enough to act. */
export const ENGINE_MODEL = 'gpt-6-luna';
export const REASONING = { research: { effort: 'high' }, writing: { effort: 'high' }, step: { effort: 'medium' } };
/** Web search runs through the proven research path (ChatGPT web_search); Cheaper Inference does not search the web. */
export const WEB_MODEL = 'openai/gpt-5.4-mini';
export const DESCRIPTION_MIN = 440;
export const DESCRIPTION_MAX = 500;
export const MAX_STEPS = 45;
export const MAX_RUN_MINUTES = 25;
/** One browser at a time: the master profile (Google + directory logins) is a single Browserbase context. */
export const MAX_CONCURRENT_SESSIONS = 1;
export const MANUAL_NAMES = ['Clapstorm', 'WebCatalog'];

export const AMERICAN_NAMES = [
  'Michael Carter', 'Jessica Reynolds', 'David Mitchell', 'Ashley Turner', 'Ryan Brooks', 'Emily Parker', 'Daniel Hayes',
  'Sarah Collins', 'Matthew Foster', 'Lauren Bennett', 'Christopher Ward', 'Megan Sullivan', 'Andrew Coleman', 'Rachel Morgan',
  'Joshua Price', 'Hannah Russell', 'Tyler Jenkins', 'Olivia Griffin', 'Brandon Hughes', 'Samantha Perry',
];
/** Same client → same fallback name on every rerun, so a directory never sees two founders for one brand. */
export function fallbackFounder(seed) {
  let h = 0; for (const c of String(seed || 'client')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AMERICAN_NAMES[h % AMERICAN_NAMES.length];
}

/** The engine launches a directory only when every gate is open. Order matters: the first closed gate is the reason. */
export function launchGate({ engineEnabled, validated, credentials, inventoryStatus, manual }) {
  if (!engineEnabled) return { ok: false, reason: 'engine_paused' };
  if (manual) return { ok: false, reason: 'manual_directory' };
  if (!validated) return { ok: false, reason: 'not_validated' };
  if (!credentials?.ready) return { ok: false, reason: 'missing_secret' };
  if (inventoryStatus !== 'ready') return { ok: false, reason: 'inventory_not_ready' };
  return { ok: true, reason: null };
}

export const GATE_LABEL = {
  engine_paused: 'Engine paused', manual_directory: 'Manual directory', not_validated: 'Directory not validated (grey dot)',
  missing_secret: 'Missing secret', inventory_not_ready: 'Client research not ready',
};

/** Pixel size of PNG, JPEG, GIF or WebP bytes; null for anything else (SVG, HTML, broken files). */
export function imageInfo(b) {
  if (!b || b.length < 24) return null;
  const u32 = (o) => (b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3]) >>> 0;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { type: 'image/png', ext: 'png', width: u32(16), height: u32(20) };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { type: 'image/gif', ext: 'gif', width: b[6] | b[7] << 8, height: b[8] | b[9] << 8 };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
    const kind = String.fromCharCode(b[12], b[13], b[14], b[15]);
    if (kind === 'VP8X') return { type: 'image/webp', ext: 'webp', width: 1 + (b[24] | b[25] << 8 | b[26] << 16), height: 1 + (b[27] | b[28] << 8 | b[29] << 16) };
    if (kind === 'VP8 ') return { type: 'image/webp', ext: 'webp', width: (b[26] | b[27] << 8) & 0x3fff, height: (b[28] | b[29] << 8) & 0x3fff };
    if (kind === 'VP8L') { const v = b[21] | b[22] << 8 | b[23] << 16 | b[24] << 24; return { type: 'image/webp', ext: 'webp', width: 1 + (v & 0x3fff), height: 1 + ((v >> 14) & 0x3fff) }; }
    return null;
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let o = 2;
    while (o + 9 < b.length) {
      if (b[o] !== 0xff) { o++; continue; }
      const m = b[o + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { type: 'image/jpeg', ext: 'jpg', width: b[o + 7] << 8 | b[o + 8], height: b[o + 5] << 8 | b[o + 6] };
      o += 2 + (b[o + 2] << 8 | b[o + 3]);
    }
  }
  return null;
}

/** Quality gate: a bad image is never kept (owner rule "si c'est mauvais il ne prend pas"). */
export function judgeImage(kind, info, bytes) {
  if (!info) return { ok: false, reason: 'not a raster image' };
  const { width: w, height: h } = info, ratio = Math.max(w, h) / Math.max(1, Math.min(w, h));
  if (kind === 'logo') {
    if (Math.min(w, h) < 128) return { ok: false, reason: `too small (${w}×${h})` };
    if (ratio > 4) return { ok: false, reason: 'too stretched for a logo' };
    if (bytes < 1500) return { ok: false, reason: 'placeholder icon' };
    return { ok: true, score: Math.min(w, h) + (ratio <= 1.2 ? 400 : 0) };
  }
  if (kind === 'screenshot') {
    if (w < 1000 || h < 560) return { ok: false, reason: `too small (${w}×${h})` };
    if (bytes < 25000) return { ok: false, reason: 'blank or placeholder capture' };
    return { ok: true, score: w };
  }
  if (w < 600 || h < 300) return { ok: false, reason: `too small (${w}×${h})` };
  if (ratio > 3.2) return { ok: false, reason: 'banner strip, not a useful image' };
  if (bytes < 12000) return { ok: false, reason: 'too light to be a real visual' };
  return { ok: true, score: w * h };
}

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
/** 500-character descriptions: kept only between 440 and 500 characters; a longer text is cut at its last full sentence. */
export function fitDescription(text) {
  const t = clean(text);
  if (t.length <= DESCRIPTION_MAX) return t.length >= DESCRIPTION_MIN ? t : null;
  const cut = t.slice(0, DESCRIPTION_MAX), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '), cut.endsWith('.') ? cut.length - 1 : -1);
  const out = end > 0 ? cut.slice(0, end + 1) : '';
  return out.length >= DESCRIPTION_MIN ? out : null;
}

const SOCIAL = {
  x: /^https:\/\/(www\.)?(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/?$/,
  linkedin_company: /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/company\/[A-Za-z0-9_\-%.]+\/?$/,
  linkedin_founder: /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_\-%.]+\/?$/,
  github: /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/?$/,
  youtube: /^https:\/\/(www\.)?youtube\.com\/(@|c\/|channel\/)[A-Za-z0-9_\-.]+\/?$/,
  instagram: /^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.]+\/?$/,
  facebook: /^https:\/\/(www\.)?facebook\.com\/[A-Za-z0-9_.\-]+\/?$/,
  producthunt: /^https:\/\/(www\.)?producthunt\.com\/(products|@)[A-Za-z0-9_\-/]*$/,
};
export const SOCIAL_KEYS = Object.keys(SOCIAL);
/** A profile URL is kept only when it is a real profile address (no share links, no search pages). */
export function validSocial(key, url) {
  const u = clean(url).replace(/^http:\/\//, 'https://').replace(/\?.*$/, '');
  return SOCIAL[key]?.test(u) ? u.replace(/\/$/, '') : null;
}
/** Classifies a link found on the client's own site; site links are the most trusted source. */
export function socialKind(url) {
  const u = clean(url).replace(/\?.*$/, '');
  if (/linkedin\.com\/company\//.test(u)) return 'linkedin_company';
  if (/linkedin\.com\/in\//.test(u)) return 'linkedin_founder';
  return SOCIAL_KEYS.find((k) => !k.startsWith('linkedin') && SOCIAL[k].test(u.replace(/^http:\/\//, 'https://').replace(/\/$/, ''))) || null;
}

/** Inventory completeness: blockers stop every launch, warnings are shown but do not block. */
export function inventoryReport(inv) {
  const d = inv?.data || {}, a = inv?.assets || {}, blockers = [], warnings = [];
  if (!clean(inv?.company_name)) blockers.push('company name');
  if (!clean(inv?.website_url)) blockers.push('website');
  if (!clean(d.tagline)) blockers.push('slogan');
  if (!clean(d.short_description)) blockers.push('short description');
  if (!Array.isArray(d.descriptions_500) || d.descriptions_500.filter(Boolean).length < 3) blockers.push('three 500-character descriptions');
  if (!clean(d.founder?.name)) blockers.push('founder name');
  if (!clean(inv?.mailbox?.address)) blockers.push('client mailbox');
  if (!a.logo?.path) warnings.push('no logo passed the quality check');
  if (!a.screenshot?.path) warnings.push('no landing screenshot');
  if (d.founder?.source === 'generated') warnings.push('founder name generated (not found publicly)');
  if (inv?.mailbox?.imap && inv.mailbox.imap !== 'ok') warnings.push('mailbox inbox not reachable');
  return { blockers, warnings, ready: blockers.length === 0 };
}

/** Facts handed to the browser agent: everything the directory may ask, nothing private. */
export function listingFacts(inv) {
  const d = inv?.data || {}, a = inv?.assets || {};
  const pick = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));
  return pick({
    name: inv?.company_name, website: inv?.website_url, tagline: d.tagline, short_description: d.short_description,
    description_500: d.descriptions_500?.[0], description_500_why_brand: d.descriptions_500?.[1], description_500_audience: d.descriptions_500?.[2],
    long_description: d.long_description, maker_comment: d.maker_comment, primary_category: d.categories?.[0], categories: d.categories,
    tags: d.tags, key_features: d.key_features, use_cases: d.use_cases, target_audience: d.target_audience, pricing_model: d.pricing_model,
    pricing_details: d.pricing_details, founded_year: d.founded_year, location: d.location, alternatives: d.alternatives,
    founder_name: d.founder?.name, founder_title: d.founder?.title || 'Founder', contact_email: inv?.mailbox?.address,
    ...Object.fromEntries(SOCIAL_KEYS.map((k) => [`${k}_url`, d.socials?.[k]?.url])),
    assets_available: [a.logo?.path ? 'logo' : null, a.screenshot?.path ? 'screenshot' : null, ...(a.images || []).map((_, i) => `image_${i + 1}`)].filter(Boolean),
  });
}

/** Three identical actions in a row without a page change means the agent is looping. */
export function loopState(history) {
  const last = history.slice(-6).filter((h) => h.action && !['read_mail', 'lookup', 'wait'].includes(h.action));
  const key = (h) => `${h.action}|${h.index ?? ''}|${h.text ?? ''}|${h.url ?? ''}`;
  let same = 1;
  for (let i = last.length - 1; i > 0 && key(last[i]) === key(last[i - 1]) && !last[i].changed; i--) same++;
  return same >= 6 ? 'stuck' : same >= 3 ? 'warn' : 'ok';
}

const CODE_WORDS = /(code|verification|verify|otp|one[- ]time|confirm|pin|passcode|security)/i;
/** Verification codes and links from a mail body, best first. */
export function extractVerification(text) {
  const t = String(text || '');
  const links = [...new Set((t.match(/https?:\/\/[^\s"'<>)\]]+/g) || []).map((l) => l.replace(/[.,;]+$/, '')))]
    .sort((x, y) => Number(/verif|confirm|activat|token|magic|login|signin|auth/i.test(y)) - Number(/verif|confirm|activat|token|magic|login|signin|auth/i.test(x))).slice(0, 6);
  const codes = [];
  for (const m of t.matchAll(/\b([A-Z0-9]{4,8})\b/g)) {
    const v = m[1]; if (!/\d/.test(v) || /^(19|20)\d{2}$/.test(v)) continue;
    const near = t.slice(Math.max(0, m.index - 80), m.index + 20);
    if (CODE_WORDS.test(near) && !codes.includes(v)) codes.push(v);
  }
  return { codes: codes.slice(0, 3), links };
}
