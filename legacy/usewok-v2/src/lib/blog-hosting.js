// Own-domain /blog connection: one short recipe per host, each forwarding /blog/* to the workspace's
// hosted blog with its key, so the customer's /blog serves the same pages as the UseWok address.

export function isOwnDomain(base) {
  try { return Boolean(base) && !new URL(base).hostname.endsWith('.usewok.com'); } catch { return false; }
}

export function blogSlugFrom(name) {
  const slug = String(name || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48).replace(/-+$/, '');
  return slug.length >= 3 ? slug : slug ? `${slug}-blog` : '';
}

const upstream = ({ origin, base, key }, path) => `${origin}?base=${encodeURIComponent(base)}&key=${encodeURIComponent(key)}&path=${path}`;

export const BLOG_HOSTS = [
  { id: 'cloudflare', label: 'Cloudflare Worker', steps: host => [`Keep ${host} on Cloudflare DNS with the orange-cloud proxy on.`, 'Workers & Pages → Create Worker → paste the code below → Deploy.', `Add the route ${host}/blog* to this Worker.`, 'Come back here and press Verify now.'] },
  { id: 'vercel', label: 'Vercel', steps: () => ['Add these rewrites to vercel.json at the root of your project.', 'Redeploy your site.', 'Press Verify now. If it says pages arrive as plain text, use the Cloudflare Worker instead.'] },
  { id: 'next', label: 'Next.js', steps: () => ['Add this rewrites() block to next.config.js.', 'Redeploy your site.', 'Press Verify now. If it says pages arrive as plain text, use the Cloudflare Worker instead.'] },
  { id: 'netlify', label: 'Netlify', steps: () => ['Add these lines to the _redirects file of your published folder.', 'Redeploy your site.', 'Press Verify now. If it says pages arrive as plain text, use the Cloudflare Worker instead.'] },
  { id: 'nginx', label: 'nginx', steps: () => ['Add these locations inside the server block of your site.', 'Reload nginx (nginx -s reload).', 'Come back here and press Verify now.'] },
];

/** Exact code for the chosen host; `base` is the saved https://domain/blog address. */
export function hostSnippet(host, cfg) {
  const { origin, base, key } = cfg;
  const prefix = new URL(base).pathname.replace(/\/$/, '') || '/blog';
  const up = new URL(origin);
  if (host === 'vercel') return JSON.stringify({ rewrites: [
    { source: prefix, destination: upstream(cfg, '/') },
    { source: `${prefix}/:path*`, destination: upstream(cfg, '/:path*') },
  ] }, null, 2);
  if (host === 'next') return `module.exports = {
  async rewrites() {
    return [
      { source: '${prefix}', destination: '${upstream(cfg, '/')}' },
      { source: '${prefix}/:path*', destination: '${upstream(cfg, '/:path*')}' },
    ];
  },
};`;
  if (host === 'netlify') return `${prefix}    ${upstream(cfg, '/')}    200!
${prefix}/*  ${upstream(cfg, '/:splat')}  200!`;
  if (host === 'nginx') return `location = ${prefix} {
  proxy_pass ${upstream(cfg, '/')};
  proxy_set_header Host ${up.host};
  proxy_ssl_server_name on;
  proxy_hide_header Content-Type;
  add_header Content-Type $upstream_http_x_usewok_content_type always;
}
location ${prefix}/ {
  rewrite ^${prefix}(/.*)$ ${up.pathname}?base=${encodeURIComponent(base)}&key=${encodeURIComponent(key)}&path=$1 break;
  proxy_pass https://${up.host};
  proxy_set_header Host ${up.host};
  proxy_ssl_server_name on;
  proxy_hide_header Content-Type;
  add_header Content-Type $upstream_http_x_usewok_content_type always;
}`;
  return `const ORIGIN = '${origin}';
const BASE = '${base}';
const KEY = '${key}';
const PREFIX = '${prefix}';

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== PREFIX && !url.pathname.startsWith(\`\${PREFIX}/\`)) {
      return fetch(request);
    }
    if (url.pathname === \`\${PREFIX}/\`) {
      return Response.redirect(\`\${url.origin}\${PREFIX}\${url.search}\`, 301);
    }
    const upstream = new URL(ORIGIN);
    upstream.searchParams.set('base', BASE);
    upstream.searchParams.set('path', url.pathname.slice(PREFIX.length) || '/');
    const headers = new Headers(request.headers);
    headers.set('X-Forwarded-Host', url.hostname);
    headers.set('X-Forwarded-Proto', 'https');
    headers.set('X-UseWok-Base-Path', PREFIX);
    headers.set('X-UseWok-Blog-Key', KEY);
    const response = await fetch(upstream.toString(), {
      method: request.method,
      headers,
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
      redirect: 'manual',
    });
    const proxied = new Response(response.body, response);
    const type = response.headers.get('X-UseWok-Content-Type');
    if (type) proxied.headers.set('Content-Type', type);
    proxied.headers.delete('X-UseWok-Content-Type');
    return proxied;
  },
};`;
}
