import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { Connect, Plugin } from 'vite'

const FILE_TO_PATH: Record<string, string> = {
  '/landing.html': '/',
  '/pricing.html': '/pricing',
  '/blog.html': '/blog',
  '/contact.html': '/contact',
  '/mission.html': '/mission',
  '/affiliate.html': '/affiliate',
  '/privacy-policy.html': '/privacy',
  '/terms-of-service.html': '/terms',
  '/signup.html': '/signup',
  '/onboarding.html': '/onboarding',
  '/onboarding-plan.html': '/onboarding-plan',
  '/onboarding-ready.html': '/onboarding-ready',
  '/usewok-workspace.html': '/workspace',
  '/invite.html': '/invite',
}

const PATH_TO_FILE: Record<string, string> = {
  '/': '/landing.html',
  '/pricing': '/pricing.html',
  '/blog': '/blog.html',
  '/contact': '/contact.html',
  '/mission': '/mission.html',
  '/affiliate': '/affiliate.html',
  '/privacy': '/privacy-policy.html',
  '/terms': '/terms-of-service.html',
  '/signup': '/signup.html',
  '/onboarding': '/onboarding.html',
  '/onboarding-plan': '/onboarding-plan.html',
  '/onboarding-ready': '/onboarding-ready.html',
  '/workspace': '/usewok-workspace.html',
  '/app': '/usewok-workspace.html',
  '/dashboard': '/usewok-workspace.html',
  '/invite': '/invite.html',
}

const SPA_PATHS = ['/login', '/forgot-password', '/reset-password', '/admin', '/admin/promotions', '/admin/announcements', '/admin/pricing', '/.lovable/oauth/consent']

function isSpaPath(path: string) {
  return SPA_PATHS.includes(path) || path.startsWith('/admin/') || path.startsWith('/.lovable/')
}

function cleanPath(url: string) {
  const parsed = new URL(url, 'http://127.0.0.1')
  let path = decodeURIComponent(parsed.pathname)
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return { path, search: parsed.search }
}

function serveV2Html(req: Connect.IncomingMessage, res: Connect.ServerResponse, next: Connect.NextFunction, spaShell: boolean) {
  if (!req.url || !req.method || !['GET', 'HEAD'].includes(req.method)) return next()
  let path = '/'
  let search = ''
  try {
    const cleaned = cleanPath(req.url)
    path = cleaned.path
    search = cleaned.search
  } catch {
    return next()
  }
  if (FILE_TO_PATH[path]) {
    res.statusCode = 302
    res.setHeader('Location', FILE_TO_PATH[path] + search)
    res.end()
    return
  }
  const article = path.match(/^\/blog\/([a-z0-9][a-z0-9-]{0,220})$/)
  if (article && article[1] !== 'advertise') {
    req.url = '/blog-post.html?article=' + encodeURIComponent(article[1])
    return next()
  }
  if (path === '/blog/advertise') {
    const params = new URLSearchParams(search)
    params.set('edition', 'advertise')
    req.url = '/blog.html?' + params.toString()
    return next()
  }
  const file = PATH_TO_FILE[path]
  if (file) {
    req.url = file + search
    return next()
  }
  if (spaShell && isSpaPath(path)) {
    req.url = '/spa.html' + search
    return next()
  }
  next()
}

export function v2CanonicalHtmlPlugin(): Plugin {
  return {
    name: 'v2-canonical-html',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use((req, res, next) => serveV2Html(req, res, next, false))
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => serveV2Html(req, res, next, true))
    },
    closeBundle() {
      const outDir = resolve('dist')
      const spaPath = resolve(outDir, 'index.html')
      const landingPath = resolve('public/landing.html')
      if (!existsSync(spaPath) || !existsSync(landingPath)) return
      const spa = readFileSync(spaPath)
      writeFileSync(resolve(outDir, 'spa.html'), spa)
      writeFileSync(spaPath, readFileSync(landingPath))
      for (const [route, file] of Object.entries(PATH_TO_FILE)) {
        if (route === '/') continue
        const source = resolve('public', file.slice(1))
        if (!existsSync(source)) continue
        const target = resolve(outDir, route.slice(1), 'index.html')
        mkdirSync(dirname(target), { recursive: true })
        writeFileSync(target, readFileSync(source))
      }
      const blog = resolve('public/blog.html')
      if (existsSync(blog)) {
        const target = resolve(outDir, 'blog/advertise/index.html')
        mkdirSync(dirname(target), { recursive: true })
        writeFileSync(target, readFileSync(blog))
      }
      for (const route of SPA_PATHS) {
        const target = resolve(outDir, route.replace(/^\//, ''), 'index.html')
        mkdirSync(dirname(target), { recursive: true })
        writeFileSync(target, spa)
      }
    },
  }
}
