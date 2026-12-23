import { createFileRoute } from "@tanstack/react-router";
import { badRequest, cleanName, currentUser, profileFor, readJson, unauthorized, updateProfile } from "@/lib/account.server";

const ACTIONS = new Set(["save", "plan", "complete"]);

// Saves the onboarding questionnaire as it is filled in, and marks it finished on "Enter the app".
export const Route = createFileRoute("/api/onboarding")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 150000);
        if (!body?.answers || typeof body.answers !== "object" || Array.isArray(body.answers)) return badRequest();
        const action = ACTIONS.has(body.action) ? body.action : "save";
        const step = Math.max(0, Math.min(10, Number(body.step) || 0));
        const profile = await profileFor(context, user);
        if (profile.completed) return Response.json({ ok: true, completed: true });
        const answers = { ...body.answers };
        // the questionnaire photo is a small square JPEG; anything larger is dropped rather than stored
        if (typeof answers.avatar === "string" && answers.avatar.length > 120000) answers.avatar = "";
        const patch = { answers, step: action === "save" ? step : Math.max(step, 5) };
        if (answers.name) patch.name = cleanName(answers.name);
        if (typeof answers.avatar === "string") patch.avatar = answers.avatar;
        if (action === "complete") patch.completed = true;
        await updateProfile(context, profile.id, patch);
        // every duplicate row of this account is marked finished too, so no read can send it back to the questions
        if (action === "complete") {
          await context.getBase44().asServiceRole.entities.AccountProfile.updateMany({ user_id: user.id, completed: false }, { $set: { completed: true } });
        }
        return Response.json({ ok: true, completed: action === "complete" || !!profile.completed });
      },
    },
  },
});