import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("an owned Bundle exposes its 30 scheduled directory items without exposing them publicly", async () => {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Connected app settings required");
  const session = JSON.parse(readFileSync(process.env.QA_SESSION_FILE || `${process.env.HOME}/.cache/lovable-auth/session.json`, "utf8")).session;
  const workspace = "34e4b60b-6cc2-4f9d-8de9-5e86fe7dc9c5";
  const owned = await fetch(`${url}/rest/v1/orders?select=customer_id&id=eq.${workspace}`, { headers: { apikey: key, Authorization: `Bearer ${session.access_token}` } });
  expect((await owned.json())[0]?.customer_id).toBe(session.user.id);
  const endpoint = `${url}/rest/v1/order_delivery_items?select=id,status&order_id=eq.${workspace}&customer_visible=eq.true`;
  const result = await fetch(endpoint, { headers: { apikey: key, Authorization: `Bearer ${session.access_token}` } });
  expect(result.status).toBe(200);
  const rows = await result.json();
  expect(rows).toHaveLength(30);
  expect(rows.every(row => ["scheduled", "ready"].includes(row.status))).toBe(true);
  const anonymous = await fetch(endpoint, { headers: { apikey: key } });
  if (anonymous.ok) expect(await anonymous.json()).toHaveLength(0);
  else expect([401, 403]).toContain(anonymous.status);
});