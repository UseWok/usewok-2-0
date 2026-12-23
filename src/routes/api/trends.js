import { createFileRoute } from "@tanstack/react-router";
import { currentUser, profileFor, unauthorized } from "@/lib/account.server";
import { membership } from "@/lib/workspace.server";
import { workspaceExplorer } from "@/lib/ai-inspect.server";
import {isPreview,demoProfile} from '@/lib/workspace-preview.server';
import {homeMetricsPayload} from '@/lib/home-metrics-payload.server';
import { searchTrends, vocabularyOf } from "@/lib/search-trends.server";

// The trends of one workspace the caller belongs to: Google's trending searches in its priority countries
// (relevant ones first) and what is rising in its own stored AI answers (topics and cited sources).
export const Route = createFileRoute("/api/trends")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const m = await membership(context, user, new URL(request.url).searchParams.get("ws"));
        if (!m) return Response.json({ error: "Workspace not found." }, { status: 404 });
        if(isPreview(request,user)){
          const {explorer}=await homeMetricsPayload(context,m.workspace,{profile:demoProfile,isAdmin:true,preview:true});
          return Response.json({search:{items:[],read_at:new Date().toISOString()},ai:explorer.trends},{headers:{'cache-control':'private, no-store'}});
        }
        const profile = await profileFor(context, user);
        const explorer = await workspaceExplorer(context, m.workspace, profile, user.role === "admin");
        const search = await searchTrends(m.workspace.priority_countries, vocabularyOf(m.workspace, explorer));
        return Response.json({ search, ai: explorer?.trends || null }, { headers: { "cache-control": "private, max-age=600" } });
      },
    },
  },
});