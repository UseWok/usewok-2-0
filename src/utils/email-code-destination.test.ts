import { describe, expect, it } from "vitest";
import { destinationAfterEmailCode } from "@/lib/server/auth-otp.server";

const now = Date.parse("2026-11-25T10:00:00Z");

describe("email code sign-up / sign-in destination", () => {
  it("sends an account created by this email code to onboarding", () => {
    expect(destinationAfterEmailCode("2026-11-25T09:58:00Z", now)).toBe("/onboarding");
  });
  it("sends an existing account straight to the workspace", () => {
    expect(destinationAfterEmailCode("2026-10-01T09:00:00Z", now)).toBe("/workspace");
  });
});
