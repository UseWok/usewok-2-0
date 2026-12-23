# Roadmap

Open work after moving the imported version onto Lovable Cloud.

- AI features (workspace chat, agents, translation of pages, voice transcription): reconnect to the Lovable AI Gateway. `aiGateway.connection()`, `InvokeLLM`, `TranscribeAudio` in `src/cloud/server-client.js` answer "not connected yet".
- Admin "Customers" and "Directories" screens still read the earlier Lovable tables with a Cloud browser session that no longer exists: move them onto the app session.
- Secrets used by the imported features and not set here: BRIGHT_DATA_API_KEY, BRIGHT_DATA_SERP_ZONE, BROWSER_USE_API_KEY, QWEN_API_KEY/QWEN_BASE_URL/QWEN_MODEL, ANSWERLINE_API_KEY, AI_KEYS_ENCRYPTION_KEY, STRIPE_REFERRAL_COUPON_ID, BLUESKY_PRIVATE_JWK, DIRECTORY_* (owner to add).
- Two-factor sign-in (/mfa) is not available on Cloud auth here.
- Verify with a real inbox: email-code sign-up, password reset link; verify Google sign-in on the preview/published site.
- Publish: first publish of this build pipeline (Cloudflare Vite plugin) is unverified.
