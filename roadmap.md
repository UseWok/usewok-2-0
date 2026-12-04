# Roadmap
## Transfert Base44 (4 décembre)
- [x] Préparer le code et les médias locaux avec inventaire et guide de transfert, sans modifier l'application
- [ ] Données et comptes : attend l'export officiel du propriétaire (More → Database → Manage → Settings → Export data)
- [ ] Médias stockés : attend les téléchargements du propriétaire depuis More → Storage
- [ ] Import et validation Base44 : attend les exports et les accès de destination ; aucune gratuité ni conversion intégrale garantie
## Pricing, session and login polish (2 Dec)
- [ ] Place Strengths & Sources directly above Priority support on landing and workspace cards
- [ ] Restrict workspace animation to price digits and quick saving-number roll; move/shrink period tabs and fix selected colours
- [ ] Apply workspace-only pack descriptions, violet Most chosen, stable translations and Stripe #0074d4
- [ ] Remove duplicate session checks, preserve sessions on transient failures, avoid offscreen-image loader delays
- [ ] Fix the short-screen login clipping and verify the pricing and login flows in-browser
## Article links and violet pulses (30 Nov)
- [x] Restore native new-tab navigation for links inside Blog/Advertise article bodies; real article click verified on desktop/tablet/mobile
- [x] Lighten only existing violet pulse colours; unchanged geometry and animation timing verified in browser
## Current request (30 Nov)
- [x] Keep editor tables at full width without changing their existing design
- [x] Show published Blog articles in Official and on their article page; verify the real published article

## Continuation safeguards (27 Nov, no publication / design unchanged)
- [x] Atomic scan batch claim using existing run fields; overlapping polls must not invoke the provider twice
- [x] Reuse matching historical workspace scans within 120 h; persist failed-task progress and fail closed on storage errors
- [x] Focused regression tests for concurrent polls, batch resume, cache reuse and storage failure
- [ ] Real authenticated scan acceptance remains unverified; provider-interrupted running batches require usage reconciliation before safe recovery (automatic replay deliberately disabled)
## Consolidated continuation (27 Nov, no publication / design unchanged)
- [x] Shared persisted observations for Home and Explorer, paginated workspace-scoped reads and no inference in the read path; duplicate Home requests prevented
- [x] Explorer prompts, exact original answers, validated verbatim, sentiment, sources and observed competitor domains wired to the saved renderer; no generated markets, volumes or history
- [x] Home unavailable-versus-zero correctness, deduplicated daily/hourly charts and actual citation destinations/frequencies; negative tone no longer treated as factual inaccuracy
- [x] 54 focused tests including browser-adapter data roundtrip and detail aggregation; script syntax checks passed
- [ ] Real authenticated scan → Home → Explorer acceptance and pixel-perfect comparison — session restoration opens Login and exposes no usable app token; no new inference or production records created
- [ ] Remaining Explorer extraction: strengths, official-fact comparisons, full ranked competitors and +N per response, locale, measured duration and consulted-source metadata are not collected by the current scan schema
- [ ] Independent workspace entitlements, complete admin customer management and shared cross-account public scan cache remain outside the implemented data connection
## Home functional layer (26 Nov, no publication / customer access closed)
- [x] Uploaded circular browser icon served publicly; Workspace pack button radius 14 → 16 px (authenticated rendering unverified)
- [ ] Landing descriptions only — blocked: no pack cards on Landing; actual Pricing names Starter/Pro/Business conflict with requested Starter/Growth/Pro mapping
- [x] Shared real-response aggregation and exact-decimal credit formula with focused tests; helpers only, not wired to storage or UI
- [ ] External provider catalog, supported search, pricing and credentials — blocked: no external AI connection or secret in this project; provider identification required
- [x] 120 h scan reuse per address (tested)
- [ ] Persistent bounded scan, one free scan, competitor entitlements, monitoring and five-second onboarding trigger — blocked: provider configuration and scan cost ceiling
- [ ] Home data/chart adapters, assistant ledger/credit concurrency and scan-readiness gating
- [ ] Workspace cold/warm performance, real scan/chat and end-to-end acceptance verification
- [x] Existing Workspace AI endpoint no longer spends Lovable inference credits; fails closed while external provider and atomic billing are missing

## Targeted correctness request (26 Nov, no publication)
- [x] Stripe hosted limitations confirmed; text upsell removed; native promo applies EUR 169 → 152.10; artificial VAT 0 row removed; no payment submitted
- [x] Actual logout button, revoked-token rejection and private-cache cleanup verified
- [x] Disposable account/workspace deletion: ownership and confirmation rejected, active packs stopped, financial records retained, support job removed, deleted token 401 and workspace URL 404
- [x] Cloud onboarding resumes after refresh, completion persists; customer routes and operations remain closed independently of Coming Soon
- [x] English default and explicit language persistence; workspace menu and purchase-button changes only, frozen snapshots byte-identical
- [x] Stripe card 4242 payment completed in browser: EUR 169 paid, event processed, order/payment stored, 30-day pack confirmed in return UI; customer Workspace remains closed
- [x] OTP length 6 confirmed by real provider output; six-digit verification and session creation passed through UI using provider-generated test token and internal auth transport; reused code rejected; two invisible signup wiring blockers corrected
- [ ] Real inbox OTP delivery remains unverified: no inbox access and no managed delivery log for disposable recipient; generated provider token verification is not a received-email test
- [x] Public pages, blog and assets
- [x] Lovable Cloud; roles + admin drafts tables
- [x] Login / forgot / reset screens on Cloud auth
- [x] Admin promotions, announcements, pricing on Cloud (announcement create → public config → workspace → delete verified in-browser)
- [x] Page endpoints: ai-chat, translate, contact, referral, tools-fetch
- [x] Site "Login"/"Sign in" links go to /login; page link router follows internal addresses
- [x] Signup email code: real sending, 6-digit UI, paste/backspace, 600-second server expiry, 60-second resend limit, five attempts; real send/resend/wrong/expired tested, valid-code completion not tested without inbox access
- [x] Stripe Pro passes: 169 EUR / 30 days, 349 EUR / 90 days, 999 EUR / 1 year (one-time, saving shown), no renewal; embedded checkout and signed webhook with idempotent entitlement + refund; test and live environments accepted; go-live steps complete
- [ ] Live Stripe app webhook is missing: edit_webhook and rotate_webhook_secret both report no live registration; live payment confirmation cannot be claimed working until provisioning is restored
- [ ] Publish the live-enabled checkout with user approval; no publish performed
- [x] Complete preview card payment: 26 Nov browser 4242 succeeded, return page and Cloud order/payment/event verified in sandbox
- [ ] Workspace analytics content: Strategist calendar now fed by real scan questions + 40/60; remaining: free-user day modal, signature agent animation, Explorer/Defense data, Workspace speed
- [ ] Remaining original schema and server functions — consolidate and port in batches; core auth/profile/product/order/payment tables and Stripe checkout/webhook are applied
- [ ] /api/gifs — needs a GIF provider key

## Current request (25 Nov)
- [x] Stripe checkout for Starter, Pro and Business across monthly, 3-month and yearly periods; pill branding and requested payment methods (all nine test prices checked; hosted page visually checked, no payment made)
- [x] Login links detect an active session and go straight to /workspace without showing /login
- [x] Pricing defaults to the 3-month period; visible "Quarterly" wording replaced by "3 months"
- [x] Mobile navigation: scroll inside the open panel, keep it within the screen, rounded bottom corners (390×844 verified)
- [x] Admin announcements, including Black Friday: creation/publication/workspace display/deletion verified end to end

## Next batch (requested 25 Nov, not done yet)
- [x] Google profile photo: served inline by /api/account (provider URLs verified reachable); real sign-in not re-tested
- [x] Display name / unique username (support, support1…) / "Support workspace" from the email
- [x] Workspace id: per-account cloud UUID as slug and in the address /<lang>/<uuid> (en included)
- [x] Language: loader waits for a second translation wave; URL /fr/<workspace id>
- [x] Idea lightbulb tooltip kept inside the screen
- [x] Agent chat: private per account in the cloud (ai_chats), new discussion when asking from outside the open panel, demo history hidden
- [x] Referral links /invite/<code>-<lang>-<theme> no longer 404
- [x] Faster workspace loading: device cache (public/tt-sw.js, real site only) + logo file 1.6 MB → 210 KB; refreshes download ~0 KB instead of ~5 MB (verified locally; takes effect after publish)

## Waiting on the owner
- Stripe Climate 0.1%: enable it in the Stripe dashboard (Settings → Climate); Stripe then shows the badge on checkout itself (managed payments rejects custom checkout text).
- Publish to put the account, referral and checkout changes on usewok.com.

## Request (25 Nov, afternoon)
- [x] Referral line: smooth fold when leaving monthly, base price roll plays in full (workspace + pricing page)
- [x] Referral 10% applied in Stripe (monthly, first payment) — test session checked visually
- [x] Stripe summary with Subtotal / discount / VAT 0% / Total on every pack
- [x] "Enter the app": click kept while getting ready, workspace prerendered in Chrome/Edge (prerender not verifiable in automated browser)

## Request (26 Nov)
- [x] Apply uploaded recovery and verification emails; dynamic clickable recipient, provider-token mapping tested; both previews captured
- [ ] Complete real inbox signup/code and recovery check — no inbox access; provider-token mapping tests pass, server enforces 10-minute signup codes; unlimited free usage not guaranteed
- [x] Workspace waits for DOM and visible assets instead of hidden support frames; prefetch starts at pack selection; signed-in local reveal checked at 3.53 s, real Stripe return not exercised

## Four improvements (26 Nov, uploaded brief)
- [x] Workspace: initial display 2.76 s → 1.98 s (~28%); HTML 3.42 MB → 2.29 MB (-33%); lossless images; support iframes 4 → 0 before opening; design unchanged
- [ ] Six-digit OTP blocker isolated: real auth emails contain 8 digits while UI/server require 6; Cloud auth configuration tool has no OTP-length setting; real send/resend confirmed, valid six-code activation cannot pass until provider length changes; test account/data cleaned
- [x] Admin identities: Antoine Valton — Founder with uploaded portrait and UseWok Team with official logo, persisted per message and verified in admin/customer after refresh
- [x] KLIPY GIF search (12 results), send/receive/persistence and large standalone emojis verified in admin and customer chat
- [x] Build OK, 7 focused tests passed, real browser delivery/persistence checked; no publish; temporary support thread removed

## Targeted improvements (26 Nov, current request)
- [x] Affiliate: 20% everywhere including workspace, one-time packs, both simulators 299 × 20% rounded to 60; server-side paid-order commissions deduplicated by checkout session
- [x] Central EUR/USD by Cloudflare country, identical numbers, pre-paint symbols; 18 fixed Stripe test prices verified; €299 / $299 / discounted €629 sandbox sessions checked; public live selection unchanged, live prices sync only on a future publish
- [x] Mobile-only Antoine Valton testimonial in position 2 (index 1); desktop stays at original index 9 with authentic existing card/photo
- [x] Lightbulb popover responsive clamp, 7px radius, 9px vertical padding, pointer aligned within 0.01 px; Invite hover 3% foreground and 12px radius
- [ ] Six-digit OTP: fresh real email on 26 Nov still contains 8 digits; owner must set More → Users → Auth settings → Email → Email OTP length to 6; no custom OTP or auth migration built
- [x] Uploaded account-menu brief: main 280px/8px/16px and submenu 296px/8px/16px browser-verified; actions/colors/icons preserved
- [x] 20 focused unit tests, public/workspace browser checks, syntax and build checks; sandbox only, no payment submitted, temporary checkouts/auth test user removed; no publish

## Batch 26 Nov (support, articles, workspace)
- [x] Support chat header identity, joined events, funny GIF defaults, reply e-mail
- [x] Blog & Advertise editor in admin (/admin/articles) backed by Cloud
- [x] Workspace micro-refinements (point 6)
- [ ] Workspace load/session performance pass (point 4) — still to do
- [ ] Six-digit OTP — waits on owner setting Email OTP length = 6

## Briefs 26 Nov 15:20 (corrections, AI Strategist, Workspace navigation)
- [x] Support welcome header: rounded logo + "UseWok"
- [x] Onboarding button: spinner only, centered, no text
- [x] Coming Soon admin switch: save now confirmed against Cloud (silent RLS no-op detected)
- [~] Legacy flash: chat pages now ship the current interface (no sample agent, conversation or other customer name); onboarding still open
- [ ] Home/Explorer extraction audit; competitor detection; genuine competitor logos & mini charts
- [ ] AI Strategist: header, Human Review policies (Cloud + server), personalized Calendar, 40/60 strategy, one-time agent animation, month animations
- [ ] Settings → Customize competitor selection with pack limits
- [~] Workspace: access checks parallelised, page prep cached, invalid workspace address → own workspace; client-side loading and measured timings still open

## Continuation brief (26 Nov 17:49, no publication)
- [x] AI Strategist free day: paid day-detail shell reused; only requested copy and CTA changed
- [x] Human Review and Articles/Posts: profile-popover styling/interactions, dynamic selection, review-duration API wiring
- [x] Security: original table, rows and both revocation dialogs reused; demo values removed; real-session API retained
- [x] Slug/Title inline Cloud saves: validation, spinner, deduplication, ownership, unique slugs and URL propagation
- [x] Home: eight existing card structures retained; Extension fixed first; seven evidence-only insights, session-stable order, no inference
- [~] Verification: 101 tests, typecheck, build, desktop visuals, Cloud title/slug persistence and unique-slug rejection passed; real authenticated policy saves, session revocation and slug API/browser flow remain blocked because the disposable auth token has no session_id
- [x] Responsive mobile visual check: both dropdowns stay within 390 px; free day sheet fits 374 × 828; pricing CTA opens the existing upgrade portal

## Navigation Workspace → article (26 Nov, 21:04 UTC)
- [x] Barre finale d’une adresse d’article : redirection 308 vers l’URL canonique en conservant la requête ; capture reproduite puis article complet vérifié dans le navigateur, build OK
- [x] `/blog/` : variante reproduite avec le message « Article unavailable in this preview » sur l’aperçu et le site public ; redirection 308 vers `/blog` en conservant la requête

## Batch 26 Nov (blog images)
- [x] Article images: server keeps only the permanent /media/ copy (expiring external covers fall back to the stored copy); websitepublisher cover verified rendering 1672x941
- [ ] 45 Advertise articles still store /uw-blog-media/<slug> covers that answer 404 — no image exists in this project's storage; owner must re-import each cover (admin → articles → Finder) or accept the page's own fallback block
