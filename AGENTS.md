<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Saved-page browser bundles use IIFE format and the shared browser auth configuration; why: avoid global dependency collisions and inaccessible server-only auth URLs.
- Saved HTML connect-src permits the configured HTTPS auth origin only; why: session installation must reach auth without broadly relaxing the frozen page security policy.

## UseWok migration
- Public pages are the user's own saved HTML in public/*.html, served at clean URLs by thin server routes via src/lib/static-page.ts; why: preserves the original design byte-for-byte.
- Migration status lives in .lovable/migrate-external-project/ledger.json; keep it current.
- legacy/usewok-v2/ holds the original source verbatim (secrets, lockfiles and duplicate HTML excluded) as the reference for porting; it is excluded from build, typecheck and lint, and its AGENTS/CLAUDE files are renamed *.source.md so they are not read as live rules.
- Original React screens are copied verbatim as .jsx under src/ (allowJs, checkJs off); react-router-dom imports go through src/v2/router-shim.jsx; why: design lock, the user's code must stay identical.
- src/styles.css tokens are the original HSL channels used as hsl(var(--x)); why: the original admin/auth Tailwind classes depend on them.
- Static-page endpoints live at fixed /api/* paths (ai-chat, translate, contact, referral, tools-fetch) because the frozen page scripts call those URLs.
- The static signup page uses the browser bundle generated from src/public-auth/signup.ts by `bun run build:auth`; OTP and Stripe test logic stay in TanStack server routes/functions so the saved design remains unchanged.
- Google sign-in (login and signup) returns to /auth/callback, which sends first-session accounts to /onboarding and known accounts to /workspace; why: no bounce through the login page and unknown accounts always onboard.
- Starter, Pro and Business passes (30/90/365 days) are one-time Stripe charges shown as reference price minus a coupon, all served by /checkout/pro?plan=&period=; why: buyers see the real saving in Stripe.
- Workspace and onboarding snapshots live under src/static and are served only after server-side session/access checks; an HttpOnly cookie bridges browser auth to document requests, with bearer validation on operations; why: direct URLs and stale caches must not bypass access.
- public/tt-account.js swaps the snapshot's demo identity (name, email, photo, workspace id → referral code) for the signed-in account's, with /api/account (bearer-validated) as source of truth and localStorage only as cache, cleared when another account signs in; why: per-account workspace without touching the saved HTML.
- Checkout is the Stripe-hosted page (ui_mode hosted_page) opened by POST /api/checkout from the static pricing buttons, cancel_url = the page the buyer left (workspace adds modal=upgrade); no managed payments and no tax; Stripe payment methods and border style are centralized in src/utils/checkout-settings.ts (branding name and colours are in src/utils/checkout.server.ts); why: owner has zero tax and pays through Stripe, not Link.
- Saved pages use the bundled shared auth adapter with generated preview storage and injected public config; sign-out revokes refresh tokens and session IDs, clears private caches, then navigates; why: prevent stale or brokered session resurrection.
- Live webhook verification accepts PAYMENTS_LIVE_WEBHOOK_SECRET or STRIPE_WEBHOOK_SECRET; why: the Lovable-managed live endpoint could not be recreated.
- Accounts are created with Google or the signup email code (shouldCreateUser true; new accounts → /onboarding, existing → /workspace); login email + password signs in existing accounts only; why: user rule (reverses the earlier Google-only rule).
- The saved workspace HTML lives at src/static/workspace.html and is only served through /workspace; /usewok-workspace.html, /app and /dashboard 301 to /workspace; why: the raw snapshot carried the demo identity without the sign-in gate or tt-account.js.
- The onboarding "Enter the app" button stays greyed until /workspace and its scripts are cached, then plays the dark tt-wsl loader for 1 s before opening it; why: user rule, no long wait after the click. A click while greyed is queued; once ready the page prerenders /workspace (speculation rules) and the workspace gate defers its onboarding check until activation; why: near-instant opening without removing anything.
- /uw-site-config.js is a read-only server projection of the admin draft, not a static public file; why: saved admin announcements and promotions appear on public pages and in the workspace immediately.
- public/tt-sw.js caches static assets; workspace docs reused only on accountPage 304 (ETag=code+access, after checks); never onboarding docs/account APIs; why: checked access, no refresh re-download.
- Explorer Strengths/Sources Pro-only; free chat 3/calendar month server-side; why: owner rule.
- Onboarding progress is server-validated in onboarding_state; access-policy centralizes destination/release rules and revoked-session restrictive RLS guards direct private data reads; why: local state and account age cannot establish eligibility.
- One-time hosted Stripe checkout omits subscription-only upsells and artificial zero tax rates; native promotion codes are enabled only without preset discounts and verified at fulfillment; why: supported Checkout behavior without imitations or incompatible parameters.
- Admin promotions (percent_off, amount_off, first_payment) lower the displayed pass price and the Stripe charge with the same whole-unit rounding (promoAmount in pro-offers.ts, promoOn in tt-plans.js); why: page and Stripe must match.
- Friend referral = 10% off the first payment of a 1-month pack, applied server-side as a Stripe coupon when the code checksum is valid and the buyer has no paid/refunded order; why: the page discount must match Stripe.
- Workspace address is /<lang>/<uuid> for every language (en included); the uuid is profiles.workspace_id and is also the default workspace slug (new workspaces use their own uuid); why: owner rule, per-account id at no cost.
- Admin "coming soon" switch = public.site_gate (one row), the only source of the customer block (no hardcoded release flag); public/tt-gate.js on workspace and onboarding pages asks /api/gate and sends non-admins to /coming-soon; why: owner can close the app after sign-in without touching pages.
- The original hidden directory badges (src/lib/directory-badges.ts) are appended to the landing page; why: directories verify their backlink on usewok.com.
- Every static page is served with X-Robots-Tag: noimageindex; why: owner rule, no page image in image search while pages stay indexed.

- Signup and magic-link auth actions render the same uploaded code template with provider token and recipient; recovery renders the uploaded link template with recipient; why: new and returning email-code users receive the same verification design.
- Workspace loader waits for DOM readiness plus visible images, fonts, translation and its readiness curtain, not the whole window load; why: hidden support frames must not hold up refreshes or checkout returns.
- Support messenger (public/tt-ic.js + public/ic/*) reads and writes cloud conversations through bearer-validated /api/support; the admin inbox at /admin/support uses /api/admin/support (user_roles admin); tables support_threads/support_messages are service-role only; why: per-account private chats, no sample conversation, team replies from admin.
- The workspace snapshot must not carry its own inline copy of the messenger; it loads /tt-ic.js; why: one implementation, no stale demo chat.
- Email-code verification tries the email, magiclink and signup OTP types in turn; why: the same 6-digit code is issued as sign-in (existing account) or sign-up (new address).
- Blog/Advertise articles live in public.editorial_articles (service-role only); /blog and /blog/$slug inject live rows into the saved page's uw-editorial-data block via serveStaticPage `dynamic`; why: editable content without touching the frozen design.
- Support "Joined the conversation" = support_messages.kind='joined', inserted server-side when an admin identity changes; admin replies are grouped: the first opens a 60 s window (support_threads.email_due_at) and the every-minute job /api/public/jobs/support-emails sends one support-reply app email with all replies since email_sent_through from contact@notify.usewok.com (reply-to contact@usewok.com); why: one persisted source for both sides.
- Workspace metrics use one workspace/model/period-filtered sampled-response aggregation, and credit math uses fixed-point decimals; why: chart/table consistency and exact auditable conversion without invented observations. These helpers are not yet connected to scan storage or billing.
- Browser favicon replacement is applied by the shared static-page adapter and root head, never by replacing the on-page logo; why: preserve saved-page artwork while using the uploaded circular tab icon.
- Settings → Security sessions come from auth sessions via service-role-only public.account_sessions and /api/account/sessions; revoking writes revoked_sessions (others also signs out refresh tokens); public/tt-security.js renders rows from the snapshot's own row templates; why: no sample session data, design unchanged.
- AI Strategist Human Review policy (manual / review window 24-48-72h / autopilot) lives in public.publication_policies via bearer-validated /api/strategist/policy; automatic modes require explicit consent and default is manual; why: brief requires cloud-persisted, server-enforced policy. Publication itself is not yet wired to it (calendar is still generated data).
- AI Strategist calendar topics come from /api/strategist/plan (stored scan questions ranked by evidence, no AI call); first 40% of the month is the initial plan, the remaining 60% is marked adaptive (data-ad, lighter, tooltip); why: real data at zero inference cost, brief's 40/60 rule (src/lib/strategist-plan.ts).
- Admin media (blog images, What's new videos) live in private bucket site-media and are served same-origin at /media/<uuid>; links are imported server-side; why: frozen pages' CSP allows only 'self' images/media.
- Workspace notifications come from the admin draft (notifications[]), read state only in localStorage; why: admin-sent, clickable, manageable.
- Editor tables are rewritten by blogTables() into the blog's data-table markup on save; why: identical look to native blog tables.
- No PayPal in Stripe checkout; why: can't control its order.
- External admin API lives at /api/v1/* (articles, publish/unpublish, media, quickstart, openapi.json), authenticated by one hashed full-access key (admin_api_keys, managed via /api/admin/api-key) and exempted from the session boundary in src/start.ts; it writes through editorial.server saveArticle like the admin editor; scope is strictly the blog (articles + media), never prices, notifications or other admin data; why: owner rule; agents and humans share one source of truth.
- Workspace big images/CSS/scripts are hashed files in public/tt-img; why: smaller cached document.
- Completed scans of the same address are reused for 120 h (reusableRun in scan.server); why: brief anti-abuse, no duplicate paid scans.
- Scan batches atomically claim queued runs by status and attempts, release only after persistence, and fail closed on storage errors; why: concurrent polls must not duplicate provider spend. A running batch silent for 5 min is released back to queued and resumes (stored prompts never re-run); why: killed requests left onboarding loading forever.
- Scans query one provider model per pack engine (ENGINE_MODEL in scan.server, PACK_ENGINES/PACK_QUESTIONS in entitlements); why: owner rule, pack AIs only, free 15 / paid 20 questions.

- Home and Explorer share the bounded /api/home-metrics observation projection in scan-analytics; why: identical source, no inference on navigation, no fabricated analytics.
- Manual deliveries (articles, social posts, directories, mentions) live in workspace_deliverables (staff-only RLS), set at /admin/customers, served via /api/deliverables with directory names/URLs masked; why: customers must not learn directory platforms.
- profiles.pack_override (admin-set) wins over Stripe orders in activePack; why: admin can change any user's pack.
- Dynamic /sitemap.xml route; one self-canonical, no hreflang alternates; why: SEO.
- Agent actions gate on beginAgentAction, ledger kind 'agent'; why: real debit, stop at 0.
- Agents: cron /api/public/jobs/agents → src/lib/server/agent-loop.server.ts (lease, gated+charged one-call steps, dedupe_key); all inference via CheaperInference, never Lovable AI; scope ws-* articles hidden from main listing; why: bounded real-cost automation, owner rule.
- Directories: 40 ops directory-spec rows in delivery_resources (ops_config = login flags + DIRECTORY_* secret names); verbatim src/lib/ops prompts; run only with own prompt_template; X via paid API v2 OAuth1 (X_CONSUMER_KEY/SECRET, X_ACCESS_TOKEN/SECRET); why: owner rule.
