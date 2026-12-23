import { siteDomain } from "@/lib/home-metrics-payload.server";
import { buildTeam } from "@/lib/team.server";

const DAY = 864e5;

/** Everything the team knows about a website, from its stored records. demo: an empty website shows the demonstration
 *  team (platform administrators only); a customer always sees their own data, even when it is empty. */
export async function loadTeam(E, ws, profile, demo) {
  const now = Date.now(), since = new Date(now - 30 * DAY).toISOString();
  const [contents, pubs, audits, obs, integrations, pages, docs] = await Promise.all([
    E.Content.filter({ workspace_id: ws.id }, "-updated_date", 300),
    E.Publication.filter({ workspace_id: ws.id }, "-created_date", 300),
    E.SiteAudit.filter({ workspace_id: ws.id, status: "ok" }, "-checked_at", 2),
    E.ScanObservation.filter({ workspace_id: ws.id, is_demo: { $ne: true }, observed_at: { $gte: since } },
      { sort: "-observed_at", limit: 3000, fields: ["prompt", "mentions_brand", "sentiment", "observed_at", "competitor_domain"] }).then((p) => p.items || p),
    E.Integration.filter({ workspace_id: ws.id }, "-connected_at", 100),
    E.SitePage.filter({ workspace_id: ws.id }, "-crawled_at", 1),
    E.StrategyDoc.filter({ workspace_id: ws.id }, "-updated_date", 1),
  ]);
  const real = (L) => L.filter((r) => !r.is_demo);
  const sample = !!demo && !obs.length && contents.every((c) => c.is_demo);
  const team = buildTeam({ ws, brand: siteDomain(profile, ws), now, sample, contents: real(contents), pubs: real(pubs), audits, obs, integrations, home: pages[0] });
  return { ...team, doc: docs[0]?.content || null, daily: !!ws.agent_settings?.daily };
}