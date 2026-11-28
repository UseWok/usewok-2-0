/** Bounded, read-only SEO requests. Consume the body inside the deadline/retry. */
const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504]);
const SAFE_NETWORK_CODES = new Set([
  'EAI_AGAIN', 'ENOTFOUND', 'ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT',
  'ENETUNREACH', 'EHOSTUNREACH', 'EPIPE', 'EPROTO',
  'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT', 'UND_ERR_SOCKET',
  'CERT_HAS_EXPIRED', 'CERT_NOT_YET_VALID', 'DEPTH_ZERO_SELF_SIGNED_CERT',
  'SELF_SIGNED_CERT_IN_CHAIN', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
  'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'ERR_TLS_CERT_ALTNAME_INVALID',
]);

type SeoFetchOptions = {
  label: string;
  timeoutMs?: number;
  attempts?: number;
  delayMs?: number;
  fetchImpl?: typeof fetch;
};

function transientNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return ['TimeoutError', 'AbortError', 'TypeError'].includes(error.name);
}

/** Only fixed transport codes may leave the error chain, never URLs, headers or messages. */
function networkFailureReason(error: unknown): string {
  const codes = new Set<string>();
  const visited = new Set<object>();
  function visit(value: unknown, depth: number): void {
    if (!value || typeof value !== 'object' || depth > 4 || visited.has(value)) return;
    visited.add(value);
    const details = value as { code?: unknown; cause?: unknown; errors?: unknown };
    if (typeof details.code === 'string' && SAFE_NETWORK_CODES.has(details.code)) codes.add(details.code);
    visit(details.cause, depth + 1);
    if (Array.isArray(details.errors)) for (const item of details.errors.slice(0, 8)) visit(item, depth + 1);
  }
  visit(error, 0);
  const reason = error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network failure';
  return codes.size ? `${reason}; ${[...codes].join(', ')}` : reason;
}

export async function fetchSeoText(
  url: string,
  init: RequestInit = {},
  { label, timeoutMs = 25000, attempts = 3, delayMs = 1000, fetchImpl = fetch }: SeoFetchOptions,
): Promise<{ response: Response; body: string }> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let reason = 'network failure';
    try {
      const response = await fetchImpl(url, {
        ...init,
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!TRANSIENT_STATUSES.has(response.status)) {
        return { response, body: await response.text() };
      }
      reason = `HTTP ${response.status}`;
      await response.body?.cancel().catch(() => undefined);
    } catch (error) {
      if (!transientNetworkError(error)) throw error;
      reason = networkFailureReason(error);
    }
    if (attempt === attempts) {
      throw new Error(`${label}: unable to verify current data after ${attempts} attempts (${reason}); refusing stale or partial output`);
    }
    if (delayMs > 0) await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
  }
  throw new Error(`${label}: no request attempts configured`);
}