import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Every 2 hours (≤10 agent actions per workspace per day): the autonomous agent loop (scans, opportunities, article text + image, delivery).
export const Route = createFileRoute("/api/public/jobs/agents")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { runAgentTick } = await import("@/lib/server/agent-loop.server");
        const work = runAgentTick().catch((e) => { console.error("agent tick failed", e); return { steps: 0 }; });
        // Answer the scheduler at once; the runtime keeps the tick alive after the response.
        const waitUntil = (request as unknown as { waitUntil?: (p: Promise<unknown>) => void }).waitUntil;
        if (typeof waitUntil === "function") { waitUntil.call(request, work); return Response.json({ accepted: true }, { status: 202 }); }
        return Response.json(await work);
      },
    },
  },
});
