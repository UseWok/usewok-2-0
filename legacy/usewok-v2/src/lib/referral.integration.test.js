import { expect, test } from "bun:test";
import postgres from "postgres";

// Managed SQL diagnostics intentionally cannot execute protected application RPCs.
// Run only with an explicitly supplied privileged test connection; never widen grants for tests.
const serverTestsAvailable = Boolean(process.env.SUPABASE_DB_URL) && process.env.REFERRAL_PRIVILEGED_TESTS === "1";

const withRollback = async (run) => {
  const sql = postgres(process.env.SUPABASE_DB_URL, { max: 1, connect_timeout: 10 });
  const rollback = new Error("rollback-only referral fixture");
  try {
    await sql.begin(async (tx) => { await run(tx); throw rollback; });
  } catch (error) { if (error !== rollback) throw error; }
  finally { await sql.end(); }
};

test.skipIf(!serverTestsAvailable)("server accepts exactly $50, rejects $49.99 and prevents a second payout", async () => {
  await withRollback(async (tx) => {
    const userId = crypto.randomUUID();
    await tx`select set_config('request.jwt.claim.sub', ${userId}, true)`;
    await tx`insert into public.referral_accounts(user_id, code, payout_method) values(${userId}, ${crypto.randomUUID()}, 'bank')`;
    const [commission] = await tx`insert into public.referral_commissions(affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, eligible_at) values(${userId}, ${crypto.randomUUID()}, ${crypto.randomUUID()}, 4999, now() - interval '1 day') returning id`;
    await expect(tx.savepoint(async (sp) => { await sp`select public.request_referral_payout()`; })).rejects.toThrow("at least $50 must be ready");
    await tx`update public.referral_commissions set amount_cents = 5000 where id = ${commission.id}`;
    const [result] = await tx`select public.request_referral_payout() as data`;
    expect(result.data.amount_cents).toBe(5000);
    expect(result.data.ok).toBe(true);
    await expect(tx.savepoint(async (sp) => { await sp`select public.request_referral_payout()`; })).rejects.toThrow("already open");
    const [count] = await tx`select count(*)::int as total from public.referral_payouts where user_id = ${userId}`;
    expect(count.total).toBe(1);
  });
});

test.skipIf(!serverTestsAvailable)("server generates 30 daily click entries without timestamp errors", async () => {
  await withRollback(async (tx) => {
    const userId = crypto.randomUUID();
    const code = crypto.randomUUID();
    await tx`select set_config('request.jwt.claim.sub', ${userId}, true)`;
    await tx`insert into public.referral_accounts(user_id, code) values(${userId}, ${code})`;
    await tx`insert into public.referral_clicks(code) values(${code})`;
    const [result] = await tx`select public.referral_dashboard() as data`;
    expect(result.data.clicks_daily).toHaveLength(30);
    expect(result.data.clicks_daily.at(-1).clicks).toBe(1);
    expect(result.data.payout_minimum_cents).toBe(5000);
  });
});

test.skipIf(!serverTestsAvailable || !process.env.REFERRAL_TEST_USER_ID)("joining uses the saved name, adds a taken-name suffix and rejoining retains one link", async () => {
  await withRollback(async (tx) => {
    const userId = process.env.REFERRAL_TEST_USER_ID;
    await tx`select set_config('request.jwt.claim.sub', ${userId}, true)`;
    const [profile] = await tx`select public.referral_code_base(display_name) as base from public.profiles where id = ${userId}`;
    expect(Boolean(profile?.base)).toBe(true);
    await tx`delete from public.referral_accounts where user_id = ${userId}`;
    await tx`insert into public.referral_accounts(user_id, code) values(${crypto.randomUUID()}, ${profile.base}) on conflict do nothing`;
    const [suggestion] = await tx`select public.referral_dashboard() as data`;
    expect(suggestion.data.suggested_code).toBe(profile.base);
    const [joined] = await tx`select public.join_referral_program(null) as data`;
    expect(joined.data.code.startsWith(`${profile.base}-`)).toBe(true);
    const [rejoined] = await tx`select public.join_referral_program('different-name') as data`;
    expect(rejoined.data.code).toBe(joined.data.code);
    const [count] = await tx`select count(*)::int as total from public.referral_accounts where user_id = ${userId}`;
    expect(count.total).toBe(1);
  });
});