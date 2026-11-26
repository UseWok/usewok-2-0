import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(30),
});

export const Route = createFileRoute("/api/ai-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { requireWorkspaceOperation } = await import('@/lib/account-access.server');
        const denied = await requireWorkspaceOperation(request); if (denied) return denied;
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
        // The owner requires their external provider. Never silently spend Lovable AI credits.
        // Re-enable inference only with verified provider configuration and atomic usage accounting.
        return Response.json({ error: 'external_provider_not_configured', answer: 'UseWok AI is unavailable until the external provider and credit accounting are configured.', reasoning: [] }, { status: 503, headers: { 'cache-control': 'private, no-store' } });
      },
    },
  },
});
