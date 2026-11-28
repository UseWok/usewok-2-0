import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { accountAccess, accountCaller, PRIVATE_HEADERS } from "@/lib/account-access.server";
import { activePack, chargeRequest, creditState } from "@/lib/server/credits.server";
import { complete, providerConfigured } from "@/lib/server/external-ai.server";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(30),
});

/** Production assistant model, configurable server-side. Never Lovable AI Gateway. */
const ASSISTANT_MODEL = process.env["ASSISTANT_MODEL"] ?? "gemini-3.8-flash";

export const Route = createFileRoute("/api/ai-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: PRIVATE_HEADERS });
        const access = await accountAccess(c);
        if (access.redirect) return Response.json({ error: "restricted", redirect: access.redirect }, { status: 403, headers: PRIVATE_HEADERS });
        const workspaceId = c.profile.workspace_id;
        if (!workspaceId) return Response.json({ error: "no_workspace" }, { status: 409, headers: PRIVATE_HEADERS });

        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: PRIVATE_HEADERS });

        const pack = await activePack(c.admin, c.user.id);
        const state = await creditState(c.admin, workspaceId, pack);
        if (state.exhausted) return Response.json({ error: "credits", credits: { available: state.available } }, { status: 402, headers: PRIVATE_HEADERS });
        if (!providerConfigured()) return Response.json({ error: "other" }, { status: 503, headers: PRIVATE_HEADERS });

        const result = await complete({
          model: ASSISTANT_MODEL,
          messages: parsed.data.messages.map((m) => ({ role: m.role, content: m.content })),
          maxTokens: 1200,
          temperature: 0.4,
          timeoutMs: 60_000,
        });
        if (!result.ok) {
          return Response.json({ error: "other", credits: { available: state.available } }, { status: 502, headers: PRIVATE_HEADERS });
        }

        // The request already succeeded: it is charged exactly once and may finish even when it
        // exhausts the balance, which the server then clamps to zero.
        const charged = await chargeRequest(c.admin, {
          workspaceId, userId: c.user.id, requestId: crypto.randomUUID(), kind: "chat",
          model: result.model, promptTokens: result.usage.promptTokens, completionTokens: result.usage.completionTokens,
          costUsd: result.usage.costUsd, allowance: state.allowance,
        });
        return Response.json({
          answer: result.text,
          reasoning: [],
          model: result.model,
          credits: { available: charged.availableCredits, debited: charged.creditsDebited },
        }, { headers: PRIVATE_HEADERS });
      },
    },
  },
});
