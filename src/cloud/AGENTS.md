# src/cloud

## Lovable Cloud runtime

This app was built for Base44 and now runs on Lovable Cloud. Where the root Base44 notes disagree, this file wins.

- `@base44/sdk`, `base44:runtime` and `base44:document` are aliases in `vite.config.js` to `src/cloud/` (sdk.js, runtime.js, document.jsx): keep the app's `context.getBase44()` / `base44.*` call sites and extend the implementation in `src/cloud/` instead of rewriting callers. Why: 100+ files depend on that surface.
- Records (`entities.*`) live in `public.app_records` (one JSON row each) through `src/cloud/server-client.js`; the table is closed to browsers, so access rules are enforced in that file (admin-only unless listed in `READ_RULES`). Never read or write it from the browser.
- Sign-in is verified by Cloud auth (email code, password, Google via `lovable.auth.signInWithOAuth`), then the app uses its own opaque session token (`public.app_sessions`, only a hash stored) kept in `localStorage.base44_access_token`. Account endpoints are `src/routes/api/apps/$.js` -> `src/cloud/auth.server.js`; these `/api/apps/*` paths belong to this app.
- Secrets are Lovable Cloud secrets read through `secrets.get()` (process.env); the Base44 CLI, `base44 secrets set` and the Base44 AI gateway do not apply. AI features use the owner's own AI provider (`src/lib/ai-connect.server.js`), never the Lovable AI Gateway; `InvokeLLM` runs on the assistant's connection.
- Auth emails are the React Email templates in `src/lib/email-templates/`, sent by `src/routes/lovable/email/auth/webhook.ts`; `base44/emails/*.html` is unused.
- Blog articles are `public.editorial_articles`, merged into the saved blog pages by `editorialTransform` (`serveStaticPage(..., { dynamic })`).
- `/workspace` (and `/<lang>/<slug>`) is the saved-page workspace every account opens; the React workspace is `/obsolete/*`, administrators only (guard in `src/routes/obsolete.jsx`), and frames `/workspace` for its windows.
- Use `bun add` for packages; TypeScript files from the earlier Lovable version are allowed.

