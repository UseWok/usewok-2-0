import { afterAll, expect, test } from "bun:test";
import { accountEntry, accountAuthDestination, hasWorkspaceAccess } from "./account-entry.js";
const originalWindow = globalThis.window;
globalThis.window = { location: { origin: "https://usewok.com" } };
afterAll(() => { if (originalWindow === undefined) delete globalThis.window; else globalThis.window = originalWindow; });
test("free accounts enter the workspace, never the landing page", () => { expect(accountEntry({ stage: "results_ready", path: "/app" })).toBe("/app"); });
test("verified paid accounts enter workspace directly", () => { expect(accountEntry({ stage: "active_workspace", order_id: "owned", path: "/app" })).toBe("/app"); });
test("browser-only completed flags do not grant access", () => { expect(hasWorkspaceAccess({ stage: "completed_workspace" })).toBe(false); });
test("entry restores the server-verified most recently visited workspace rather than newest", () => {
  expect(accountEntry({stage:"active_workspace",order_id:"old-owned",last_workspace_id:"old-owned",path:"/app"})).toBe("/app?workspace=old-owned");
  expect(accountEntry({stage:"new",last_workspace_id:"not-an-entitlement"})).toBe("/onboarding");
});
test("a brand-new account without answers goes to question 1", () => {
  expect(accountAuthDestination({ stage: "new", path: "/onboarding" })).toBe("/onboarding");
});
test("an account that already named its brand is not sent back to the questionnaire", () => {
  expect(accountAuthDestination({ stage: "new", answers: { url: "acme.com" } })).toBe("/app");
});
test("email confirmation and social callback use the same optional questionnaire policy", () => {
  expect(accountAuthDestination({ stage: "results_ready" }, "/")).toBe("/app");
});
test("an explicitly requested questionnaire remains accessible", () => {
  expect(accountAuthDestination({ stage: "new" }, "/onboarding")).toBe("/onboarding");
});
test("invitation return paths survive signup", () => {
  expect(accountAuthDestination({ stage: "new" }, "/invitation#context=abc")).toBe("/invitation#context=abc");
});
test("verified paid accounts keep direct workspace entry after signup", () => {
  expect(accountAuthDestination({ stage: "active_workspace", order_id: "owned", path: "/app" })).toBe("/app");
});
test("unsafe signup destinations cannot leave the app", () => {
  expect(accountAuthDestination({ stage: "new", answers: { brandName: "Acme" } }, "//evil.example")).toBe("/app");
  expect(accountAuthDestination({ stage: "new" }, "//evil.example")).toBe("/onboarding");
});