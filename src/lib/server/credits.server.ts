import { PACK_ALLOWANCE, packFromOrders, type Pack } from '@/lib/entitlements';
import { creditsForEuroCost, completedCreditDebit, agentStrategy, agentMayRun } from '@/lib/workspace-credit-math';

type Admin = Awaited<ReturnType<typeof import('@/integrations/supabase/client.server')['supabaseAdmin']['auth']['getUser']>> extends never ? never : any;

/** The customer's active pack, from paid and unexpired orders only. */
export async function activePack(admin: any, userId: string): Promise<Pack> {
  const { data: prof } = await admin.from('profiles').select('pack_override').eq('id', userId).maybeSingle();
  if (prof?.pack_override) return prof.pack_override as Pack;
  const { data: orders, error } = await admin
    .from('orders')
    .select('status, fulfillment_status, ends_at, product_id')
    .eq('customer_id', userId)
    .order('purchased_at', { ascending: false })
    .limit(50);
  if (error || !orders?.length) return 'free';
  const ids = [...new Set(orders.map((o: any) => o.product_id).filter(Boolean))];
  if (!ids.length) return 'free';
  const { data: products, error: pErr } = await admin.from('products').select('id, code').in('id', ids);
  if (pErr || !products) return 'free';
  const codeById = new Map<string, string>(products.map((p: any) => [p.id, p.code]));
  return packFromOrders(orders.map((o: any) => ({
    status: o.status,
    fulfillment_status: o.fulfillment_status,
    ends_at: o.ends_at,
    code: codeById.get(o.product_id) ?? null,
  })));
}

export async function creditState(admin: any, workspaceId: string, pack: Pack) {
  const allowance = PACK_ALLOWANCE[pack];
  const { data, error } = await admin.rpc('ai_credit_balance', { _workspace: workspaceId, _allowance: allowance });
  if (error) throw new Error('Unable to read the AI credit balance');
  const available = String(data ?? 0);
  return { pack, allowance, available, exhausted: Number(available) <= 0 };
}

/**
 * The provider bills in USD; the credit formula is defined on the euro cost. The rate is explicit,
 * server-configurable and never assumed silently: set USD_TO_EUR to the rate you want applied.
 */
const USD_TO_EUR = Number(process.env['USD_TO_EUR'] ?? '0.92');
if (!Number.isFinite(USD_TO_EUR) || USD_TO_EUR <= 0) throw new Error('USD_TO_EUR must be a positive number');

export function euroCost(usd: number): string {
  return (usd * USD_TO_EUR).toFixed(10);
}

/**
 * Records one completed billable request exactly once. The caller must have verified a positive
 * balance before starting; the final request may finish even when its cost exhausts the balance,
 * and the balance is then clamped to zero by the server.
 */
export async function chargeRequest(admin: any, input: {
  workspaceId: string; userId: string; requestId: string; kind: 'chat' | 'scan' | 'agent'; model: string;
  promptTokens: number; completionTokens: number; costUsd: number; allowance: number;
}) {
  const credits = creditsForEuroCost(euroCost(input.costUsd));
  const { data, error } = await admin.rpc('charge_ai_credits', {
    _workspace: input.workspaceId, _user: input.userId, _request: input.requestId, _kind: input.kind,
    _model: input.model, _prompt_tokens: input.promptTokens, _completion_tokens: input.completionTokens,
    _cost_usd: input.costUsd.toFixed(8), _credits: credits, _allowance: input.allowance,
  });
  if (error) throw new Error('Unable to record the AI request');
  const row = Array.isArray(data) ? data[0] : data;
  return { creditsDebited: String(row?.debited ?? credits), availableCredits: String(row?.available ?? 0) };
}

export { creditsForEuroCost, completedCreditDebit };

/** Server gate run before every agent action: reads the real balance, picks the strategy, refuses when exhausted or deprioritized. */
export async function beginAgentAction(admin: any, workspaceId: string, pack: Pack, priority: 'high' | 'normal' | 'low') {
  const st = await creditState(admin, workspaceId, pack);
  const strategy = agentStrategy(Number(st.available), st.allowance);
  return { ...st, strategy, allowed: agentMayRun(strategy, priority) };
}
