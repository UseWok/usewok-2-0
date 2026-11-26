import { createFileRoute } from '@tanstack/react-router';
import { accountAccess, accountCaller, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { buildHomeMetrics } from '@/lib/server/home-metrics.server';
import { buildHomeInsights } from '@/lib/server/home-insights.server';
import { activePack } from '@/lib/server/credits.server';
import { domainOf, latestRun } from '@/lib/server/scan.server';
import { PACK_COMPETITORS } from '@/lib/entitlements';
import type { SampledAnswer } from '@/lib/workspace-metrics';

const STATUS: Record<string, string> = {
  missing: 'empty', queued: 'scanning', running: 'scanning', failed: 'failed', completed: 'ready',
};

export const Route = createFileRoute('/api/home-metrics')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
        const access = await accountAccess(c);
        if (access.redirect) return Response.json({ error: 'restricted', redirect: access.redirect }, { status: 403, headers: PRIVATE_HEADERS });
        const workspaceId = c.profile.workspace_id;
        if (!workspaceId) return Response.json({ error: 'no_workspace' }, { status: 409, headers: PRIVATE_HEADERS });

        const pack = await activePack(c.admin, c.user.id);
        const run = await latestRun(c.admin, workspaceId);
        const brandId = domainOf(run?.url ?? '');
        const { data: rows } = await c.admin.from('scan_observations')
          .select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: true });

        const observations: SampledAnswer[] = (rows ?? []).map((r: any) => ({
          id: String(r.id),
          workspaceId: String(r.workspace_id),
          modelId: String(r.model ?? 'unknown'),
          prompt: String(r.prompt ?? ''),
          observedAt: String(r.created_at),
          status: r.status === 'ok' ? 'completed' : 'failed',
          mentions: [...(r.mentions_brand === true && brandId ? [brandId] : []), ...(r.competitor_domain && r.competitor_domain !== brandId ? [String(r.competitor_domain)] : [])],
          positions: { [brandId]: typeof r.position === 'number' ? r.position : null },
          sentiment: {
            [brandId]: typeof r.sentiment === 'number' && r.sentiment_evidence
              ? { score: r.sentiment, evidence: String(r.sentiment_evidence) }
              : null,
          },
          citations: Array.isArray(r.citations)
            ? r.citations.map((x: any) => ({ url: String(x?.url ?? ''), verified: x?.verified === true }))
            : [],
        }));

        const tracked = [...new Set((rows ?? []).map((r: any) => r.competitor_domain).filter(Boolean))]
          .filter((d: any) => d !== brandId)
          .slice(0, PACK_COMPETITORS[pack]) as string[];

        const metrics = buildHomeMetrics(observations, {
          workspaceId, brandId, brandDomain: brandId,
          brandName: String(c.profile.display_name ?? ''),
          competitorIds: tracked, pack, status: STATUS[run?.status ?? 'missing'] ?? 'empty',
        });
        return Response.json({ ...metrics, insights: buildHomeInsights(rows ?? [], brandId) }, { headers: PRIVATE_HEADERS });
      },
    },
  },
});
