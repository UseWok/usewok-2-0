// After an OAuth approval the visitor goes straight back to the workspace; the integrations window shows the outcome.
export function oauthDone(provider, error, workspace, language) {

  const q = new URLSearchParams(error ? { int_err: provider, msg: String(error).slice(0, 160) } : { int_ok: provider });
  const lang = /^(en|fr|es|de|it|pt|nl|zh)$/.test(language) ? language : 'en';
  const path = workspace && /^[a-z0-9-]{1,64}$/.test(workspace.slug) ? `/${lang}/${workspace.slug}` : '/workspace';
  return new Response(null, { status: 302, headers: { location: `${path}?${q}`, 'referrer-policy':'no-referrer', 'cache-control': 'no-store' } });
}