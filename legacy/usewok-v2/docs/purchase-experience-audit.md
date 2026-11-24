# Purchase experience audit — 19 October 2026

## Implemented and verified

| Area | Concrete problem | Change / evidence |
| --- | --- | --- |
| Completion | Authority was revealed after a delay with no satisfaction recap. | Real 10-day completion is checked server-side. A sales-free recap reports only completed, customer-visible work. Dismissal is saved on the owned order and unlocks Authority immediately. Browser verified before/after/reload on desktop and 393×703. |
| Completion integrity | A recap could invent the advertised quantities when real work differs. | Counts come from published/live deliverables and delivered/verified submissions, never the offer or elapsed clock. Simulation explicitly states no actual publication; cancelled/planned work is excluded. |
| Purchase return | Claim errors were ignored by a unconditional redirect. | Failed linking now displays a repeatable retry and support action, not success. Invalid real claim tested twice without a redirect or charge. |
| Payment verification | A checkout marked complete but still unpaid could be claimed. | Only paid/no-payment-required payment status is accepted. A claim also requires an actual created order. |
| Pricing recovery | Browser Back from Stripe returned to results rather than the selected purchase screen. | Pricing history and URL are restored without losing extras. Real sandbox hosted checkout opened at $147 and returned to the same $147 offer without submitting payment. |
| Landing continuity | Signed-in unpaid visitors entered a paid route rather than the offer journey. | Get started now uses onboarding, which still sends verified paid users to their workspace. Existing design is unchanged. |
| Subscription checks | Legacy reads mixed payment environments and ignored paid cancellation periods. | Scope by user/environment, preserve access through a future paid end date, and do not treat unpaid as active. |
| Authority checkout | Omitting a browser offer flag bypassed the eligibility check. | Every Authority checkout now requires server-resolved ownership/completion/recap eligibility. Existing/incomplete subscriptions are blocked. |
| Growth fulfillment | The active catalog generated 30 articles plus a bonus and no social posts, contrary to the advertised 18 articles/18 social posts. | A new future-purchase revision contains 9 AI/AEO + 9 SEO articles, 18 social posts, 30 directory submissions, and 1 long-term SEO bonus. Existing purchased revisions and deliverables were preserved. |
| Billing | A single ambiguous manage-billing action gave no clear cancellation or invoice path. | Separate payment-method update, subscription management, visible secondary cancellation, invoice/PDF and live invoice email controls. |
| Cancellation | Customer could not understand what ends. | One concise summary of future monthly work, with retained existing content clearly stated. Continue opens Stripe's subscription-cancel flow; no repeated UseWok confirmations, fake urgency or hidden cancellation. Display tested with a fixture only, no actual cancellation. |
| Invoices | One-time checkout did not explicitly request invoice creation. | Future one-time sessions request Stripe invoice creation. No retrospective invoice or duplicate charge is created. |
| Billing authenticity | Simulated data could be mistaken for billing evidence. | Billing reads only Stripe customers attached to real owned orders; own-account live read succeeded. Simulation creates no payment/subscription/invoice. |

## Verification

- 33 passing tests across seven test files: exact quantities, timing, ownership, idempotent dismissal, cancellation-period access, invoice ownership, browser return, existing pricing/instructions/work behavior.
- Signed-in admin simulation: no Authority before recap; immediate reveal after dismissal; survives reload; recap does not repeat.
- Desktop and 393×703: completion, settings, Authority navigation; no horizontal overflow or runtime errors in checked flows.
- Real sandbox hosted checkout: $89 Growth + $29/$49 extras − $20 = $147; no payment submitted.
- Real invalid claim: error/retry appears and stays on completion page.
- Cancellation summary tested with a display fixture, explicitly not evidence of live cancellation.
- Live payment-method portal session and Stripe page opened successfully. The external card form remained in a loading state during the automated check; card-form readiness is not verified.
- No successful new payment, customer cancellation, or invoice email was triggered during this audit.

## Remaining real-world checks

1. **Live Authority payment and renewal:** need a genuine completed payment to verify the entire receipt → subscription → order → monthly renewal chain. No sale was fabricated for testing.
2. **Live cancellation:** no owned active Authority subscription was available. The targeted Stripe flow is implemented, but the account's portal cancellation configuration and final cancellation/renewal state are not end-to-end verified.
3. **Invoice email inbox delivery:** own account has no invoice to resend. The server uses Stripe's existing-invoice send endpoint, verifies ownership/paid/live status and uses the workspace account email. An accepted API request is not evidence of inbox delivery. Stripe test mode sends no real invoice emails.
4. **Paid invoice versus receipt:** Stripe documents that an email sent for an already-paid invoice does not reference the payment. The existing paid hosted invoice/PDF remains available. Successful-payment receipt email settings must be enabled in Stripe for automatic payment receipts; these hosted settings were not independently verified.
5. **Checkout branding:** the sandbox hosted page displays the Stripe account name “Antoine Valton”, not “UseWok”. Seller branding settings require a separate account configuration review; no identity settings were silently changed.
6. **Existing Growth purchases:** past revisions keep their original fulfillment; the recap reflects that actual work, not the new catalog's promise.
7. **External card form:** Stripe's live portal page was reachable, but its card form did not finish loading in the automated browser. Verify the form in a normal browser before claiming the card-update flow complete.

Stripe references: https://docs.stripe.com/api/invoices/send · https://docs.stripe.com/receipts · https://docs.stripe.com/customer-management/portal-deep-links