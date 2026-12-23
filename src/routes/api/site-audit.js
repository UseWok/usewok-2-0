import { createFileRoute } from "@tanstack/react-router";
import { currentUser, profileFor, unauthorized } from "@/lib/account.server";
import { membership } from "@/lib/workspace.server";
import { siteDomain } from "@/lib/home-metrics-payload.server";
import { auditChanges, runSiteAudit } from "@/lib/site-audit.server";
import {isPreview,sampleAuditPayload} from '@/lib/workspace-preview.server';
import { pool, rivalReadiness } from "@/lib/readiness-probe.server";
import { saveSiteTexts } from "@/lib/site-pages.server";

// The technical SEO state of a workspace's site, re-audited every day. Each audit is kept, so the page can show what
// changed since the previous one. Competitors are audited in a second request (?part=rivals), kept for a day too.
const DAY = 864e5, WEEK = 7 * DAY, AGAIN = 6e5, MAX_RIVALS = 6;
const host = (s) => String(s || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");

async function rivalDomains(context, ws, own) {
  const tracked = (ws.tracked_competitors || []).map(host).filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) && d !== own);
  if (tracked.length) return [...new Set(tracked)].slice(0, MAX_RIVALS);
  const rows = await context.getBase44().asServiceRole.entities.ScanObservation.filter({ workspace_id: ws.id }, "-observed_at", 500);
  const n = {};
  rows.forEach((r) => { const d = host(r.competitor_domain); if (d && d !== own) n[d] = (n[d] || 0) + 1; });
  return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, MAX_RIVALS);
}

async function handle(request, context, wsId, force, part) {
  const user = await currentUser(context);
  if (!user) return unauthorized();
  const m = await membership(context, user, wsId);
  if (!m) return Response.json({ error: "Workspace not found." }, { status: 404 });
  if(isPreview(request,user))return Response.json(sampleAuditPayload(part),{headers:{'cache-control':'private, no-store'}});
  const domain = siteDomain(await profileFor(context, user), m.workspace);
  const E = context.getBase44().asServiceRole.entities.SiteAudit;
  const list = (await E.filter({ workspace_id: m.workspace.id }, "-checked_at", 12)).filter((a) => a.domain === domain);
  const headers = { "cache-control": "private, no-store" };

  if (part === "rivals") {
    const audit = list[0];
    if (!audit) return Response.json({ rivals: [] }, { headers });
    // competitors are audited once a week; the workspace's own site every day
    const prior = list.find((a) => a.rivals && a.rivals_at);
    if (prior && Date.now() - Date.parse(prior.rivals_at) < WEEK) {
      if (prior.id !== audit.id) await E.update(audit.id, { rivals: prior.rivals, rivals_at: prior.rivals_at });
      return Response.json({ rivals: prior.rivals }, { headers });
    }
    if (audit.rivals && audit.rivals_at && Date.now() - Date.parse(audit.rivals_at) < WEEK) return Response.json({ rivals: audit.rivals }, { headers });
    const rivals = await pool(await rivalDomains(context, m.workspace, domain), MAX_RIVALS, rivalReadiness);
    await E.update(audit.id, { rivals, rivals_at: new Date().toISOString() });
    return Response.json({ rivals }, { headers });
  }

  const age = list[0] ? Date.now() - Date.parse(list[0].checked_at) : Infinity;
  // audits made before agent readiness existed are run again
  const stale = list[0] && list[0].status === "ok" && !list[0].readiness;
  if (age > DAY || stale || (force && age > AGAIN)) {
    const { _texts, ...run } = await runSiteAudit(domain);
    list.unshift(await E.create({ workspace_id: m.workspace.id, ...run }));
    await saveSiteTexts(context.getBase44().asServiceRole.entities, m.workspace.id, _texts, run.checked_at).catch(() => {});
  }
  const audit = list[0], ok = list.filter((a) => a.status === "ok"), previous = audit.status === "ok" ? ok[1] || null : null;
  return Response.json({
    audit,
    previous: previous && { checked_at: previous.checked_at, health: previous.health, ai_health: previous.ai_health, pages_blocked_ai: previous.pages_blocked_ai, errors: previous.errors, level: previous.readiness?.level ?? null },
    changes: auditChanges(audit, previous),
    history: ok.slice(0, 10).reverse().map((a) => ({ at: a.checked_at, health: a.health, ai: a.ai_health, level: a.readiness?.level ?? null })),
    next_at: new Date(Date.parse(audit.checked_at) + DAY).toISOString(),
  }, { headers });
}

export const Route = createFileRoute("/api/site-audit")({
  server: {
    handlers: {
      GET: ({ request, context }) => {
        const q = new URL(request.url).searchParams;
        return handle(request, context, q.get("ws"), false, q.get("part"));
      },
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        return handle(request, context, body?.ws, true, null);
      },
    },
  },
});