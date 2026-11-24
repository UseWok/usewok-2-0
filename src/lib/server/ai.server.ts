import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

export async function askText(instructions: string, input: string): Promise<string> {
  const res = await generateResponse({ model: "openai/gpt-6-astra", instructions, input });
  const parts: string[] = [];
  for (const item of res.output ?? []) {
    if (item.type === "message") {
      for (const c of item.content ?? []) if (c.type === "output_text") parts.push(c.text);
    }
  }
  return parts.join("").trim();
}

export function aiErrorResponse(e: unknown): Response {
  if (e instanceof GatewayError) {
    console.error("AI gateway error", e.code, e.httpStatus);
    const status = e.httpStatus === 429 ? 429 : e.httpStatus === 402 ? 402 : 502;
    return Response.json({ error: status === 429 ? "busy" : "unavailable" }, { status });
  }
  console.error(e);
  return Response.json({ error: "unavailable" }, { status: 500 });
}
