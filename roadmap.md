# Roadmap
- [x] Public pages, blog and assets
- [x] Lovable Cloud; roles + admin drafts tables
- [x] Login / forgot / reset screens on Cloud auth
- [x] Admin promotions, announcements, pricing on Cloud (announcement create → public config → workspace → delete verified in-browser)
- [x] Page endpoints: ai-chat, translate, contact, referral, tools-fetch
- [x] Site "Login"/"Sign in" links go to /login; page link router follows internal addresses
- [x] Signup email code: real sending, 6-digit UI, paste/backspace, 600-second server expiry, 60-second resend limit, five attempts; real send/resend/wrong/expired tested, valid-code completion not tested without inbox access
- [x] Stripe Pro passes: 169 EUR / 30 days, 349 EUR / 90 days, 999 EUR / 1 year (one-time, saving shown), no renewal; embedded checkout and signed webhook with idempotent entitlement + refund; test and live environments accepted; go-live steps complete
- [ ] Live Stripe app webhook is missing: edit_webhook and rotate_webhook_secret both report no live registration; live payment confirmation cannot be claimed working until provisioning is restored
- [ ] Publish the live-enabled checkout with user approval; no publish performed
- [ ] Complete one manual preview card payment: Stripe ignores automated submit clicks, so end-to-end card confirmation remains unverified
- [ ] Custom UseWok signup/recovery email templates — blocked until the user completes the sender-domain setup
- [ ] Workspace analytics content (Explorer, Defense, Strategist) still the saved snapshot — owner said later
- [ ] Branded sign-up / recovery emails from notify.usewok.com — waiting for the owner to finish the email domain setup
- [ ] Remaining original schema and server functions — consolidate and port in batches; core auth/profile/product/order/payment tables and Stripe checkout/webhook are applied
- [ ] /api/gifs — needs a GIF provider key

## Current request (25 Nov)
- [x] Stripe checkout for Starter, Pro and Business across monthly, 3-month and yearly periods; pill branding and requested payment methods (all nine test prices checked; hosted page visually checked, no payment made)
- [x] Login links detect an active session and go straight to /workspace without showing /login
- [x] Pricing defaults to the 3-month period; visible "Quarterly" wording replaced by "3 months"
- [x] Mobile navigation: scroll inside the open panel, keep it within the screen, rounded bottom corners (390×844 verified)
- [x] Admin announcements, including Black Friday: creation/publication/workspace display/deletion verified end to end

## Next batch (requested 25 Nov, not done yet)
- [ ] Emails with the 6-digit code and UseWok logo (notify.usewok.com) — waits on the owner finishing the email domain setup
- [x] Google profile photo: served inline by /api/account (provider URLs verified reachable); real sign-in not re-tested
- [x] Display name / unique username (support, support1…) / "Support workspace" from the email
- [x] Workspace id: per-account cloud UUID as slug and in the address /<lang>/<uuid> (en included)
- [x] Language: loader waits for a second translation wave; URL /fr/<workspace id>
- [x] Idea lightbulb tooltip kept inside the screen
- [x] Agent chat: private per account in the cloud (ai_chats), new discussion when asking from outside the open panel, demo history hidden
- [x] Referral links /invite/<code>-<lang>-<theme> no longer 404
- [x] Faster workspace loading: device cache (public/tt-sw.js, real site only) + logo file 1.6 MB → 210 KB; refreshes download ~0 KB instead of ~5 MB (verified locally; takes effect after publish)

## Waiting on the owner
- Stripe Climate 0.1%: enable it in the Stripe dashboard (Settings → Climate); Stripe then shows the badge on checkout itself (managed payments rejects custom checkout text).
- Publish to put the account, referral and checkout changes on usewok.com.

## Request (25 Nov, afternoon)
- [x] Referral line: smooth fold when leaving monthly, base price roll plays in full (workspace + pricing page)
- [x] Referral 10% applied in Stripe (monthly, first payment) — test session checked visually
- [x] Stripe summary with Subtotal / discount / VAT 0% / Total on every pack
- [x] "Enter the app": click kept while getting ready, workspace prerendered in Chrome/Edge (prerender not verifiable in automated browser)
- [ ] Branded emails with the 6-digit code from notify.usewok.com — the domain exists in the workspace but is not linked to this project yet (owner must pick it in the email setup dialog)

## Request (26 Nov)
- [ ] Apply uploaded recovery and verification emails; dynamic clickable recipient, real provider code, screenshots
- [ ] Verify temporary code configuration and account creation; report service quotas honestly
- [ ] Reduce workspace opening wait without removing content or changing design
