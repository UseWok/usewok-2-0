import { createFileRoute } from "@tanstack/react-router";
import { handleOAuthCallback } from "@/lib/oauth-callback.server";

// LinkedIn returns here: on *.base44.app the platform answers /api/oauth/linkedin/callback itself
// (it redirected to app.base44.com/?linkedin=error&message=invalid_state), so the app never saw the code.
export const Route = createFileRoute("/api/public-routes/oauth/$provider/callback")({
  server: { handlers: { GET: (ctx) => handleOAuthCallback(ctx) } },
});