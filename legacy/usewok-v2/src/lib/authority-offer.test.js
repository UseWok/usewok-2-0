import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

async function rpc(name, body = {}, session = null) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Connected app settings required");
  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST", headers: { apikey: key, "Content-Type": "application/json", ...(session && { Authorization: `Bearer ${session.access_token}` }) }, body: JSON.stringify(body),
  });
  return { status: response.status, data: await response.json() };
}
const session = () => JSON.parse(readFileSync(resolve(process.env.HOME, ".cache/lovable-auth/session.json"), "utf8")).session;
test("recap dismissal reveals Authority immediately and is idempotent per owned simulation", async () => {
  const auth = session();
  const current = await rpc("resolve_authority_offer", {}, auth);
  if (!current.data.simulation) throw new Error("A safe owned admin simulation is required");
  const before = await rpc("preview_authority_simulation", { _order_id: current.data.workspace_id, _stage: "available" }, auth);
  expect(before.status).toBe(200);
  // Inside the 48-hour window before Growth ends, Authority is already visible.
  expect(before.data.visible).toBe(true);
  expect(before.data.recap_pending).toBe(true);
  const dismissed = await rpc("acknowledge_completion_recap", { _workspace_id: current.data.workspace_id }, auth);
  expect(dismissed.status).toBe(200);
  expect(dismissed.data.visible).toBe(true);
  expect(dismissed.data.recap_pending).toBe(false);
  // Simulation workspaces purchase in test mode only — never real money.
  expect(dismissed.data.can_purchase).toBe(true);
  const again = await rpc("acknowledge_completion_recap", { _workspace_id: current.data.workspace_id }, auth);
  expect(again.data.recap_seen_at).toBe(dismissed.data.recap_seen_at);
});
test("recap acknowledgement cannot unlock another customer's workspace", async () => {
  const r = await rpc("acknowledge_completion_recap", { _workspace_id: "8e0d926e-c020-42cd-98e1-a92257b89c33" }, session());
  expect(r.status).toBe(403);
});

test("completion is eligible immediately after completed 10-day Growth", async () => {
  const r = await rpc("authority_offer_at", { _starts_at: "2026-10-01T09:00:00Z", _completed_at: "2026-10-11T09:00:00Z" }, session());
  expect(r.status).toBe(200);
  expect(Date.parse(r.data)).toBe(Date.parse("2026-10-11T09:00:00Z"));
});
test("Growth cannot expose a recap before its full 10 days", async () => {
  const r = await rpc("authority_offer_at", { _starts_at: "2026-10-01T09:00:00Z", _completed_at: "2026-10-04T09:00:00Z" }, session());
  expect(r.status).toBe(200);
  expect(Date.parse(r.data)).toBe(Date.parse("2026-10-11T09:00:00Z"));
});
test("late real completion is eligible immediately without a further delay", async () => {
  const r = await rpc("authority_offer_at", { _starts_at: "2026-10-01T09:00:00Z", _completed_at: "2026-10-14T11:00:00Z" }, session());
  expect(r.status).toBe(200);
  expect(Date.parse(r.data)).toBe(Date.parse("2026-10-14T11:00:00Z"));
});
test("no completed timestamp means no offer date", async () => {
  const r = await rpc("authority_offer_at", { _starts_at: "2026-10-01T09:00:00Z", _completed_at: null }, session());
  expect(r.status).toBe(200); expect(r.data).toBeNull();
});
test("another workspace cannot expose this account's Authority offer", async () => {
  const r = await rpc("resolve_authority_offer", { _workspace_id: "8e0d926e-c020-42cd-98e1-a92257b89c33" }, session());
  expect(r.status).toBe(200); expect(r.data).toEqual({ visible: false });
});
test("anonymous visitors cannot read account-specific Authority state", async () => {
  const r = await rpc("resolve_authority_offer");
  expect([401, 403]).toContain(r.status);
});
test("Authority's monthly campaign includes the exact purchased quantities", async () => {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Connected app settings required");
  const response = await fetch(`${url}/rest/v1/product_resource_rules?select=feature_type,quantity,product_revisions!inner(active,products!inner(code))&active=eq.true&product_revisions.active=eq.true&product_revisions.products.code=eq.authority`, {
    headers: { apikey: key, Authorization: `Bearer ${session().access_token}` },
  });
  expect(response.status).toBe(200);
  const rows = await response.json();
  expect(Object.fromEntries(rows.map((r) => [r.feature_type, r.quantity]))).toEqual({
    youtube_video: 1, editorial_article: 1, buyer_placement: 1, campaign_visual: 1, youtube_short: 3, linkedin_post: 2, x_post: 1, monthly_report: 1,
  });
});
test("new Growth orders match 18 AI/SEO articles, 18 social posts, 30 submissions and one bonus", async () => {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Connected app settings required");
  const response = await fetch(`${url}/rest/v1/product_resource_rules?select=feature_type,quantity,product_revisions!inner(active,products!inner(code))&active=eq.true&product_revisions.active=eq.true&product_revisions.products.code=eq.growth`, { headers: { apikey: key, Authorization: `Bearer ${session().access_token}` } });
  expect(response.status).toBe(200);
  const rows = await response.json();
  const quantity = Object.fromEntries(rows.map((r) => [r.feature_type, r.quantity]));
  expect(quantity.aeo_article + quantity.seo_article).toBe(18);
  expect(quantity.social_post).toBe(18);
  expect(quantity.directory).toBe(30);
  expect(quantity.long_term_seo).toBe(1);
});