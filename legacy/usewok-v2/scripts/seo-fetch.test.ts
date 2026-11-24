import { expect, test } from 'bun:test';
import { fetchSeoText } from './seo-fetch.ts';

const url = 'https://usewok.com/blog/example';
const options = { label: `Sitemap URL ${url}`, delayMs: 0 };

test('a transient timeout retries with a fresh deadline and recovers the current body', async () => {
  const signals: (AbortSignal | null | undefined)[] = [];
  const fetchImpl = (async (_url: unknown, init: RequestInit) => {
    signals.push(init.signal);
    expect(init.redirect).toBe('manual');
    if (signals.length === 1) throw new DOMException('expired', 'TimeoutError');
    return new Response('current article');
  }) as typeof fetch;
  const result = await fetchSeoText(url, {}, { ...options, fetchImpl });
  expect(result.body).toBe('current article');
  expect(signals).toHaveLength(2);
  expect(signals[0]).not.toBe(signals[1]);
});

test('a response-body timeout is retried, not treated as a verified page', async () => {
  let calls = 0;
  const fetchImpl = (async () => {
    calls++;
    if (calls === 1) return new Response(new ReadableStream({
      start(controller) { controller.error(new DOMException('expired body', 'TimeoutError')); },
    }));
    return new Response('complete body');
  }) as typeof fetch;
  expect((await fetchSeoText(url, {}, { ...options, fetchImpl })).body).toBe('complete body');
  expect(calls).toBe(2);
});

test('persistent network failures stop after three attempts with an identifiable URL', async () => {
  let calls = 0;
  const fetchImpl = (async () => { calls++; throw new TypeError('fetch failed'); }) as typeof fetch;
  await expect(fetchSeoText(url, {}, { ...options, fetchImpl })).rejects.toThrow(
    `Sitemap URL ${url}: unable to verify current data after 3 attempts (network failure); refusing stale or partial output`,
  );
  expect(calls).toBe(3);
});

test('network diagnostics identify nested transport codes without exposing request secrets', async () => {
  let calls = 0;
  const fetchImpl = (async () => {
    calls++;
    throw new TypeError('fetch failed with Authorization: private-token', {
      cause: Object.assign(new Error('private source URL and credentials'), { code: 'ECONNRESET' }),
    });
  }) as typeof fetch;
  try {
    await fetchSeoText(url, {}, { ...options, fetchImpl });
    throw new Error('Expected verification to fail');
  } catch (error) {
    expect(error).toBeInstanceOf(Error);
    const message = error instanceof Error ? error.message : '';
    expect(message).toContain('3 attempts (network failure; ECONNRESET)');
    expect(message).toContain('refusing stale or partial output');
    expect(message).not.toContain('private-token');
    expect(message).not.toContain('credentials');
  }
  expect(calls).toBe(3);
});

test('aggregate connection failures retain safe DNS and connection diagnostics', async () => {
  const fetchImpl = (async () => {
    throw new TypeError('fetch failed', { cause: new AggregateError([
      Object.assign(new Error('DNS failure'), { code: 'EAI_AGAIN' }),
      Object.assign(new Error('connection failure'), { code: 'ETIMEDOUT' }),
      Object.assign(new Error('unsafe code'), { code: 'secret-token' }),
    ]) });
  }) as typeof fetch;
  await expect(fetchSeoText(url, {}, { ...options, fetchImpl })).rejects.toThrow(
    '3 attempts (network failure; EAI_AGAIN, ETIMEDOUT)',
  );
});

test.each([429, 500, 502, 503, 504])('transient HTTP %s is retried', async status => {
  let calls = 0;
  const fetchImpl = (async () => new Response(++calls === 1 ? 'temporary' : 'current', {
    status: calls === 1 ? status : 200,
  })) as typeof fetch;
  const result = await fetchSeoText(url, {}, { ...options, fetchImpl });
  expect(result.response.status).toBe(200);
  expect(calls).toBe(2);
});

test.each([301, 302, 404, 401, 403])('HTTP %s stays visible to SEO policy without following or retrying', async status => {
  let calls = 0;
  const fetchImpl = (async () => { calls++; return new Response('permanent', { status }); }) as typeof fetch;
  expect((await fetchSeoText(url, {}, { ...options, fetchImpl })).response.status).toBe(status);
  expect(calls).toBe(1);
});

test('persistent HTTP failure never supplies stale data', async () => {
  let calls = 0;
  const fetchImpl = (async () => { calls++; return new Response('unavailable', { status: 503 }); }) as typeof fetch;
  await expect(fetchSeoText(url, {}, { ...options, fetchImpl })).rejects.toThrow('3 attempts (HTTP 503)');
  expect(calls).toBe(3);
});

test('programming errors are not retried or hidden as network failures', async () => {
  let calls = 0;
  const fetchImpl = (async () => { calls++; throw new Error('invalid configuration'); }) as typeof fetch;
  await expect(fetchSeoText(url, {}, { ...options, fetchImpl })).rejects.toThrow('invalid configuration');
  expect(calls).toBe(1);
});