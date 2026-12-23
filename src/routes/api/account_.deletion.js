import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { removeWorkspace } from "@/lib/workspace.server";

// Closes the signed-in account: confirmed with its own email, then every record it owns is removed.
// Workspaces shared with other members are only left, never deleted.
export const Route = createFileRoute("/api/account_/deletion")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 1000);
        if (!body || String(body.confirm || "").trim().toLowerCase() !== String(user.email).toLowerCase()) {
          return badRequest("Type your account email to confirm.");
        }
        const e = context.getBase44().asServiceRole.entities;
        const memberships = await e.WorkspaceMember.filter({ user_id: user.id }, "created_date", 100);
        for (const m of memberships) {
          const others = await e.WorkspaceMember.count({ workspace_id: m.workspace_id, user_id: { $ne: user.id } });
          if (m.role === "owner" && !others) await removeWorkspace(context, m.workspace_id);
          else await e.WorkspaceMember.delete(m.id);
        }
        await e.AccountProfile.deleteMany({ user_id: user.id });
        await e.AiChatArchive.deleteMany({ user_id: user.id });
        await e.SupportThread.deleteMany({ user_id: user.id });
        await e.User.delete(user.id);
        return Response.json({ ok: true });
      },
    },
  },
});