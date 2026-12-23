import { createFileRoute } from "@tanstack/react-router";

// The saved pages are plain HTML: they read the app id here to call the sign-up API directly.
export const Route = createFileRoute("/api/auth-config")({
  server: {
    handlers: {
      GET: () =>
        Response.json(
          { appId: import.meta.env.VITE_BASE44_APP_ID },
          { headers: { "cache-control": "public, max-age=3600" } },
        ),
    },
  },
});