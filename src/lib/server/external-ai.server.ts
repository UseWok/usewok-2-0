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
}): Promise<AiResult> {
  if (!providerConfigured()) return { ok: false, error: 'provider_not_configured' };
  const body: Record<string, unknown> = {
    model: options.model,
    messages: options.messages,
    max_tokens: options.maxTokens ?? 800,
    temperature: options.temperature ?? 0.2,
    stream: false,
  };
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
