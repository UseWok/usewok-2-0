# Refine the onboarding pricing summary

## Build
- Match the supplied order summary: Growth and selected add-ons, then a bundle-saving row and a clean total area.
- Apply no discount for zero or one add-on, $10 off for two, and $20 off for three; show no saving UI until a discount is active.
- Animate every changing amount with `@number-flow/react`, while keeping cards, controls, and layout static.
- Keep questionnaire-matched YouTube and LinkedIn add-ons preselected and add a quiet “Recommended for you” pill beside those add-on titles.
- Remove the “Trusted by 200+ founders” line above the awards, lift the awards, and replace the lower avatar row with muted customer logo/name marks for VirtuPro, IdeaVibes AI, and MerchantFloor while retaining the existing Join statement.
- Make Stripe charge the exact discounted total shown.

## Validation
- Check zero, one, two, and three selected add-ons and their exact totals.
- Verify questionnaire-driven recommendations and the pricing screen on desktop, horizontal tablet, and mobile.
- Confirm checkout receives the same discounted amount and the project builds successfully.

## Technical details
- Keep the existing recommendation screen and add-on data; make surgical changes only.
- Calculate discounts from server-validated add-on IDs as well as in the interface.
