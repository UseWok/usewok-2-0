import { createFileRoute } from "@tanstack/react-router";
import { handleOAuthCallback } from "@/lib/oauth-callback.server";

// Return address of Google, Meta, X, Pinterest and TikTok (already registered in their consoles).
export const Route = createFileRoute("/api/oauth/$provider/callback")({
  server: { handlers: { GET: (ctx) => handleOAuthCallback(ctx) } },
});