# Customer Overview workspace

## Goal
Rebuild only the customer Overview and the shared workspace chrome it needs to match the supplied reference across desktop, tablet, and mobile. Every customer name, timeline, count, activity, notification, and link will come from authenticated production data; nothing will be mocked.

## Overview and responsive layout
- Reproduce the reference hierarchy: compact top bar, real customer identity, 10-day timeline, “Right now”, “Next action”, visibility setup, progress cards, recent activity, and published links.
- Preserve the calm white/warm-neutral system, thin borders, compact type, soft orange UseWok accent, and genuine green completion states.
- Keep the desktop proportions and recompose deliberately for smaller desktop, tablet, and mobile; mobile uses the existing navigation drawer rather than shrinking the desktop page.
- Use stable skeleton regions while data loads so the shell and cards do not jump.

## Real identity, plan, and setup
- Resolve brand name, website, domain, and logo from the saved questionnaire and organization, with a website icon or initial fallback only when no explicit logo exists.
- Show the actual purchased plan name and calculate `Day X of 10` from the real start and due dates.
- Populate objective, channels, audience, and target market from saved questionnaire/organization data. “View setup” opens the saved setup rather than invented content.

## Real workflow state
- Separate elapsed-time timeline progress from deliverable completion. Time may move planning states only; Published, Live, Approved, and Completed remain event-driven.
- Build “Right now” from the current real workflow state and show a customer action only when an actual review/action is pending.
- Count progress from visible deliverables and placements only. Keep Editorial because it remains an active category in the current product architecture.
- Aggregate recent activity from the existing activity feed, newest first, and show “View” only when a real internal or public destination exists.
- Aggregate published links only from deliverables and placements with real public/proof URLs; otherwise retain the reference empty state.

## Shared workspace controls
- Replace the generic top-left UseWok identity with the customer’s real brand card and a restrained menu for Customize sidebar, Workspace settings, and Sign out. Keep “Powered by UseWok” subtle.
- Remove the profile avatar from the top-right; keep only functional section search and real notifications.
- Change search to the requested workspace destinations only, with click, keyboard arrows, Enter, Escape, and `⌘/Ctrl K` support.
- Keep notifications backed by the existing notification records, including unread state, timestamps, and relevant destinations.
- Add lightweight drag-and-drop sidebar ordering, Done, and Reset to default. Persist the order in the authenticated profile preferences and use local storage only as a fast cache.

## Delivery lifecycle and backend safety
- Standardize active paid orders to a 10-day delivery window and make new Growth orders default to ten days.
- Reuse the unified deliverables, activity events, notifications, order placements, organizations, and questionnaire records already present.
- Extend the existing lifecycle trigger only where needed so admin/agent status or URL updates timestamp the transition once, create activity, and notify the owning customer without duplicate manual work.
- Keep the existing admin and scoped agent update surfaces as the single write paths; do not add browser-trusted completion logic.
- Preserve ownership policies and scope every customer read and realtime subscription to the authenticated workspace/customer.

## Validation
- Verify signed-out protection, empty paid state, and an authenticated paid workspace.
- Verify the admin/agent-style update path: a real status/public URL change updates progress, activity, notifications, and published links.
- Test search, notification read state, brand menu, true sign out, sidebar reorder persistence/reset, and mobile drawer behavior.
- Visually compare desktop to the supplied screenshot, then test smaller desktop, tablet, and phone for clipping, overlap, overflow, and layout shifts.
- Run the relevant tests/lint and confirm the preview build and runtime logs are clean.

## Technical details
- Limit visual changes to the Overview and shared workspace shell/header/sidebar required by it; leave landing, questionnaire, pricing, checkout, and other page bodies unchanged.
- Use the existing `orders`, `organizations`, `onboarding_sessions`, `deliverables`, `order_delivery_items`, `activity_events`, `notifications`, and `profiles.preferences` sources instead of duplicate models.
- Apply database changes through one migration with explicit grants, row-level security, security-definer validation where needed, and no changes to `index.html`.
