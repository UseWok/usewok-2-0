# Roadmap
- [x] Public pages, blog and assets
- [x] Lovable Cloud; roles + admin drafts tables
- [x] Login / forgot / reset screens on Cloud auth
- [x] Admin promotions, announcements, pricing on Cloud (needs an admin account to verify)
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

## Waiting on the owner
- Stripe Climate 0.1%: enable it in the Stripe dashboard (Settings → Climate); Stripe then shows the badge on checkout itself (managed payments rejects custom checkout text).
- Publish to put the account, referral and checkout changes on usewok.com.
