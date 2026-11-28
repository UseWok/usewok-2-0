# Directory rebuild + workspace fixes

## 1. Quick fixes (workspace and brief)
- "See everything included" expands only the clicked pack; the other packs stay closed.
- Agents receive the full brand brief: everything the client typed plus their questionnaire answers (style such as minimalist or bold, tone, goals), with nothing summarized away.

## 2. Directory as its own product
- Header styled like the Affiliates page: UseWok logo with a small "Directory" tag. No Blog, Directory or UseWok links in the menu.
- Its own footer, readable in light and dark mode (fixes the white-on-white text).
- A redesigned hero and a denser grid inspired by the best directories, so it never looks empty: categories, a "Verified" top row, and clean cards.
- A dedicated Pricing page for the Directory, separate from the UseWok packs. "See packs" leads there, with no underline.

## 3. Spotlight
- Left and right slots are always shown, even when empty ("Reserve this Spotlight slot", opens the purchase directly).
- On smaller screens the slots move to the top and bottom of the list: visible, without blocking anything.

## 4. Accounts and submission
- You must be signed in to submit. Sign-up, sign-in, profile and settings pages for the Directory, using the same UseWok account.
- Full submission page instead of the small form: name, URL, headline, description, category picked from a fixed list (no free text), "Best for", pricing model, logo and screenshot.
- When a listing goes live, the owner gets an email inviting them to claim it. Claiming requires signing in with the email used for their UseWok workspace.
- Buying any UseWok pack ($89 and up) automatically unlocks the free Directory listing.

## 5. Tiers
- Free $0: badge required, 21-day queue, weekly badge check with an email if it is removed.
- Fast Listing $9: 1 dofollow backlink, live within 24h.
- Featured Launch $29: 3 dofollow backlinks, top of category, instant approval.
- Spotlight Takeover $59: 5 dofollow backlinks, a Spotlight slot, the top "Verified" row with a certified badge, and a large visual.

## 6. Payment
- If the client already saved a card in their workspace, they confirm and pay in one click (with a clear confirmation of the amount), with no Stripe page.
- Otherwise, full-screen Stripe Checkout, and the card is saved for next time.
- After payment, the listing is created and published automatically.

## Technical notes
- Reuse the existing auth, account-stage and saved-card off-session charge logic; server-side prices only.
- Directory listing gains owner_user_id, headline, best_for, category (enum list), tier, backlink_count, verified flag.
- Paid-order hook creates a free directory entitlement; claim is checked server-side against the workspace email.
- Claim/live email through the existing app email design.

Test: one Stripe test payment for each path (saved card and full checkout), plus mobile/desktop screenshots.
