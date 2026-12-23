import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";

const IMPACTS = new Set(["nice_to_have", "important", "critical"]);
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

// "Submit an idea": stores the idea with the page and section it is about. Signed-in accounts only.
export const Route = createFileRoute("/api/ideas")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 8000);
        const title = clip(body?.title, 80);
        const description = clip(body?.description, 600);
        const page = clip(body?.page, 60);
        if (!title || !description || !page) return badRequest("Give your idea a title, a description and a page.");
        const impact = IMPACTS.has(body?.impact) ? body.impact : "important";
        const idea = await context.getBase44().asServiceRole.entities.IdeaSubmission.create({
          user_id: user.id,
          email: user.email || "",
          workspace_id: clip(body?.ws, 80),
          title,
          description,
          page,
          section: clip(body?.section, 60),
          impact,
          notify: body?.notify !== false,
          screenshots: Math.max(0, Math.min(5, Number(body?.screenshots) || 0)),
          status: "in_review",
        });
        return Response.json({ ok: true, id: idea.id }, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});