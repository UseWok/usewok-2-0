import { createFileRoute } from '@tanstack/react-router';
import { accountAccess, accountCaller, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { buildHomeMetrics, homeMetricsRevision } from '@/lib/server/home-metrics.server';
import { buildHomeInsights } from '@/lib/server/home-insights.server';
import { activePack } from '@/lib/server/credits.server';
import { domainOf, latestRun } from '@/lib/server/scan.server';
import { buildExplorer, sampledAnswers, trackedCompetitors, type StoredObservation } from '@/lib/server/scan-analytics';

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
        const [{ count }, { data: latest }] = await Promise.all([
          c.admin.from('scan_observations').select('id', { count: 'exact', head: true }).eq('workspace_id', workspaceId),
          c.admin.from('scan_observations').select('id,created_at').eq('workspace_id', workspaceId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        ]);
        const revision = homeMetricsRevision({
          workspaceId, runId: run?.id ?? '', runStatus: run?.status ?? 'missing',
          count: count ?? 0, latestId: latest?.id ?? '', latestAt: latest?.created_at ?? '',
        });
        const etag = `"${revision}"`;
        if (request.headers.get('if-none-match') === etag) {
          return new Response(null, { status: 304, headers: { ...PRIVATE_HEADERS, etag } });
        }
        const brandId = domainOf(run?.url ?? '');
        const rows: StoredObservation[] = [];
        // Explicit pagination avoids the Data API's silent 1,000-row truncation.
        for (let offset = 0; offset < 5000; offset += 500) {
          const { data, error } = await c.admin.from('scan_observations')
            .select('id,workspace_id,run_id,model,prompt,created_at,status,response_text,mentions_brand,position,sentiment,sentiment_evidence,competitor_domain,citations')
            .eq('workspace_id', workspaceId)
            .order('created_at', { ascending: false }).order('id').range(offset, offset + 499);
          if (error) return Response.json({ error: 'analytics_unavailable' }, { status: 503, headers: PRIVATE_HEADERS });
          rows.push(...(data ?? []) as StoredObservation[]);
          if ((data?.length ?? 0) < 500) break;
        }
        rows.reverse();
        const observations = sampledAnswers(rows, workspaceId, brandId);
        const tracked = trackedCompetitors(rows, brandId, pack);
        const answers = access.answers as Record<string, unknown>;
        const brandName = typeof answers['brand'] === 'string' ? answers['brand'] : brandId;

        const metrics = buildHomeMetrics(observations, {
          workspaceId, brandId, brandDomain: brandId,
          brandName,
          competitorIds: tracked, pack, status: STATUS[run?.status ?? 'missing'] ?? 'empty',
        });
        return Response.json({ ...metrics, revision, truncated: rows.length === 5000, insights: buildHomeInsights(rows, brandId), explorer: buildExplorer(rows, workspaceId, brandName, brandId, pack) }, { headers: { ...PRIVATE_HEADERS, etag } });
      },
    },
  },
});
