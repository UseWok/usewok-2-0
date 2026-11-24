import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  to: z.string().regex(/^[a-z]{2}(-[A-Za-z]{2,4})?$/),
  texts: z.array(z.string().max(4000)).min(1).max(120),
});

export const Route = createFileRoute("/api/translate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
        const { to, texts } = parsed.data;
        if (texts.reduce((n, t) => n + t.length, 0) > 14000) return Response.json({ error: "too_large" }, { status: 413 });
        const { askText, aiErrorResponse } = await import("@/lib/server/ai.server");
        try {
          const raw = await askText(
            `Translate each string of the JSON array into the language with code "${to}". Keep brand names (UseWok), numbers, prices, URLs, HTML tags and placeholders unchanged. Reply ONLY with a JSON array of the same length, in the same order.`,
            JSON.stringify(texts),
          );
          let out: unknown;
          try { out = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim()); } catch { out = null; }
          if (!Array.isArray(out) || out.length !== texts.length) return Response.json({ error: "bad_output" }, { status: 502 });
          return Response.json({ out: out.map((v) => (typeof v === "string" ? v : "")) });
        } catch (e) {
          return aiErrorResponse(e);
        }
      },
    },
  },
});
