import { createFileRoute } from "@tanstack/react-router";
import { currentUser, profileFor, unauthorized } from "@/lib/account.server";
import { membership } from "@/lib/workspace.server";
import { homeMetricsPayload } from "@/lib/home-metrics-payload.server";
import {isPreview,demoProfile} from '@/lib/workspace-preview.server';

const NO_STORE = { headers: { "cache-control": "no-store" } };

// Home and Explorer metrics of one workspace the caller belongs to (the first one when none is given).
export const Route = createFileRoute("/api/home-metrics")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        let wsId = new URL(request.url).searchParams.get("ws");
        if (!wsId) {
          const [first] = await context.getBase44().asServiceRole.entities.WorkspaceMember.filter({ user_id: user.id }, "created_date", 1);
          wsId = first?.workspace_id;
        }
        const m = wsId ? await membership(context, user, wsId) : null;
        if (!m) return Response.json({ error: "Workspace not found." }, { status: 404 });
        const preview=isPreview(request,user),profile=preview?demoProfile:await profileFor(context,user);
        return Response.json(await homeMetricsPayload(context,m.workspace,{profile,preview,isAdmin:user.role==='admin'}),NO_STORE);
      },
    },
  },
});