// Featured image ("cover") for Brand Studio articles. The chosen design prompt is sent VERBATIM; variable data goes in a
// separate context block. Logos are real files: Google's public favicon service (free, no key), cached per domain in the
// private logo-cache bucket (misses cached too). A logo that cannot be found is reported missing, never imitated.
import { COVER_DESIGNS, DEFAULT_COVER_DESIGN } from './cover-designs.js';
import { editImageMetered } from './cheaper-inference.ts';

const MAX_FILES = 10; // provider limit per request (2 design references + logos)

const ASSET_HOST = 'https://usewok.com';
const BUCKET = 'logo-cache';
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
export const domainOf = (u: unknown) => { try { const s = String(u || '').trim(); if (!s) return ''; return new URL(/^https?:/i.test(s) ? s : `https://${s}`).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
const VALID = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** PNG width from the IHDR header, or 0 when the bytes are not a PNG. */
const pngWidth = (b: Uint8Array) => b.length > 24 && b[0] === 0x89 && b[1] === 0x50 ? (b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0 : 0;

export async function fetchLogo(admin: any, domain: string): Promise<Uint8Array | null> {
  const d = domainOf(domain);
  if (!d || !VALID.test(d)) return null;
  const read = async (p: string) => { const { data } = await admin.storage.from(BUCKET).download(p); return data ? new Uint8Array(await data.arrayBuffer()) : null; };
  const hit = await read(`${d}.png`); if (hit) return hit;
  if (await read(`${d}.none`)) return null;
  let bytes: Uint8Array | null = null;
  try {
    const r = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=256`, { redirect: 'follow', signal: AbortSignal.timeout(8000) });
    if (r.ok && /^image\/(png|jpeg|webp)/.test(r.headers.get('content-type') || '')) {
      const b = new Uint8Array(await r.arrayBuffer());
      const w = pngWidth(b);
      if (b.length >= 600 && b.length < 2_000_000 && (w === 0 || w >= 64)) bytes = b; // tiny favicons are not usable logos
    }
  } catch { /* treated as missing */ }
  await admin.storage.from(BUCKET).upload(bytes ? `${d}.png` : `${d}.none`, bytes || new Uint8Array([0]), { contentType: bytes ? 'image/png' : 'application/octet-stream', upsert: true }).catch(() => null);
  return bytes;
}

export type CoverBrand = { name: string; domain: string; client?: boolean };

/** Ordered, de-duplicated brand list: the client first, then every compared/listed brand (max 10). */
export function coverBrands(client: CoverBrand, others: unknown[]): CoverBrand[] {
  const seen = new Set<string>(), out: CoverBrand[] = [];
  for (const b of [{ ...client, client: true }, ...(Array.isArray(others) ? others : [])] as any[]) {
    const domain = domainOf(b?.domain), name = String(b?.name || '').trim().slice(0, 60);
    if (!domain || !name || seen.has(domain)) continue;
    seen.add(domain); out.push({ name, domain, client: Boolean(b.client) });
    if (out.length >= 11) break;
  }
  return out;
}

export function coverPrompt(design: string, v: { title: string; brand: string; site: string; color: string; scene: string; context: string; logos: CoverBrand[]; missing: string[] }) {
  const d = (COVER_DESIGNS as any)[design] || (COVER_DESIGNS as any)[DEFAULT_COVER_DESIGN];
  const others = v.logos.filter(l => !l.client);
  const composition = others.length >= 3 ? `A list of ${others.length + 1} tools: show all ${v.logos.length} supplied logos, evenly organized.` : others.length ? `A comparison: show the supplied logos side by side, ${v.brand} first.` : `${v.brand} alone: its logo is the brand mark.`;
  const lines = [
    d.prompt,
    '',
    '---',
    'CONTEXT BLOCK — variable data for this one image. The design prompt above is fixed and has priority; these values fill its placeholders.',
    `{{ARTICLE_TITLE}}: ${v.title}`,
    `{{BRAND_IDENTITY}}: ${v.brand} (${v.site || 'no website given'}), dominant brand color ${v.color}`,
    `{{ARTICLE_CONTEXT_OR_NONE}}: ${v.context || 'NONE'}`,
    `{{VISUAL_SCENE}} / {{VISUAL_SUBJECT}}: ${v.scene || v.title}`,
    `{{COMPOSITION_BRIEF}}: ${composition}`,
    `{{BRAND_COLOR}} / {{VERIFIED_BRAND_COLORS}}: ${v.color}`,
    '{{CHARACTER_MODE}}: HUMAN MODE',
    'FIGURES: never show invented numbers, percentages, metrics, charts with values or stats in any mockup or card; interface mockups stay generic and figure-free.',
    '',
    'SUPPLIED IMAGES, in order:',
    '- Images 1 and 2: style references of this exact design. Match their composition, palette, typography, spacing and finish. Never copy their text, people, subjects or logos.',
    ...v.logos.map((l, i) => `- Image ${i + 3}: the official logo of ${l.name} (${l.domain})${l.client ? ' — the customer; it must appear' : ''}.`),
    'LOGO RULES: every supplied logo must appear, reproduced exactly as given (shape, colors, proportions), never redrawn, distorted, recolored or duplicated. Show no other logo.',
    v.missing.length ? `No official logo file was found for: ${v.missing.join(', ')}. Do not draw any logo for them; name them in text only if the design shows names.` : '',
  ];
  return lines.filter(l => l !== '').join('\n');
}

/** More logos than free slots: the client keeps its own file, the others share one sheet (left→right, top→bottom), same pixels. */
export async function logoSheet(list: Uint8Array[]): Promise<Uint8Array> {
  const { Image } = await import('https://deno.land/x/imagescript@1.3.0/mod.ts');
  const cell = 256, gap = 48, cols = Math.min(5, list.length), rows = Math.ceil(list.length / cols);
  const sheet = new Image(cols * cell + (cols + 1) * gap, rows * cell + (rows + 1) * gap);
  sheet.fill(0xffffffff);
  for (let i = 0; i < list.length; i++) {
    const img = await Image.decode(list[i]);
    const k = Math.min(cell / img.width, cell / img.height); img.resize(Math.round(img.width * k), Math.round(img.height * k));
    const x = gap + (i % cols) * (cell + gap) + (cell - img.width) / 2, y = gap + Math.floor(i / cols) * (cell + gap) + (cell - img.height) / 2;
    sheet.composite(img, Math.round(x), Math.round(y));
  }
  return await sheet.encode();
}

/** Pure request builder (design prompt verbatim + context block + files), shared by makeCover and tests. */
export async function buildCoverRequest(design: string, o: { title: string; brand: string; site: string; color: string; scene: string; context: string; brands: CoverBrand[] }, refs: { name: string; type: string; bytes: Uint8Array }[], logoBytes: (Uint8Array | null)[]) {
  const logos = o.brands.filter((_, i) => logoBytes[i]);
  const missing = o.brands.filter((_, i) => !logoBytes[i]).map(b => b.name);
  const bytesOf = (l: CoverBrand) => logoBytes[o.brands.indexOf(l)]!;
  let prompt = coverPrompt(design, { ...o, logos, missing });
  let files = [...refs, ...logos.map(l => ({ name: `logo-${l.domain}.png`, type: 'image/png', bytes: bytesOf(l) }))];
  if (files.length > MAX_FILES) {
    const client = logos.filter(l => l.client), rest = logos.filter(l => !l.client);
    const sheet = await logoSheet(rest.map(bytesOf));
    files = [...refs, ...client.map(l => ({ name: `logo-${l.domain}.png`, type: 'image/png', bytes: bytesOf(l) })), { name: 'logo-sheet.png', type: 'image/png', bytes: sheet }];
    prompt = prompt.replace(/SUPPLIED IMAGES, in order:[\s\S]*?LOGO RULES:/, `SUPPLIED IMAGES, in order:\n- Images 1 and 2: style references of this exact design. Match their composition, palette, typography, spacing and finish. Never copy their text, people, subjects or logos.\n${client.map((l, i) => `- Image ${i + 3}: the official logo of ${l.name} (${l.domain}) — the customer; it must appear.`).join('\n')}\n- Image ${client.length + 3}: one sheet of ${rest.length} official logos, left to right then top to bottom: ${rest.map(l => `${l.name} (${l.domain})`).join(', ')}. Use each one as its own separate logo; the white sheet itself is not part of the design.\nLOGO RULES:`);
  }
  return { prompt, files, logos, missing };
}

/** Cover the quality check refused: never stored; the worker retries in a fresh invocation with these issues. */
export class CoverRejected extends Error { issues: string[]; constructor(issues: string[]) { super(`Cover rejected: ${issues.join('; ').slice(0, 200)}`); this.issues = issues; } }
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
export type CoverVerify = (cover: string, logos: { name: string; domain: string; client: boolean; dataUrl: string }[], missing: string[]) => Promise<string[]>;

/** Generates, checks (optional) and stores one cover as JPEG (the PNG often exceeded the 4 MB image bucket limit).
 *  Returns its signed URL plus which logos were used or missing. */
export async function makeCover(admin: any, o: { userId: string; itemId: string; design: string; title: string; brand: string; site: string; color: string; scene: string; context: string; brands: CoverBrand[]; extra?: string; verify?: CoverVerify }) {
  const design = (COVER_DESIGNS as any)[o.design] ? o.design : DEFAULT_COVER_DESIGN;
  const d = (COVER_DESIGNS as any)[design];
  const [refs, logoBytes] = await Promise.all([
    Promise.all(d.references.map(async (u: string, i: number) => { const r = await fetch(ASSET_HOST + u, { signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error('Design reference unavailable'); return { name: `reference-${i + 1}.jpg`, type: 'image/jpeg', bytes: new Uint8Array(await r.arrayBuffer()) }; })),
    Promise.all(o.brands.map(b => fetchLogo(admin, b.domain))),
  ]);
  const built = await buildCoverRequest(design, o, refs, logoBytes);
  const { files, logos, missing } = built;
  const prompt = built.prompt + (o.extra || '');
  const r = await editImageMetered(prompt, files, '1536x1024', 240000);
  const png = Uint8Array.from(atob(r.data.data[0].b64_json), c => c.charCodeAt(0));
  const { Image } = await import('https://deno.land/x/imagescript@1.3.0/mod.ts');
  const img = await Image.decode(png);
  let jpg = await img.encodeJPEG(90);
  if (jpg.length > 3_800_000) jpg = await img.clone().resize(1280, Image.RESIZE_AUTO).encodeJPEG(85);
  if (o.verify) {
    const small = await img.clone().resize(1024, Image.RESIZE_AUTO).encodeJPEG(82);
    const issues = await o.verify(`data:image/jpeg;base64,${b64(small)}`, logos.map(l => ({ name: l.name, domain: l.domain, client: Boolean(l.client), dataUrl: `data:image/png;base64,${b64(logoBytes[o.brands.indexOf(l)]!)}` })), missing);
    if (issues.length) throw new CoverRejected(issues);
  }
  const path = `${o.userId}/cover-${o.itemId}-${Date.now()}.jpg`;
  const up = await admin.storage.from('user-images').upload(path, jpg, { contentType: 'image/jpeg' });
  if (up.error) throw up.error;
  const { data } = await admin.storage.from('user-images').createSignedUrl(path, TEN_YEARS);
  if (!data?.signedUrl) throw new Error('Cover upload failed.');
  return { url: data.signedUrl, design, logos: logos.map(l => ({ name: l.name, domain: l.domain, client: Boolean(l.client) })), missing, request_id: r.billing?.requestId || null };
}
