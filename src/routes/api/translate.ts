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
        const { complete } = await import("@/lib/server/external-ai.server");
        const r = await complete({
          model: "deepseek-v4.1-flash-fast", maxTokens: 8000, temperature: 0, timeoutMs: 45_000, json: true,
          messages: [
            { role: "system", content: `Translate each string of the "texts" array into the language with code "${to}". Keep brand names (UseWok), numbers, prices, URLs, HTML tags and placeholders unchanged. Reply ONLY with a JSON object {"out": [...]} of the same length, in the same order.` },
            { role: "user", content: JSON.stringify({ texts }) },
          ],
        });
        if (!r.ok) return Response.json({ error: r.status === 429 ? "busy" : "unavailable" }, { status: r.status === 429 ? 429 : 502 });
        let out: unknown;
        try { out = (JSON.parse(r.text.replace(/^```(?:json)?|```$/g, "").trim()) as { out?: unknown }).out; } catch { out = null; }
        if (!Array.isArray(out) || out.length !== texts.length) return Response.json({ error: "bad_output" }, { status: 502 });
        return Response.json({ out: out.map((v) => (typeof v === "string" ? v : "")) });
      },
    },
  },
});
