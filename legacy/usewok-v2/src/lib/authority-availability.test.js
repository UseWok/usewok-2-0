import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const auth = () => JSON.parse(readFileSync(`${process.env.HOME}/.cache/lovable-auth/session.json`, "utf8")).session;
async function request(path, body, authenticated = true) {
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const response = await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { apikey: key, "Content-Type": "application/json", ...(authenticated ? { Authorization: `Bearer ${auth().access_token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, data: await response.json() };
}
test("a real owned paid Growth workspace can buy Authority without waiting for completion", async () => {
  const orders = await request(`orders?select=id,metadata,fulfillment_status,products!inner(code)&customer_id=eq.${auth().user.id}&status=eq.paid&archived_at=is.null&products.code=eq.growth`);
  const order = orders.data.find((row) => !row.metadata?.simulation && row.fulfillment_status !== "completed");
  if (!order) throw new Error("An owned unfinished real paid Growth workspace is required");
  const offer = await request("rpc/resolve_authority_offer", { _workspace_id: order.id });
  expect(offer.status).toBe(200);
  expect(offer.data.visible).toBe(true);
  expect(offer.data.can_purchase).toBe(true);
  expect(offer.data.growth_completed).toBe(false);
  expect(offer.data.recap_pending).toBe(false);
});
test("a simulated Growth workspace is purchasable in test mode only, never with real money", async () => {
  const orders = await request(`orders?select=id,metadata,environment&customer_id=eq.${auth().user.id}&status=eq.paid&archived_at=is.null`);
  const order = orders.data.find((row) => row.metadata?.simulation);
  if (!order) throw new Error("An owned simulation is required");
  expect(["sandbox", "test"]).toContain(order.environment);
  const offer = await request("rpc/resolve_authority_offer", { _workspace_id: order.id });
  expect(offer.status).toBe(200);
  expect(offer.data.can_purchase).toBe(true);
});
test("an unknown workspace cannot unlock Authority", async () => {
  const offer = await request("rpc/resolve_authority_offer", { _workspace_id: "00000000-0000-0000-0000-000000000000" });
  expect(offer.status).toBe(200);
  expect(offer.data).toEqual({ visible: false });
});
test("anonymous visitors cannot resolve paid Authority purchase availability", async () => {
  const offer = await request("rpc/resolve_authority_offer", {}, false);
  expect([401, 403]).toContain(offer.status);
});