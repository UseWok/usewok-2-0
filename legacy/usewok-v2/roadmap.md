# Roadmap

## November 20 (07:19) — Medium via Browserbase (migration file, pixel perfect)
- [x] Medium import + publish on the master Browserbase profile (file prompt verbatim, sponsor = client, deletions of non-conforming drafts/stories allowed as in the file), verified public URL, calendar green tick, admin connect/live view

## November 18 (14:43) — 30/90-day passes, Stripe page, Medium, free journey
- [x] Pricing: one-time passes 30 days Starter $89 / Growth $169 / Scale $299; 90 days $199 / $369 / $599 with crossed-out ×3 price (landing, onboarding, workspace)
- [x] Stripe page (euro-area buyers pay in € so local methods show; € amount awaiting owner answer): every payment method enabled on the account (Apple Pay, Link, Card, PayPal, Klarna, Alipay, Pay By Bank, Revolut Pay, WeChat Pay, Amazon Pay, Billie, iDEAL | Wero, MB WAY, Bancontact, Satispay, Multibanco, EPS), promotion code, billing details, business checkbox, 0 VAT
- [x] Medium publishing via Browserbase (import technique from the migration file)
- [x] Campaign pre-fill: questionnaire description kept, SEO description left empty
- [ ] Free journey: scan animation + campaign confirm window on Generate

## November 18 (12:39) — Calendar management
- [x] Published articles/posts stay on their real day with a green tick; a click opens the live page
- [x] Free calendar previews exactly the Starter plan ($49): 15 articles, 5 posts
- [x] Titles refilled automatically (latest scan gaps + Ready campaign, no repeats, max every 6 h) when a paid calendar reaches an empty slot
- [x] Posts written for their calendar network; LinkedIn/Mastodon shared automatically on the UseWok media accounts like X
- [ ] Medium + Substack via Browserbase (migration-file technique) — blocked: Medium/Substack signed in once in the Browserbase profile
- [ ] Free journey: scan animation + campaign confirm window on Generate

## November 18 (11:15) — Calendar pass
- [x] Page renamed Calendar (sidebar too); Articles/Directories lists hidden, not deleted
- [x] Apple-style Automatic switch + black explanation on hover
- [x] Month navigation up to December 2030; empty days stay white
- [x] Directories window: click unfolds status (Preparing / Submitted / Listed) + listing link; full-screen page removed
- [x] Posts 50% X / 25% LinkedIn / 25% Mastodon, order mixed per period (articles too, same shares) + tests
- [x] Post window redesigned (post card as on the network); UseWok logo for the UseWok blog; real Mastodon logo
- [x] UseWok media accounts connection moved to Admin → Social Channels
- [ ] Free journey: scan animation, campaign pre-fill without competitors/SEO description, titles on URL entry, campaign confirm window on Generate
- [x] LinkedIn/Mastodon posts shared automatically (only X today)
- [ ] Substack connection in admin (needs Browserbase sign-in)

## November 18 (09:58) — Validated master plan (60% UseWok, rest Substack ≥ Medium/Hashnode)
- [x] P1) Image checker removed: 1 generation = 1 image kept; cover + 2 body images max; transient retries 2
- [x] P2) IONOS catch-all: alias {client}@usewok.com already generated automatically (no action)
- [x] P4a) Publication split rule (18 → UseWok 11, Substack 3, Medium 2, Hashnode 2) + tests
- [x] P3a) Brand Studio Calendar tab replaces Social Posts: 30 days, articles + posts with destination logos (UseWok blog, Substack, Medium, Hashnode, X, LinkedIn, Mastodon), read-only post window, Automatic tick + dark tooltip, "Generate now" via planned slots
- [x] P3b-1) Drag an unpublished article to another day (saved server-side via reschedule; posts and live content locked)
- [x] P3b-2) D-day article writing: calendar-autopilot cron (every 20 min, 1 article/tick) writes titled articles of launched paid workspaces on their day; Automatic publishes to the UseWok blog
- [x] P3b-3) Due titled posts written by calendar-autopilot; calendar-share-x cron (3×/hour) shares due written X posts on the admin-connected UseWok X account
- [x] P3b-4) Campaign confirmation: already covered (free campaign pre-filled + Validate; paid Start work window)
- [ ] P4b) Publishers: Hashnode (blocked: Hashnode token + publication), Medium import + Substack via Browserbase (blocked: Medium/Substack signed in once in the master profile)
- [x] P4c-1) Posts publish only through the admin-connected UseWok X account (clients never publish posts)
- [ ] P4c-2) Admin connects the UseWok X account (More ⋯ → UseWok X account) — blocked: owner action
- [x] P5) "Directories (N)" button + window next to Automatic

## November 13 (20:34) — Growth AI creates for real, resilience, custom packs
- [x] A) Growth AI never writes articles/posts in chat: creation lines → cards (one card, or "Create all" for several); "Fais tout / Continue" understood
- [x] B) "Skip" → "Not now"; asking again still produces cards, not text
- [x] C) Pricing AI logos redrawn (clean row, no rings)
- [x] D) /invitation: plan names + what is included; plan welcome without production steps
- [x] E) Blank Stripe page: blocked tab in preview → designed "Open Stripe" window; sign-in window shows a loading message
- [x] F) Articles: writer retries once on provider error; written text checkpointed and saved even if a later step fails; stuck rows recovered (slot returned)
- [x] G) Published posts: status Published + link, editor shows View
- [x] H) Admin invitations: plans vs legacy packs separated
- [x] I) Automatic scans only for workspaces created from Nov 13 19:30 UTC
- [x] J) Custom pack (admin activation or invitation): articles, posts, sessions/month, one-time scan at activation
- [ ] Remaining from 17:46: items 10, 11, 14, 15

## November 13 (17:46) — Brand Studio polish, subscriptions, one-time packs, finance cockpit
- [x] 1) Article create: no format question; format picked from the question; new optional "What makes you the right answer?"
- [x] 2) Growth AI opened from the create window: page file loaded in advance (blank screen path)
- [x] 3) Create/Launch button presses in with "Starting…" before the writing page
- [x] 4) "Choose an article" search box: no inner rectangle
- [x] 5) Post editor shows the post image (add/change/remove before publishing); saved and attached on share
- [x] 6) Settings: Content approval card and the approval choice window removed
- [x] 7) Growth AI launch card: add/remove networks + image toggle in the card; better card design; clearer chat structure
- [x] 8) Article generation: never report "nothing created" while the provider is still working (keep waiting while progressing)
- [x] 9) Writing/loading animation more fluid + professional "while you wait" content
- [ ] 10) Article settings pass (except Featured image)
- [ ] 11) Shared calendar for articles + posts
- [x] 12) Hosted blog: footer Light must switch a dark-by-default theme to light
- [x] 13) (done: Stripe prices, catalog, landing + workspace grids with AI logos, checkout, monthly slot reset, renewal keeps one workspace, credits via ai_credit_plans, end date + cancel in Billing; plan switching, onboarding pricing step, automatic 20-question sessions every 30/N days via 10-min cron; untested: a real paid subscription end-to-end) Subscriptions Starter $49 / Growth $89 / Scale $169 (30 days, Stripe) replacing packs on landing + workspace; prompt-session logos; manage/cancel in settings; quotas + credits on purchase; first prompt session on purchase, then spread over 30 days (20 questions × 3 AIs)
- [ ] 14) One-time packs under pricing chevron: Boost (Founder Spotlight X post + UseWok article), $39 UseWok article (Submit modal, auto-publish within the hour, email), $19 one-off visibility scan (email report + workspace)
- [ ] 15) Admin finance cockpit: revenue, visitors, Stripe fees, real AI costs, net profit charts

## November 12 (06:56) — Article master prompt V3, question tests, 2 articles + 2 posts, Publish window
- [x] 1) Article prompt = UNIVERSAL EDITORIAL MASTER V3 verbatim (+ separate context block)
- [x] 2) AI Visibility questions: SaaS vs agency vs done-for-you distinction, junk facts dropped; test ≤15 answers (5 per AI)
- [x] 3) Publish window = AI Visibility answer component (list → sheet), opened from the create page too
- [x] 4) Two articles generated on the admin account (Ready, not published)
- [ ] 4b) Two posts — blocked: the admin workspace plan has 0 posts (generation refused, nothing charged)
- [ ] 5) Custom domain cloud persistence — not started

## November 11 (15:35) — EXTREME CORRECTION PASS: Growth AI chat, Campaign, Opportunities, managed client Brand Studio, directories
- [x] 1) Growth AI header band: thin, higher, New chat + History inside it
- [x] 2) Growth AI: window resize never pushes the composer up
- [x] 3) Growth AI: Ctrl+V image paste attaches the image like an upload
- [x] 4) Growth AI: remove the blur above the composer; more desirable look
- [x] 5) Growth AI: answers complete, clean, tables allowed (5-star studio rule)
- [x] 6) Opportunities removed from AI Visibility; private per-account store read by Growth AI only when asked
- [x] 7) Campaign detail: back arrow restored; airier layout (no removals); assets image large; preview redone
- [x] 8) Managed paid client (e.g. Renderly): normal Brand Studio, no mask; admin generates articles one-by-one or all → appear Ready, client publishes
- [x] 9) Directories: show the old given list with logos; admin can edit the list per client

## November 9 (16:51) — PASTE THESE TREES: Visibility card, Settings grid, segmented, AEO light, blog images, free marks, domain card, cancel, Brand Studio, credits
- [x] 1) AI Visibility = one card (3 figures, engine bars, positions, footer) following the range control
- [x] 2) Settings grid max-w-5xl, 2 cols, min-h 4.5rem cards, 40px icon well
- [x] 3) Brand Studio Articles/Posts/Directories = equal-thirds segmented
- [x] 4) AEO checks = bg-card light/dark, no black slab
- [x] 5) Hosted blog featured image bound on home row + article page (deployed; no verified blog with published articles to view live)
- [x] 6) Free plan marks on hosted blog (footer pill + last paragraph), render-time only (free = no paid order behind the blog)
- [x] 7) Custom domain = one card four steps; step 2 is the real /blog route recipe — a CNAME target does not exist on the platform
- [x] 8) Cancel subscription text button + reason dialog
- [x] 9) Brand Studio: no Add, no format step, empty 64×40 muted thumb
- [x] 10) Credits: ×4/3 only when base < 0.15; gate rejects only when balance <= 0

## November 9 (14:02) — PASTE THE MARKUP: Overview chart 2, Campaigns, Visibility cards, Design gallery + Customize
- [x] 1) Overview chart 2 = pasted SVG (overlapping rects rx 1.5, h-52/64, 3 dashed lines, round y max, empty copy only without bars, "No competitor")
- [x] 2) Campaign list = pasted table (64×40 logo, whole-row link, 2 chips +N, menu Duplicate · Pause/Resume · Delete)
- [x] 3) Campaign page = 4 cards (Brand · Direction · Keywords · Competitor) each opening one dialog; no social; keywords max 15
- [x] 4) Mention rate = same SVG, one rect per engine in its stored colour; Position = number + h-11 rows
- [x] 5) Design gallery = live h-60 home previews + Customize (Colors light/dark, Fonts, Corners, Shadow, Spacing, Alignment, unsaved bar) saved to the live blog
- [x] 6) Competitor removed from General settings and from the Overview chart

## November 9 (11:20) — ABSOLUTE HARD LOCK: MailCheap assembly only, cloud quotas
- [x] 1) Campaign list = MailCheap table-card (Name · Status · Keywords · Content · Updated · ⋯), names never underlined, then frozen
- [x] 2) Campaign detail = settings menu (Brand · Direction · Keywords cards), no wizard; Ready = name + description ≥40 + ≥3 keywords + ≥1 country
- [x] 3) After questionnaire: server bootstrap (scrape site → campaign draft → keywords + article titles), free; runs once per website when the workspace opens
- [x] 4) Hosted blog: real logo, featured images on home, subscribe success band remembered on this browser, tags saved/shown/filterable (checked live on usewok11)
- [x] 5) Featured image + editor images = file picker upload, never a URL field
- [x] 6) Brand Studio Articles · Posts · Directories = segmented control; idea rows open "Generate this article?" dialog
- [x] 7) Create = Type → Format → campaign picker (Ready only) + optional angle → Generate; no create questionnaire
- [x] 8) Keywords job (qwen3.7-flash, market-aware, skeletons while pending, Refresh); automatic mode tops up to 20–35
- [x] 9) Auto article titles after bootstrap (idea rows, loading table-card)
- [x] 10) Article settings page saved per website and used by every generation; style previews capped at 3/month atomically
- [ ] 10b) Scheduled generation on publishing days ("Keep publishing on schedule") — needs a scheduled job; setting is saved but nothing runs on those days yet
- [ ] 10c) Style preset "Example image" upload — not built (the image generator here only takes a text prompt)
- [x] 11) AEO = 9 pass/fail checks, no score; BlogPosting (author/publisher/image) + Organization JSON-LD
- [ ] 12) Workspace menu: AI credits + articles in one cell — blocked: the spec text stops after "Inside the checked website row (same case):"

## November 9 (07:06) — HARD PASS: Overview competitor chart, silent credits ×4/3, Growth images, Campaign rebuild
- [x] 1) Overview second chart = "You vs competitor" (You ink, competitor gray, Add competitor empty state); one competitor per website (Overview, Settings, Campaign setup) with Replace confirmation
- [x] 2) Credits: every Growth AI debit = base × 4/3 server-side, base + final in the ledger, no UI change
- [x] 3) Growth AI: follow-ups after an image regenerate an image; images saved to private storage and reload with the conversation; deleted with it (live generation not re-run: test account has no AI credits)
- [x] 4) Campaign rebuild: list + Setup (8 one-question screens) · Brief · Content; Create article/post from a campaign; production brief still reachable

## November 8 (21:05) — CAMPAIGNS: multi writing briefs + Brand Studio gate
- [x] Campaigns page = brand info (only central place to edit it) + any number of writing briefs (name, description, keywords ≥3, audience, avoid); free accounts too
- [x] Campaign detail: Brief · Keywords · Ready steps, autosave, live preview, checklist with Fix jumps, duplicate/pause/delete
- [x] Brand Studio: Choose campaign step after format; generation refused without a ready campaign; campaign fields in the writing context; counts per campaign
- [x] Remove email-style columns (Reach/Opens/Clicks); Overview campaign count/rows coherent; mobile card list

## November 8 (19:30) — FINAL HARD PASS: Brand Studio create, hosted blog, chip, visibility cards, notifications, admin credits
- [x] 1) Brand Studio create: one question at a time + live preview panel (right ≥1024px, stacked on mobile); generate → preview becomes hero; rail SEO title/description/slug/featured image/tags + AEO; actions Publish · Copy · Copy Markdown · Back (brief + live preview checked; generation itself not re-run, to keep your article slots)
- [x] 2) Hosted blog home/article one tier up; share row icons; subscribe stores + sends designed welcome email with working unsubscribe link; designed failure messages
- [x] 3) "Published with UseWok" chip: white disc, 14px mark in 20px circle, hover arrow
- [x] 4) AI Visibility Mention rate + Position cards rebuilt (colors unchanged)
- [x] 5) Notification row ⋯: Mark as read/unread, Delete (server)
- [x] 6) Admin AI credits: default 400, editable in admin, same ledger; article quota separate

## November 8 (18:22) — HARD PRODUCT PASS: notifications, admin, Growth menus, Brand Studio, hosted blog
- [x] A) Sidebar Notifications item + separator + popover (empty/list, unread dot, click marks read)
- [x] A2) Admin can create / schedule / disable notifications
- [x] B) Admin cleanup: remove duplicate/dead panels, keep data
- [x] C) Growth AI Auto/Effort/credits menu opens up, MailCheap chrome
- [x] D) Brand Studio header View blog + Add + ⋯; per-row ⋯ (Edit, Duplicate, Publish/Unpublish, Copy link, Delete)
- [x] E) No old questionnaire anywhere
- [x] F) First-run blog setup redesign + accent swatches; Save completes task #1, lands on Articles
- [x] G) Design gallery layout (grid, h-60 preview, tone dots, Customize, ring)
- [x] H) Hosted blog: Visit site, share, subscribe, end CTA, footer RSS/llms.txt/Published with UseWok (checked on a temporary blog, deleted)
- [ ] H2) {slug}.usewok.com live — blocked: needs your go-ahead for a wildcard usewok.com DNS/hosting change

## November 8 (15:47) — HARD FIX: credits ≠ article quota + Growth AI regressions
- [x] 0) Two wallets: Brand Studio uses the plan's article/post slots ("Articles left: 30/30"), never AI credits; failed generation gives the slot back; AI credits reserved before each Growth AI call (concurrent requests refused)
- [x] 1) Ask ↔ Create: editor card position/size identical in every frame sampled (home and thread)
- [x] 2) Create chin always shown in Create (below card on home, above in thread), X 6px beside the pill, centred
- [x] 3) Ask + plus alone: no grey; grey only with tags or Create; home plus opens down, thread up; panel painted into the band
- [x] 4) ⋯ menu: Mode, Effort, Credits (2 decimals), no model
- [x] 5) Re-click Growth AI = New chat; UseWok mark on home; thread +10px; Auto hidden on phones only

## November 8 (15:13) — STRICT CORRECTIVE: Brand Studio pixel + create flow + composer + credits
- [x] 0) Brand Studio tables: black column titles (14px/500/40px checked), header block, plus/ellipsis/search icons only
- [x] 1) Add → Article/Post tiles → second tile modal (4 article formats, 2 post formats)
- [x] 2) Full-page brief (sidebar folded), 5 questions as chips, Generate streams the article, then SEO + AEO score rail (live comparison article checked, test drafts deleted)
- [x] 3) Growth home composer: plus opens down, Create chip + X at the bottom, Ask gray top-only, tags as chips, 250ms sync, editor never moves (in a thread the menu flips up when there is no room below)
- [x] 4) charge = max(0.05, round(cost/0.01, 2)); hard stop before the call (Growth AI). ⋯ menu corrected on Nov 8 15:47

## November 8 — Growth AI memory, costs and STRICT CORRECTIVE brief
- [x] Removed the background "analyze" call (cause of "stream ended before completion"); live client memory (name, URL, exact score, mention rates, missed prompts, pack) in context; history capped at 6 messages; prompt-cache session per conversation; one free retry when the provider reports an unbilled failure
- [x] Credits checked against the provider's own records: exact cost, no minimum
- [x] Create band around white editor, Ask+plus band, plus panel opens upward, Create chip + X back to Ask
- [x] Workspace menu AI credits meter (live, $0); in-chat credits removed; History/New chat ghost on the title row
- [x] Thread +20px; Copy 14px + ⋯ with Mode/Effort/Model/exact Credits
- [x] Save button keeps its size while saving (14px spinner, lighter); pages +2px; AI Visibility labels on one baseline

## November 8 — HARD PIXEL LOCK brief (demo, Overview, AI Visibility, Settings, Brand Studio)
- [x] 1) Demo: daily posts history feeds Posts per day (bars, hover, totals, previous period, range changes) and the Posts figure
- [x] 2) Overview small chart: current bars dark over previous-period bars, hover tooltip; tall chart untouched (AI Visibility)
- [x] 3) AI Visibility: Mention rate + Position rebuilt in black/grey only, equal columns, fixed 20×20 logos
- [x] 4) Settings tiles: +8px total width, same height
- [x] 5) Brand Studio: Add button + ⋯ menu (Publishing settings, Export, Help), status chip menu, checkbox table, plain empty states, tile Add dialog; not-started slots hidden so new workspaces start at 0/0/0
- [ ] "Add directories": no directory creation flow exists, so Directories has no Add button (needs a decision on what adding a directory should do)

## November 7 — sign-in, questionnaire and footer brief
- [x] Sign-in/code screens, questionnaire and site footer restyled; footer keeps admin-edited links, badge, social icons and © line; sun/moon toggle checked light/dark on desktop/mobile.
- [x] Footer creator chip shows Antoine's photo and links to x.com/antoinevalton_.

## November 7 — Crisp welcome once, from UseWok
- [x] Welcome is posted once per account into the real conversation as "UseWok" with the logo; never re-sent (server flag). Local greeting only while not connected.
- [ ] Crisp keys saved, but Crisp rejects them (401 invalid_session): needs a production plugin token installed on the UseWok website. Antoine's reply avatar = his Crisp operator profile photo (set in Crisp).

## November 7 — HARD CORRECTIVE PASS brief
- [x] 0) "Campaigns" plural (rail, list title, Overview heading, Settings tile), rail divider equal spacing, Settings cards +8px each side only
- [x] 1) Collapsed-rail hover peek + chevron pin; workspace/account menus hold it open then restore (browser-checked)
- [x] 2) Light/Dark/System theme menu in workspace (unchanged) and footer
- [x] 3) Footer rebuilt to the brief's structure: badge, YouTube/X icons and emoji line removed; © UseWok; admin-edited link columns kept
- [x] 4) Sign-in / code / questionnaire (done in earlier pass)
- [x] 5) Article body edited visually (no Markdown box), publish window fixed width, Google preview with company logo and green URL

## November 6 — finish workspace reference corrections
- [x] Self-hosted Geist/Newsreader; authenticated workspace and sign-in font read-back, white illustrative workspace, selector menu and exact zero-delta rail icon coordinates checked.
- [x] Preserved shared free/paid sections with honest zero/unknown metrics; finished engine/position rows and empty table headers. Actual paid account and controlled empty-data views checked; no entitlements/calculations changed.
- [x] Edited brand survives delayed metadata; Other requires and saves region, one active competitor with historical archive. Controlled authenticated four-step flow tests Back, failed save/retry and final values; no real customer questionnaire overwritten.
- [x] Private server-issued Crisp handles; actual owner RPC returns stable opaque handle and direct table reads denied. Real Crisp opens with exact local welcome; no visitor message or persisted operator message fabricated. Account-switch/reset and ongoing-conversation behavior tested.
- [x] Desktop/mobile/light/dark captures, selector, prompt search and zero horizontal overflow checked; preserved campaign content, billing and frozen index.html.
- [ ] Crisp inbox-persisted automatic welcome — requires Crisp native Message Trigger configuration (Mini/Essentials/Plus); no Crisp administrative connection available. Current exact greeting is local only. Two-account live Crisp-browser switch not exercised; account-scoped database isolation and reset tests cover the application boundary.

## November 6 — apply supplied interface plan
- [x] Removed shared button shrink/global transition override; customer dialogs/menus/calendars share restrained motion and theme-switch transitions are suppressed.
- [x] Account menu tightened 1px; Growth AI verified with no opaque before-layer and only 12px/4px blur; Work hidden from navigation, direct route still loads.
- [x] Mentions use checked-answer rates and share-of-mentions; position uses only measured ranks. Unknown ranks never count as later. Prompt grouping retains sequential checks; actual 20-prompt window is stable at 960×740.
- [x] Brand Studio unifies selected-client real deliveries with cumulative dated activity and existing read-only reader; creation reduced to a prompt dialog. Actual Firenum: 19 article records (18 pack articles + long-term SEO), 18 posts, 33 directories; images and full article text read back. No production records modified.
- [x] Cheaper-only helper/adapter audit and 29 focused tests passed; actual customer desktop/mobile/light/dark checked with no final runtime errors and automatic build OK. No paid text/image generation, external agent execution, publication or customer draft writes exercised in this task.

## November 6 — Firenum reconciliation
- [x] Matched 19 article headings and Notion URLs without rewriting content; preserved seven extras outside customer Growth tracking. Seven posts reconciled as submitted on staff completion confirmation, not falsely published; individual URL pairing remains unverified.
- [x] Firenum completed with database timestamp read-back; no retroactive client approval recorded. Completed orders skip the initial approval question; 12 focused tests pass.
- [x] Actual authorized Firenum customer session shows Articles 18/18, Posts 18/18, Directories 33/33, Long-term SEO 1/1; no extras or approval request. Screenshots captured.
- [x] Overview now reads recorded completion and shows Completed in the actual Firenum session; 15 focused tests pass and automatic build OK. Seven per-post URL associations remain blocked by missing exact identity in Notion; no guessed URLs assigned.

## November 6 — delegated publication and isolated client blogs
- [x] Protected delivery status/URLs from synchronization regression; require current version for protected edits/new publication reports and public URL read-back. Replayed submissions are no-ops. Disabled timed Review approvals in installed database; 23 focused tests pass including rollback-only live RPC checks.
- [x] Actual approval trigger enqueues deliverable/version-specific Operator-only outbox events; dispatcher rechecks current approval and sends complete content. External Operator execution remains unverified; no live customer publications were sent.
- [x] Added version/platform-unique Studio directives and signed current-version callbacks to Publishing Control. Authenticated dry-run returned ready:true for Medium. Callback without signature is 401; unknown blog is 404. UI destinations and Publish button checked; exact platform publication not exercised.
- [x] Added isolated owner/workspace public blog renderer with sitemap/RSS/schema and same-client links; preserved existing main-domain URLs. Technical endpoint stays noindex until authenticated hosting proxy is configured.
- [ ] Activate actual blog serving — hosting proxy/routing/HTTPS and CLIENT_BLOG_PROXY_TOKEN required. Publishing Control dry-run did not echo the supplied client blog destination; blog publication stays blocked to prevent main-blog fallback. Custom-domain DNS target cannot be invented.
- [ ] Finish external end-to-end publication/index monitoring — actual Medium/Hashnode/social account execution and blog destination support require Publishing Control confirmation; Search Console per-blog verified properties and Reach unavailable. Quota allocation remains user-deferred.

## November 6 — Cheaper Inference and Brand Studio
- [x] Audited runtime functions: all identified model calls use Cheaper Inference, no Lovable inference/fallback remains. Retained models; authenticated text, landscape image and Responses calls returned 200. External agents receive exclusive provider policy; their own execution cannot be verified from this app.
- [x] Removed precise model names from customer engine labels; recorded response IDs now reach Brand Studio.
- [x] Added Brand Studio after Growth AI with separate Articles / Posts / Directories, Cloud drafts, five-step article creation, shorter Posts and persistent reader/copy/export controls. Authenticated real article generation, refresh persistence, sidebar close/return and mobile layout checked.
- [x] New-account-only 15-title suggestion rules and one-time batch implemented; existing account returned zero suggestions. Rule tests pass; real new-account generation not exercised. Free drafts are brand-scoped and never fill paid pack slots.
- [ ] Configure Studio quota allocation — deferred business decision; no purchased Operator units consumed or monthly allowance invented.
- [ ] Activate real publishing: delegated Publishing Control contract now verified in dry-run; actual platform publication and client-blog routing remain unverified. Public blogs require hosting/HTTPS; name reservation alone never claims publication. Reach is unavailable.
- [x] Verified 22 focused tests and lint (zero errors, three existing warnings); latest automatic build OK. Unconnected publish returns 409 with honest error. Provider errors are surfaced, not silently replaced; failed visibility batches stop further calls.
- [ ] Frozen index.html badge loader can throw MutationObserver on private pages; source located in loadBadges, but no frozen-file modification authorized. Exact prompt-response modal parity and public publishing remain unverified.

## November 6 — sitemap network build failure
- [x] Deployment diagnostics confirm the reported network failure; it does not reproduce now in Node/Bun/curl. SEO hooks now use Bun consistently with postbuild, preserving bounded retries and strict verification. Safe nested transport diagnostics reproduced failing then passing; 54 SEO tests pass, live generator succeeds with all 159 URLs HTTP 200, latest automatic build OK. Original hosted failure cannot be confirmed fixed without a new deployment.

## November 6 — blog publication rejection
- [x] Removed unconditional EDITOR_REVIEW_REQUIRED from trusted client-article publication; reuse existing revision-checked publisher after saving, preserving duplicate receipts and permissions. Publishing Control key has admin:blog:publish; similarly named Publishing delivery key does not.
- [ ] Publish the reported Article 13 — no matching title/slug found; exact article URL or slug required. No unidentified client article changed.

## November 6 — workspace refinements
- [x] Image effects and rectangular loading frames; three-second Thinking lead-in, immediate parallel image execution and text below, click-to-toggle preview. Real authenticated image + two text tips returned 200 and displayed; temporary test chat removed. Three-image timing/order verified with controlled network responses, without three billed images.
- [x] Fixed composer verified before/after scrolling; muted placeholder remains unchanged during recording, file chips cleaned, Thinking retains its own pending state. Voice state verified with controlled recognition; actual dictation quality not re-tested.
- [x] Pointer-indexed kanban skeleton reacts in 80ms; bottom and same-column reorder verified in browser and focused tests. Repeated saved recommendations deduplicated.
- [x] Overview comparison now uses only in-range measurements, with responsive bucket density instead of repeating stale scores. Calendar tested both directions between pages (5/1/6 measured bars for 30d/24h/90d demonstration ranges); phone framing checked. AI Visibility reuses Campaign surface/typography/row rhythm; Gemini asset verified from main host.
- [x] Profile menu and theme flyout typography/geometry aligned with the reference, existing actions retained; desktop/mobile/dark screenshots checked. No pixel-perfect equality claim because the reference includes different actions/content. Nine focused tests pass, lint has no errors; automatic build OK.

## November 6 — image loading
- [x] Supplied image design retained, completion tied to actual image load; three intent tests pass. Authenticated GPT Image 2 returned a real image. Browser-controlled parallel three-image/text flow confirms Thinking, image slots and text below; same 35-second reproduction no longer falsely announces completion. Live combined chat generation not exercised; automatic build OK.

## November 5 — enforce client review
- [ ] Cloud-saved post-purchase choice, no premature auto-approval, seven-day fallback; Settings permits only review → automatic after launch.
- [ ] Communicate automatic scheduling to Operator through the existing internal workflow and verify targeted rules.
- [ ] Repair affected existing client — identify the exact workspace before changing existing content or mode.

## November 3 — Publishing Control publication
- [x] Publishing Control administrative key has explicit blog rights; deployed atomic revision-checked publication with attributed agent authorization, not fabricated human review. Real temporary-key draft → publish → read-back → browser → idempotent retry → unpublish verified; test key revoked. Existing client content unchanged. Publishing Control's own external interface was not exercised.

## November 2 — definitive pricing and directory
- [x] Growth $89/$129, All-in $199/$299, Bundle $349/$499 on landing, onboarding (keeps chosen pack), workspace plans, billing and Stripe (name only); upgrades 110/150/260. Pre-cutover paid workspaces keep old prices. Tests pass, checkout/upgrade deployed.
- [x] Directory index and product pages redesigned.
- [ ] Notion link for the AI Visibility Checklist arrow — waiting for the link.
- [ ] Delivered quantities in the pack catalog (articles/mentions) — publishing a new revision re-syncs active orders, which would change existing clients; needs a scoped approach first.
- [ ] Free-account urgency lever — needs an honest mechanism chosen by the user.

## November 2 — sitemap build timeout
- [x] Shared bounded retries cover source/page/body timeouts without stale or partial output; 57 targeted tests pass. Actual prebuild sitemap generator succeeds (131 live HTTP 200 URLs + 25 restored pages pending postbuild checks); latest automatic checks build OK. Full hosted production rebuild not rerun here.

## November 2 — main domain only
- [x] Restore 25 previously published client articles on usewok.com/blog/<slug>; seven checked Featured articles appear in the blog, eighteen unchecked remain direct-link only. Exact content/flags/dates preserved, prior draft/read copy untouched; 30 tests pass and browser flow verified.
- [x] Use usewok.com/docs for documentation, Help, referral rules, footer and editor; public blog navigation stays on the main host. External client links unchanged.
- [x] Subdomain publication records stay inactive; their previously published articles now live on the root domain. Existing 162 root articles preserved. Documentation and blog verified; automatic checks build OK.
- [ ] Disconnect hosting subdomains — no removal tool is available; user must remove them under Project Settings → Domains, keeping usewok.com. Source changes also await publication.

## November 1 — editorial integrity and URL inventory
- [x] Audit current articles, exact broken URLs, HTTP redirects, badges/footer and indexed evidence; inventory is in docs/editorial-seo-audit-2026-11-01.md.
- [x] Admin-only production fields, server publish guards and revision-bound human review, topic warnings, static SEO fields, forced client sponsorship; blog-agent/feeds deployed and read back.
- [x] Audited deletion of empty sans-titre and its exact alias; article-17 and nine instruction-bearing articles retained as drafts. Nine cleaned, no factual prose rewritten; no other articles deleted.
- [x] Same generators: 131 main-sitemap URLs, 55 private entries, four variants, 135 public article documents, zero failures; 55 tests pass. Authenticated editor/publish/readback and three screen sizes checked.
- [x] Exact current totals and evidence limits documented: 186 rows / 50 drafts / 110 main articles / 25 client articles / one read copy; Google whole-site indexed count remains unknown.
- [ ] Publish generated corrections and run live validation — explicit publication approval required; live sitemap still has 141 old URLs.
- [ ] Restore direct serving and real HTTP redirects/statuses — hosting configuration outside available source controls; 25 client URLs on seven hosts still 302.
- [ ] Complete facts/link/image review and republish ten retained drafts — human editorial verification required.

## November 1 — commercial link policy and publishability
- [x] Official Google guidance verified: sponsored qualifies paid outbound links, not page indexability; customer ranking credit may be discounted. Directory links unchanged: authoritative paid-vs-editorial classification is not stored, so no blanket conversion.
- [x] Stored sponsored mode and scoped client hosts backfilled for identified client promotion, preserving UseWok editorial bodies/titles/URLs; admin editor and agent/API creation choices persist. blog-agent deployed; private auth unchanged.
- [x] Public article links retain normal hrefs without nofollow, including intros; independent editorial sources/navigation stay ordinary. Invitation nofollow removed, private noindex and read/import excluded copies retained.
- [x] Generated HTML: 146 public articles including client subdomains, 141 sitemap URLs, 55 private entries, 0 technical failures. Real admin Sponsored/Dofollow save/reload, public client 4 sponsored links with index,follow verified; temporary drafts removed. Postbuild gate checks future link regressions and refuses stale source data. Full-document metadata in article bodies no longer adds a second canonical/noindex; read/import unchanged.
- [ ] Publish public-rendering corrections and confirm live article rels — waiting for explicit publication request.
- [ ] Review unsupported /methodology, /evidence, /fairness references — real supporting material or exact replacement approval required; empty sans-titre was selectively removed with audit.
- [ ] Restore direct client-subdomain serving: live audit shows 26 client article URLs HTTP 302 to the main host; domain settings confirm nanofile.usewok.com redirects_to usewok.com. Hosting change needed, no router/URL/data rewrites authorized; read noindex is intentional. Only one real public article had duplicate canonical (/blog/saas-ai-citation-strategy), corrected in generated HTML.

## November 1 — clean indexing
- [x] Live domain primary verified; selected https://usewok.com/ property: homepage indexed, sitemap 141 URLs/0 errors, recent article discovered/not indexed, CardJar historical Oct 20 noindex.
- [x] Generate static noindex HTML for 55 actual private/account entry routes; early dynamic-private guard, unchanged auth/design/routes/index.html. Missing-page rendered noindex verified; hosting’s unknown-path HTTP 200 fallback remains a platform limitation (no custom 404/redirect headers configured).
- [x] New source-backed pages require postbuild verification instead of being lost on old-deployment 404; validate crawlable index links, aliases/query canonicals and readable private noindex. Public directory loading/errors no longer emit temporary noindex.
- [x] 28 regression tests pass; same publication generators: 141 public URLs, 55 private entries, 4 aliases, 0 failures. Live public URLs/7 variants pass, 55 private entries still await deployment. Browser CardJar loading/read-back, login and missing page verified; automatic build OK. No full bundle rebuild claimed.
- [ ] Deploy the source corrections and rerun live private-entry validation — waits for explicit publish request/approval; do not resubmit unchanged sitemap or claim indexation.

## Production SEO only
- [x] Audited 141 live main-host URLs: all HTTP 200, no redirects/noindex/robots blocks; homepage lacks static canonical in last published version.
- [x] Repaired existing sitemap/head infrastructure only; frozen index.html, routes, content/design, pricing and database unchanged.
- [x] Strict validator + postbuild gate added; 141 preview URLs pass, 18 SEO tests and 10 import tests pass; automatic checks build OK.
- [x] Full production rebuild completed: build OK, postbuild SEO validation passed (141 URLs checked, 0 failures); homepage static canonical present in dist. Publishing is required for the live homepage to receive its canonical.

## Current request verification
- [x] Free creation and switching read back on requesting account without blank tabs/checkout; three-total limit verified; temporary site removed.
- [x] Five free quests tested; pre-signup publication choice seeds saved Campaign without overwriting explicit direction.
- [x] Completion reports gated on purchased quantities and actual evidence, deployed; no live completion email sent during tests.

## October 31 corrections
- [x] Restore the conventional add-workspace dialog; Campaign has four questions and three animated choices, files/specifications and a spacious review.
- [x] Repair file eligibility, storage-backed review and server-derived attachment snapshots; polish uploader.
- [ ] Verify real Campaign upload/read-back: requesting account has no paid, unlocked workspace; do not alter another customer's work to test.
- [x] Edit footer columns, labels, URLs and ordering; real admin save/reload verified.
- [x] Landing: Compare, shared desktop/tablet/phone workspace illustrations with isolated example data; no sidebar underlines.
- [x] Overview: external titles, reversible heading arrows, spacing and matching skeletons; loaded page checked.
- [x] Remove locked extras promotion; preserve genuine pack entitlements.
- [x] Prominent /admin/mcp; OAuth token exchange, 16-tool catalog and real documentation read verified. Existing services unchanged.
- [x] Targeted tests: 19 passed; browser Campaign and landing checked at desktop/mobile/tablet, no horizontal overflow.

1. [x] Graphique : courbe naturelle (spline), barres adoucies
2. [x] Campaign Build : 1 question par page + pager, visuels refaits (minimal, Calm, Soft mention), Review numéroté
3. [x] Validation Campaign → modal « Start work now? » ; même modal unifiée dans Overview et le minuteur
4. [x] Écrasement au clic Billing/Account/switcher supprimé (sidebar + topbar)
5. [x] Settings : colonne resserrée (900px), pages internes centrées et nettoyées
6. [x] Liens externes gardés (plus d'about:blank sur les ouvertures)
7. [x] Ancienne promotion extras Free/Growth supprimée à la demande suivante ; seuls les extras inclus restent.
8. [x] Logo General : sync automatique avec le logo entreprise (Remove → retour au logo entreprise)
9. [x] Free : «Chart accent» visible (préférences sur l'appareil)
10. [x] Skeletons : boot sans double skeleton, loader public sans carrés (sign-in)
11. [x] Capture referral optimisée (pas de réécriture, codes ≥ 3 caractères)

## 31 oct (suite) — ouverts
- [x] Graphique Overview taille d’origine + Up next pleine largeur
- [x] Retirer DataFast/YouTube des packs inférieurs (rien d’autre)
- [x] Icônes des 4 boutons sidebar + couleurs sidebar d'origine
- [x] Logos plateformes des contenus planifiés/articles ; free identique avec %
- [x] Campaign : visuels retravaillés, mouvement réduit ; Files via modal d'upload logo (logo + image de présentation)
- [x] Landing : téléphone/tablette d'origine, contenu DataFast, téléphone en Work 3 boutons, retirer mini tablette

## 31 oct (fin)
- [x] Fenêtre Start work avec visuel partout (Campaign, Overview, horloge)
- [x] Validate campaign = sauvegarde + retour à Campaign, jamais de lancement
- [x] Build : clic sur une réponse → question suivante ; Review sans rayures/lignes
- [x] Fenêtre d'ajout d'image plus compacte ; cartes Settings légèrement plus fines
- [x] Upgrade/rachat : page Stripe plein écran
- [x] MCP : erreurs explicites, alias, slug depuis titre, publication par slug ; edit/read-back vérifié

## 31 oct (après-midi)
- [x] Overview : clic sur « Recent activity » déplie la liste au lieu d'ouvrir Work
- [x] Get started : toutes les quêtes réalisables par un compte gratuit
- [x] Lenteur : Stripe chargé au paiement, badges retirés dans l’espace client
- [x] Settings : « Change payment method » ouvre Stripe dans l’onglet (plus d’about:blank)
- [x] Upgrade Stripe : prix plein affiché + réduction automatique non modifiable
- [x] Campaign lancée : logo/image de présentation modifiables, plus de validation
- [ ] Main objective : rétablir la fenêtre d'ajout de workspace « Be more visible »
- [x] Thème : le choix ne ferme pas les menus compte/thème
- [x] API automatisation : codes d’erreur explicites, retryable, request_id

## 31 oct (soir)
- [x] Footer : aucun soulignement au survol/clic
- [x] Suppression du compte : le champ du code reste actif (codes 6 ou 8 chiffres)
- [x] Logo absent : initiale de la marque au lieu du globe générique
- [x] Animations de pression fluides
- [x] usewok.com/mcp : accès par code + agent documentation complet (mot de passe vérifié côté serveur uniquement)
- [x] Changement de visuel/couleur du graphique non enregistré
- [x] Interface : téléphone, tablette, grand écran vérifiés (aucun débordement)
- [x] Skeleton six cartes supprimé ; entrée dans l'espace = skeleton Overview

## 31 oct (fin d'après-midi)
- [x] Changement de site sans rechargement (plus de page blanche)
- [x] 5 quêtes : Campaign, ressources, Work, Overview, Referral
- [x] Question onboarding « What should we publish first for you? »
- [x] Email de bilan de fin de campagne (une fois par commande)
- [x] Ajout de site gratuit (3 max, tout pack), plus de page de paiement
- [x] Build de publication vérifié

## Nov 3 requests (open)
- [x] Spotlight slots top/bottom on small screens, always visible, click = buy
- [x] Full brand brief + questionnaire style answers passed to agents
- [x] Workspace "See everything included" expands only that pack
- [x] Directory redesign: fixed footer, dedicated submit form (headline, description, category picker, best for...), own pricing page, no blog/directory/usewok nav links, Affiliate-style "UseWok | Directory" header, no underlines
- [x] Directory accounts (sign-in required), profile/settings, claim email, claim via UseWok workspace email
- [x] Paid UseWok pack unlocks free directory listing automatically
- [x] Tiers: $9 = 1 dofollow, $29 = 3 dofollow, $59 = more + verified badge + top row
- [x] Saved card one-click directory purchase, else full-screen Stripe

## November 7 — product pass (assemble existing chrome)
- [x] Pages +4px lower; Settings visuals reverted, width-only.
- [x] Save spinner in the unsaved bar; designed toasts on failure.
- [x] Replace every native confirm/alert/prompt with designed dialogs.
- [x] Crisp mounts once, no flicker between pages.
- [x] Mobile account menu width; theme submenu side-docked; sidebar auto-collapses only on article preview.
- [x] AI Visibility: mention rate as vertical bars, stronger position card.
- [x] Brand Studio: Articles | Posts | Directories (no All, no chart), Contacts-style lists, create chooser, empty states.
- [x] Article preview/editor with SEO + AEO tabs; designed publish modal with SERP preview; blog name from company name.

## November 7 — Brand Studio writing failure
- [x] Text requests to Cheaper Inference now stream (non-streamed long requests stalled 120s+); post output budget raised for reasoning; loose SEO fields normalized. Authenticated post (11s) and article (21s) generated; test drafts deleted.

## November 7 — Auth + onboarding + site footer brief
- [x] Sign-in and code screens: logo header, enter motion, "Enter the code sent to", 000000 code field, Sign in, Use another email / Send a new code (60s wait); preview rail shows the six real pages. Checked desktop + mobile with the code request intercepted; a real code email/sign-in and dark mode not exercised.
- [x] Questionnaire chrome (back hidden on step 1, scaled progress, radio choices, live-logo website field, Create my workspace) with the same four UseWok questions. Walked all steps desktop + mobile with saving intercepted; final workspace creation not exercised.
- [x] Right preview: real UseWok rail pages only (sign-in preview).
- [ ] Site footer (Antoine Valton chip → x.com/usewok_, theme icon-in) on all public pages; landing body untouched.

## November 9 — Hard pass (Overview competitor · credits · Growth images · Campaign home)
- [x] Credits: every Growth AI debit = base × 4/3 server-side, UI unchanged
- [x] Overview second chart: You vs competitor (one tracked competitor per website)
- [ ] (blocked: no AI credits on the test account to verify) Growth AI: image follow-ups ("une autre", "mieux", "another") + images saved and restored after refresh
- [x] Campaign rebuild: list, Setup · Brief · Content steps, Brand Studio create scoped to a campaign

## November 9 — Absolute lock pass (MailCheap assembly)
- [x] Overview chart 2: Emails card geometry, empty note only when no competitor or all-zero period
- [x] Campaign list frozen (Keywords/Content/Updated), MailCheap ⋯ menu, designed "Delete campaign?", no underlines
- [x] Campaign Setup = 7 onboarding screens (exact copy); Brief = Write card + sticky preview; Content = max-w-2xl Review checklist + Start writing rows
- [x] AI Visibility: Mention rate = Overview plot (auto-scale 25 steps); Position = list rows

## November 9 — Evening fixes
- [x] Blogs on UseWok addresses show "not verified"/"Unknown blog": hosted addresses online immediately
- [x] AI Visibility: engine rows aligned with Position rows; remove "Consistently cited first" sentence
- [x] Phone: checklist usable; Articles/Posts counter always visible with its own skeleton
- [x] Brand Studio: Add button back → blank editor directly, free live AEO checks
- [x] Articles/Posts/Directories: selected tab white
- [x] Settings tiles slightly narrower (width only)
- [x] Affiliate payouts MailCheap-style: 60-day hold, monthly batch on the 1st from $50, refunds/disputes/clawbacks automatic, admin Affiliates page (Stripe reserve figure, Wise batch CSV, mark sent with reference)
- [x] Dark mode: footer name chip readable
- [x] Stripe opens in a new tab
- [x] Crisp: no duplicate automatic greeting

## November 11 (19:27) — Article generation & settings pass
- [x] Free automatic logos (cached) on every featured image: client + compared/listed tools
- [x] Article style / Internal links as single field + dialog
- [x] Featured image: 3 verbatim designs with 2 references each, saved choice used at generation
- [x] Settings audit: keyword instructions now used; unwired options labelled honestly
- [x] First theme renamed "Essential"
- [x] AEO: requirements in writer prompt, real re-check + one repair pass
- [ ] Custom domain persistence audit (not started)
- [ ] Publish Article / Medium modals restore (not started — need the reference of the "previous" modal)
- [ ] End-to-end paid generation test (needs an article slot)

## November 12 (07:43)
- [x] Article master prompt replaced by V4 (verbatim) + one test article on admin account
- [x] Articles publish straight to the blog (no window)
- [x] Posts share window: customer connects own X / LinkedIn / Mastodon, one-click publish, disconnect in Settings
- [ ] X and LinkedIn: blocked until the owner creates the UseWok developer apps (one time) and links them
- [ ] Custom domain durable save (not started)

## November 12 (08:29)
- [x] Questionnaire URL auto-fills the first campaign (name, language, slogan, SEO + long description, audience, competitors, keywords) with Qwen 3.7 Flash
- [x] Campaign preview: logo no longer hidden by the brand image, more air
- [x] AI Visibility score board fits the card; 3+ brands two per line, you bottom-left
- [x] Editor: no floating unsaved bar; live article Unpublish → Save → View in blog; leave dialog kept
- [x] Posts: no Editor/Preview switch, edit in place
- [x] Blog article: cover aligned, text a little wider, airier spacing, smaller FAQ; readability rule in the context block (master prompt untouched)
- [x] Articles on Gemini 3.8 Flash (thinking high), repair pass thinking medium
- [ ] Google Search grounding for articles: Cheaper Inference has none for Gemini; the Google key is out of quota

## November 12 (09:37) — four surfaces
- [x] Settings index: pasted cards (40px icon, 16px padding, two columns in 48rem), Design card + ⋯ Blog settings show the active look's three discs
- [x] Theme gallery: each look drawn in its own tokens, hover lift + discs spread, check + Customize only on the selected look
- [x] Eight looks with distinct light and dark faces; Appearance Auto/Light/Dark in Customize drives blog + preview
- [x] Campaign editor: three-column sticky top bar (labels unchanged)
- [x] Crisp follows the workspace theme while closed (CRISP_READY_TRIGGER)

## November 12 (10:54)
- [x] Phone: no more about:blank pages (sign-in, questionnaire, workspace, invitation code)
- [x] Phone layout: campaign editor, AI Visibility, competitors with progress bars, every workspace page
- [x] Remove Custom Blog admin page; keep Client Studio (admin generates, client publishes)
- [x] Client Studio: dead-simple directory URL API usable by any chatbot
- [x] In-article images: 9 specialized modules + universal quality contract (themes and cover prompts untouched)

## November 12 (11:46) — premium articles + image repair
- [x] Article writing on Gemini 4 Carbon medium (posts and repair pass unchanged)
- [x] Master prompt V5 (owner-authorized rewrite, no conflicts with app format; 2–3 tables, FAQ 2–3)
- [x] Code checks after writing (tables, H1, emoji headings, FAQ count, long paragraphs, banned phrases, placeholders, truncation) + bounded repair
- [x] Image pipeline: cover in its own job, images one at a time, bounded retries, publish only when all images ready, "Add missing images"
- [x] Carbon writing no longer cut by the provider (complete response instead of stream, heartbeat)
- [ ] Wallet: each image needs ~$1.7 free on Cheaper Inference at the moment it starts (blocked on top-up by owner)

## November 12 (14:05) — Universal Editorial Excellence V5 + directory engine
- [x] Writer prompt = owner file Phases 1–8 + final standard word for word (FAQ two by default, within 0–3)
- [x] Independent review: owner 100-point rubric, code-recomputed totals, category minimums, hard rejections, one bounded revision
- [x] Order: write → code checks → review/revision → cover → body images → publish only if review passed and images ready
- [x] Phase 11 code checks added (repeated paragraphs, missing image address, two dates, heading jumps, unapproved links)
- [x] 71 directory sign-in secrets stored under the exact names given
- [x] Real logo for every directory in each client's list and in Client Studio (stored icons, name first)
- [x] Directory sign-in rule: {client}@usewok.com + directory password; Clapstorm/WebCatalog manual; 19 obsolete per-directory email secrets removed
- [ ] Directory engine copy + 40-directory import (engine source received; blocked: usewok-annuaires-2026-11-12.json and BROWSER_USE_API_KEY)
- [ ] Create with AI (posts), post editor = article editor, invite allowances, "Your post is live" (wait for the directory files to do the brief in one pass)
- [ ] Wallet: images need ~$1.7 free on Cheaper Inference (owner top-up)

## November 12 (15:32)
- [x] Renderly: 20 AI credits
- [x] No image theme chosen → black background (Studio dark)
- [x] AI Visibility buyer questions: no copied brand wording, real buyer situations, one spec in at most 4 of 20; Renderly's 20 questions rebuilt (website renderly.video added)
- [x] Two test articles on admin (≤ $0.50 each: $0.46 and $0.34)
- [ ] 18 Renderly articles — waiting for the owner's go
- [ ] Directory engine (blocked: usewok-annuaires-2026-11-12.json and BROWSER_USE_API_KEY)
- [x] Online Notepad: 19 articles + 18 posts synced from the owner's Notion (published links + published texts; directories untouched)

## November 12 (18:35)
- [x] Get started: five steps (campaign, design with Aa tiles, free first article, accounts, affiliate page)
- [x] Article ideas only from AI Visibility questions where the brand is not named
- [x] Buyer questions echo the brand promise humanly; done-for-you platforms never asked as "agency"
- [x] Score: whole-word brand matching, generic names need the domain
- [x] Auth email limit raised to 100/hour (password protection kept)
- [ ] Design page (Settings / Design header, h-60 cards) and shared settings sub-page header from the pasted file

## November 12 (20:11) — Precision editorial repair + accounts look
- [x] Owner "Precision Editorial Quality Repair" added word for word after V5 + 85+ (writer, reviewer, revision); previous version kept restorable
- [x] FAQ contamination fixed at source (writer was told to reuse tracked buyer prompts as FAQ); FAQ optional 0–3
- [x] Settings → Social accounts: one card per network with real logo, status, action
- [x] Get started: accounts row logos (grey → colour), connect buttons; design tile spinner, done design step can't reopen
- [x] Test article (same subject as the 83/100 one) on admin account
- [ ] Pasted file "PASTE THE CLASSES" §2 Design page, §4 auto campaign+titles after signup, §5 news dot/empty notifications/news image paste, §6 Stripe email editable / no landing for sessions / code-only sign-in emails, §7 Posts Create with AI — not started this turn
- [ ] Regression cases B–G of the repair file (only case A tested)

## November 12 (20:30) — PASTE THE CLASSES remaining sections
- [x] §2 Design page: pasted header, h-60 grid only, unsaved bar (look applied on Save); same back header on General and Content approval
- [x] §4 Empty campaign list = article list empty node (automatic first campaign + titles already run by the server bootstrap)
- [x] §5 Red news dot cleared only by opening that news; empty notifications open on Latest news; news image by file, URL or paste
- [x] §6 Sessions never land on the landing page; sign-in emails show the code and the button only opens the code screen
- [ ] §6 Stripe email prefilled AND editable — not possible on Stripe's own payment page (it locks a prefilled email)
- [x] §7 Posts: Create with AI (campaign chooser, one post slot); post editor = article editor

## November 12 (21:25) — Modals, checklist, skeletons, Online Notepad, images, V6
- [x] Social account connection inside an in-app window (no full new page)
- [x] Get started: connecting one network only ticks that network, not the whole step
- [x] Get started: Choose your design stays clickable after done and still lets you pick
- [x] Notification red dot placement
- [x] Notification opening: exact-size skeleton, no flicker
- [x] Custom skeletons on Overview, AI Visibility, Settings, Growth AI, Brand Studio (zero flicker)
- [x] Online Notepad: campaign from his brief, keep his article/post/directory links (no scan, no email)
- [x] Brand Studio: search well placed; selected tab white on grey
- [x] Articles ≥1500 words (images: owner restored the earlier image system on Nov 13)
- [x] V6 layered, live by owner decision Nov 13 (no A/B, rollback = baseline)

## November 13 (08:14) — Scan before titles, V6 live, clarity refinement, competitors per pack
- [x] Scan = 5 buyer questions × ChatGPT, Claude, Gemini (15 answers), Perplexity removed
- [x] Titles: a 15-answer scan runs first when none exists (free and paid), ideas only where the brand is not named
- [x] V6 in production (research via ChatGPT web search, no Perplexity; all campaign competitors)
- [x] Final clarity refinement verbatim, split into writer / reviewer / image layers; images visual-first, one takeaway, few words
- [x] Competitors per pack (free 1, Starter/Foundation 3, Growth 5, All-in 5, Bundle 10); questionnaire 3 suggestions, up to 3; over-limit window asks to remove, never deletes
- [x] One real admin test article + exact cost

## November 13 (08:42) — Images back as before, mobile Studio, SEO limits
- [x] Images: restore the image prompts and placement exactly as before (remove clarity visual layer and visual-first instructions)
- [x] Mobile Brand Studio: article ⋯ menu (Copy HTML…) opens and the page no longer shifts left
- [x] Mobile: tables never overflow (reader and editor)
- [x] Last test article has no images: find why
- [x] SEO title, description and slug never exceed their limits
- [x] Article settings: verify every option reaches generation
- [x] Report the exact cost of the test article

## November 13 (14:13) — Social Posts + notifications
- [x] Notifications: same panel height on both tabs; 0 notifications opens on Latest news without flipping
- [x] Social writer = owner prompt verbatim, gemini-3.8-flash high, Article settings applied, creator voice
- [x] Posts tab renamed Social Posts; header, empty state, Create Social Post composer (4 starting points, article picker, networks, exact cost, confirmation with "Don't ask me again", real progress, results)
- [x] One featured cover per creation in the article cover design, shared by the network drafts
- [ ] Not built (spec phases B/D): Social AI chat assistant, 2 included AI refinements, per-network Review/Publish tabs (publishing reuses the existing window)
- [ ] One real generation test — waits for the owner's go (admin workspace has 0 social posts left)

## November 13 (15:41) — Social Posts chat, blog theme switch, polish
- [x] Social Posts header = Articles geometry (Manage connections modal, Add, ⋯); Status filter always shown so the toolbar never moves
- [x] Add = chat page (Growth AI composer, network chevron, Gemini 2.5 Flash brief, launch widget with quota, Skip, Don't ask again, 3 s thinking, creation page + useful wait rail)
- [x] Blog footer Light/Dark/System switch (same menu as landing)
- [x] Growth AI desktop header line edge to edge
- [x] Founder photos + customer logos kept out of Google Images (CSS backgrounds + Googlebot-Image disallow)
- [ ] Calendar "too small" adjustment — waits for the owner to say which calendar
- [ ] "Theme customisation not working" — waits for the owner's exact symptom
- [ ] First real social post — owner runs it himself

## November 13 (16:26) — One creation system, Growth AI functions, first score
- [x] Add (Articles + Social Posts) = campaign New window: AI question (red = not named, first) / own topic / from an article → format, networks, image, campaign, exact quota → Generate / Launch post
- [x] No creation without quota (Write manually removed); Brand Studio chat removed; "Get more" instead of a dead grey button; Mastodon logo fixed
- [x] Suggestions open Growth AI with a prefilled message; Growth AI Ask/Create rows rewritten; Create answers end with the quota card (Don't ask again · Skip · Launch)
- [x] Sign-up: campaign auto-filled, competitors only from the questionnaire; first 15-answer score starts by itself (all in parallel) with a calculating animation; titles wait for that score
- [ ] Gemini web search — waits for the owner's key

## November 13 (19:08) — Launch widget, creation pages, transitions
- [x] Growth AI widget redesigned: platforms behind a chevron menu, image switch, quota corner pill, no copy of the user's message
- [x] Launch folds the sidebar at once and opens the creation page directly (no list flash, no fake thinking step)
- [x] Post and article creation pages: one shared wait panel (server status, time, real brief, true facts); side checklist removed; titles never reuse the user's message
- [x] Leaving while it writes: row spins without a title in the list and syncs by itself (one real LinkedIn post tested end to end)
- [ ] Article settings pass, shared article/post calendar
- [ ] Starter/Growth/Scale subscriptions with Stripe, one-time packs (Boost, $39 article, $19 scan)
- [ ] Admin revenue / net profit dashboard
