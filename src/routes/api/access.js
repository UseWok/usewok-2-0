import { createFileRoute } from "@tanstack/react-router";
import { currentUser, profileFor, readJson, sessionUser, unauthorized } from "@/lib/account.server";
import { touchSession } from "@/lib/sessions.server";
import { readDraft } from "@/lib/site-draft.server";
import sessionWorkerUrl from "@/lib/session-events.worker.js?worker&url";

// Called once per page by the session script: who is signed in, their onboarding progress, and where
// they belong (an unfinished questionnaire is resumed before the workspace opens).
export const Route = createFileRoute("/api/access")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        // independent reads run together: this call gates every page, so its speed is the page's speed
        const gate = user.role === "admin" ? null : readDraft(context).catch(() => null);
        const [alive, body0, profile] = await Promise.all([touchSession(context, user, request), readJson(request, 2000), profileFor(context, user)]);
        if (!alive) return Response.json({ error: "revoked" }, { status: 401 });
        const body = body0 || {};
        const path = typeof body.path === "string" ? body.path.slice(0, 200) : "";
        const onboarding = path.startsWith("/onboarding");
        let redirect = null;
        const workspace = /^\/(?:workspace|obsolete|dashboard|app)(?:\/|$)/.test(path) || /^\/(?:en|fr|es|de|it|pt|nl|zh)\/[a-z0-9-]+$/.test(path);
        const ready = profile.step >= 5 || (profile.step === 4 && Object.hasOwn(profile.answers || {}, "plan"));
        if (!profile.completed && workspace) redirect = ready ? "/onboarding-ready" : profile.step >= 4 ? "/onboarding-plan" : "/onboarding";
        else if (profile.completed && onboarding) redirect = "/workspace";
        // Admin "coming soon" switch: every signed-in account except admins sees the Coming soon page.
        if (gate && path !== "/coming-soon" && (await gate)?.coming_soon) redirect = "/coming-soon";
        return Response.json(
          {
            user: sessionUser(user, profile),
            name: profile.name || user.full_name || "",
            answers: profile.answers || {},
            step: profile.step || 0,
            completed: !!profile.completed,
            referralCode: profile.referral_code || null,
            referralUsed: !!profile.referral_used,
            createdAt: user.created_date || null,
            session: { rowId: alive, appId: import.meta.env.VITE_BASE44_APP_ID, worker: sessionWorkerUrl },
            language: profile.language || null,
            redirect,
          },
          { headers: { "cache-control": "no-store" } },
        );
      },
    },
  },
});