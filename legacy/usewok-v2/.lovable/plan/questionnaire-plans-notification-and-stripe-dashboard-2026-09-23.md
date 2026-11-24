# Questionnaire, plans, notification and Stripe dashboard

## Changes
- Reduce the questionnaire answers proportionally in both width and height while keeping their text and headings unchanged; reduce Back and Continue by the same small proportion.
- Keep the branded notification’s existing white design and 1.5-second delay, but replace the “Free AI visibility scan” line with concise benefit-led US English copy.
- Tighten the existing pricing title/description and feature/“Also included” spacing by another very small amount only.
- Make the admin business view read successful payments directly from the connected live Stripe account, including Payment Links and payments made outside UseWok.
- Show a fixed 28-day daily revenue chart, totals, refunds/net revenue, payment count, and a real comparison with the preceding 28 days so the direction is factual.

## Security and cost
- Keep the Stripe call inside the existing admin-only server function; no Stripe credential or account data reaches unauthorised visitors.
- Use Stripe’s existing API connection only, with no AI or paid analytics service and no new recurring cost.
- Leave all other screens, metrics, findings, and `index.html` untouched.

## Verification
- Check the questionnaire dimensions at desktop and phone widths, pricing rhythm, notification copy/timing, admin authorization, Stripe response handling, chart responsiveness, and the preview build.
