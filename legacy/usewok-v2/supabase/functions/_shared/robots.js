/** One robots.txt for the app host, every hosted blog and every verified own domain: every crawler allowed, no Disallow. */
const AGENTS = ['*', 'GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'Google-Extended', 'Googlebot', 'Googlebot-Image', 'Bingbot', 'ClaudeBot', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'FacebookBot', 'meta-externalagent', 'Amazonbot', 'CCBot', 'Bytespider', 'cohere-ai'];

export function robotsTxt(sitemapUrl) {
  return [...AGENTS.flatMap((a) => [`User-agent: ${a}`, 'Allow: /', '']), 'Sitemap: ' + sitemapUrl, ''].join('\n');
}

/** Same normaliser for article slugs and tag slugs: trim, lowercase, spaces to -, keep [a-z0-9-]. */
export function slugify(v) {
  return String(v || '').trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');
}
