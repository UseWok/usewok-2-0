import { createFileRoute } from "@tanstack/react-router";
import { currentUser, unauthorized } from "@/lib/account.server";
import { membership, canManage } from "@/lib/workspace.server";
import { accessToken } from "@/lib/oauth-providers.server";
import { bingData, bingSites, findings, googleData, googleSites } from "@/lib/search-console.server";

// Search performance of the workspace's site from its Google Search Console or Bing Webmaster connection.
// GET ?ws=<id>&src=google|bing&days=7|28|90. POST {ws, site}: picks the Search Console property to read.
// Members only; credentials never leave the server.
const headers = { "cache-control": "private, no-store" };
async function load(context, wsId, managing=false) {
  const user = await currentUser(context);
  if (!user) return { res: unauthorized() };
  const m = await membership(context, user, wsId);
  if (!m) return { res: Response.json({ error: "Workspace not found." }, { status: 404 }) };
  if(managing && !canManage(m.role)) return {res:Response.json({error:'Only workspace owners and admins can change sites.'},{status:403})};
  const db = context.getBase44().asServiceRole.entities.Integration;
  const rows = await db.filter({ workspace_id: m.workspace.id, provider:{$in:['bing','gsc']} }, "-connected_at", 100);
  return { db, gsc: rows.find((r) => r.provider === "gsc"), bing: rows.find((r) => r.provider === "bing") };
}
export const Route = createFileRoute("/api/search-console")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const q = new URL(request.url).searchParams;
        const { res, db, gsc, bing } = await load(context, q.get("ws"), q.has('peek'));
        if (res) return res;
        // ?peek=1: only whether a Search Console property still has to be picked, and the ones the account can read
        if (q.get("peek")) {
          const isBing=q.get('src')==='bing', row=isBing?bing:gsc;
          if (!row) return Response.json({connected:false},{headers});
          if (row.config?.site && !q.has('force')) return Response.json({ connected: true, pick: false, site: row.config.site }, { headers });
          try {
            const sites=isBing?await bingSites(row.secret):await googleSites(await accessToken(db,row));
            return Response.json({ connected: true, pick: true, sites, site:row.config?.site }, { headers });
          } catch (e) {
            const scope = e.status === 401 || e.status === 403;
            return Response.json({ connected: true, pick: true, sites: [], error: isBing ? 'Bing properties could not be read. Check your Webmaster API key.' : scope ? "Google did not give access to Search Console. Connect again and tick the Search Console box on Google's screen." : e.message || "The properties could not be read." }, { headers });
          }
        }
        const src = q.get("src") === "bing" ? "bing" : "google", days = [7, 28, 90].includes(Number(q.get("days"))) ? Number(q.get("days")) : 28;
        const connected = { google: !!gsc, bing: !!bing }, row = src === "bing" ? bing : gsc;
        if (!row) return Response.json({ connected, src, days, data: null }, { headers });
        try {
          const data = src === "bing" ? await bingData(row.secret, row.config?.site, days) : await googleData(await accessToken(db, row), row.config?.site, days);
          return Response.json({ connected, src, days, account: row.account || "", data, findings: data.site ? findings(data) : [] }, { headers });
        } catch (e) {
          const auth = e.status === 401 || e.status === 403;
          return Response.json({ connected, src, days, account: row.account || "", data: null, error: auth ? "The connection was refused. Connect the account again." : e.message || "The search data could not be read." }, { headers });
        }
      },
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const { res, db, gsc, bing } = await load(context, String(body.ws || ''), true);
        if(res)return res;
        const isBing=body.src==='bing', row=isBing?bing:gsc;
        if(!row)return Response.json({error:'Connect the search account first.'},{status:400});
        const site=String(body.site||'').slice(0,300);
        let sites;
        try { sites=isBing?await bingSites(row.secret):await googleSites(await accessToken(db,row)); }
        catch (error) { return Response.json({error:error.message.includes('Google Cloud project')?error.message:'Unable to verify property access. Retry or reconnect your account.'},{status:422,headers}); }
        if(!sites.includes(site))return Response.json({error:'This property is not in the connected account.'},{status:400});
        await db.update(row.id,{config:{...row.config,site},account:site.replace(/^sc-domain:|^https?:\/\//,'').replace(/\/$/,'')});
        return Response.json({ ok: true, site }, { headers });
      },
    },
  },
});