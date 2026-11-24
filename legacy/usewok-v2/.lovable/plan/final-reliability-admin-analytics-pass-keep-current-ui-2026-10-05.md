# Final reliability + admin analytics pass (keep current UI)

Delivered in four stages so each one can be checked before the next starts. Pages outside this scope stay as they are.

## Stage 1: Workspace reliability
- Every login, sign-in click and workspace entry lands on **Overview** (`/app/impact`). Old addresses (`/app/proof`, `/app/articles`, `/app/social`, `/app/execution`, `/app/editorial`, `/app/visibility`, `/workspace`, `/dashboard`) redirect to Overview.
- Pills and buttons: one shared set of styles for default, hover, active, selected, disabled and loading. Text is always readable, with no white-on-white. This means removing the per-page overrides that blank them out.
- **Work → View details** opens a modal with title, type, planned date, current stage, created date and the public URL. When there is no URL it says "Public URL will appear here once available." It also shows a vertical timeline for the item's own workflow (articles, directories, social, video, backlinks): finished steps get a check and the real time from the activity history, the current step is highlighted and future steps are muted.

## Stage 2: Admin client control center
- The client panel shows brand, website, email, Stripe customer, session and payment IDs, payment status, amount paid, add-ons, Day X of 10, Brand Brief, the exact Start Work time, and every deliverable with its stage and URL.
- Working actions: edit client, update a deliverable, add a URL, change the real status, resend the invite, and archive the client.
- **Preview as customer**: an admin-only page that shows the real Overview, Work and Brand Brief for that client from the same data the customer sees. It is read-only and carries the banner "Admin preview — no customer data changes unless explicitly edited". It uses no copied data and does not sign in as the customer.

## Stage 3: Real event tracking
- One first-party tracker writes to the existing anonymous events table, with new columns for session id, user id (if signed in), route, referrer, UTM source, UTM medium, UTM campaign, landing page and device class. It stores no IP, no personal fields and no full URLs with query secrets.
- Events tracked: page_view, session_start, cta_click, pricing_viewed, questionnaire_started, questionnaire_completed, results_viewed, checkout_opened, payment_completed (sent by the server from the Stripe webhook), workspace_opened, brand_brief_opened, start_work_clicked.
- Source rules: UTM first, then the referrer domain (google, chatgpt.com/openai, linkedin, x.com/t.co, mail clients). With no signal the source is Direct; when there is a referrer that cannot be classified it is "Other referral". Sources are never guessed.
- Checkout carries the session id into Stripe metadata, so a paid order can be linked to its visit. Payments that cannot be linked are counted as **unattributed**.

## Stage 4: Admin Analytics + simple home
- **Admin home**: Revenue, Paid customers, Conversion rate and Revenue per visitor, followed by a growth chart, the funnel, acquisition sources, latest customers and operational alerts (blocked items, overdue work, failed payments).
- **Analytics section**:
  - Range picker: Since launch, 7 days, 30 days or 3 months.
  - Charts for visitors, paid orders, revenue, conversion rate and revenue per visitor.
  - Sessions, unique visitors, average session duration, pages per session, top pages and exit pages.
  - Per-screen visits, average time, share reaching the next step, and exit rate.
  - Named click rates, for example "Pricing CTA clicked — X% of pricing visitors".
- **Funnel**: Landing, Questionnaire, Results, Pricing, Payment, Workspace. Each stage shows visitors, conversion from the step before, and drop-off. Clicking a stage shows its sources, landing pages, devices and average time to the next step.
- **Revenue**: gross revenue, paid orders, AOV, visitor-to-paid conversion, revenue per visitor and revenue per session, all from real paid orders. Attributed and unattributed revenue are always shown separately.

## Technical details
- Migration: add the tracking columns and indexes to `funnel_events`. Insert is allowed for anon and authenticated users, reads are staff only. Add `analytics_summary(_from, _to)` as a staff-only security-definer function that returns aggregates computed in SQL.
- `src/lib/funnel.js` becomes the single tracker. Sessions are kept in sessionStorage with a 30-minute idle window, and first-touch UTM and referrer are stored per session. The payments webhook inserts payment_completed with metadata `funnel_session` from checkout.
- The admin preview reuses the workspace page components through an `orderId` override in the paid-workspace data hooks. Access is guarded by `is_staff` and by existing staff RLS on orders, items and deliverables. No impersonation tokens are used.
- Charts use the existing Recharts setup with real query results only.
- AGENTS.md: add one rule for first-party analytics attribution and one for admin preview reading the shared data.

## Acceptance
Playwright checks:
- Overview redirects work.
- Pill and button states are visible.
- The details modal opens and its timeline is correct.
- Preview as customer renders.
- Events appear with UTM and referrer data.
- Charts change across the four ranges.
- Attributed and unattributed revenue add up to gross revenue.
