import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@/index.css'
import '@/styles/customer-typography.css'
import { readTheme, resolveTheme } from '@/lib/workspace-theme'
import { installFaviconGuard } from '@/lib/favicon-guard'
installFaviconGuard()
import { suspendBadgesOnPrivateRoutes } from '@/lib/private-route-badges'
suspendBadgesOnPrivateRoutes()

// Apply the saved workspace/docs theme before the first paint so a hard
// reload never flashes the wrong theme. index.html is frozen, so the boot
// happens here, ahead of React. Only themed surfaces (workspace, docs) get
// it — the landing always keeps its own look.
try {
  const dark = resolveTheme(readTheme(), window.matchMedia('(prefers-color-scheme: dark)').matches) === 'dark'
  if (dark) {
    if (/^\/(app|help|docs)(\/|$)/.test(window.location.pathname)) {
      document.documentElement.classList.add('uw-workspace-dark')
      document.body.classList.add('uw-ws-dark')
    } else document.documentElement.classList.add('uw-site-dark')
  }
} catch { /* private mode: default theme */ }

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
