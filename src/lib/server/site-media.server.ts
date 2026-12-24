// Admin media (blog images, What's new videos) stored in the private "site-media" bucket and served
// same-origin at /media/<name>, because the frozen pages only allow images from their own origin.
export const MEDIA_BUCKET = 'site-media';
export const MEDIA_TYPES: Record<string, string> = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov',
};
export const MEDIA_MAX_BYTES = 50 * 1024 * 1024;
export const MEDIA_NAME = /^[0-9a-f-]{36}\.(png|jpg|webp|gif|avif|mp4|webm|mov)$/;

// A lighter WebP copy of a PNG/JPG, kept beside the original and served to browsers that accept WebP.
export const variantKey = (name: string): string | null =>
  /\.(png|jpg)$/.test(name) ? `opt/${name.slice(0, 36)}.webp` : null;

export async function storeVariant(name: string, bytes: ArrayBuffer): Promise<void> {
  const key = MEDIA_NAME.test(name) ? variantKey(name) : null;
  if (!key) throw new Error('Image inconnue.');
  if (bytes.byteLength === 0 || bytes.byteLength > MEDIA_MAX_BYTES) throw new Error('Fichier vide ou trop lourd (50 Mo maximum).');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.storage.from(MEDIA_BUCKET).upload(key, bytes, { contentType: 'image/webp', upsert: true });
  if (error) throw new Error('Envoi impossible : ' + error.message);
}

/** PNG/JPG images that have no lighter copy yet (uploads through the API, generated covers). */
export async function missingVariants(): Promise<string[]> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const bucket = supabaseAdmin.storage.from(MEDIA_BUCKET);
  const [all, light] = await Promise.all([
    bucket.list('', { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } }),
    bucket.list('opt', { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } }),
  ]);
  const done = new Set((light.data ?? []).map((o) => o.name.slice(0, 36)));
  return (all.data ?? []).map((o) => o.name).filter((n) => MEDIA_NAME.test(n) && variantKey(n) !== null && !done.has(n.slice(0, 36)));
}

const PRIVATE_HOST = /^(localhost|.*\.local|.*\.internal|0\.|10\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|\[|::|fc|fd)/i;

export function safeRemoteUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || PRIVATE_HOST.test(u.hostname) || u.username || u.password) return null;
    return u;
  } catch { return null; }
}

export async function storeMedia(bytes: ArrayBuffer, type: string): Promise<string> {
  const ext = MEDIA_TYPES[type];
  if (!ext) throw new Error('Format non pris en charge (PNG, JPG, WebP, GIF, AVIF, MP4, WebM, MOV).');
  if (bytes.byteLength === 0 || bytes.byteLength > MEDIA_MAX_BYTES) throw new Error('Fichier vide ou trop lourd (50 Mo maximum).');
  const name = `${crypto.randomUUID()}.${ext}`;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.storage.from(MEDIA_BUCKET).upload(name, bytes, { contentType: type, upsert: false });
  if (error) throw new Error('Envoi impossible : ' + error.message);
  return `/media/${name}`;
}

/** Downloads an https image or video once and keeps our own copy. */
export async function importRemote(raw: string): Promise<string> {
  const u = safeRemoteUrl(raw);
  if (!u) throw new Error('Adresse invalide : utilisez un lien https public.');
  const res = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { accept: 'image/*,video/*' } });
  if (!res.ok) throw new Error(`Le lien ne répond pas (${res.status}).`);
  if (!safeRemoteUrl(res.url)) throw new Error('Redirection refusée.');
  const type = (res.headers.get('content-type') || '').split(';')[0]!.trim().toLowerCase();
  const len = Number(res.headers.get('content-length') || 0);
  if (len > MEDIA_MAX_BYTES) throw new Error('Fichier trop lourd (50 Mo maximum).');
  if (!MEDIA_TYPES[type]) throw new Error("Ce lien n'est pas une image ou une vidéo directe.");
  return storeMedia(await res.arrayBuffer(), type);
}
