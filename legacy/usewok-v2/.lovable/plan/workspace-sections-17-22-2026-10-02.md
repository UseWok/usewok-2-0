# Workspace sections 17–22

## 17. Stripe security
- Keep Stripe-hosted payment only (no card data stored; only Stripe customer / payment method IDs).
- Authority Boost purchase: handle `requires_action` by falling back to Stripe-hosted authentication (embedded Checkout), never showing "added" until the webhook (`payment_intent.succeeded` / `checkout.session.completed`) has activated it; the card polls the order until confirmed.
- Idempotency key per order + disabled button while pending, so double clicks never double charge.

## 18. Search (header)
- Click or Cmd/Ctrl + K opens a compact command panel.
- 250 ms debounce, real queries on the signed-in customer's own placements, live URLs and content items (articles, social posts, YouTube).
- Result shows title, section, status; Arrow up/down, Enter, Escape; click navigates to the record. Empty state when nothing matches.

## 19. Notifications
- New `notifications` table (id, user_id, workspace_id, type, title, body, target_url, read_at, created_at), readable/updatable only by its owner.
- Bell opens a compact panel; red dot only with real unread items; click marks read and navigates; "Mark all as read".
- Server writes notifications on Authority Boost activation (others follow as deliverables change status).

## 20–21. Editorial and AEO / SEO Articles
- One `content_items` table with `content_type` (editorial, aeo_article, seo_article, long_term_seo, social_post, youtube_asset), statuses drafting / needs_review / approved / scheduled / published.
- Editorial = editorial filter; AEO / SEO Articles = the other article types. Table: Title, Format, Status, Action.
- Open uses the existing right-hand review drawer (title, featured image, body, status, public URL, Approve / Request changes). Approve/request changes go through a protected server check.

## 22. Social Distribution
- Same source filtered to LinkedIn, X, YouTube. Table: Title, Channel, Status, Action. No reach analytics.

## Technical details
- Migration: `notifications` + `content_items` with grants, RLS (owner read; customer may only update status to approved / needs_review via a security-definer RPC), staff manage via `is_staff`.
- Empty states everywhere; zero demo data. index.html untouched.
