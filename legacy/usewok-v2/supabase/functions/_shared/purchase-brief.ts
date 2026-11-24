import { sendTemplateEmail } from "./transactional-email-templates/send-email.ts";
import { completeInference } from "./cheaper-inference.ts";

const EMOJI: Record<string, string> = { foundation: "🧱", growth: "🚀", authority: "👑" };

function clip(v: unknown, n = 4000) {
  try {
    const s = typeof v === "string" ? v : JSON.stringify(v, null, 2);
    return (s ?? "").slice(0, n);
  } catch {
    return "";
  }
}

/** Builds an agent-ready brief with Gemini and emails it to support. Never throws. */
export async function sendPurchaseBrief(input: {
  sessionId: string;
  planId: string;
  planName: string;
  amount: string;
  mode: string;
  email: string | null;
  name: string | null;
  address: unknown;
  clientContext: unknown;
}) {
  try {
    const ctx: any = input.clientContext && typeof input.clientContext === "object" ? input.clientContext : {};
    const site = String(ctx?.answers?.url || ctx?.scan?.domain || "").slice(0, 200);
    const facts = [
      `plan: ${input.planName} (${input.planId})`,
      `amount: ${input.amount} · ${input.mode === "subscription" ? "monthly" : "one-time"}`,
      `email: ${input.email ?? "unknown"}`,
      `name: ${input.name ?? "unknown"}`,
      `billing address: ${clip(input.address, 500)}`,
      `website: ${site || "unknown"}`,
      `questionnaire answers: ${clip(ctx.answers, 3000)}`,
      `visibility scan: ${clip(ctx.scan, 3000)}`,
      `stripe session: ${input.sessionId}`,
    ].join("\n");

    let brief = "Brief generation failed — use the raw data below.";
    const key = Deno.env.get("CHEAPER_INFERENCE_API_KEY");
    if (key) {
      try {
        const text = await completeInference({
          model: "google/gemini-3.6-flash",
          messages: [
            {
              role: "system",
              content:
                "You write internal briefs in US English for AI agents that will register a SaaS on directories and write articles about it. Use ONLY the facts given; write 'unknown' when missing, never invent. Plain text, no markdown tables. Sections: 1) Purchase summary 2) Company & product (name, website, one-line pitch, category, target customers, regions) 3) Directory submission fields (name, URL, short description ≤160 chars, long description ~500 chars, categories, tags, contact email) 4) Article angles (5 titles + keywords) 5) Notes & missing info to request from the customer.",
            },
            { role: "user", content: facts },
          ],
        });
        if (typeof text === "string" && text.trim()) brief = text.trim();
      } catch {
        console.error("purchase brief Cheaper Inference unavailable; retaining raw facts");
      }
    }

    const emoji = EMOJI[input.planName.toLowerCase().split(" ")[0]] ?? "📦";
    const subject = `💸${emoji} New purchase · ${input.planName} (${input.amount}) · ${site || input.email || "unknown"} — AI agent brief`;
    await sendTemplateEmail("purchase-brief", "support@usewok.com", {
      templateData: { subject, brief, facts },
      idempotencyKey: `purchase-brief-${input.sessionId}`,
    });
  } catch (error) {
    console.error("purchase brief failed", error);
  }
}
