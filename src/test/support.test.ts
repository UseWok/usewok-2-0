import { describe, expect, it, vi } from "vitest";

// Rules: a customer writes only into their own conversation; a new message without a conversation opens a new one;
// only the team (admin) can reply into an existing conversation without owning it, and the team never opens one.
const threads = [{ id: "t-own", user_id: "u1" }, { id: "t-other", user_id: "u2" }];
const inserted: Array<{ table: string; row: Record<string, unknown> }> = [];
function q(table: string) {
  const filters: Record<string, unknown> = {};
  const api: Record<string, unknown> = {
    select: () => api,
    eq: (k: string, v: unknown) => { filters[k] = v; return api; },
    update: () => api,
    maybeSingle: async () => ({ data: threads.find((t) => Object.entries(filters).every(([k, v]) => (t as Record<string, unknown>)[k] === v)) ?? null }),
    insert: (row: Record<string, unknown>) => { inserted.push({ table, row }); return { select: () => ({ single: async () => ({ data: { id: "t-new" }, error: null }) }), then: (r: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(r) }; },
    then: (r: (v: unknown) => unknown) => Promise.resolve({ error: null }).then(r),
  };
  return api;
}
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: (t: string) => q(t) } }));

const customer = { id: "u1", email: "a@x.com", name: "a", admin: false };
const team = { id: "adm", email: "admin@x.com", name: "Antoine", admin: true };

describe("support conversations", () => {
  it("customer can write into their own conversation", async () => {
    const { addMessage } = await import("@/lib/support.server");
    expect(await addMessage({ threadId: "t-own", caller: customer, sender: "user", body: "hi", files: [] })).toBe("t-own");
  });
  it("customer cannot write into someone else's conversation", async () => {
    const { addMessage } = await import("@/lib/support.server");
    expect(await addMessage({ threadId: "t-other", caller: customer, sender: "user", body: "hi", files: [] })).toBeNull();
  });
  it("a message without a conversation opens a new one for the customer", async () => {
    const { addMessage } = await import("@/lib/support.server");
    expect(await addMessage({ threadId: null, caller: customer, sender: "user", body: "hi", files: [] })).toBe("t-new");
    expect(inserted.some((i) => i.table === "support_threads" && i.row["user_id"] === "u1")).toBe(true);
  });
  it("the team replies into any conversation but never opens one", async () => {
    const { addMessage } = await import("@/lib/support.server");
    expect(await addMessage({ threadId: "t-other", caller: team, sender: "admin", body: "hello", files: [] })).toBe("t-other");
    expect(await addMessage({ threadId: null, caller: team, sender: "admin", body: "hello", files: [] })).toBeNull();
  });
});
