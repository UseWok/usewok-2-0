import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, profileFor, readJson, unauthorized } from "@/lib/account.server";
import { membership } from "@/lib/workspace.server";
import { applyReferral, referralSource, workspaceReferralCode } from "@/lib/referral.server";

const noStore = { headers: { "cache-control": "no-store" } };
export const Route = createFileRoute("/api/referral")({ server: { handlers: {
  GET: async ({ context, request }) => {
    const source = await referralSource(context, new URL(request.url).searchParams.get("code"));
    return Response.json({ valid: !!source }, noStore);
  },
  POST: async ({ context, request }) => {
    const user = await currentUser(context);
    if (!user) return unauthorized();
    const body = await readJson(request, 500);
    if (body?.action === "issue") {
      const member = await membership(context, user, body.workspaceId);
      if (!member) return Response.json({ error: "Workspace not found." }, { status: 404 });
      const w = member.workspace;
      const code = w.referral_code || workspaceReferralCode(w.id);
      if (!w.referral_code) await context.getBase44().asServiceRole.entities.Workspace.update(w.id, { referral_code: code });
      return Response.json({ code }, noStore);
    }
    if (body?.action !== "apply" || typeof body.code !== "string" || body.code.length > 20) return badRequest();
    const profile = await profileFor(context, user);
    const result = await applyReferral(context, user, profile, body.code, request);
    if (result.error) return Response.json({ error: result.error }, { status: 400, ...noStore });
    return Response.json({ code: result.code }, noStore);
  },
} } });