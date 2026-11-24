import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const session = JSON.parse(readFileSync(`${process.env.HOME}/.cache/lovable-auth/session.json`, 'utf8')).session;
async function rpc(name, body, signedIn = true) {
  const response = await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { apikey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', ...(signedIn ? { Authorization: `Bearer ${session.access_token}` } : {}) }, body: JSON.stringify(body),
  });
  return { response, value: await response.json() };
}
test('an unlaunched purchased workspace cannot produce content even after preparation', async () => {
  const { response, value } = await rpc('campaign_production_open', { _order_id: '1c43c36d-c268-4f03-a39c-99c6dab20496' });
  expect(response.ok).toBe(true); expect(value).toBe(false);
});
test('anonymous callers cannot pause a client campaign', async () => {
  const { response } = await rpc('admin_pause_campaign', { _order_id: 'aca8c6ae-e8b8-41a4-9eea-f7532cf281cd', _until: '2026-11-02T10:00:00Z' }, false);
  expect([401,403]).toContain(response.status);
});
test('a customer session cannot invoke the server-only directory reporting operation', async () => {
  const { response } = await rpc('record_agent_directory', {
    _agent_id: '00000000-0000-0000-0000-000000000001',
    _order_id: 'aca8c6ae-e8b8-41a4-9eea-f7532cf281cd',
    _name: 'Unauthorized report', _website_url: 'https://example.com', _status: 'submitted',
  });
  expect(response.status).toBe(403);
});
test('the legacy launch call cannot start work without explicit confirmation', async () => {
  const { response, value } = await rpc('start_work_now', { _order_id:'1c43c36d-c268-4f03-a39c-99c6dab20496' });
  expect(response.status).toBe(403);
  expect(value.message).toBe('Explicit confirmation required. Use Start work and confirm.');
});
test('a false confirmation never starts the campaign', async () => {
  const { response, value } = await rpc('start_work_now', { _order_id:'1c43c36d-c268-4f03-a39c-99c6dab20496', _confirmed:false });
  expect(response.status).toBe(403);
  expect(value.message).toBe('Explicit confirmation required');
});
test('direct order updates cannot bypass Start work confirmation', async () => {
  const response=await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/orders?id=eq.1c43c36d-c268-4f03-a39c-99c6dab20496`,{
    method:'PATCH',headers:{apikey:process.env.VITE_SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json'},
    body:JSON.stringify({brief_locked_at:new Date().toISOString()}),
  });
  expect(response.status).toBe(403);
  expect((await response.json()).message).toBe('Explicit Start work confirmation required before the saved deadline');
});