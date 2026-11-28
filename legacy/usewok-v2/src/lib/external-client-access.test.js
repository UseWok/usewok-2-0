import { test, expect } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

async function provisionRpc(name, body, session) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Connected app settings required");
  return fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST", headers: { apikey: key, "Content-Type": "application/json", ...(session && { Authorization: `Bearer ${session.access_token}` }) }, body: JSON.stringify(body),
  });
}
const UUID = "00000000-0000-0000-0000-000000000001";
test("anonymous visitors cannot claim an external client or mint workspace access", async () => {
  const result = await provisionRpc("claim_client_provision", { _agent_key_id: UUID, _key: "test-unauthorized", _hash: "a".repeat(64), _lease: UUID });
  expect([401, 403]).toContain(result.status);
});
test("a normal app session cannot execute server-only paid provisioning", async () => {
  const auth = JSON.parse(readFileSync(resolve(process.env.HOME, ".cache/lovable-auth/session.json"), "utf8")).session;
  const result = await provisionRpc("complete_client_provision", { _request_id: UUID, _lease: UUID, _customer_id: auth.user.id, _payload: {} }, auth);
  expect(result.status).toBe(403);
});
test("client identity and invitation eligibility are server-only", async () => {
  const identity = await provisionRpc("provision_account_identity", { _email: "client@example.com" });
  const permission = await provisionRpc("provision_invite_permission", { _request_id: UUID, _agent_key_id: UUID });
  expect([401, 403]).toContain(identity.status);
  expect([401, 403]).toContain(permission.status);
});
test("workspace settings reject a workspace not owned by the caller", async () => {
  const auth = JSON.parse(readFileSync(resolve(process.env.HOME, ".cache/lovable-auth/session.json"), "utf8")).session;
  const result = await provisionRpc("update_owned_workspace", { _order_id: UUID, _name: "Unauthorized change" }, auth);
  expect(result.status).toBe(403);
});
test("anonymous visitors cannot trigger delivery resynchronization", async () => {
  const result = await provisionRpc("sync_order_deliverables", { _order_id: UUID });
  expect([401, 403]).toContain(result.status);
});
test("Authority cycle inheritance is server-only even for a signed-in client", async () => {
  const auth = JSON.parse(readFileSync(resolve(process.env.HOME, ".cache/lovable-auth/session.json"), "utf8")).session;
  const result = await provisionRpc("seed_authority_cycle_brief", { _order_id: UUID }, auth);
  expect(result.status).toBe(403);
  const anonymous = await provisionRpc("seed_authority_cycle_brief", { _order_id: UUID });
  expect([401,403]).toContain(anonymous.status);
});