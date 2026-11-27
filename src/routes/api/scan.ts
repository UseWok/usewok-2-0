import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { accountCaller, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { advanceRun, domainOf, ensureScan, latestRun, SCAN_PROMPT_COUNT } from '@/lib/server/scan.server';
import { activePack } from '@/lib/server/credits.server';
import { PACK_COMPETITORS } from '@/lib/entitlements';

const Body = z.object({ url: z.string().min(4).max(300) });

function view(run: Awaited<ReturnType<typeof latestRun>>, pack: keyof typeof PACK_COMPETITORS) {
  return {
    status: run?.status ?? 'missing',
    progress: { done: run?.prompts_done ?? 0, total: run?.prompts_target ?? SCAN_PROMPT_COUNT },
    error: run?.error ?? null,
    competitors: PACK_COMPETITORS[pack],
  };
}

/** The scan only ever runs against the website the customer confirmed during onboarding. */
async function confirmedSite(admin: any, userId: string): Promise<string> {
  const { data } = await admin.from('onboarding_state').select('answers').eq('user_id', userId).maybeSingle();
  return domainOf(String((data?.answers as any)?.site ?? ''));
}

export const Route = createFileRoute('/api/scan')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
        const workspaceId = c.profile.workspace_id;
        if (!workspaceId) return Response.json({ error: 'no_workspace' }, { status: 409, headers: PRIVATE_HEADERS });
        const pack = await activePack(c.admin, c.user.id);
        let run = await latestRun(c.admin, workspaceId);
        if (run && (run.status === 'queued' || run.status === 'running')) run = await advanceRun(c.admin, run, 3);
        return Response.json(view(run, pack), { headers: PRIVATE_HEADERS });
      },
      POST: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
        const workspaceId = c.profile.workspace_id;
        if (!workspaceId) return Response.json({ error: 'no_workspace' }, { status: 409, headers: PRIVATE_HEADERS });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: 'invalid_url' }, { status: 400, headers: PRIVATE_HEADERS });
        const confirmed = await confirmedSite(c.admin, c.user.id);
        if (!confirmed || domainOf(parsed.data.url) !== confirmed) {
          return Response.json({ error: 'site_mismatch' }, { status: 403, headers: PRIVATE_HEADERS });
        }
        const pack = await activePack(c.admin, c.user.id);
        const prior = await latestRun(c.admin, workspaceId);
        // One free initial scan per customer: a finished scan is reported back, not re-run.
        if (prior?.status === 'completed' && pack === 'free') {
          return Response.json(view(prior, pack), { headers: PRIVATE_HEADERS });
        }
        let run = await ensureScan(c.admin, { userId: c.user.id, workspaceId, url: parsed.data.url, pack });
        run = await advanceRun(c.admin, run, 3);
        return Response.json(view(run, pack), { headers: PRIVATE_HEADERS });
      },
    },
  },
});
