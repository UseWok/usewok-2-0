export const HOME_TITLE = 'AI Visibility Platform That Grows Your SaaS on Autopilot';
export const HOME_DESCRIPTION = 'UseWok is the AI visibility platform that creates content, builds backlinks, and helps your SaaS earn brand mentions and AI citations. From $89, one-time.';
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** Saved documents own their head; replace tags rather than stacking another head mechanism. */
export function publicPageSeo(html: string, path: string): string {
  const canonical = 'https://usewok.com' + (path.replace(/\/+$/, '') || '');
  html = html.replace(/<link\b[^>]*rel=["']?canonical["']?[^>]*>/gi, '')
    .replace(/<meta\b[^>]*(?:property|name)=["']og:url["'][^>]*>/gi, '');
  if (path === '/') {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${HOME_TITLE}</title>`)
      .replace(/<meta\b[^>]*(?:name|property)=["'](?:description|og:title|og:description|twitter:title|twitter:description|twitter:card)["'][^>]*>/gi, '');
    const tags = `<meta name="description" content="${escape(HOME_DESCRIPTION)}"><meta property="og:title" content="${HOME_TITLE}"><meta property="og:description" content="${escape(HOME_DESCRIPTION)}"><meta name="twitter:title" content="${HOME_TITLE}"><meta name="twitter:description" content="${escape(HOME_DESCRIPTION)}"><meta name="twitter:card" content="summary_large_image">`;
    html = html.replace(/<\/title>/i, '</title>' + tags);
  }
  return html.replace(/<\/title>/i, `</title><link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}">`);
}