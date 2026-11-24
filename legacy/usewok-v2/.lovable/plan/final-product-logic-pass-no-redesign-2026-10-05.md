# Final product logic pass (no redesign)

The current screens stay as they are. This pass changes how work moves forward, what the admin sees, and Settings.

## 1. Brand Brief
- Small counter in the existing banner: "6 of 8 sections ready".
- Each card gets a small tag: **Prefilled** (filled from the questionnaire or website), **Confirmed** (saved by the customer), or **Optional** (empty).
- One line of help text: extra details make articles, directory descriptions, positioning and visuals more personal.
- Once locked: nothing is lost, edit buttons disappear, and the banner reads "Brief confirmed" with the date.

## 2. One 10-day scheduler
- Each purchased item is spread evenly across the 10 days. For example, 67 items get about 6–7 per day, at staggered working hours.
- Every item stores: planned time, workflow start, displayed stage, completion, publication, public link.
- The schedule is rebuilt automatically when extras are added or the plan changes. Finished items are never moved.

## 3. Automatic stage display
- When an item's planned time arrives, it moves through the stages for its type over about 25–30 minutes. Each item gets a slightly different pace.
  - Article: Researching topic → Selecting angle → Drafting → Optimizing → Preparing visuals → Quality check → Prepared
  - Directory: Checking listing → Preparing company information → Preparing submission → Submitting → Submitted
  - Social: Researching angle → Drafting → Preparing visual → Formatting → Quality check → Prepared
  - Authority (only if bought): Researching opportunity → Qualification → Preparing placement → Submitted
  - YouTube (only if bought): Product research → Script preparation → Production preparation → Recording → Editing → Visual packaging → Quality check → Prepared
- **Published / Verified / Live never happen automatically.** They need a real link or an admin confirmation.
- The progress check runs every 5 minutes so the stages actually show their 3–5 minute steps. This means about 288 small checks a day, which slightly increases Cloud costs. The current hourly check is too slow to show these stages.

## 4. Overview and Work stay in sync
- Both pages read the same items. Counts, Current work, Day X of 10, Recent Activity and notifications update when a stage changes.
- Recent Activity shows a few key moments, such as "Research started", "Draft preparation started", "Visual preparation started" and "Submission preparation completed". It does not log every small step. Real outcomes (Submitted, Published, Live) are shown with a different style.

## 5. Only what was bought
- Social, Authority and YouTube items exist only when that extra was paid for.
- Work and Overview hide categories that are not part of the plan, so there are no more "0" cards.
- Purchased extras appear first in Work.

## 6. Admin
- Customer detail shows: brand, website, email, payment, exact plan and extras, Day X of 10, full brief, last brief update, locked or open, exact "Start work now" time, and every item with its displayed stage, real status and live link.
- One simple row editor per item: real status → link or media → Save.
- Admin notifications when: the brief changes, the brief is confirmed or "Start work now" is pressed, an item reaches its planned time (one summary per customer per day), a real live link is added, or a workflow fails.

## 7. Settings
- Account: email (read-only) and "Reset password" (sends the secure reset email).
- Billing: the real payment state from Stripe and "Manage billing", which opens the secure Stripe billing page. No card fields.
- Delete account, at the bottom with low emphasis: it explains that work will stop and schedules deletion 7 days later. The customer can cancel during those 7 days. After that, a daily job runs the real deletion.

## Technical details
- Migration: add `workflow_started_at` and `display_stage` to `order_delivery_items` and `deliverables`. Keep the existing `phase` as deprecated, with a backfill. Add a `schedule_items(_order_id)` RPC that spreads all unfinished items proportionally over the order window. Rewrite `workflow_next` / `workflow_first` with the new stage maps. Use a per-item step of 3–5 minutes from `hashtext`. Terminal automatic stages are `prepared` / `submitted`. `live` / `published` / `verified` stay admin- or agent-only, enforced by the existing guard triggers.
- `promote_ready_items` cron changes to `*/5`.
- Add `profiles.deletion_scheduled_for`. Add `request_account_deletion` / `cancel_account_deletion` RPCs. Extend the `admin-users` function with a daily purge step that uses `auth.admin.deleteUser`.
- Add a `billing-portal` edge function (Stripe customer portal session from the owned order's `stripe_customer_id`).
- Update `work-items.js` labels and tones, `Work.jsx` / `Impact.jsx` category filtering by `metadata.features`, `Brief.jsx` / `BrandBrief.jsx` status tags, `Settings.jsx` simplification, and the `AdminOperations.jsx` detail panel.
- Notify staff from triggers on `brand_briefs`, `orders.brief_locked_at`, and `public_url`/`proof_url` changes.
