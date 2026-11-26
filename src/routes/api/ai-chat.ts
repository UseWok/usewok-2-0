import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(30),
});

const INSTRUCTIONS = `You are the UseWok assistant. UseWok helps SaaS brands grow their visibility in search engines and AI answers (SEO, AEO and GEO): brand mentions, authority articles, prompts tracking and backlinks.
Answer the user's question clearly and concisely, in the user's language. Never invent figures about a specific brand.
Reply ONLY with JSON: {"reasoning":[{"kind":"step","text":"..."}],"answer":"..."} with 2 to 4 short reasoning steps.`;

export const Route = createFileRoute("/api/ai-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { requireWorkspaceOperation } = await import('@/lib/account-access.server');
        const denied = await requireWorkspaceOperation(request); if (denied) return denied;
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
        const { askText, aiErrorResponse } = await import("@/lib/server/ai.server");
        try {
          const transcript = parsed.data.messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");
          const raw = await askText(INSTRUCTIONS, transcript);
          let out: { answer?: unknown; reasoning?: unknown } = {};
          try { out = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()); } catch { out = { answer: raw, reasoning: [] }; }
          const answer = typeof out.answer === "string" ? out.answer : raw;
          const reasoning = Array.isArray(out.reasoning) ? out.reasoning.slice(0, 6) : [];
          return Response.json({ answer, reasoning });
        } catch (e) {
          return aiErrorResponse(e);
        }
      },
    },
  },
});
