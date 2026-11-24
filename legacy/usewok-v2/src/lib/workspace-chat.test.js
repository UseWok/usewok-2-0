import { expect, test } from "bun:test";
import { isWorkspaceChatRoute } from "./workspace-chat";

test("Crisp is available in customer workspace only", () => {
  expect(isWorkspaceChatRoute("/app", "usewok.com")).toBe(true);
  expect(isWorkspaceChatRoute("/app/billing", "localhost")).toBe(true);
});
test("landing and documentation never show Crisp", () => {
  expect(isWorkspaceChatRoute("/", "usewok.com")).toBe(false);
  expect(isWorkspaceChatRoute("/docs", "localhost")).toBe(false);
  expect(isWorkspaceChatRoute("/app", "docs.usewok.com")).toBe(false);
});
test("authentication, admin and publication routes never show Crisp", () => {
  for (const path of ["/login", "/signup", "/admin", "/application"]) expect(isWorkspaceChatRoute(path, "usewok.com")).toBe(false);
  expect(isWorkspaceChatRoute("/app", "nanofile.usewok.com")).toBe(false);
});