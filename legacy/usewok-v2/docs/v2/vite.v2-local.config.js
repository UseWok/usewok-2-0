import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
// USEWOK_WEB_AI_V2_CLEAN: preview only until public V2 is ready.
export default defineConfig(({ command, isPreview }) => {
  if (command !== 'serve' || isPreview) {
    throw new Error('UseWok V2: publication/build production suspendus jusqu a integration V2.');
  }
  // USEWOK_V2_LOCAL_ONLY: separate local entry; no legacy public generators.
  {
    const shell = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><link rel="icon" type="image/png" href="/logo.png"><title>UseWok V2</title></head><body><div id="root"></div><script type="module" src="/src/v2/local-main.jsx"></script></body></html>`;
    const aliases = {'landing.html':'/','pricing.html':'/pricing','blog.html':'/blog','blog-post.html':'/blog-post','contact.html':'/contact','mission.html':'/mission','affiliate.html':'/affiliate','privacy-policy.html':'/privacy','terms-of-service.html':'/terms','signup.html':'/signup','onboarding.html':'/onboarding','onboarding-plan.html':'/onboarding-plan','onboarding-ready.html':'/onboarding-ready','usewok-workspace.html':'/workspace','invite.html':'/invite'};
    return {
      resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
      server: { host: '127.0.0.1', port: 5173, strictPort: true },
      plugins: [{
        name: 'usewok-v2-local-only',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (!['GET','HEAD'].includes(req.method)) return next();
            const url = new URL(req.url || '/', 'http://127.0.0.1');
            let pathname;
            try { pathname = decodeURIComponent(url.pathname); } catch { res.statusCode = 400; return res.end('Invalid path'); }
            res.setHeader('X-Robots-Tag', 'noindex, nofollow');
            const publicPath = pathname.replace(/^\/public(?=\/)/, '').replace(/\/+$/, '') || '/';
            if (/^\/(?:llms(?:-full)?\.txt|sitemap(?:-index)?\.xml|rss(?:\.xml)?|feed(?:\.xml)?|atom(?:\.xml)?|497aa4f53636fe369f2f2ef8dd69b3ba\.txt)$/i.test(publicPath) || /^\/(?:sitemaps|feeds|\.well-known\/mcp)(?:\/|$)/i.test(publicPath)) {
              res.statusCode = 410; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); return res.end('Legacy public output retired in V2 preview.');
            }
            if (publicPath === '/robots.txt') {
              res.statusCode = 200; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end('User-agent: *\nDisallow: /\n');
            }
            const target = aliases[pathname.replace(/^\/(?:public\/)?/, '')];
            if (typeof target === 'string') {
              res.statusCode = 302; res.setHeader('Location', target); return res.end();
            }
            next();
          });
        },
        transformIndexHtml: { order:'pre', handler(){return shell;} }
      }, react()]
    };
  }
});
