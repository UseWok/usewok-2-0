import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const order = '00000000-0000-0000-0000-000000000001';
async function postpone(body, session) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Connected app settings required');
  return fetch(`${url}/rest/v1/rpc/admin_postpone_campaign`, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json', ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}) },
    body: JSON.stringify(body),
  });
}
test('anonymous callers cannot postpone any campaign', async () => {
  const response = await postpone({ _order_id: order, _deadline: '2026-11-04T16:37:00+01:00' });
  expect([401, 403]).toContain(response.status);
});
test('an administrator cannot postpone a missing paid workspace', async () => {
  const session = JSON.parse(readFileSync(`${process.env.HOME}/.cache/lovable-auth/session.json`, 'utf8')).session;
  const response = await postpone({ _order_id: order, _deadline: '2026-11-04T16:37:00+01:00' }, session);
  expect(response.ok).toBe(false);
  expect((await response.json()).message).toBe('Active paid workspace not found');
});
test('an administrator can save an exact postponed deadline without launching work', async () => {
  const session=JSON.parse(readFileSync(`${process.env.HOME}/.cache/lovable-auth/session.json`,'utf8')).session;
  const target='1c43c36d-c268-4f03-a39c-99c6dab20496';
  const url=`${process.env.VITE_SUPABASE_URL}/rest/v1/orders?id=eq.${target}`;
  const headers={apikey:process.env.VITE_SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${session.access_token}`,'Content-Type':'application/json'};
  const before=await fetch(`${url}&select=brief_locked_at,brief_deadline_at`,{headers});
  expect(before.ok).toBe(true);
  const [original]=await before.json();
  expect(original.brief_locked_at).toBeNull();
  const later=new Date(Math.max(Date.now(),Date.parse(original.brief_deadline_at)||0)+5*86400000).toISOString();
  try {
    const response=await postpone({_order_id:target,_deadline:later},session);
    expect(response.ok).toBe(true);
    const result=await response.json();
    expect(Date.parse(result.brief_deadline_at)).toBe(Date.parse(later));
    const read=await fetch(`${url}&select=brief_locked_at,brief_deadline_at`,{headers});
    const [saved]=await read.json();
    expect(saved.brief_locked_at).toBeNull();
    expect(Date.parse(saved.brief_deadline_at)).toBe(Date.parse(later));
  } finally {
    const restored=await fetch(url,{method:'PATCH',headers,body:JSON.stringify({brief_deadline_at:original.brief_deadline_at})});
    expect(restored.ok).toBe(true);
  }
});