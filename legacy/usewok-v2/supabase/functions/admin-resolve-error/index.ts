import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { streamText } from "npm:ai";
import { createCheaperProvider } from "../_shared/cheaper-provider.ts";

const json = (body: unknown, status = 200, extraHeaders?: HeadersInit) => {
  const headers = new Headers({ ...corsHeaders, "Content-Type": "application/json" });
  new Headers(extraHeaders).forEach((value, name) => headers.set(name, value));
  return new Response(JSON.stringify(body), { status, headers });
};

function safeGatewayMessage(error: unknown) {
  const candidate = error as { statusCode?: number; status?: number; message?: string; responseBody?: string };
  const status = Number(candidate?.statusCode || candidate?.status || 500);
  const text = String(candidate?.message || candidate?.responseBody || "");
  if (status === 402) return { status, message: "Cheaper Inference balance is insufficient." };
  if (status === 403) return { status, message: text || "AI access is disabled or unavailable for this workspace." };
  if (status === 429) return { status, message: "Cheaper Inference is rate limited. Wait before trying again." };
  if (status === 400) return { status, message: text || "The error description could not be analyzed." };
  if (status === 401) return { status, message: "Cheaper Inference is not configured for this project." };
  return { status: status >= 500 ? status : 500, message: text || "The error assistant is unavailable right now." };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ message: "Method not allowed." }, 405);

  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ message: "Sign in as an administrator to use this assistant." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const inferenceApiKey = Deno.env.get("CHEAPER_INFERENCE_API_KEY");
  if (!url || !serviceKey || !inferenceApiKey) return json({ message: "Cheaper Inference is not configured." }, 500);

  const db = createClient(url, serviceKey);
  const { data: userData, error: userError } = await db.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user) return json({ message: "Your session is no longer valid." }, 401);

  const { data: allowed, error: roleError } = await db.rpc("has_role", { _user_id: user.id, _role: "admin" });
  if (roleError || !allowed) return json({ message: "This assistant is restricted to UseWok administrators." }, 403);

  let description = "";
  try {
    const body = await req.json();
    description = typeof body?.description === "string" ? body.description.trim() : "";
  } catch {
    return json({ message: "Invalid request body." }, 400);
  }
  if (description.length < 20 || description.length > 6000) {
    return json({ message: "Describe the error in 20 to 6,000 characters." }, 400);
  }

  const provider = createCheaperProvider(inferenceApiKey);
  try {
    const result = streamText({
      model: provider.responses("gpt-6-astra"),
      maxRetries: 0,
      system: [
        "You are UseWok's internal incident-resolution assistant.",
        "Analyze only the administrator's supplied description. Do not claim you inspected logs, code, or production state.",
        "Give concise, actionable guidance using these exact headings: Likely cause, Verify first, Resolution steps, Safety checks.",
        "Use numbered steps under Resolution steps. State uncertainty clearly. Never request or reveal passwords, tokens, API keys, private user data, or secrets.",
        "Prefer reversible checks before destructive actions. If evidence is missing, name exactly what evidence an administrator should collect.",
      ].join(" "),
      prompt: `Administrator error report:\n\n${description}`,
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
    });
    const guidance = (await result.text).trim();
    if (!guidance) return json({ message: "Cheaper Inference returned no resolution steps." }, 502);
    return json({ guidance });
  } catch (error) {
    const failure = safeGatewayMessage(error);
    console.error("admin-resolve-error failed", { status: failure.status, message: failure.message });
    return json({ message: failure.message }, failure.status);
  }
});