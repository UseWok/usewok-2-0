# Backlinks & Authority workspace

## Goal

Reproduce the attached paid workspace reference as closely as possible, while keeping every customer-specific value sourced from real paid-order data.

## What will change

- Replace the current Proof page with the Backlinks & Authority workspace at `/app/proof`.
- Update the shared workspace sidebar labels and icons to match the reference: Overview, Backlinks & Authority, Editorial, AEO / SEO Articles, Social Distribution, and Settings.
- Preserve the existing sidebar collapse behavior, dimensions, timing, and mobile drawer.
- Add the reference header controls, the discreet “Workspace Beta” badge, the plan lifecycle panel, placement summary, placement tracker, authority focus, and live-link list.
- Show a calm empty state when the signed-in customer has no paid order or visible delivery items; no sample customer data will be inserted.

## Data and lifecycle

- Reuse the existing paid `orders` and customer-visible `order_delivery_items` records.
- Derive the four requested customer statuses from the existing order lifecycle: pending, in progress, completed, or cancelled.
- Use `starts_at`, `ends_at`, and completion state for the 14-day copy and dates; delivery rows use their stored status, destination metadata, and proof URL.
- Keep all customer reads protected by the existing ownership rules.

## Validation

- Check the signed-out/empty state and authenticated data path.
- Verify desktop, tablet, and mobile layouts, sidebar collapse, table overflow, and visible live links.
- Run lint and confirm the preview build is healthy.

## Technical details

- No changes to `index.html`.
- No redesign, gradients, charts, decorative metrics, or production seed data.
- Existing paid-order schema remains the source of truth; a database migration will only be added if the current columns cannot express a required field safely.
