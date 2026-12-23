// Home and Explorer payload of one workspace, computed from its stored AI answers (ScanObservation).
import { citationBreakdown } from '@/lib/home-cards.server';
import {previewObservations} from '@/lib/explorer-demo.server';
import { buildHomeMetrics } from "@/lib/server/home-metrics.server";
import { buildHomeInsights } from "@/lib/server/home-insights.server";
import { buildExplorer, sampledAnswers, assistantOf, citedSources } from "@/lib/server/scan-analytics";
import { aiTrends } from "@/lib/server/ai-trends";
import { PACK_COMPETITORS, PACK_ENGINES } from "@/lib/entitlements";


export function siteDomain(profile, workspace) {
  const site = String(profile?.answers?.site || "").replace(/^https?:\/\//i, "").replace(/\/.*$/, "").replace(/^www\./, "").toLowerCase();
  return site || `${String(workspace.name || "brand").toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`;
}

export async function homeMetricsPayload(context, ws, { profile, isAdmin, preview=false }) {
  const e = context.getBase44().asServiceRole.entities;
  const domain = siteDomain(profile, ws), brand = profile?.answers?.brand || domain.split(".")[0];
  const plan = profile?.answers?.plan;
  const pack = isAdmin ? "business" : PACK_COMPETITORS[plan] !== undefined ? plan : "free";
  const stored = preview&&isAdmin?previewObservations(ws.id,domain):await e.ScanObservation.filter({ workspace_id: ws.id, is_demo: { $ne: true } }, "-observed_at", 1000);
  const rows = stored.map((r) => ({ ...r, created_at: r.observed_at, citations: r.citations || [] }));
  const competitorIds = [...new Set(rows.map((r) => r.competitor_domain).filter(Boolean))];
  const home = buildHomeMetrics(sampledAnswers(rows, ws.id, domain), {
    workspaceId: ws.id, brandId: domain, brandName: brand, brandDomain: domain, competitorIds, pack, status: rows.length ? "ready" : "empty",
  });
  const explorer = buildExplorer(rows, ws.id, brand, domain, pack);
  // what is rising in these same answers, for the agents, the AI chat and the Trends view
  explorer.trends = aiTrends(rows.filter((r) => r.workspace_id === ws.id), domain, (explorer.ranking?.brands || []).map((b) => b.n));
  const scanSources = rows.filter(r => r.status === 'ok' && r.observed_at >= home.daily[0].date).flatMap(r => citedSources(r).map(c => ({
      scanned_at:r.observed_at, prompt:r.prompt, engine:assistantOf(r.model)?.k || r.model, url:c.url, domain:c.domain,
      is_own:c.domain === domain || c.domain.endsWith('.'+domain),
    })));
  return {
    ...home,workspace_id:ws.id,assistantKeys:PACK_ENGINES[pack],scanSources,breakdown:citationBreakdown(scanSources),
    insights: buildHomeInsights(rows.slice().reverse(), domain),
    explorer,
    demo: rows.some((r) => r.is_demo),
  };
}