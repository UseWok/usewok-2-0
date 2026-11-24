# AGENTS.md

## Project Context

Base44 app: preserve user code, conventions and request scope.

Read `README.md` for setup and publishing.

## Working Notes

- Admin ops in AdminCockpit; blog-agent writes are drafts until explicit publish; read subdirectory AGENTS.md first.
- Any key holding blog:publish or admin:blog:publish publishes blog-agent articles directly via the atomic server-only revision-checked RPC with attributed agent attestation (owner choice: no human review); write-only keys create drafts, edit live ones in place, and delivery credentials never inherit blog/admin access.
- List accounts only through admin-users; change roles through audited admin_set_user_role, so clients never access auth accounts or editable role rows.
- Keep the public Get started analysis in its own local persistence module, separate from workspace scanning, so one flow never overwrites the other.
- Landing/onboarding share quotes; checkout server-priced.
- Build public onboarding findings only from explicitly measured signals with exact checked denominators, because unknown checks must never become negative claims.
- Onboarding phases sync with history (Back keeps answers).
- Paid workspaces read owned orders and visible delivery items; UI never invents fulfillment.
- Persist paid add-on entitlements from verified payment events and price them server-side, so workspace access never trusts browser claims.
- Deliverables by category; explicit plan types keep exact quantities.
- Recap uses owned-order RPCs; Authority removed from app, data kept.
- Use hashed assigned-workspace agent keys; label legacy global keys and separate blog credentials. Provisioning keys read only assigned directory URLs, not delivery data.
- Record funnel steps anonymously in insert-only funnel_events (staff-only reads), separate from product_events; analytics never need sign-in or expose visitors.
- Plans: feature_type+quantity; archive, never edit purchased revisions.
- Resolve all account stages via resolve_account_stage and the shared account-stage module; use its signOut helper, so browser state never decides access or leaks between accounts.
- Account-entry routing is separate from workspace navigation, keeping free Dashboard access.
- External chat only on customer-workspace routes via explicit open action, no automatic profile sharing.
- Complimentary invitation and direct admin activations share a server-only transactional order initializer and scoped audited admin service; Stripe identifiers remain null, because grants must never be mistaken for collected revenue.
- Administrative MCP calls use verified OAuth caller identity and the same admin service, which normalizes input and returns field-level errors; conditional catalogs hide admin tools from non-admins without replacing server authorization.
- Help reads published docs; footer saves revision-checked/audited.
- Recover pre-auth questionnaire answers idempotently before account-stage resolution, never overwriting an existing company.
- Feed stored campaign direction into agent task context and preserve it when a free account buys a pack; locked local variations never enter production.
- Provide full versioned production direction on every delivery read; use explicit submitted instruction snapshots, never device-only variations, because agents must follow current saved choices without summarizing away requirements.
- agent-api errors carry code/retryable/hint/request_id via _shared/agent-errors.js, so callers retry only recoverable errors.
- Automation uses a private per-workspace outbox (stable event IDs, context hashes, atomic leases, allowlisted receivers, explicit acks) and re-checks live Stripe settlement/refunds before sending, so retries never duplicate payments or slots. Never claim an integration works without real scoped read-back.
- Store custom invitation allocations in order-scoped rule snapshots initialized atomically before fulfillment; never mutate catalog revisions, so public and other purchased packs retain their scope.
- Own the customer document theme once at the route level, including loading states; menu subscribers never remove it, so drawer cleanup cannot reset a saved preference.
- Campaign uses URL state and moving objects, not cards. Owned brief saves feed production; private order-file metadata is server-derived. Locked/device drafts stay separate; isolated device examples never represent deliveries; preserve sidebar preferences.
- Bundle guidance: accompaniment_messages + private accompaniment-files (folder=order id).
- Video dismissal per account; photo crop separate from logo framing.
- Client logos: first-party vectors, never traced screenshots.
- publish_product_revision re-syncs active orders: placements into order_delivery_items, content via sync_order_deliverables, so packs/workspace/calendar/agents match.
- schedule_items spreads purchased items over the order window; stages never auto-advance (start_due_work/promote_ready_items are no-ops); status changes need staff or agent evidence.
- Route checkout, Payment Links and admin clients through shared order creation/fulfillment, so payment source never changes workspace behavior.
- Pack welcome precedes the instructions dialog, so overlays never trap focus.
- Keep editable instructions/drafts separate from the locked brief; use ownership/revision-checked save_client_instructions and submitted snapshots, so late changes never silently rewrite production work.
- Client articles use blog-agent with a server-resolved, domain-verified client_id and idempotency_key; a re-sent title updates the existing article, so agents never publish to the wrong client or duplicate copies.
- Share rendering/import cleanup across static/RSS/reader/copy and stored link qualification. Move previously published client articles to the main host; preserve sponsored mode and Featured selection via listedBlogPosts. Article publishing has no review or content gate; a duplicate slug is the only block (owner choice).
- Atomic key-scoped provisioning audits external grants, not Stripe payments; invite only newly-created, never-signed-in accounts. Simulations use external_payment; archive, never delete.
- Billing uses owned Stripe customers, targeted portals and real invoices; retry claims without inventing access. Authority locks one payment route per attempt; verified invoice periods create idempotent child cycles inheriting parent briefs, preventing duplicate billing/repeated onboarding.
- Directory jobs come from paid orders/staff imports; server-only AI fetches DNS-pinned public metadata, proxies private media, blocks private networks; one job per tick, hard deadlines, 3 retries, because the edge client can stall.
- Follow-up is separate from paid access; audited staff RPCs own day/pause/manual emails; closure needs human-verified evidence. followup-reminder (UTC crons, Paris-hour guard) never emails clients.

<!-- LOVABLE:BEGIN -->
- Browser, directory prerender and sitemap settings come from the shared build resolver, with Vite's mode-resolved values passed to the directory plugin (browser defines don't reach the build env). No private credentials; never publish partial directory data.
<!-- LOVABLE:END -->
- blog-seo-maintenance audits daily; deleting/renaming URLs needs admin approval of the exact plan; keep Google-known URLs. Widgets share article-embeds.
- Referral links/payouts are server-owned with atomic uniqueness/locking and account-scoped cached reads.
- ensure_standard_directories assigns the fixed list to paid/invited orders; free previews expose counts only. Continuations recover empty interrupted generation, due publication and in-progress placements every 2h.
- Launch needs confirmed Start work or the 48h/admin deadline (DB-guarded, shared by the 15-min scheduler); validation only saves; audited postponement never changes access; only admin_reset_work undoes a launch. Test orders: cheap models, no Stripe check.
- Demos use audited admin settings and non-UUID in-memory fixtures, local actions only, so they never create orders, money or agent work.
- Gate production on prepared launch; nightly dated outbox reuses IDs. Retain interactive dispatch via waitUntil; never confuse ACK with completed work.
- Send one-time purchase/activation confirmations through the shared existing email design with managed idempotency, never from internal campaign replay; show video instructions from versioned customer instructions in Work.
- Approval choices are order-scoped Cloud state enforced by locked RPCs and a DB trigger; after launch only review → automatic is client-editable, while audited admin repairs remain possible.
- Clients are never asked about content approval (no Settings card, no choice window, owner decision); server approval state, the per-version seven-day fallback and max one review email/order/day stay, so workflow-phase dates never prematurely approve content.
- Include approval policy in every agent context and its outbox hash; explicit automatic launch/switch sends compact scheduling authorization while current-version server approval remains mandatory.
- DONE_PHASES/directory-identity retain actual reports beyond the catalog and anonymous receipts by ID; deduplicate known identities. DB production guards require prepared launch and no admin/timed pause; empty slots may predate launch. Charts stop today.
- Revision jobs stay Operator-only even when superseded: enqueue before retiring. Agent writes persist key-scoped request hashes/receipts atomically; additive publish reports retain destinations and dates.
- Public dark: uw-site-dark inversion, media re-inverted; docs media signed URLs.
- Workspace purchases/upgrades use hosted Stripe Checkout only (upgrades: full price + locked credit coupon).
- Seed publication choices without overriding saved direction; completion reports require purchased scope/evidence and idempotent server markers.
- /mcp: code-gated Markdown docs editor (server HMAC pass, audited admin docs ops), usable by a person or their browsing assistant.
- SEO generation, validation and fetch rules: scripts/AGENTS.md.
- Pack copy: src/lib/pack-catalog.js; prices: _shared/pack-rules.js (LEGACY_CUTOVER keeps older paid orders' prices), so grids never diverge.
- Directory is separate (own layout/pricing/account); tiers in _shared/directory-tiers.js, priced only by signed-in directory-order; paid submissions wait as awaiting_payment until the webhook.
- AI Overview data is real only; rollout: src/lib/ai-overview-rollout.js.
- V2 local-only Vite config lives in docs/v2; production vite.config.js stays the full prerender/SEO build, so the app always remains publishable.
- V2 public pages are derived by scripts/v2/materialize-static.py from docs/v2/original-html (GitHub originals); edit originals and re-run, so the Python preview server is never needed.
