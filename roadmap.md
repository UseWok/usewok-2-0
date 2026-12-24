# Roadmap

Open work. `/workspace` is the original workspace (default); the React one is `/obsolete`, administrators only.

- Owner: the CheaperInference API key has used up its monthly budget (429): the workspace assistant answers again once the budget is raised.
- AI features of the admin-only React workspace (`aiGateway.connection()`, `InvokeLLM`, `TranscribeAudio` in `src/cloud/server-client.js`) answer "not connected yet". Project policy: the owner's external provider only, with credit accounting, so they must not be wired without metering.
- `src/routes/api/ai-chat.js` allows free accounts 3 questions per day (`FREE_PER_DAY`); the owner's rule is 3 per calendar month. To confirm and fix.
- Admin "Customers" and "Directories" screens still read the earlier tables with a browser session that no longer exists.
- Secrets not set: BRIGHT_DATA_API_KEY, BRIGHT_DATA_SERP_ZONE, BROWSER_USE_API_KEY, QWEN_*, ANSWERLINE_API_KEY, AI_KEYS_ENCRYPTION_KEY, STRIPE_REFERRAL_COUPON_ID, BLUESKY_PRIVATE_JWK, DIRECTORY_* (owner to add).
- Two-factor sign-in (/mfa) is not available on Cloud auth here.
- Owner to verify with a real account: Google sign-in round trip, email-code and reset emails in a real inbox.
- Publish: only when the owner asks.
