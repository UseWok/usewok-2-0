import { createFileRoute } from '@tanstack/react-router';
import { accountCaller, accessCookie, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { deletionBlocker, stopRecurringPurchases } from '@/lib/deletion.server';

export const Route = createFileRoute('/api/account/deletion')({ server: { handlers: {
  POST: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    const b = await request.json().catch(() => null) as { confirm?: unknown } | null;
    if (!c.user.email || b?.confirm !== c.user.email) return Response.json({ error: 'Type your email address to confirm' }, { status: 400, headers: PRIVATE_HEADERS });
    if (c.isAdmin) return Response.json({ error: 'An administrator account cannot be deleted here. Transfer its responsibilities first.' }, { status: 409, headers: PRIVATE_HEADERS });
    const blocker = await deletionBlocker(c);
    if (blocker) return Response.json({ error: blocker }, { status: 409, headers: PRIVATE_HEADERS });
    // Stop app-owned account work before deleting credentials; retain invoices/orders/payments.
    await stopRecurringPurchases(c);
    const { error: closeError } = await c.admin.rpc('close_owned_account', { owner_id: c.user.id });
    if (closeError) throw closeError;
    const { error: revokeErr } = await c.admin.auth.admin.signOut(c.token, 'global');
    if (revokeErr) throw revokeErr;
    for (const op of [c.admin.from('support_threads').delete().eq('user_id', c.user.id), c.admin.from('ai_chats').delete().eq('user_id', c.user.id), c.admin.from('email_auth_challenges').delete().eq('email', c.user.email)]) {
      const { error } = await op; if (error) throw error;
    }
    const { error } = await c.admin.auth.admin.deleteUser(c.user.id);
    if (error) throw error;
    return Response.json({ ok: true }, { headers: { ...PRIVATE_HEADERS, 'set-cookie': accessCookie(request) } });
  },
} } });