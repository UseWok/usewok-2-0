import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { articlePrerenderPlugin } from './scripts/article-prerender.ts'
import { directoryPrerenderPlugin } from './scripts/directory-prerender.ts'
import { resolveCloudBuildSettings } from './scripts/cloud-build-settings.ts'
import { mcpPlugin } from '@lovable.dev/mcp-js/stacks/supabase/vite'
import { cleanSeoHead, isPrivateSeoPath, privateSeoBootstrap, SEO_ORIGIN } from './src/lib/seo-policy.js'
import { privateSeoPlugin } from './scripts/private-seo.ts'
import { stripDeferredBadges } from './src/lib/deferred-badges.js'
import { v2CanonicalHtmlPlugin } from './scripts/v2/canonical-html.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['USEWOK_IMPORT', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_PROJECT_ID']) {
    if (process.env[key]) env[key] = process.env[key]
  }
  const cloud = resolveCloudBuildSettings(env)
  const define = {}
  for (const [key, value] of Object.entries(cloud)) {
    define[`import.meta.env.${key}`] = JSON.stringify(value)
  }

  return {
  define,
  plugins: [
    {
      name: 'normalize-pasted-index-whitespace',
      transformIndexHtml: {
        order: 'pre',
        handler(html, context) {
          const requestedPath = context.originalUrl ? new URL(context.originalUrl, SEO_ORIGIN).pathname : context.path
          const path = requestedPath === '/index.html' ? '/' : requestedPath?.replace(/\/index\.html$|\.html$/, '') || '/'
          const privatePage = isPrivateSeoPath(path)
          return cleanSeoHead(stripDeferredBadges(html.replaceAll('\u00a0', ' ')), `${SEO_ORIGIN}${path}`, privatePage ? 'noindex,follow' : undefined)
            .replace('</head>', `${privateSeoBootstrap()}</head>`)
        }
      }
    },
    base44({
      // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
      // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      // No app id is configured, so the tracker could only emit failing requests.
      analyticsTracker: false,
      visualEditAgent: true
    }),
    react(),
    mcpPlugin(),
    articlePrerenderPlugin(),
    directoryPrerenderPlugin(cloud),
    privateSeoPlugin(),
    v2CanonicalHtmlPlugin(),
  ]
  }
});
