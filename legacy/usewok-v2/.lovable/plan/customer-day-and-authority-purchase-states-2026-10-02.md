# Customer day and authority purchase states

## Goal
Apply the uploaded workspace rules without redesigning the approved Backlinks & Authority page or inventing customer data.

## What will change
- Derive the active plan day from `starts_at`, capped from Day 1 through Day 14; completed plans show “Completed” instead.
- Remove the duplicate delivery-window summary card because the main status banner already carries that information.
- Keep the tracker and live-link list database-driven, with disabled actions when no public proof URL exists and a brief “Copied” confirmation after copying.
- Show Authority details only when the paid order proves Authority Boost was purchased and only use its real delivery rows/specification.
- Otherwise show one discreet Authority Boost card with the existing $29 offer and an explicit confirmation step before payment.

## Payment and data integrity
- Preserve full-price server-side add-on pricing; the browser will never provide or control the $29 amount.
- Reuse the existing hosted Stripe checkout as the safe fallback and configure the original payment to save a reusable method where permitted.
- Persist purchased modules in order metadata from the verified payment webhook so the workspace never infers ownership from labels alone.
- Activate the add-on only after Stripe confirms payment, then refresh the workspace.
- No card number, CVC, or raw payment data will be stored.

## Validation
- Verify pending, active, completed, and no-order states.
- Verify Authority purchased/not-purchased rendering, confirmation, checkout fallback, copy feedback, and disabled links.
- Check desktop and mobile layouts, lint, preview build, and deployed payment functions.

## Technical details
- Keep the existing `orders` and `order_delivery_items` model; add only the minimum server-side purchase endpoint and metadata propagation needed for verified add-on ownership.
- Map current delivery statuses safely rather than exposing nonexistent values.
- Do not modify `index.html`.
