import { test, expect } from "bun:test";
import { normalizeClientWebsite, provisionSeed, provisionResponse, secureInviteUrl } from "../../supabase/functions/_shared/provisioning-rules.js";
import { agentCanAccessWorkspace, usableAgentOrder, duplicateMatchesWorkspace } from "../../supabase/functions/_shared/agent-access.js";
import { requestedWorkspace } from "./workspace-target.js";

test("external client creation preserves supplied company and editable brief details", () => {
  const seed = provisionSeed({ email: "client@example.com", brand_name: "Client company", audience: "SaaS founders", objective: "Reach qualified buyers", target_market: "France", channels: ["LinkedIn & X"], instructions: { keywords: "SaaS, analytics", avoid: "Unverified claims", advantages: "Human support" } }, "https://example.com/");
  expect(seed.instructions.company_name).toBe("Client company");
  expect(seed.instructions.audience).toBe("SaaS founders");
  expect(seed.instructions.avoid).toBe("Unverified claims");
  expect(seed.brief.product).toBe("Reach qualified buyers");
  expect(seed.brief.product_tags).toEqual(["SaaS", "analytics"]);
  expect(seed.networks).toEqual(["linkedin", "x"]);
});
test("client website rejects script, credentials and local destinations", () => {
  expect(normalizeClientWebsite("javascript:alert(1)")).toBeNull();
  expect(normalizeClientWebsite("https://user:pass@example.com")).toBeNull();
  expect(normalizeClientWebsite("http://127.0.0.1")).toBeNull();
  expect(normalizeClientWebsite("example.com")).toBe("https://example.com/");
});
test("workspace results identify client but public URL never contains access tokens", () => {
  const result = provisionResponse({ id: "order-a" }, { id: "org-a", name: "Client A", website_url: "https://example.com", domain: "example.com" }, "customer-a");
  expect(result.workspace_url).toBe("https://usewok.com/app/impact?workspace=order-a");
  expect(result.workspace_id).toBe("order-a");
  expect(result.access.authentication_required).toBe(true);
  expect(result.invite_url).toBeNull();
  expect(secureInviteUrl("one-use-hash")).toBe("https://usewok.com/invite#token_hash=one-use-hash");
});
test("each returned URL selects its owned order rather than another order on the account", () => {
  const a = "2c4a8a0f-a369-418c-a0ba-58fbd3984493";
  const b = "8e0d926e-c020-42cd-98e1-a92257b89c33";
  expect(requestedWorkspace(`?workspace=${a}`, b)).toBe(a);
  expect(requestedWorkspace("", b)).toBe(b);
  expect(requestedWorkspace("?workspace=bad-id", "bad-id")).toBeNull();
});
test("a restricted agent cannot read or write another client's workspace", () => {
  expect(agentCanAccessWorkspace({ workspace_ids: ["workspace-a"] }, "workspace-a")).toBe(true);
  expect(agentCanAccessWorkspace({ workspace_ids: ["workspace-a"] }, "workspace-b")).toBe(false);
  expect(agentCanAccessWorkspace({ workspace_ids: [] }, "workspace-a")).toBe(false);
});
test("archived or unpaid workspaces reject agent access", () => {
  expect(usableAgentOrder({ customer_id: "a", status: "paid", archived_at: null })).toBe(true);
  expect(usableAgentOrder({ customer_id: "a", status: "paid", archived_at: "2026-10-19" })).toBe(false);
  expect(usableAgentOrder({ customer_id: "a", status: "pending" })).toBe(false);
});
test("deliverable retry cannot return another workspace or type", () => {
  expect(duplicateMatchesWorkspace({ workspace_id: "a", type: "seo_article" }, "a", "seo_article")).toBe(true);
  expect(duplicateMatchesWorkspace({ workspace_id: "a", type: "seo_article" }, "b", "seo_article")).toBe(false);
  expect(duplicateMatchesWorkspace({ workspace_id: "a", type: "seo_article" }, "a", "linkedin_post")).toBe(false);
});