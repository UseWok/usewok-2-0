# Final stabilization pass: one account state, real logout, cloud questionnaire

Goal: every screen reads the same cloud state for the signed-in account. The browser stores nothing that decides access.

## What changes for you
1. **Logout really logs out.** It ends the session, clears any saved answers, results or brand info in the browser, stops live updates and opens the homepage. The homepage then shows "Sign in" / "Get started", never "Dashboard". Opening a workspace page by hand sends you back to the homepage.
2. **No leaks between accounts.** If User A logs out and User B logs in, B never sees A's brand, results or plan, not even for a moment. Private pages show the loader until the account is confirmed.
3. **The questionnaire is saved to the account.** Each answer is saved as soon as it's picked. Signing back in on any device reopens the first unanswered question, or the results screen if all questions are done.
4. **Paid always stays paid.** Paid status comes only from the database (paid order, not archived). Clearing the browser, switching device or logging out and back in changes nothing.
5. **One account-stage rule everywhere.** The stages are new, onboarding, results ready, active workspace and completed workspace. The header, the Dashboard and Sign in buttons, the questionnaire, the results screen and the workspace all use this one rule:
   - Paid: Dashboard and Sign in go to the workspace.
   - Results ready: they go to the results screen.
   - Questionnaire not finished: they go to the first unanswered question.
   - The homepage `/` always shows the website and never redirects you.
6. **Payments.** The Stripe webhook stays the only thing that activates a plan. Retries never create duplicate work, because of unique keys. A paid order starts Day 1 at activation. Its work comes from the pack plus the add-ons bought, spread across the plan's length. Time progress (Day 5 of 14) and real progress (12 / 49 done) stay separate, and nothing becomes "live" without a real link.

Your current page addresses stay the same (`/onboarding`, `/app/...`) so links don't break. The brief's `/workspace`, `/setup` and `/results` are handled by these existing pages.

## Technical section
- **Migration:** a new `onboarding_sessions` table (user_id unique, current_step, brand_url, brand_name, objective, channels[], audience, target_market, answers jsonb, completed_at, timestamps). GRANTs, then RLS so owners can select, insert and update only their own row, and staff can read.
- **SQL function `resolve_account_stage()`** (security definer, uses `auth.uid()`): returns stage, target path and the active order id. It reads only `orders` and `onboarding_sessions`.
- **Client:** one `AccountStageProvider` built on `onAuthStateChange` with the states loading, authenticated and unauthenticated. It is reset on SIGNED_OUT and on any user id change. React Query is cleared on every identity change.
- **One `AuthGuard`** wraps `/onboarding?view=results`, `/app/*` and settings. `PaidRouteGate` uses the resolver.
- **One `signOut()` helper:** it calls `supabase.auth.signOut`, then `removeAllChannels()`, clears the `usewok.*` and analysis localStorage keys plus sessionStorage, clears the query cache and runs `location.replace('/')`. Every logout button uses it.
- **Onboarding autosave:** each answer is upserted to `onboarding_sessions` (debounced). localStorage stays only as an anonymous draft and is moved to the account on first sign-in.
- **Header:** FloatingNav, the landing Dashboard button and the global Sign in click handler in `App.jsx` read the resolver instead of looking for `sb-*` keys in localStorage.
- **Webhook audit:** confirm unique constraints on `payment_events.stripe_event_id`, on order items per rule and copy, and on add-on idempotency keys. Make sure social add-on items get created.
- **Verification:** Playwright runs the exact scenarios from the brief: A paid → logout → homepage clean → `/app/proof` redirects; A → logout → B login with no A data; a half-finished questionnaire restored after logging back in.
