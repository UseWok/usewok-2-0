import { beforeEach, describe, expect, it, vi } from "vitest";

// Rule: the 6-digit code from the email signs the person in, whether the address is new or already has an account.
const verifyOtp = vi.fn();
vi.mock('@/lib/account-access.server', () => ({ accountCaller: async () => ({ user: { id: 'verified-user' } }), accountAccess: async () => ({ redirect: '/coming-soon' }) }));
const challenge = { id: "c1", expires_at: new Date(Date.now() + 60_000).toISOString(), attempts: 0, consumed_at: null };
function chain(result: unknown): Record<string, unknown> {
  const c: Record<string, unknown> = {};
  for (const m of ["select", "eq", "is", "order", "limit", "update", "insert"]) c[m] = () => c;
  c["maybeSingle"] = async () => ({ data: result, error: null });
  c["then"] = (r: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(r);
  return c;
}
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ from: () => chain(challenge), auth: { verifyOtp } }),
}));

describe("verifyEmailCode", () => {
  beforeEach(() => {
    verifyOtp.mockReset();
    process.env["SUPABASE_URL"] = "https://example.test";
    process.env["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_x";
    process.env["SUPABASE_SERVICE_ROLE_KEY"] = "x";
  });

  it("accepts the code of an existing account (sign-in code)", async () => {
    const session = { access_token: "a", refresh_token: "r" };
    verifyOtp.mockImplementation(async ({ type }: { type: string }) =>
      type === "magiclink" ? { data: { session, user: { created_at: "2020-01-01T00:00:00Z" } }, error: null } : { data: { session: null, user: null }, error: new Error("invalid") });
    const { verifyEmailCode } = await import("@/lib/server/auth-otp.server");
    const result = await verifyEmailCode("someone@example.com", "123456");
    expect(result.session.access_token).toBe("a");
    expect(result.next).toBe("/coming-soon");
  });

  it("rejects a wrong code", async () => {
    verifyOtp.mockResolvedValue({ data: { session: null, user: null }, error: new Error("invalid") });
    const { verifyEmailCode } = await import("@/lib/server/auth-otp.server");
    await expect(verifyEmailCode("someone@example.com", "000000")).rejects.toThrow(/Invalid or expired code/);
  });
});
