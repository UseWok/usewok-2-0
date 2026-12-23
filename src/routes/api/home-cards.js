import { createFileRoute } from "@tanstack/react-router";
import { currentUser, unauthorized } from "@/lib/account.server";
import { membership } from "@/lib/workspace.server";
import { homeCardsPayload } from "@/lib/home-cards.server";
import {isPreview,sampleCards} from '@/lib/workspace-preview.server';

// Home cards: GET ?ws=<id>. Members only.
const headers = { "cache-control": "private, no-store" };

export const Route = createFileRoute("/api/home-cards")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const m = await membership(context, user, new URL(request.url).searchParams.get("ws"));
        if (!m) return Response.json({ error: "Workspace not found." }, { status: 404 });
        if(isPreview(request,user))return Response.json(await sampleCards(m.workspace),{headers});
        return Response.json(await homeCardsPayload(context, m.workspace.id), { headers });
      },
    },
  },
});