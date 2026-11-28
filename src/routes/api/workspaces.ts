import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { accountCaller, accountAccess, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { workspaceTitle } from '@/lib/account-defaults';
import { deletionBlocker } from '@/lib/deletion.server';

const RESERVED_SLUGS = new Set(['admin', 'api', 'app', 'auth', 'blog', 'checkout', 'coming-soon', 'invite', 'login', 'onboarding', 'pricing', 'signup', 'workspace', 'workspaces']);

export const Route = createFileRoute('/api/workspaces')({ server: { handlers: {
  GET: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    const a = await accountAccess(c);
    if (a.redirect) return Response.json({ error: 'restricted', redirect: a.redirect }, { status: 403, headers: PRIVATE_HEADERS });
    const { error: createErr } = await c.admin.from('organizations').upsert({ id: c.profile.workspace_id, customer_owner_id: c.user.id, name: workspaceTitle(c.user.email ?? '') }, { onConflict: 'id', ignoreDuplicates: true });
    if (createErr) throw createErr;
    const { data, error } = await c.admin.from('organizations').select('id, name, slug').eq('customer_owner_id', c.user.id).eq('active', true).order('created_at');
    if (error) throw error;
    return Response.json({ workspaces: data }, { headers: PRIVATE_HEADERS });
  },
  POST: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    const a = await accountAccess(c);
    if (a.redirect) return Response.json({ error: 'restricted', redirect: a.redirect }, { status: 403, headers: PRIVATE_HEADERS });
    const b = z.object({ name: z.string().trim().min(1).max(64) }).safeParse(await request.json().catch(() => null));
    if (!b.success) return Response.json({ error: 'invalid' }, { status: 400 });
    const id = crypto.randomUUID();
    const { data, error } = await c.admin.from('organizations').insert({ id, slug: id, customer_owner_id: c.user.id, name: b.data.name }).select('id, name, slug').single();
    if (error) throw error;
    return Response.json({ workspace: data }, { headers: PRIVATE_HEADERS });
  },
  PATCH: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    const a = await accountAccess(c);
    if (a.redirect) return Response.json({ error: 'restricted', redirect: a.redirect }, { status: 403, headers: PRIVATE_HEADERS });
    const schema = z.object({
      id: z.string().uuid(),
      name: z.string().trim().min(1).max(64).optional(),
      slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(3).max(48).optional(),
    }).refine((v) => v.name !== undefined || v.slug !== undefined);
    const b = schema.safeParse(await request.json().catch(() => null));
    if (!b.success) return Response.json({ error: 'invalid' }, { status: 400, headers: PRIVATE_HEADERS });
    if (b.data.slug && RESERVED_SLUGS.has(b.data.slug)) return Response.json({ error: 'slug_reserved' }, { status: 409, headers: PRIVATE_HEADERS });
    const { data: current, error: currentErr } = await c.admin.from('organizations').select('id, name, slug').eq('id', b.data.id).eq('customer_owner_id', c.user.id).eq('active', true).maybeSingle();
    if (currentErr) throw currentErr;
    if (!current) return Response.json({ error: 'not_found' }, { status: 404, headers: PRIVATE_HEADERS });
    const patch: { name?: string; slug?: string } = {};
    if (b.data.name !== undefined && b.data.name !== current.name) patch.name = b.data.name;
    if (b.data.slug !== undefined && b.data.slug !== (current.slug ?? current.id)) patch.slug = b.data.slug;
    if (!Object.keys(patch).length) return Response.json({ workspace: { ...current, slug: current.slug ?? current.id } }, { headers: PRIVATE_HEADERS });
    const { data, error } = await c.admin.from('organizations').update(patch).eq('id', current.id).eq('customer_owner_id', c.user.id).select('id, name, slug').single();
    if (error) return Response.json({ error: error.code === '23505' ? 'slug_taken' : 'failed' }, { status: error.code === '23505' ? 409 : 500, headers: PRIVATE_HEADERS });
    return Response.json({ workspace: data }, { headers: PRIVATE_HEADERS });
  },
  DELETE: async ({ request }) => {
    const c = await accountCaller(request);
    if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
    const b = z.object({ id: z.string().uuid(), confirm: z.string().min(1).max(64) }).safeParse(await request.json().catch(() => null));
    if (!b.success) return Response.json({ error: 'invalid' }, { status: 400 });
    const { data: w, error: wErr } = await c.admin.from('organizations').select('id, name').eq('id', b.data.id).eq('customer_owner_id', c.user.id).eq('active', true).maybeSingle();
    if (wErr) throw wErr;
    if (!w) return Response.json({ error: 'not_found' }, { status: 404, headers: PRIVATE_HEADERS });
    if (b.data.confirm !== w.name) return Response.json({ error: 'Type the workspace name to confirm' }, { status: 400, headers: PRIVATE_HEADERS });
    const blocker = await deletionBlocker(c, w.id);
    if (blocker) return Response.json({ error: blocker }, { status: 409, headers: PRIVATE_HEADERS });
    const { data: others, error: otherErr } = await c.admin.from('organizations').select('id').eq('customer_owner_id', c.user.id).eq('active', true).neq('id', w.id);
    if (otherErr) throw otherErr;
    if (!others?.[0]) return Response.json({ error: 'Create another workspace before deleting this one' }, { status: 409, headers: PRIVATE_HEADERS });
    // Financial records stay attached; removal closes access without breaking order references.
    const { error } = await c.admin.rpc('close_owned_workspace', { owner_id: c.user.id, workspace: w.id });
    if (error) throw error;
    if (c.profile.workspace_id === w.id) {
      const { error: pErr } = await c.admin.from('profiles').update({ workspace_id: others[0].id }).eq('id', c.user.id);
      if (pErr) throw pErr;
    }
    return Response.json({ ok: true }, { headers: PRIVATE_HEADERS });
  },
} } });