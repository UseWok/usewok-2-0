export const SEO_ORIGIN = 'https://usewok.com';
export const PRIVATE_SEO_PATTERN = /^\/(?:app|admin|login|signup|register|verify-code|forgot-password|reset-password|welcome|invite|invitation|onboarding|auth|purchase|mcp|affiliate|dashboard|workspace|__dev|v2)(?:\/|$)|^\/\.lovable\/oauth(?:\/|$)/i;
export function isPrivateSeoPath(path) {
  return PRIVATE_SEO_PATTERN.test(new URL(path, SEO_ORIGIN).pathname);
}
// Runs before the app on fallback/dynamic private URLs; public documents are never blanket-noindexed.
export function privateSeoBootstrap() {
  return `<script data-usewok-private-seo>if(${PRIVATE_SEO_PATTERN}.test(location.pathname)){document.head.querySelectorAll('meta[name="robots"],meta[name="googlebot"],meta[name="bingbot"]').forEach(function(n){n.remove()});var r=document.createElement('meta');r.name='robots';r.content='noindex,follow';document.head.appendChild(r);document.head.querySelectorAll('link[rel="canonical"],meta[property="og:url"]').forEach(function(n){n.remove()});}</script>`;
}
export const noindex = value => /(?:^|[\s,;:])noindex(?:$|[\s,;])/i.test(value || '');
export function directoryRobots({ slug, listing, loading, error }) {
  return slug && !listing && !loading && !error ? 'noindex,follow' : 'index,follow';
}
export function productionUrl(value) {
  if (typeof value !== 'string') return value;
  try {
    const url = new URL(value, SEO_ORIGIN);
    if (url.hostname === 'usewok.lovable.app' || url.hostname === 'www.usewok.com' || /\.lovable\.app$/.test(url.hostname)) url.host = 'usewok.com';
    return url.href;
  } catch { return value; }
}
export function productionSchema(value) {
  if (typeof value === 'string') return /https?:\/\/[^\s/]*\.lovable\.app(?:\/|$)/i.test(value) ? productionUrl(value) : value;
  if (Array.isArray(value)) return value.map(productionSchema);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, productionSchema(entry)]));
  return value;
}
export function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4]]));
}
export function readSeo(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || html;
  const tags = [...head.matchAll(/<(meta|link)\b[^>]*>/gi)].map(m => ({ tag: m[1].toLowerCase(), ...attributes(m[0]) }));
  return {
    canonicals: tags.filter(t => t.tag === 'link' && t.rel?.toLowerCase().split(/\s+/).includes('canonical')).map(t => t.href),
    noindex: tags.some(t => t.tag === 'meta' && /^(robots|googlebot|bingbot)$/i.test(t.name || '') && noindex(t.content)),
    redirect: tags.some(t => t.tag === 'meta' && t['http-equiv']?.toLowerCase() === 'refresh'),
  };
}
export function cleanSeoHead(html, canonical, robots) {
  const result = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => head
    .replace(/<link\b[^>]*>/gi, tag => attributes(tag).rel?.toLowerCase().split(/\s+/).includes('canonical') ? '' : tag)
    .replace(/<meta\b[^>]*>/gi, tag => {
      const a = attributes(tag);
      if (/^(robots|googlebot|bingbot)$/i.test(a.name || '')) return '';
      if (a.property?.toLowerCase() === 'og:url') return '';
      return tag;
    })
    .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi, (tag, text) => {
      try { return tag.replace(text, JSON.stringify(productionSchema(JSON.parse(text))).replace(/</g, '\\u003c')); } catch { return tag; }
    })
    .replace(/<\/head>/i, `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}"><meta name="robots" content="${noindex(robots) ? 'noindex,follow' : 'index,follow'}"></head>`));
  return result;
}
export function mainArticleIndexable(post) {
  if (!post?.slug || !/^[a-z0-9][a-z0-9-]*$/i.test(post.slug) || noindex(post.robots)) return false;
  if (post.publications?.active && post.publications.subdomain) return false;
  return !post.canonical_url || productionUrl(post.canonical_url) === `${SEO_ORIGIN}/blog/${post.slug}`;
}