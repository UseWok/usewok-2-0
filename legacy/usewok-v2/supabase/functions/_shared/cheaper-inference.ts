// All application inference is sent directly to Cheaper Inference. No provider fallback.
export const INFERENCE_BASE = "https://api.cheaperinference.com/v1";

export class InferenceError extends Error {
  constructor(message: string, public code = "provider_error", public status = 502) { super(message); }
}

export function inferenceKey() {
  const key = Deno.env.get("CHEAPER_INFERENCE_API_KEY");
  if (!key) throw new InferenceError("Cheaper Inference is not configured. No alternative provider was used.", "provider_not_connected", 503);
  return key;
}

export function providerModel(model: string) {
  const id = model.replace(/^(openai|google|anthropic)\//, "");
  return id === "claude-haiku-4-5" ? "claude-haiku-4.5" : id;
}

export async function inferenceRequest(path: "/chat/completions" | "/images/generations", payload: Record<string, unknown>, timeoutMs = 45000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${INFERENCE_BASE}${path}`, {
      method: "POST", signal: controller.signal,
      headers: { Authorization: `Bearer ${inferenceKey()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, model: providerModel(String(payload.model || "")) }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const code = response.status === 429 ? "rate_limited" : response.status === 402 ? "payment_required" : response.status === 404 ? "model_unavailable" : "provider_error";
      throw new InferenceError(`Cheaper Inference: ${data?.error?.message || data?.message || `request failed (${response.status})`}. No alternative provider was used.`, code, response.status);
    }
    if (!data) throw new InferenceError("Cheaper Inference returned an unreadable response.");
    return data;
  } catch (error) {
    if (error instanceof InferenceError) throw error;
    throw new InferenceError("Cheaper Inference did not complete the request. It may have started; no automatic retry or alternative provider was used.", "provider_outcome_unknown", 504);
  } finally { clearTimeout(timer); }
}

// Reads an OpenAI-style SSE stream (or a plain JSON body if the provider ignores `stream`) into the final text.
export async function readCompletionText(response: Response): Promise<string> {
  if (!(response.headers.get("content-type") || "").includes("text/event-stream")) {
    const data = await response.json().catch(() => null);
    if (!data) throw new InferenceError("Cheaper Inference returned an unreadable response.");
    if (data.error) throw new InferenceError(`Cheaper Inference: ${data.error.message || "request failed"}. No alternative provider was used.`);
    return String(data?.choices?.[0]?.message?.content ?? "");
  }
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "", text = "";
  const handle = (line: string) => {
    const value = line.trim();
    if (!value.startsWith("data:")) return;
    const raw = value.slice(5).trim();
    if (!raw || raw === "[DONE]") return;
    let chunk: any;
    try { chunk = JSON.parse(raw); } catch { return; }
    if (chunk?.error) throw new InferenceError(`Cheaper Inference: ${chunk.error.message || "request failed"}. No alternative provider was used.`);
    const delta = chunk?.choices?.[0]?.delta?.content ?? chunk?.choices?.[0]?.message?.content;
    if (typeof delta === "string") text += delta;
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    lines.forEach(handle);
  }
  if (buffer) handle(buffer);
  return text;
}

// Text completions stream from the provider: non-streaming responses for long prompts can stall
// for minutes at Cheaper Inference while the identical streamed request finishes in seconds.
export async function completeInference(payload: Record<string, unknown>, timeoutMs = 45000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let text = "";
  try {
    const response = await fetch(`${INFERENCE_BASE}/chat/completions`, {
      method: "POST", signal: controller.signal,
      headers: { Authorization: `Bearer ${inferenceKey()}`, "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({ ...payload, model: providerModel(String(payload.model || "")), stream: true }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      const code = response.status === 429 ? "rate_limited" : response.status === 402 ? "payment_required" : response.status === 404 ? "model_unavailable" : "provider_error";
      throw new InferenceError(`Cheaper Inference: ${data?.error?.message || data?.message || `request failed (${response.status})`}. No alternative provider was used.`, code, response.status);
    }
    text = await readCompletionText(response);
  } catch (error) {
    if (error instanceof InferenceError) throw error;
    throw new InferenceError("Cheaper Inference did not complete the request. It may have started; no automatic retry or alternative provider was used.", "provider_outcome_unknown", 504);
  } finally { clearTimeout(timer); }
  if (!text.trim()) throw new InferenceError("Cheaper Inference returned no text.", "empty_response");
  return text.trim();
}
// ─── Metered calls: read the provider's own billed cost for each request ─────────────
// Streams use receipt mode (x-ci-stream-receipt) whose final frame carries the settled charge;
// JSON responses carry `request_id` + `billing`. A "pending" charge is reconciled later
// through the usage API, never estimated.
export type InferenceBilling = { requestId: string | null; status: "settled" | "cached" | "failed" | "pending" | "unknown"; costUsd: number | null };

function billingFrom(requestId: string | null, billing: any): InferenceBilling {
  const status = ["settled", "cached", "failed", "pending"].includes(billing?.status) ? billing.status : (requestId ? "pending" : "unknown");
  const cost = billing?.billed_cost_usd == null ? null : Number(billing.billed_cost_usd);
  return { requestId, status, costUsd: Number.isFinite(cost as number) ? cost : null };
}

export class MeteredInferenceError extends InferenceError {
  constructor(base: InferenceError, public billing: InferenceBilling) { super(base.message, base.code, base.status); }
}

/** Prompt cache: `on` + one stable session id per conversation keeps the repeated prefix
 *  (instructions + client memory + earlier turns) on the same upstream so its cache stays warm.
 *  Cache reads are billed at the provider's reduced rate and show up in billed_cost_usd. */
// stream:false is for long-reasoning models (Gemini 4 Carbon): its stream can be cut by the provider before the first word.
export type InferenceOptions = { cacheSession?: string | null; onDelta?: (text: string) => void; stream?: boolean };

export async function completeInferenceMetered(payload: Record<string, unknown>, timeoutMs = 45000, opts: InferenceOptions = {}): Promise<{ text: string; billing: InferenceBilling }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let requestId: string | null = null; let receipt: any = null; let text = "";
  const cache: Record<string, string> = opts.cacheSession ? { "x-ci-prompt-cache": "on", "x-ci-prompt-cache-scope": "session", "x-ci-prompt-cache-session": opts.cacheSession } : {};
  try {
    const response = await fetch(`${INFERENCE_BASE}/chat/completions`, {
      method: "POST", signal: controller.signal,
      headers: { Authorization: `Bearer ${inferenceKey()}`, "Content-Type": "application/json", Accept: opts.stream === false ? "application/json" : "text/event-stream", "x-ci-stream-receipt": "1", ...cache },
      body: JSON.stringify({ ...payload, model: providerModel(String(payload.model || "")), stream: opts.stream !== false }),
    });
    requestId = response.headers.get("x-ci-request-id") || response.headers.get("X-Cheaper-Inference-Request-Id");
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      const code = response.status === 429 ? "rate_limited" : response.status === 402 ? "payment_required" : response.status === 404 ? "model_unavailable" : "provider_error";
      throw new InferenceError(`Cheaper Inference: ${data?.error?.message || data?.message || `request failed (${response.status})`}. No alternative provider was used.`, code, response.status);
    }
    if (!(response.headers.get("content-type") || "").includes("text/event-stream")) {
      const data = await response.json().catch(() => null);
      if (!data) throw new InferenceError("Cheaper Inference returned an unreadable response.");
      if (data.error) throw new InferenceError(`Cheaper Inference: ${data.error.message || "request failed"}. No alternative provider was used.`);
      requestId = data.request_id || requestId; receipt = data.billing || null;
      text = String(data?.choices?.[0]?.message?.content ?? "");
    } else {
      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const handle = (line: string) => {
        const value = line.trim();
        if (!value.startsWith("data:")) return;
        const raw = value.slice(5).trim();
        if (!raw || raw === "[DONE]") return;
        let chunk: any;
        try { chunk = JSON.parse(raw); } catch { return; }
        if (chunk?.type === "response.cheaper_inference.request") { requestId = chunk.cheaper_inference?.request_id || requestId; return; }
        if (chunk?.type === "response.cheaper_inference.receipt") { requestId = chunk.cheaper_inference?.request_id || requestId; receipt = chunk.cheaper_inference?.billing || null; return; }
        if (chunk?.error) throw new InferenceError(`Cheaper Inference: ${chunk.error.message || "request failed"}. No alternative provider was used.`);
        const delta = chunk?.choices?.[0]?.delta?.content ?? chunk?.choices?.[0]?.message?.content;
        if (typeof delta === "string" && delta) { text += delta; opts.onDelta?.(delta); }
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        lines.forEach(handle);
      }
      if (buffer) handle(buffer);
    }
  } catch (error) {
    const base = error instanceof InferenceError ? error : new InferenceError("Cheaper Inference did not complete the request. It may have started; no automatic retry or alternative provider was used.", "provider_outcome_unknown", 504);
    throw new MeteredInferenceError(base, billingFrom(requestId, receipt));
  } finally { clearTimeout(timer); }
  const billing = billingFrom(requestId, receipt);
  if (!text.trim()) throw new MeteredInferenceError(new InferenceError("Cheaper Inference returned no text.", "empty_response"), billing);
  return { text: text.trim(), billing };
}

export async function inferenceRequestMetered(path: "/images/generations", payload: Record<string, unknown>, timeoutMs = 45000): Promise<{ data: any; billing: InferenceBilling }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let requestId: string | null = null;
  try {
    const response = await fetch(`${INFERENCE_BASE}${path}`, {
      method: "POST", signal: controller.signal,
      headers: { Authorization: `Bearer ${inferenceKey()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, model: providerModel(String(payload.model || "")) }),
    });
    requestId = response.headers.get("x-ci-request-id") || response.headers.get("X-Cheaper-Inference-Request-Id");
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const code = response.status === 429 ? "rate_limited" : response.status === 402 ? "payment_required" : response.status === 404 ? "model_unavailable" : "provider_error";
      throw new InferenceError(`Cheaper Inference: ${data?.error?.message || data?.message || `request failed (${response.status})`}. No alternative provider was used.`, code, response.status);
    }
    if (!data) throw new InferenceError("Cheaper Inference returned an unreadable response.");
    return { data, billing: billingFrom(data.request_id || requestId, data.billing) };
  } catch (error) {
    if (error instanceof MeteredInferenceError) throw error;
    const base = error instanceof InferenceError ? error : new InferenceError("Cheaper Inference did not complete the request. It may have started; no automatic retry or alternative provider was used.", "provider_outcome_unknown", 504);
    throw new MeteredInferenceError(base, billingFrom(requestId, null));
  } finally { clearTimeout(timer); }
}

/** Looks up the settled charge of earlier requests (provider usage API). Unknown ids are simply absent. */
export async function settledInferenceCosts(ids: string[]): Promise<Map<string, InferenceBilling>> {
  const out = new Map<string, InferenceBilling>();
  const list = [...new Set(ids.filter(Boolean))].slice(0, 100);
  if (!list.length) return out;
  try {
    const r = await fetch(`https://api.cheaperinference.com/v1/usage/requests?request_ids=${list.join(",")}`, { headers: { Authorization: `Bearer ${inferenceKey()}` }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return out;
    const d = await r.json().catch(() => null);
    for (const row of d?.data || []) {
      const status = row.status === "settled" || row.status === "cached" || row.status === "failed" ? row.status : "pending";
      out.set(String(row.request_id).toLowerCase(), billingFrom(row.request_id, { status, billed_cost_usd: row.billed_cost_usd }));
    }
  } catch { /* stays pending */ }
  return out;
}

// ─── App image model (one place) ─────────────────────────────────────────────────────
// Owner choice (Nov 11): GPT-Image-2.5 Sunburst, quality "xhigh" (accepted by the provider since Nov 11 17:40 UTC),
// complexity high. No substitute model: a rejection surfaces as an explicit error.
export const IMAGE_MODEL = "gpt-image-2.5-sunburst";
export async function generateImageMetered(prompt: string, size: string, timeoutMs = 240000): Promise<{ data: any; billing: InferenceBilling; model: string }> {
  const r = await inferenceRequestMetered("/images/generations", { model: IMAGE_MODEL, prompt, size, quality: "xhigh", complexity: "high", n: 1 }, timeoutMs);
  return { ...r, model: IMAGE_MODEL };
}

/** Image generation guided by supplied images (design references + official logos). Same IMAGE_MODEL; the provider's
 * edits endpoint accepts quality up to "high" (it rejects "xhigh"), so "high" is the best available there. */
export async function editImageMetered(prompt: string, images: { name: string; type: string; bytes: Uint8Array }[], size: string, timeoutMs = 120000): Promise<{ data: any; billing: InferenceBilling; model: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let requestId: string | null = null;
  try {
    const form = new FormData();
    form.set("model", providerModel(IMAGE_MODEL)); form.set("prompt", prompt); form.set("size", size); form.set("quality", "high"); form.set("n", "1");
    for (const img of images) form.append("image[]", new Blob([img.bytes], { type: img.type }), img.name);
    const response = await fetch(`${INFERENCE_BASE}/images/edits`, { method: "POST", signal: controller.signal, headers: { Authorization: `Bearer ${inferenceKey()}` }, body: form });
    requestId = response.headers.get("x-ci-request-id") || response.headers.get("X-Cheaper-Inference-Request-Id");
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new InferenceError(`Cheaper Inference: ${data?.error?.message || data?.message || `request failed (${response.status})`}. No alternative provider was used.`, response.status === 429 ? "rate_limited" : "provider_error", response.status);
    if (!data?.data?.[0]?.b64_json) throw new InferenceError("Cheaper Inference returned no image.");
    return { data, billing: billingFrom(data.request_id || requestId, data.billing), model: IMAGE_MODEL };
  } catch (error) {
    if (error instanceof MeteredInferenceError) throw error;
    const base = error instanceof InferenceError ? error : new InferenceError("Cheaper Inference did not complete the image. No automatic retry was used.", "provider_outcome_unknown");
    throw new MeteredInferenceError(base, billingFrom(requestId, null));
  } finally { clearTimeout(timer); }
}
