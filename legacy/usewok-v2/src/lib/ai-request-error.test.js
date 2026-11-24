import { expect, test } from 'bun:test';
import { aiRequestError } from './ai-request-error';
test('Cheaper billing failures remain visible instead of a generic function error', async () => {
  expect(await aiRequestError({ message:'Edge Function returned a non-2xx status code', context:Response.json({error:'Cheaper Inference: insufficient balance'}, {status:402}) })).toBe('Cheaper Inference: insufficient balance');
});
test('network failures never claim a fallback or successful generation', async () => {
  expect(await aiRequestError(null,null)).toBe('The AI request could not finish. No alternative provider was used.');
});