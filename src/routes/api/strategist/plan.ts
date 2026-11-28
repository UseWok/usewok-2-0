import { createFileRoute } from '@tanstack/react-router';
import { accountAccess, accountCaller, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { activePack } from '@/lib/server/credits.server';
import { domainOf, latestRun } from '@/lib/server/scan.server';
import { rankOpportunities } from '@/lib/strategist-plan';

// AI Strategist plan source: the questions really asked during this workspace's scans, ranked by evidence.
// No AI call here: it reuses stored scan results, so opening the calendar costs nothing.
export const Route = createFileRoute('/api/strategist/plan')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
        const access = await accountAccess(c);
        if (access.redirect) return Response.json({ error: 'restricted' }, { status: 403, headers: PRIVATE_HEADERS });
        const workspaceId = c.profile.workspace_id;
        if (!workspaceId) return Response.json({ pack: 'free', opportunities: [] }, { headers: PRIVATE_HEADERS });
        const [pack, run] = await Promise.all([activePack(c.admin, c.user.id), latestRun(c.admin, workspaceId)]);
        const brand = domainOf(run?.url ?? '');
        const { data: rows } = await c.admin.from('scan_observations')
          .select('prompt,model,status,mentions_brand,competitor_domain,position')
          .eq('workspace_id', workspaceId).order('created_at', { ascending: false }).limit(200);
        return Response.json({ pack, opportunities: rankOpportunities((rows ?? []) as any[], brand) }, { headers: PRIVATE_HEADERS });
      },
    },
  },
});
