import { createFileRoute } from "@tanstack/react-router";

// Account requests from the saved pages and the sign-in screens (sign up with an email code, sign in, Google,
// password reset). Public by nature: each one proves the caller itself (code, password, token or recovery link).
const handle = async ({ request, params }) => (await import("@/cloud/auth.server")).handleAccountRequest(request, params._splat);

export const Route = createFileRoute("/api/apps/$")({
  server: { handlers: { GET: handle, POST: handle } },
});
