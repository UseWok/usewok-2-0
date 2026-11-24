import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
const ORDER = '00000000-0000-0000-0000-000000000001';
async function rpc(name, body, session) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Connected app settings required');
  return fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json', ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}) }, body: JSON.stringify(body),
  });
}
test('anonymous callers cannot read client journeys or the daily client list', async () => {
  for (const [name, body] of [['admin_client_followup', { _order_id: ORDER }], ['admin_client_followup_board', {}]]) {
    const result = await rpc(name, body);
    expect([401, 403]).toContain(result.status);
  }
});
test('anonymous callers cannot record client emails or change their day', async () => {
  for (const [_action, _day] of [['email_sent', 21], ['set_day', 3]]) {
    const result = await rpc('admin_client_followup', { _order_id: ORDER, _action, _day });
    expect([401, 403]).toContain(result.status);
  }
});
test('even staff cannot start follow-up without an existing paid Growth order', async () => {
  const session = JSON.parse(readFileSync(resolve(process.env.HOME, '.cache/lovable-auth/session.json'), 'utf8')).session;
  const result = await rpc('admin_client_followup', { _order_id: ORDER, _action: 'set_day', _day: 3 }, session);
  expect(result.ok).toBe(false);
  expect((await result.json()).message).toBe('Paid Growth workspace required');
});