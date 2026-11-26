import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

// Every minute: sends the grouped support reply emails whose 60-second window has closed.
export const Route = createFileRoute("/api/public/jobs/support-emails")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { flushReplyEmails } = await import("@/lib/support.server");
        return Response.json({ sent: await flushReplyEmails() });
      },
    },
  },
});
