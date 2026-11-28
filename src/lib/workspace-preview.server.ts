import { serveStaticPage } from '@/lib/static-page';

/** Visual workspace preview only — no account APIs, no cloud data. Disabled when the key env is unset (production default). */
export function workspacePreviewKey(): string {
  const fromEnv = process.env["WORKSPACE_PREVIEW_KEY"]?.trim();
  if (fromEnv) return fromEnv;
  return process.env["NODE_ENV"] === 'development' ? 'local' : '';
}

export function workspacePreviewAuthorized(request: Request): boolean {
  const key = workspacePreviewKey();
  if (!key) return false;
  return new URL(request.url).searchParams.get('key') === key;
}

export async function serveWorkspacePreview(
  request: Request,
  options: Parameters<typeof serveStaticPage>[2] & { html: string },
) {
  const response = await serveStaticPage(request, '/preview/workspace', { ...options, bare: true, version: options.version ?? 'preview' });
  response.headers.set('cache-control', 'private, no-store');
  response.headers.set('x-robots-tag', 'noindex, noimageindex');
  return response;
}