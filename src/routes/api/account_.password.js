import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";

// Settings → Security → Set password: changes the signed-in account's password.
export const Route = createFileRoute("/api/account_/password")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 2000);
        const next = String(body?.password || "");
        if (next.length < 8 || next.length > 128) return badRequest("Use at least 8 characters.");
        try {
          await context.getBase44().auth.changePassword({ userId: user.id, newPassword: next });
        } catch (e) {
          const s = e?.status || e?.response?.status;
          if (s === 400 || s === 401 || s === 403) return badRequest("Your password could not be set. Please try again.");
          throw e;
        }
        return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});