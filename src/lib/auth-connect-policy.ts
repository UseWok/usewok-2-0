export function allowAuthConnection(html: string, authUrl: unknown): string {
  if (typeof authUrl !== 'string') return html;
  let origin: string;
  try {
    const url = new URL(authUrl);
    if (url.protocol !== 'https:') return html;
    origin = url.origin;
  } catch { return html; }
  return html.replace(/connect-src 'self';/g, `connect-src 'self' ${origin} https://rankai.ai;`)
    .replace(/script-src 'self'/g, "script-src 'self' https://rankai.ai");
}