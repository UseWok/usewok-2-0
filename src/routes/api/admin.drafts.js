import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { readDraft, saveDraft, setComingSoon, shapeDraft } from "@/lib/site-draft.server";

const NO_STORE = { headers: { "cache-control": "no-store" } };

async function requireAdmin(context) {
  const user = await currentUser(context);
  if (!user) return unauthorized();
  if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

// Admin site settings: plans, promotions, announcements, notifications and the "coming soon" switch.
export const Route = createFileRoute("/api/admin/drafts")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const denied = await requireAdmin(context);
        if (denied) return denied;
        return Response.json(shapeDraft(await readDraft(context)), NO_STORE);
      },
      POST: async ({ request, context }) => {
        const denied = await requireAdmin(context);
        if (denied) return denied;
        const body = await readJson(request, 400000);
        if (!body) return badRequest();
        if (typeof body.coming_soon === "boolean") {
          return Response.json({ coming_soon: await setComingSoon(context, body.coming_soon) }, NO_STORE);
        }
        if (!body.payload || !Number.isInteger(body.revision)) return badRequest();
        try {
          const res = await saveDraft(context, body.payload, body.revision);
          if (res.conflict) return Response.json({ error: "conflict" }, { status: 409 });
          return Response.json(res, NO_STORE);
        } catch (e) {
          return Response.json({ error: e?.message || "invalid" }, { status: 400 });
        }
      },
    },
  },
});