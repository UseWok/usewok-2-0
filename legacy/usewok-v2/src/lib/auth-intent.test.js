import { expect, test } from "bun:test";
import { safePath } from "./auth-intent.js";
globalThis.window = { location: { origin: "https://usewok.com" } };
test("invitation fragments survive account creation and login", () => { expect(safePath("/invitation#context=abc")).toBe("/invitation#context=abc"); });
test("OAuth consent keeps authorization id", () => { expect(safePath("/.lovable/oauth/consent?authorization_id=request")).toBe("/.lovable/oauth/consent?authorization_id=request"); });
test("redirects reject external origins, backslashes and controls", () => { for (const value of ["//evil.example", "/\\evil.example", "https://evil.example", "/app\n"]) expect(safePath(value, "/")).toBe("/"); });