import { beforeAll, afterAll, describe, expect, test } from 'bun:test';
import { completeInference, inferenceRequest, providerModel } from '../../supabase/functions/_shared/cheaper-inference';
const oldFetch = globalThis.fetch;
beforeAll(() => { Object.assign(globalThis, { Deno: { env: { get: () => 'test-only-provider-token' } } }); });
afterAll(() => { globalThis.fetch = oldFetch; });
describe('Cheaper Inference only', () => {
  test('retains models with provider-specific catalog names', () => {
    expect(providerModel('openai/gpt-image-2')).toBe('gpt-image-2');
    expect(providerModel('anthropic/claude-haiku-4-5')).toBe('claude-haiku-4.5');
    expect(providerModel('google/gemini-3.1-flash-lite')).toBe('gemini-3.1-flash-lite');
  });
  test('text requests use Cheaper Inference and keep token limits', async () => {
    let target = '', body: any;
    globalThis.fetch = (async (url, init) => { target = String(url); body = JSON.parse(String(init?.body)); return Response.json({ choices: [{ message: { content: 'Measured answer' } }] }); }) as typeof fetch;
    expect(await completeInference({ model: 'openai/gpt-5.4-mini', max_tokens: 900, messages: [] })).toBe('Measured answer');
    expect(target).toBe('https://api.cheaperinference.com/v1/chat/completions'); expect(body.max_tokens).toBe(900);
  });
  test('images use Cheaper Inference with landscape dimensions', async () => {
    let target = '', body: any;
    globalThis.fetch = (async (url, init) => { target = String(url); body = JSON.parse(String(init?.body)); return Response.json({ data: [{ b64_json: 'test' }] }); }) as typeof fetch;
    await inferenceRequest('/images/generations', { model: 'gpt-image-2', size: '1536x1024', n: 1 });
    expect(target).toBe('https://api.cheaperinference.com/v1/images/generations'); expect(body.model).toBe('gpt-image-2'); expect(body.size).toBe('1536x1024');
  });
  test('provider rejection never triggers fallback or replay', async () => {
    let calls = 0; globalThis.fetch = (async () => { calls++; return Response.json({ error: { message: 'model unavailable' } }, { status: 404 }); }) as typeof fetch;
    await expect(completeInference({ model: 'gpt-image-2', messages: [] })).rejects.toThrow('No alternative provider'); expect(calls).toBe(1);
  });
});