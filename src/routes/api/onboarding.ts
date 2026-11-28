import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { accountCaller, accountAccess, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { firstIncompleteStep } from '@/lib/access-policy';

const text = z.string().max(400);
const Answers = z.object({ name: z.string().trim().max(32).optional(), phone: text.optional(), country: text.optional(), dial: text.optional(), dialSet: z.number().optional(), avatar: z.string().max(150000).optional(), look: z.array(text).max(30).optional(), biz: text.optional(), sub: z.array(text).max(30).optional(), team: text.optional(), role: text.optional(), brand: text.optional(), site: text.optional(), plan: text.optional(), period: z.number().int().min(0).max(2).optional(), heard: z.array(text).max(30).optional(), done: z.number().optional() });
const Body = z.object({ answers: Answers, action: z.enum(['save', 'plan', 'complete']).default('save'), step: z.number().int().min(0).max(5).optional() });
export const Route = createFileRoute('/api/onboarding')({ server: { handlers: {
  GET: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    return Response.json(await accountAccess(c, false), { headers: PRIVATE_HEADERS });
  },
  POST: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    const body = Body.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ error: 'Invalid onboarding answers' }, { status: 400, headers: PRIVATE_HEADERS });
    const { data: old, error: readErr } = await c.admin.from('onboarding_state').select('*').eq('user_id', c.user.id).maybeSingle();
    if (readErr) throw readErr;
    const answers = { ...(old?.answers as Record<string, unknown> ?? {}), ...body.data.answers };
    const first = firstIncompleteStep(answers);
    if (body.data.action !== 'save' && first < 4) return Response.json({ error: 'Complete the questionnaire first', redirect: `/onboarding#${first}` }, { status: 409, headers: PRIVATE_HEADERS });
    if (body.data.action === 'complete' && old?.step !== 5) return Response.json({ error: 'Complete the pack selection step first', redirect: '/onboarding-plan' }, { status: 409, headers: PRIVATE_HEADERS });
    const step = body.data.action === 'complete' || body.data.action === 'plan' ? 5 : Math.min(body.data.step ?? old?.step ?? 0, first);
    const completedAt = body.data.action === 'complete' ? new Date().toISOString() : old?.completed_at ?? null;
    if (completedAt) {
      const { error: wsErr } = await c.admin.from('organizations').upsert({ id: c.profile.workspace_id, customer_owner_id: c.user.id, name: `${c.user.email?.split('@')[0] ?? 'My'} workspace`, questionnaire_answers: answers as never }, { onConflict: 'id', ignoreDuplicates: true });
      if (wsErr) throw wsErr;
    }
    const { error } = await c.admin.from('onboarding_state').upsert({ user_id: c.user.id, answers: answers as never, step, completed_at: completedAt, updated_at: new Date().toISOString() });
    if (error) throw error;
    return Response.json(await accountAccess(c), { headers: PRIVATE_HEADERS });
  },
} } });