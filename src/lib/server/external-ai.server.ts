/**
 * External inference provider (CheaperInference). Server-only: credentials come from process.env
 * and are never returned to the browser. Lovable AI Gateway is deliberately not used for inference.
 */
const BASE = () => (process.env['CheaperInference_BASE_URL'] ?? '').replace(/\/+$/, '');
const KEY = () => process.env['CheaperInference_API_KEY'] ?? '';

export type AiUsage = {
  promptTokens: number;
  completionTokens: number;
  /** Cost in the provider's billing currency (USD for this provider), from the provider itself. */
  costUsd: number;
  costSource: 'provider' | 'catalog';
};

export type AiResult =
  | { ok: true; text: string; usage: AiUsage; model: string }
  | { ok: false; error: string; status?: number };

export function providerConfigured(): boolean {
  return Boolean(BASE() && KEY());
}

type Catalog = { input: number; output: number };
let catalog: Map<string, Catalog> | null = null;
let catalogAt = 0;

async function pricing(): Promise<Map<string, Catalog>> {
  if (catalog && Date.now() - catalogAt < 600_000) return catalog;
  const next = new Map<string, Catalog>();
  try {
    const res = await fetch(`${BASE()}/models`, {
      headers: { authorization: `Bearer ${KEY()}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) {
      const body = await res.json() as { data?: { id?: string; pricing?: Record<string, string | null> }[] };
      for (const m of body.data ?? []) {
        const id = m.id, p = m.pricing;
        if (!id || !p) continue;
        const input = Number(p['input_per_million']), output = Number(p['output_per_million']);
        if (Number.isFinite(input) && Number.isFinite(output)) next.set(id, { input, output });
      }
    }
  } catch { /* catalog is a fallback only; the provider's own cost field wins */ }
  catalog = next;
  catalogAt = Date.now();
  return next;
}

export async function complete(options: {
  model: string;
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  maxTokens?: number;
  temperature?: number;
  /** Only models that genuinely advertise web-search may ask for it. */
  webSearch?: boolean;
  timeoutMs?: number;
  /** Ask for a JSON object reply. */
  json?: boolean;
}): Promise<AiResult> {
  if (!providerConfigured()) return { ok: false, error: 'provider_not_configured' };
  const body: Record<string, unknown> = {
    model: options.model,
    messages: options.messages,
    max_tokens: options.maxTokens ?? 800,
    temperature: options.temperature ?? 0.2,
    stream: false,
  };
  if (options.json) body['response_format'] = { type: 'json_object' };
  if (options.webSearch) body['web_search_options'] = { search_context_size: 'medium' };
  try {
    const res = await fetch(`${BASE()}/chat/completions`, {
      method: 'POST',
      headers: { authorization: `Bearer ${KEY()}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(options.timeoutMs ?? 60_000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return { ok: false, error: `provider_${res.status}`, status: res.status, ...(detail ? {} : {}) };
    }
    const data = await res.json() as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number; total_tokens?: number };
    };
    const text = String(data.choices?.[0]?.message?.content ?? '').trim();
    if (!text) return { ok: false, error: 'provider_empty_answer' };
    const promptTokens = Math.max(0, Math.trunc(data.usage?.prompt_tokens ?? 0));
    const completionTokens = Math.max(0, Math.trunc(data.usage?.completion_tokens ?? 0));
    const reported = Number(data.usage?.cost);
    let costUsd = Number.isFinite(reported) && reported >= 0 ? reported : NaN;
    let costSource: AiUsage['costSource'] = 'provider';
    if (!Number.isFinite(costUsd)) {
      const table = await pricing();
      const rates = table.get(options.model);
      costUsd = rates ? (promptTokens * rates.input + completionTokens * rates.output) / 1e6 : NaN;
      costSource = 'catalog';
    }
    if (!Number.isFinite(costUsd) || costUsd < 0) return { ok: false, error: 'provider_cost_unknown' };
    return { ok: true, text, model: options.model, usage: { promptTokens, completionTokens, costUsd, costSource } };
  } catch (e) {
    const name = e instanceof Error ? e.name : '';
    return { ok: false, error: name === 'TimeoutError' || name === 'AbortError' ? 'provider_timeout' : 'provider_unreachable' };
  }
}

export type ImageResult = { ok: true; bytes: ArrayBuffer; type: string; costUsd: number } | { ok: false; error: string; status?: number };

/** One image from the provider, with its own billed cost. */
export async function generateImage(prompt: string, model = 'flux-2-klein-4b', timeoutMs = 25_000): Promise<ImageResult> {
  if (!providerConfigured()) return { ok: false, error: 'provider_not_configured' };
  try {
    const res = await fetch(`${BASE()}/images/generations`, {
      method: 'POST',
      headers: { authorization: `Bearer ${KEY()}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model, prompt, size: '1024x576', n: 1 }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return { ok: false, error: `provider_${res.status}`, status: res.status };
    const d = await res.json() as { data?: { b64_json?: string }[]; billing?: { billed_cost_usd?: string } };
    const b64 = d.data?.[0]?.b64_json;
    const cost = Number(d.billing?.billed_cost_usd);
    if (!b64) return { ok: false, error: 'provider_empty_image' };
    if (!Number.isFinite(cost) || cost < 0) return { ok: false, error: 'provider_cost_unknown' };
    const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const type = bin[0] === 0x89 ? 'image/png' : bin[0] === 0x52 ? 'image/webp' : 'image/jpeg';
    return { ok: true, bytes: bin.buffer, type, costUsd: cost };
  } catch (e) {
    const name = e instanceof Error ? e.name : '';
    return { ok: false, error: name === 'TimeoutError' || name === 'AbortError' ? 'provider_timeout' : 'provider_unreachable' };
  }
}
