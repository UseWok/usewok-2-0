# UseWok customer SaaS — production-ready visual replacement

## Goal
Deliver one coherent, production-ready customer journey across Results, Pricing, and the paid Workspace. The uploaded references are the visual source of truth; existing customer-facing workspace visuals will be replaced rather than blended with the new system.

## 1. Results / Opportunities
- Keep the existing scan and browser-history behavior, but present only findings backed by collected signals.
- Structure each available finding with severity, category, evidence, why it matters, recommended action, and status; missing evidence produces an honest unavailable state rather than invented advice.
- Preserve the approved customer-brand title while sharpening and enlarging the official favicon/logo inside a true white circular container.
- Restore natural scrolling and remove visual guide lines or clipping that conflict with the clean results layout.
- Keep the established black primary action and neutral secondary actions.

## 2. Pricing
- Preserve Growth, selected extras, server-calculated bundle rules, and the hosted payment flow.
- Simplify Current total to Growth, selected extras, struck-through original total when discounted, final total, one-time payment, secure Stripe payment, and one dominant “This works for me” action.
- Remove duplicate savings copy, moving price effects, supporting micro-descriptions, competing recommendation labels, and decorative noise.
- Keep one subtle neutral bundle strip and only the questionnaire-matched “Recommended for you” label.
- Show social-proof marks only when an official authorized asset already exists or can be verified; omit unverifiable marks rather than approximating them.

## 3. Paid workspace visual replacement
- Replace the customer-facing layout with the reference system: light-grey collapsible sidebar, white content surface, compact top bar, soft borders, 7–8px corners, restrained status colors, and reference-matched spacing and table density.
- Keep the navigation exactly: Overview, Backlinks & Authority, Editorial, AEO / SEO Articles, Social Distribution, Settings.
- Keep search, notifications, account menu, mobile drawer, keyboard search, live updates, and sign-out fully functional.
- Show only “Workspace beta” in the banner.
- Use a shared paid-workspace visual system so every page matches without duplicating page chrome.

### Overview
- Replace the old analytics-heavy screen for paid customers with a calm operational summary: plan state/day, current focus, next action, and concise real status summaries.
- Never invent metrics or completed work.

### Backlinks & Authority
- Match the first reference’s proportions and hierarchy using owned order and customer-visible delivery data only.
- Keep dynamic plan wording and Day N of 14 / Completed state.
- Show placement totals, tracker, status pills, destination, real actions, and verified live links.
- Show the Authority section only when purchased; otherwise show the existing small compliant upgrade card and confirmation flow.

### Editorial and AEO / SEO Articles
- Use the same reference shell and density with a clear tracker, review queue, statuses, image/QA readiness where data exists, and a focused details/review drawer.
- Keep both sections distinct while sharing the same underlying deliverable components and workflow.

### Social Distribution
- Match the third reference’s channel-status and publishing-queue composition.
- Derive channels, planned counts, readiness, and statuses from real deliverables.
- Show YouTube assets and “1 video + 3 Shorts” only when that product feature was actually purchased; otherwise omit YouTube-specific content.

### Settings
- Keep Workspace, Brand information, Support, and Billing concise and aligned with the same visual system.
- Never display sensitive payment data; only safe provider-supplied card summaries when available.

## 4. Operations and reliability
- Preserve the existing single deliverables model, activity history, realtime updates, secure agent API, idempotency, server-side permissions, and payment webhooks.
- Verify the admin 14-day board, customer drawer, calendar, CRUD actions, and agent publication paths against the customer-facing results.
- Improve only broken or incomplete behavior found during verification; do not redesign unrelated admin screens.
- Keep automatic Markdown table repair for agent-published articles and verify it with a real rendered fixture.

## Validation
- Test Results → Pricing navigation and the paid workspace routes on desktop, tablet, and mobile.
- Verify sidebar collapse/restore, mobile drawer, search keyboard navigation, notifications, account menu, tables, drawers, review actions, live links, copy feedback, and conditional Authority/YouTube states.
- Verify honest empty/loading/error states with no customer data hardcoded.
- Run the project lint/check commands and confirm the live preview has no build or runtime errors.

## Technical details
- Reuse the existing backend, routes, payment security, realtime subscriptions, and shared delivery model.
- Consolidate paid-workspace presentation into shared shell, status, summary, table, and details components; page files provide only page-specific data and content.
- Use the project’s semantic tokens and existing button primitives for interactive controls.
- Do not modify `index.html`.
- Do not add sample production records, guessed findings, guessed customer logos, fake Authority work, or fake YouTube deliverables.
